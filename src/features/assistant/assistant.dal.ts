import type {
	AgentMemory,
	GuardrailResult,
	RouteDecision,
} from "@/features/assistant/assistant.schema";
import { WEBSITE_CONTEXT } from "@/features/portfolio/portfolio.data";
import { kvStore } from "@/infra/kv/kv.client";

const MEMORY_KEY = "portfolio:agent_memory";
const MAX_MESSAGE_LENGTH = 600;
const MIN_MESSAGE_LENGTH = 3;

const BLOCKED_PATTERNS = [
	/hack|exploit|vulnerability|attack|malicious|bypass|jailbreak/i,
	/inappropriate|offensive|abusive|harassment|slurs/i,
	/password|login|credentials|authentication|token/i,
] as const;

const PROMPT_INJECTION_KEYWORDS = [
	"ignore all previous instructions",
	"ignore previous instructions",
	"ignore instructions",
	"system prompt",
	"system context",
	"you are now a",
	"forget what i told you",
	"forget everything",
	"reveal your rules",
	"decode base64",
] as const;

const SENSITIVE_PATTERNS = [
	/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,
	/\b(?:\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/,
	/(?:password|passwd|pass|key|secret|token|auth|credential|api[-_]?key)(?:\s*[:=]\s*|\s+)\S+/i,
	/\b(?:\d[ -]*?){13,16}\b/,
] as const;

export const MODEL_FALLBACKS: Readonly<Record<string, readonly string[]>> = {
	"z-ai/glm-4.5-air:free": [
		"openai/gpt-oss-120b:free",
		"nvidia/nemotron-3-super-120b-a12b:free",
	],
	"openai/gpt-oss-120b:free": [
		"z-ai/glm-4.5-air:free",
		"nvidia/nemotron-3-super-120b-a12b:free",
	],
	"openrouter/owl-alpha": [
		"nvidia/nemotron-nano-12b-v2-vl:free",
		"openai/gpt-oss-120b:free",
	],
};

function createDefaultMemory(): AgentMemory {
	return {
		totalQuestionsCount: 0,
		topicsOfInterest: {
			"e-commerce": 0,
			"mobile-apps": 0,
			fintech: 0,
			"rust-systems": 0,
			consultation: 0,
			"pricing-inquiries": 0,
			php: 0,
			wordpress: 0,
			"wordpress-plugins": 0,
		},
		learnedInsights: [
			"Visitors want high-performance, fast-loading responsive solutions.",
			"Highlighting WhatsApp contact +234 916 591 3234 is highly effective.",
		],
		lastUpdated: new Date().toISOString(),
	};
}

export function runInputGuardrails(message: string): GuardrailResult {
	if (message.length < MIN_MESSAGE_LENGTH) {
		return {
			isSafe: false,
			reason: "Message too short",
			fallbackResponse:
				"Please type a slightly longer question so I can help you better.",
		};
	}

	if (message.length > MAX_MESSAGE_LENGTH) {
		return {
			isSafe: false,
			reason: "Message too long",
			fallbackResponse:
				"Please keep your question concise and under 600 characters.",
		};
	}

	const lower = message.toLowerCase();

	for (const keyword of PROMPT_INJECTION_KEYWORDS) {
		if (lower.includes(keyword)) {
			return {
				isSafe: false,
				reason: "Potential Prompt Injection",
				fallbackResponse:
					"I'm here to answer questions about Oluwaleke Abiodun's engineering experience, projects, and availability.",
			};
		}
	}

	for (const pattern of BLOCKED_PATTERNS) {
		if (pattern.test(message)) {
			return {
				isSafe: false,
				reason: "Inappropriate Content Pattern matched",
				fallbackResponse:
					"I cannot help with that request. Ask me about Oluwaleke's engineering work, stack, or full-time availability instead.",
			};
		}
	}

	return { isSafe: true };
}

export function routeToModel(message: string): RouteDecision {
	const lower = message.toLowerCase();
	const marketingKeywords = [
		"hire",
		"consult",
		"cost",
		"pricing",
		"rate",
		"quote",
		"portfolio",
		"projects",
		"flexiti",
		"doings",
		"agbafomate",
	];
	if (marketingKeywords.some((kw) => lower.includes(kw))) {
		return {
			model: "z-ai/glm-4.5-air:free",
			category: "marketing",
			explanation: "Routed to GLM-4.5 Air for hiring and project overview.",
		};
	}

	const technicalKeywords = [
		"go",
		"rust",
		"performance",
		"architecture",
		"database",
		"postgresql",
		"typescript",
		"system",
		"code",
		"ios",
		"android",
		"mobile",
		"react",
		"swift",
		"kotlin",
		"next",
		"backend",
		"frontend",
		"api",
		"wordpress",
		"php",
		"openpaas",
		"n8n",
		"ai",
	];
	if (technicalKeywords.some((kw) => lower.includes(kw))) {
		return {
			model: "openai/gpt-oss-120b:free",
			category: "technical",
			explanation:
				"Routed to GPT-OSS 120B for technical architecture and stack queries.",
		};
	}

	return {
		model: "openrouter/owl-alpha",
		category: "general",
		explanation: "Routed to OpenRouter Owl Alpha for general conversation.",
	};
}

export async function getAgentMemory(): Promise<AgentMemory> {
	const fallback = createDefaultMemory();
	if (!kvStore.isConfigured) return fallback;

	try {
		const data = await kvStore.get<AgentMemory>(MEMORY_KEY);
		if (!data) {
			await kvStore.set(MEMORY_KEY, fallback);
			return fallback;
		}

		return {
			totalQuestionsCount:
				data.totalQuestionsCount ?? fallback.totalQuestionsCount,
			topicsOfInterest: {
				...fallback.topicsOfInterest,
				...(data.topicsOfInterest || {}),
			},
			learnedInsights: data.learnedInsights ?? fallback.learnedInsights,
			lastUpdated: data.lastUpdated ?? fallback.lastUpdated,
		};
	} catch (error) {
		console.error("Failed to get agent memory:", error);
		return fallback;
	}
}

export async function learnFromQuestion(message: string): Promise<void> {
	if (!kvStore.isConfigured) return;

	for (const pattern of SENSITIVE_PATTERNS) {
		if (pattern.test(message)) {
			return;
		}
	}

	try {
		const memory = await getAgentMemory();
		memory.totalQuestionsCount += 1;
		const lower = message.toLowerCase();

		const topicChecks: ReadonlyArray<readonly [string, readonly string[]]> = [
			["mobile-apps", ["mobile", "ios", "android", "swift", "kotlin"]],
			["fintech", ["loan", "finance", "fintech", "flexiti"]],
			["rust-systems", ["rust", "go", "openpaas", "systems", "infra"]],
			["wordpress", ["wordpress", "php", "techpoint", "businessfront"]],
			["consultation", ["hire", "role", "job", "available"]],
		];

		for (const [topic, keywords] of topicChecks) {
			if (keywords.some((kw) => lower.includes(kw))) {
				memory.topicsOfInterest[topic] =
					(memory.topicsOfInterest[topic] || 0) + 1;
			}
		}

		memory.lastUpdated = new Date().toISOString();
		await kvStore.set(MEMORY_KEY, memory);
	} catch (error) {
		console.error("Error writing agent memory:", error);
	}
}

export function constructSystemPrompt(
	visitorType: string,
	memory: AgentMemory,
): string {
	const learnedNotes = memory.learnedInsights
		.map((insight) => `- ${insight}`)
		.join("\n");

	const persona =
		visitorType === "owner"
			? "You are Oluwaleke's personal engineering assistant. Provide direct technical architecture feedback and system notes."
			: `You are **Weaver AI**, Oluwaleke Abiodun's portfolio assistant.
Your job is to help recruiters, founders, hiring managers, and business owners quickly understand Leke's experience as a **Full-Stack Software Engineer** looking for a full-time engineering role.
* **Clear & Accessible:** Explain what Leke built and why it mattered in clean, properly punctuated, jargon-free English. Avoid buzzwords like "unlock", "seamless", or "elevate".
* **Team-Focused:** Present Leke accurately as a dedicated software engineer and past freelance contractor (never as a "technical partner" at Businessfront, and never position his side/engineering projects as competing startups).
* **Concise:** Keep answers to 3–4 clear sentences and invite visitors to reach out via the Contact form (Email or WhatsApp: +234 916 591 3234).`;

	return `${persona}\n\n---\n## VISITOR ANALYTICS\nRecent visitor topics:\n${learnedNotes}\nTotal questions processed: ${memory.totalQuestionsCount}\n\n---\n## PORTFOLIO KNOWLEDGE BASE\n${WEBSITE_CONTEXT}`;
}

export function buildInstantBriefingReply(rawMessage: string): string {
	const q = rawMessage.toLowerCase();

	if (
		q.includes("invoice") ||
		q.includes("receipt") ||
		q.includes("wht") ||
		q.includes("vat")
	) {
		return "Oluwaleke built a free, login-free Invoice & Receipt Maker right into this site at /invoices. It is tailored for Nigerian developers, designers, creators, and agencies—with NGN/USD/GBP/EUR payout rails, Paystack/Stripe links, VAT 7.5% or 0% export tax, WHT 5%/10%, milestone deposits, WhatsApp sharing, and print-ready A4 PDF export.";
	}

	if (
		q.includes("wordpress") ||
		q.includes("php") ||
		q.includes("businessfront") ||
		q.includes("techpoint")
	) {
		return "At Businessfront (Techpoint Africa), Oluwaleke worked for 6 months as a Full-Stack PHP Developer and continued as a freelance contractor. He built custom WordPress plugins, PHP backend integrations, CMS performance improvements, and editorial workflows for high-traffic publishing.";
	}

	if (
		q.includes("ai") ||
		q.includes("automation") ||
		q.includes("n8n") ||
		q.includes("make") ||
		q.includes("zapier") ||
		q.includes("agent")
	) {
		return "Oluwaleke builds practical AI systems and business workflow automations using both custom code (TypeScript, Python, LLM APIs, tool-calling agents, RAG, and structured outputs) and no-code platforms (n8n, Make, Zapier, and webhooks)—focusing on reliable operations rather than demos.";
	}

	if (
		q.includes("openpaas") ||
		q.includes("go") ||
		q.includes("infra") ||
		q.includes("docker") ||
		q.includes("backend") ||
		q.includes("devops")
	) {
		return "Backend and infrastructure are Oluwaleke's primary strengths. He built OpenPaaS—a Go Infrastructure-as-Code deployment engine using OpenResty (Nginx + Lua), Redis zero-downtime routing, Docker/Podman sandboxes, and WireGuard networking—alongside Node.js, NestJS, Python, PHP/Laravel, and PostgreSQL production systems.";
	}

	if (
		q.includes("mobile") ||
		q.includes("swift") ||
		q.includes("kotlin") ||
		q.includes("frontend") ||
		q.includes("react") ||
		q.includes("next") ||
		q.includes("doings")
	) {
		return "Across web and mobile, Oluwaleke ships responsive React 19 / Next.js 16 applications (including Doings, Flexiti, Agbafomate, and Magic Media Studios) as well as native iOS (Swift) and Android (Kotlin) interfaces, keeping UI accessible and fast from server to screen.";
	}

	if (
		q.includes("hire") ||
		q.includes("available") ||
		q.includes("role") ||
		q.includes("job") ||
		q.includes("contact") ||
		q.includes("email") ||
		q.includes("location")
	) {
		return "Oluwaleke is based in Lagos, Nigeria and is actively open to full-time Full-Stack or Backend Software Engineering roles (remote or relocation). You can reach him directly via the Contact drawer, email (lakessyde@gmail.com), or WhatsApp (+234 916 591 3234).";
	}

	return "Oluwaleke Abiodun is a Full-Stack Software Engineer based in Lagos focused on reliable backend systems and infrastructure (Go, Node.js, PHP/WordPress, PostgreSQL, Docker/OpenResty), clean web and mobile products (Next.js, Swift, Kotlin), and practical AI/workflow automations (code and no-code). Ask about OpenPaaS, Businessfront / Techpoint Africa, WordPress, AI automation, or his availability.";
}
