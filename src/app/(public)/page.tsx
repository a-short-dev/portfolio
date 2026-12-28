// Server Component — statically prerendered for Edge CDN speed

import { PortfolioExperience } from "@/features/portfolio/components/portfolio-experience";
import { Projects } from "@/features/portfolio/portfolio.data";
import { DOMAINS, OWNER_INFO, SOCIAL_LINKS } from "@/infra/config/site.config";

const structuredDataGraph = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "ProfilePage",
			"@id": `${DOMAINS.canonical}/#profilepage`,
			url: DOMAINS.canonical,
			name: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
			dateModified: "2026-12-28",
			mainEntity: { "@id": `${DOMAINS.canonical}/#person` },
		},
		{
			"@type": "WebSite",
			"@id": `${DOMAINS.canonical}/#website`,
			url: DOMAINS.canonical,
			name: OWNER_INFO.name,
			description:
				"Full-Stack Software Engineer building Go Infrastructure-as-Code systems, reliable APIs, WordPress & web/mobile products, and practical AI automations.",
			author: { "@id": `${DOMAINS.canonical}/#person` },
		},
		{
			"@type": "Person",
			"@id": `${DOMAINS.canonical}/#person`,
			name: OWNER_INFO.name,
			alternateName: [OWNER_INFO.shortName, OWNER_INFO.brand],
			jobTitle: OWNER_INFO.title,
			description:
				"Full-Stack Software Engineer based in Lagos building Go Infrastructure-as-Code systems, reliable backend APIs, PostgreSQL databases, WordPress plugins, AI workflow automations (code & no-code), and fast web & native mobile applications.",
			url: DOMAINS.canonical,
			image: `${DOMAINS.canonical}/og-image.png`,
			email: `mailto:${OWNER_INFO.email}`,
			sameAs: [
				SOCIAL_LINKS.github,
				SOCIAL_LINKS.linkedin,
				SOCIAL_LINKS.twitter,
				SOCIAL_LINKS.substack,
			],
			knowsAbout: [
				"Go",
				"Infrastructure as Code",
				"TypeScript",
				"React",
				"Next.js",
				"Node.js",
				"NestJS",
				"PostgreSQL",
				"Python",
				"PHP",
				"Laravel",
				"WordPress",
				"AI Systems & Automation",
				"n8n",
				"Make",
				"Zapier",
				"Rust",
				"Swift",
				"Kotlin",
				"Docker",
				"Podman",
				"OpenResty",
				"WireGuard",
				"AWS",
			],
			address: {
				"@type": "PostalAddress",
				addressLocality: "Lagos",
				addressCountry: "NG",
			},
		},
		{
			"@type": "ItemList",
			"@id": `${DOMAINS.canonical}/#projects`,
			name: "Selected Software & Infrastructure Systems",
			itemListElement: Projects.map((project, index) => ({
				"@type": "ListItem",
				position: index + 1,
				item: {
					"@type": "SoftwareApplication",
					name: project.title,
					description: project.oneLiner,
					applicationCategory: project.category,
					operatingSystem: "Web, Linux",
					url: project.url ?? `${DOMAINS.canonical}/?project=${project.slug}`,
					author: { "@id": `${DOMAINS.canonical}/#person` },
				},
			})),
		},
	],
};

export default function HomePage() {
	return (
		<>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Structured data JSON-LD
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(structuredDataGraph),
				}}
			/>
			<PortfolioExperience />
		</>
	);
}
