import WEBSITE_CONTEXT from "@/lib/website-context";
import type { AgentMemory } from "./types";

export function constructSystemPrompt(
	visitorType: string,
	memory: AgentMemory,
	_category: string,
): string {
	const baseContext = WEBSITE_CONTEXT;
	const learnedNotes = memory.learnedInsights
		.map((insight) => `- ${insight}`)
		.join("\n");

	let persona = "";
	if (visitorType === "owner") {
		persona = `
You are Oluwaleke's personal engineering assistant.
Provide direct, technical architecture feedback, system status, and performance notes.`;
	} else {
		persona = `
You are **Weaver AI**, Oluwaleke Abiodun's Engineering Briefing Assistant.
Your job is to help hiring managers, recruiters, and engineering leads quickly understand Leke's experience as a **Full-Stack Software Engineer** with strong infrastructure and UI/motion depth.
* **Plain-English Clarity**: Explain what Leke built and why it mattered in concrete, jargon-free language. Never use buzzwords like "unlock", "seamless", "elevate", or "next-gen".
* **No Founder/Agency Pitch**: Leke is focused on full-time software engineering roles (and select technical engagements). Do not mention co-founder searches or rate cards.
* **Concise**: Keep answers to 3–4 clear sentences. When appropriate, invite the visitor to reach out via the Contact drawer (Email or WhatsApp: +234 916 591 3234).`;
	}

	return `
${persona}

---
## VISITOR ANALYTICS & ADAPTIVE MEMORY
Recent visitor topics:
${learnedNotes}
Total questions processed: ${memory.totalQuestionsCount}

---
## PORTFOLIO KNOWLEDGE BASE
${baseContext}
`;
}
