// Deterministic, zero-latency portfolio briefing fallback when OPENROUTER_API_KEY
// is not configured or upstream LLM providers are temporarily unreachable.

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
