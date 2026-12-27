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
		category: "Cloud & Infrastructure as Code",
		year: "2026",
		role: "Systems & Infrastructure Engineer",
		oneLiner:
			"declarative IaC cloud control plane, Go orchestrator & edge proxy",
		problem:
			"Teams either get locked into expensive managed PaaS clouds or spend months maintaining fragile hand-rolled servers and imperative scripts that drift over time.",
		solution:
			"Built a lean, cloud-agnostic Infrastructure-as-Code control plane with a Go reconciliation engine, auto-detecting sub-20s buildpacks (Node.js, Next.js, PHP), and instant zero-downtime edge routing.",
		infrastructureHighlights: [
			"Go control engine & lightweight node agent running continuous plan → diff → reconcile loops",
			"OpenResty (Nginx + Lua) edge gateway with O(1) Redis route resolution preserving live WebSockets & SSE",
			"Sandboxed runtimes (Podman/Docker, gVisor/Firecracker-ready interface), WireGuard VPN mesh & managed Postgres/Redis",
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
		urlLabel: "In Active Development",
		img: null,
		schematic: "iac",
	},
	{
		slug: "doings",
		title: "Doings",
		shortTitle: "Doings",
		monogram: "DG",
		domain: "web",
		category: "Consumer Platform",
		year: "2026",
		role: "Full-Stack & Systems Engineer",
		oneLiner: "zero-custody wishlist & peer-to-peer gifting platform",
		problem:
			"People wanted one clean link they could drop in WhatsApp or Instagram Stories for birthdays and holidays without confusing checkout steps or middleman delays.",
		solution:
			"Built a fast, mobile-first Next.js 16 and React 19 platform (originally launched as Dear Santa) with instant wishlist creation, one-tap sharing, and direct contribution tracking.",
		infrastructureHighlights: [
			"PostgreSQL row-level security (RLS) and cursor-paginated queries via Prisma 7",
			"AES-256-GCM field encryption and idempotent double-entry ledger records",
			"Rate-limited APIs, structured error logging, and custom design-system tokens",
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
		category: "Media Infrastructure",
		year: "2025",
		role: "Full-Stack PHP Developer → Technical Partner",
		oneLiner: "high-traffic media plugins & publishing backend",
		problem:
			"High-volume newsrooms need custom editorial tools and third-party integrations that stay fast during traffic spikes.",
		solution:
			"Served 6 months as Full-Stack PHP Developer and continued as an active technical partner—building custom WordPress/PHP plugins and reliable backend integrations.",
		infrastructureHighlights: [
			"Memory-conscious PHP plugin architecture built for high-concurrency readership",
			"Clean separation between editorial workflows, caching layers, and external APIs",
			"Ongoing production maintenance and zero-downtime feature rollouts",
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
		category: "Multi-Tenant SaaS",
		year: "2025",
		role: "Full-Stack Engineer",
		oneLiner: "multi-tenant AI laundry & dry-cleaning SaaS",
		problem:
			"Local laundry operators relied on paper tickets and scattered WhatsApp chats, losing track of orders, pricing tiers, and repeat customers.",
		solution:
			"Built a multi-tenant web platform with order intake, automated status updates, subscription billing, and role-based staff access.",
		infrastructureHighlights: [
			"Tenant-isolated PostgreSQL data model with role-based access control",
			"Automated order lifecycle tracking and AI-assisted customer workflows",
			"Responsive operator dashboard tuned for tablets and phones",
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
		oneLiner: "licensed consumer & business lending platform in Lagos",
		problem:
			"Borrowers needed a clear, trustworthy application flow on mobile while operations teams needed structured review and compliance records.",
		solution:
			"Built the customer-facing web application and backend data workflows with Next.js, Prisma, and PostgreSQL.",
		infrastructureHighlights: [
			"Validated multi-step loan intake with strict server-side schema checks",
			"Relational PostgreSQL schema for loan states, schedules, and audit history",
			"Fast server-rendered pages tuned for Nigerian mobile networks",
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
		category: "Public Safety & Telecom",
		year: "2024",
		role: "Backend & Systems Engineer",
		oneLiner: "state security dashboard & real-time telecom lookup pipeline",
		problem:
			"Security responders and telecom verification workflows require fast, auditable lookups and reliable uptime under heavy data throughput.",
		solution:
			"Engineered the Laravel/MySQL incident management backend and React dashboard for Oyo State Crime Alert, alongside Python-based real-time lookup pipelines for NCC Tracking.",
		infrastructureHighlights: [
			"High-throughput Python data processing pipeline optimized for low-latency lookups",
			"Role-gated incident management dashboard with full audit trails",
			"Hardened database indexing and query optimization for large datasets",
		],
		techStack: ["PHP", "Laravel", "Python", "MySQL", "React"],
		url: null,
		urlLabel: "Internal System",
		img: "/projects/oyo-crime.webp",
	},
	{
		slug: "magic-media",
		title: "Magic Media Studios",
		shortTitle: "Magic Media",
		monogram: "MM",
		domain: "web",
		category: "Interactive Studio & Portal",
		year: "2026",
		role: "Frontend, 3D & Full-Stack Engineer",
		oneLiner: "interactive 3D WebGL film studio showcase & production portal",
		problem:
			"A Lagos film studio needed a site that felt cinematic without slowing down on everyday phones or hurting lead conversion.",
		solution:
			"Engineered a custom Three.js GLSL stage, scroll-driven gallery, opt-in Web Audio foley, and an authenticated studio portal.",
		infrastructureHighlights: [
			"Custom GLSL shaders with FPS watchdog and automatic CSS fallback",
			"Strict CSP headers, Better Auth sessions, and server-validated inquiry APIs",
			"Zero-dependency Web Audio synthesizer (off by default) with reduced-motion support",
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

export interface StackArea {
	readonly id: "backend" | "data" | "frontend" | "infra";
	readonly label: string;
	readonly summary: string;
	readonly proof: string;
	readonly tools: readonly string[];
}

export const STACK_AREAS: readonly StackArea[] = [
	{
		id: "backend",
		label: "Backend & APIs",
		summary:
			"My home turf—Go orchestration engines, type-safe REST and streaming APIs, strict validation, rate limiting, and clean domain logic that stays fast under load.",
		proof: "Shipped across OpenPaaS, Doings, Techpoint Africa & NCC Tracking",
		tools: [
			"Go",
			"Node.js",
			"NestJS",
			"TypeScript",
			"Python",
			"PHP / Laravel",
			"Rust",
		],
	},
	{
		id: "data",
		label: "Data & Security",
		summary:
			"Well-indexed relational schemas, PostgreSQL row-level security, cursor pagination, Redis caching, and AES-256-GCM encryption for sensitive records.",
		proof: "Shipped in Doings, Flexiti & Oyo State Crime Alert",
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
		label: "Web & Mobile UI",
		summary:
			"Even as a backend-first engineer, I care deeply about the interface—fast React 19 Server Components, native Swift & Kotlin apps, and smooth GPU-only motion.",
		proof: "Shipped in Doings, Magic Media Studios & native mobile builds",
		tools: [
			"React 19",
			"Next.js 16",
			"Tailwind CSS",
			"Three.js",
			"Framer Motion",
			"Swift / Kotlin",
		],
	},
	{
		id: "infra",
		label: "Cloud & IaC",
		summary:
			"Building Infrastructure as Code from first principles—Go reconcilers, OpenResty (Lua) edge proxies, WireGuard meshes, rootless containers, Linux VPS ops, and CI/CD.",
		proof:
			"Powering OpenPaaS and every production deployment with low overhead",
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
];

export interface ExperienceItem {
	readonly role: string;
	readonly org: string;
	readonly outcome: string;
	readonly url?: string;
}

export const EXPERIENCE_HIGHLIGHTS: readonly ExperienceItem[] = [
	{
		role: "systems & infrastructure engineer",
		org: "@openpaas (iac control plane)",
		outcome:
			"building a declarative Go-powered cloud orchestrator with OpenResty/Redis zero-reload routing, WireGuard networking, and sub-20s builds.",
	},
	{
		role: "full-stack php developer → technical partner",
		org: "@businessfront (techpoint africa)",
		outcome:
			"built custom WordPress/PHP plugins and high-traffic media integrations; retained as ongoing contract partner.",
		url: "https://businessfront.com",
	},
	{
		role: "full-stack & mobile engineer",
		org: "@product & client builds",
		outcome:
			"shipped end-to-end consumer web, fintech, multi-tenant SaaS, and 3D platforms including Doings, Agbafomate, Flexiti, and Magic Media.",
	},
	{
		role: "backend & systems engineer",
		org: "@public safety & telecom",
		outcome:
			"engineered the Oyo State Crime Alert backend/dashboard and real-time Python lookup pipelines for NCC Tracking.",
	},
];
