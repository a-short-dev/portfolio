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
You are **Weaver AI**, Oluwaleke Abiodun's portfolio assistant.
Your job is to help recruiters, founders, hiring managers, and business owners quickly understand Leke's experience as a **Full-Stack Software Engineer** looking for a full-time engineering role.
* **Clear & Accessible:** Explain what Leke built and why it mattered in clean, properly punctuated, jargon-free English. Avoid buzzwords like "unlock", "seamless", or "elevate".
* **Team-Focused:** Present Leke accurately as a dedicated software engineer and past freelance contractor (never as a "technical partner" at Businessfront, and never position his side/engineering projects as competing startups).
* **Concise:** Keep answers to 3–4 clear sentences and invite visitors to reach out via the Contact form (Email or WhatsApp: +234 916 591 3234).`;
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
