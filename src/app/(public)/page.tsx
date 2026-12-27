// Server Component — no "use client" directive

import { headers } from "next/headers";
import { PortfolioExperience } from "@/components/layout/portfolio-experience";
import { Projects } from "@/data/projects";
import { DOMAINS, OWNER_INFO, SOCIAL_LINKS } from "@/lib/constants";

const structuredDataGraph = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "ProfilePage",
			"@id": `${DOMAINS.canonical}/#profilepage`,
			url: DOMAINS.canonical,
			name: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
			dateModified: "2026-12-27",
			mainEntity: { "@id": `${DOMAINS.canonical}/#person` },
		},
		{
			"@type": "WebSite",
			"@id": `${DOMAINS.canonical}/#website`,
			url: DOMAINS.canonical,
			name: OWNER_INFO.name,
			description:
				"Full-Stack Software Engineer building Go Infrastructure-as-Code systems, reliable APIs, and sharp web & native mobile products.",
			author: { "@id": `${DOMAINS.canonical}/#person` },
		},
		{
			"@type": "Person",
			"@id": `${DOMAINS.canonical}/#person`,
			name: OWNER_INFO.name,
			alternateName: [OWNER_INFO.shortName, OWNER_INFO.brand],
			jobTitle: OWNER_INFO.title,
			description:
				"Full-Stack Software Engineer based in Lagos building Go Infrastructure-as-Code systems, reliable backend APIs, PostgreSQL databases, and fast web & native mobile applications.",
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
				"Rust",
				"Swift",
				"Kotlin",
				"Three.js",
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

export default async function HomePage() {
	const headersList = await headers();
	const nonce = headersList.get("x-nonce") || undefined;

	return (
		<>
			<script
				type="application/ld+json"
				nonce={nonce}
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Structured data JSON-LD
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(structuredDataGraph),
				}}
			/>
			<PortfolioExperience />
		</>
	);
}
