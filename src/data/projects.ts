// Pure data — no framework dependencies, safe to import from server components.

export type ProjectDomain = "web" | "systems";

export interface ProjectCaseStudy {
	readonly slug: string;
	readonly title: string;
	readonly shortTitle: string;
	readonly monogram: string;
	readonly domain: ProjectDomain;
	readonly category: string;
	readonly year: string;
	readonly role: string;
	readonly oneLiner: string;
	readonly problem: string;
	readonly solution: string;
	readonly infrastructureHighlights: readonly string[];
	readonly techStack: readonly string[];
	readonly url: string | null;
	readonly urlLabel: string;
	readonly img: string | null;
	readonly schematic?: "publishing" | "saas" | "iac";
}

export const Projects: readonly ProjectCaseStudy[] = [
	{
		slug: "openpaas",
		title: "OpenPaaS",
		shortTitle: "OpenPaaS",
		monogram: "OP",
		domain: "systems",
		category: "Infrastructure & DevOps Tooling",
		year: "2026",
		role: "Systems & Backend Engineer",
		oneLiner: "Go-powered deployment automation and server management engine.",
		problem:
			"Managing deployments across raw Linux servers often relies on fragile manual scripts that break under updates or drop live user connections.",
		solution:
			"Engineered an Infrastructure-as-Code deployment engine in Go with automatic runtime detection (Node.js, Next.js, PHP), fast under-20-second builds, and zero-downtime traffic switching.",
		infrastructureHighlights: [
			"Go control engine and lightweight node agent running automated health checks and state reconciliation.",
			"OpenResty (Nginx + Lua) and Redis dynamic routing that keeps WebSockets and streaming connections alive during updates.",
			"Isolated container sandboxes (Docker/Podman), WireGuard private networking, and managed Postgres/Redis setup.",
		],
		techStack: [
			"Go",
			"TypeScript",
			"OpenResty (Lua)",
			"Docker / Podman",
			"WireGuard",
			"PostgreSQL",
			"Redis",
		],
		url: null,
		urlLabel: "Personal Engineering Project",
		img: null,
		schematic: "iac",
	},
	{
		slug: "doings",
		title: "Doings",
		shortTitle: "Doings",
		monogram: "DG",
		domain: "web",
		category: "Consumer Web Application",
		year: "2026",
		role: "Full-Stack Engineer",
		oneLiner: "Mobile-first wishlist and direct peer-to-peer gifting app.",
		problem:
			"Users needed a single clean link they could share on WhatsApp or Instagram for birthdays and celebrations without confusing checkout steps.",
		solution:
			"Built a responsive Next.js 16 and React 19 application (originally launched as Dear Santa) with fast wishlist creation, link sharing, and contribution tracking.",
		infrastructureHighlights: [
			"PostgreSQL row-level security (RLS) and cursor-paginated queries managed through Prisma 7.",
			"AES-256-GCM field encryption and idempotent ledger records for payment tracking integrity.",
			"Rate-limited API routes, structured error logging, and a clean accessible design system.",
		],
		techStack: [
			"Next.js 16",
			"React 19",
			"TypeScript",
			"Prisma 7",
			"PostgreSQL",
			"Better Auth",
		],
		url: "https://usedoings.com",
		urlLabel: "Visit Doings",
		img: "/projects/doings.png",
	},
	{
		slug: "businessfront-techpoint",
		title: "Businessfront / Techpoint Africa",
		shortTitle: "Techpoint Africa",
		monogram: "TP",
		domain: "systems",
		category: "Media & Publishing Systems",
		year: "2025",
		role: "Full-Stack PHP Developer (6 mos.) & Freelance Contractor",
		oneLiner:
			"Custom WordPress plugins and high-traffic publishing integrations.",
		problem:
			"High-volume newsrooms require custom editorial tools and external integrations that stay reliable during heavy readership spikes.",
		solution:
			"Worked for six months as a Full-Stack PHP Developer and continued as a freelance contractor, building custom WordPress/PHP plugins and backend integrations.",
		infrastructureHighlights: [
			"Memory-efficient PHP plugin architecture tuned for high-traffic media pages.",
			"Clean separation between editorial tools, caching layers, and third-party APIs.",
			"Reliable feature updates and ongoing maintenance without disrupting live publishing.",
		],
		techStack: ["PHP", "WordPress", "MySQL", "REST APIs", "Linux", "Nginx"],
		url: "https://businessfront.com",
		urlLabel: "Visit Businessfront",
		img: null,
		schematic: "publishing",
	},
	{
		slug: "agbafomate",
		title: "Agbafomate",
		shortTitle: "Agbafomate",
		monogram: "AG",
		domain: "web",
		category: "Business Operations Software",
		year: "2025",
		role: "Full-Stack Engineer",
		oneLiner: "Order tracking and billing software for laundry businesses.",
		problem:
			"Service businesses relying on paper receipts and scattered chats often lose track of customer orders, pricing, and staff handoffs.",
		solution:
			"Built a multi-tenant web platform for order intake, automated status updates, subscription billing, and role-based staff permissions.",
		infrastructureHighlights: [
			"Tenant-isolated PostgreSQL database design with role-based access control.",
			"Automated order lifecycle tracking and AI-assisted customer communication.",
			"Responsive dashboard built to work smoothly on shop tablets and mobile phones.",
		],
		techStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "AI"],
		url: "https://laundry-saas.vercel.app/",
		urlLabel: "Visit Agbafomate",
		img: null,
		schematic: "saas",
	},
	{
		slug: "flexiti",
		title: "Flexiti",
		shortTitle: "Flexiti",
		monogram: "FX",
		domain: "web",
		category: "Consumer Finance",
		year: "2025",
		role: "Full-Stack Engineer",
		oneLiner: "Loan application and repayment platform for a Lagos lender.",
		problem:
			"Borrowers needed a clear, trustworthy application flow on mobile, while operations staff needed structured review and compliance records.",
		solution:
			"Developed the customer-facing web application and backend data workflows using Next.js, Prisma, and PostgreSQL.",
		infrastructureHighlights: [
			"Multi-step loan intake backed by strict server-side schema validation.",
			"Relational PostgreSQL schema tracking loan statuses, schedules, and audit history.",
			"Fast server-rendered pages tuned for mobile network conditions.",
		],
		techStack: [
			"Next.js",
			"TypeScript",
			"Prisma",
			"PostgreSQL",
			"Tailwind CSS",
		],
		url: "https://flexiti.com.ng",
		urlLabel: "Visit Flexiti",
		img: "/projects/flexiti.webp",
	},
	{
		slug: "oyo-ncc-systems",
		title: "Oyo State Crime Alert & NCC Tracking",
		shortTitle: "Oyo Alert & NCC",
		monogram: "NC",
		domain: "systems",
		category: "Public Safety & Telecom Systems",
		year: "2024",
		role: "Backend & Systems Engineer",
		oneLiner:
			"State security reporting dashboard and fast telecom lookup pipeline.",
		problem:
			"Public safety teams and telecom verification workflows require fast, auditable data lookups and steady uptime under heavy load.",
		solution:
			"Built the Laravel/MySQL incident management backend and React dashboard for Oyo State Crime Alert, plus Python-based real-time lookup services for NCC Tracking.",
		infrastructureHighlights: [
			"High-throughput Python data processing pipeline optimized for low-latency lookups.",
			"Role-gated incident management dashboard with complete audit trails.",
			"Indexed database queries engineered to handle large operational datasets.",
		],
		techStack: ["PHP", "Laravel", "Python", "MySQL", "React"],
		url: null,
		urlLabel: "Internal Client System",
		img: "/projects/oyo-crime.webp",
	},
	{
		slug: "magic-media",
		title: "Magic Media Studios",
		shortTitle: "Magic Media",
		monogram: "MM",
		domain: "web",
		category: "Interactive Web & Portal",
		year: "2026",
		role: "Full-Stack & Frontend Engineer",
		oneLiner:
			"Interactive 3D showcase and private production portal for a film studio.",
		problem:
			"A Lagos production studio needed an engaging showcase that felt distinct on desktop while remaining fast and responsive on everyday phones.",
		solution:
			"Built a Three.js WebGL backdrop, scroll-linked gallery, opt-in Web Audio sound effects, and an authenticated production management portal.",
		infrastructureHighlights: [
			"Custom WebGL shaders with an automatic framerate watchdog and CSS fallback.",
			"Strict security headers, Better Auth login sessions, and server-validated inquiry routes.",
			"Zero-dependency Web Audio effects (off by default) with full reduced-motion support.",
		],
		techStack: [
			"Next.js 16",
			"Three.js",
			"GSAP",
			"TypeScript",
			"Better Auth",
			"PostgreSQL",
		],
		url: "https://magic-mediatv.vercel.app/",
		urlLabel: "Visit Magic Media",
		img: "/projects/magic-media.webp",
	},
];

export type StackAreaId = "backend" | "data" | "frontend" | "infra" | "ai";

export interface StackArea {
	readonly id: StackAreaId;
	readonly index: string;
	readonly label: string;
	readonly summary: string;
	readonly proof: string;
	readonly proofSlugs: readonly string[];
	readonly tools: readonly string[];
}

export const STACK_AREAS: readonly StackArea[] = [
	{
		id: "backend",
		index: "01",
		label: "Backend & APIs",
		summary:
			"My core strength—building reliable Go services, type-safe REST and streaming APIs, custom PHP/WordPress plugins, strict input validation, and clean server logic teams can maintain with confidence.",
		proof: "Applied across OpenPaaS, Doings, Techpoint Africa & NCC Tracking.",
		proofSlugs: ["openpaas", "doings", "businessfront-techpoint"],
		tools: [
			"Go",
			"Node.js",
			"NestJS",
			"TypeScript",
			"Python",
			"PHP / Laravel",
			"WordPress Plugins",
			"Rust",
		],
	},
	{
		id: "data",
		index: "02",
		label: "Data & Security",
		summary:
			"Well-indexed relational schemas, PostgreSQL row-level security, cursor pagination, Redis caching, and AES-256-GCM encryption to protect sensitive user and business data.",
		proof: "Applied across Doings, Flexiti & Oyo State Crime Alert.",
		proofSlugs: ["doings", "flexiti", "oyo-ncc-systems"],
		tools: [
			"PostgreSQL",
			"Prisma",
			"MySQL",
			"Upstash Redis",
			"Better Auth",
			"AES-256",
		],
	},
	{
		id: "frontend",
		index: "03",
		label: "Web, Mobile & WordPress",
		summary:
			"Responsive web apps, custom WordPress CMS builds and performance tuning, plus native Swift (iOS) and Kotlin (Android) interfaces—kept fast, clear, and accessible.",
		proof:
			"Applied across Doings, Techpoint Africa, Magic Media Studios & mobile apps.",
		proofSlugs: ["doings", "businessfront-techpoint", "magic-media"],
		tools: [
			"React 19",
			"Next.js 16",
			"Tailwind CSS",
			"WordPress (CMS & Themes)",
			"Framer Motion",
			"Swift / Kotlin",
		],
	},
	{
		id: "infra",
		index: "04",
		label: "Cloud & Infrastructure",
		summary:
			"Practical infrastructure engineering: Go automation tooling, OpenResty (Nginx + Lua) routing, Docker/Podman containers, WireGuard networking, Linux servers, AWS, and CI/CD.",
		proof: "Applied across OpenPaaS and production client deployments.",
		proofSlugs: ["openpaas", "agbafomate"],
		tools: [
			"Go (IaC)",
			"OpenResty / Lua",
			"Docker / Podman",
			"WireGuard",
			"Linux / Nginx",
			"AWS",
			"GitHub Actions",
		],
	},
	{
		id: "ai",
		index: "05",
		label: "AI & Automation",
		summary:
			"Building practical AI systems, tool-calling agents, and business automations with both custom code and no-code platforms—connecting LLM APIs, webhooks, and structured workflows directly to real operations.",
		proof:
			"Applied across Agbafomate customer automation, portfolio AI assistant & internal workflow pipelines.",
		proofSlugs: ["agbafomate"],
		tools: [
			"LLM APIs & Agents",
			"RAG & Structured Outputs",
			"n8n",
			"Make",
			"Zapier",
			"Webhooks & Cron Jobs",
			"OpenRouter / AI SDK",
		],
	},
];

export interface ExperienceItem {
	readonly index: string;
	readonly period: string;
	readonly role: string;
	readonly org: string;
	readonly outcome: string;
	readonly focus: readonly string[];
	readonly url?: string;
}

export const EXPERIENCE_HIGHLIGHTS: readonly ExperienceItem[] = [
	{
		index: "01",
		period: "2024 – 2025",
		role: "Full-Stack PHP Developer (6 mos.) & Freelance Contractor",
		org: "Businessfront (Techpoint Africa)",
		outcome:
			"Built custom WordPress plugins, PHP backend integrations, CMS performance improvements, and editorial workflows for high-traffic publications.",
		focus: ["WordPress", "PHP", "MySQL", "Edge Caching"],
		url: "https://businessfront.com",
	},
	{
		index: "02",
		period: "2023 – Present",
		role: "Full-Stack, Mobile & AI Automation Engineer",
		org: "Client & Product Engineering",
		outcome:
			"Delivered end-to-end web, finance, business operations, and AI-assisted applications including Doings, Flexiti, Agbafomate, and Magic Media—plus code and no-code workflow automations.",
		focus: ["Next.js", "PostgreSQL", "Swift / Kotlin", "n8n & LLM APIs"],
	},
	{
		index: "03",
		period: "2023 – 2026",
		role: "Backend & Systems Engineer",
		org: "Infrastructure, Telecom & Public Safety",
		outcome:
			"Built the Oyo State Crime Alert backend, real-time Python lookup pipelines for NCC Tracking, and Go deployment automation tooling.",
		focus: ["Go (IaC)", "Python", "Laravel", "OpenResty / Docker"],
	},
];
