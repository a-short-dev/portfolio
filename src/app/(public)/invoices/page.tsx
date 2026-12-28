import type { Metadata } from "next";
import { InvoiceWorkspace } from "@/features/invoices/components/invoice-workspace";
import { DOMAINS, OWNER_INFO } from "@/infra/config/site.config";

export const metadata: Metadata = {
	title: "Free Invoice & Receipt Maker for Nigerian Tech Freelancers",
	description:
		"Create clean, print-ready PDF invoices and payment receipts tailored for Nigerian developers, designers, marketers, freelancers, and agencies. Supports NGN/USD/GBP/EUR payout rails, VAT 7.5%, 0% export tax, WHT 5%/10%, deposits, and WhatsApp sharing with zero login.",
	keywords: [
		"Nigeria invoice generator",
		"free receipt maker Nigeria",
		"Nigerian developer invoice template",
		"WHT invoice calculator Nigeria",
		"VAT 7.5 invoice generator",
		"NGN USD freelance invoice",
		"NUBAN invoice maker",
		"tech freelancer receipt Nigeria",
		"Grey Raenest USD invoice",
	],
	alternates: {
		canonical: `${DOMAINS.canonical}/invoices`,
	},
	openGraph: {
		type: "website",
		url: `${DOMAINS.canonical}/invoices`,
		title: "Free Invoice & Receipt Maker for Nigerian Tech Freelancers",
		description:
			"Login-free, mobile-first invoice and receipt generator built for Nigerian developers, designers, creators, and teams billing local and foreign clients.",
		siteName: OWNER_INFO.name,
	},
};

const webAppStructuredData = {
	"@context": "https://schema.org",
	"@type": "WebApplication",
	name: "Nigerian Tech Invoice & Receipt Maker",
	url: `${DOMAINS.canonical}/invoices`,
	applicationCategory: "BusinessApplication",
	operatingSystem: "Web, iOS, Android",
	offers: {
		"@type": "Offer",
		price: "0",
		priceCurrency: "NGN",
	},
	description:
		"Free, private, browser-based invoice and payment receipt generator built for Nigerian developers, UI/UX designers, marketers, freelancers, subcontractors, and agencies. Includes NGN/USD/GBP/EUR payout rails, VAT 7.5%, 0% Export VAT, WHT 5%/10%, milestone deposits, WhatsApp summary sharing, and A4 PDF export.",
	author: {
		"@type": "Person",
		name: OWNER_INFO.name,
		url: DOMAINS.canonical,
	},
};

export default function InvoicesPage() {
	return (
		<>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Structured data JSON-LD
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(webAppStructuredData),
				}}
			/>
			<InvoiceWorkspace />
		</>
	);
}
