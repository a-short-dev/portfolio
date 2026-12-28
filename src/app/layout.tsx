import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { DOMAINS, OWNER_INFO } from "@/infra/config/site.config";
import "./globals.css";

const sansFont = localFont({
	src: "./fonts/bricolage-grotesque.woff2",
	variable: "--font-sans",
	weight: "400 700",
	display: "swap",
});

const monoFont = localFont({
	src: [
		{ path: "./fonts/ibm-plex-mono-400.woff2", weight: "400" },
		{ path: "./fonts/ibm-plex-mono-500.woff2", weight: "500" },
		{ path: "./fonts/ibm-plex-mono-600.woff2", weight: "600" },
	],
	variable: "--font-mono",
	display: "swap",
});

export const viewport: Viewport = {
	themeColor: "#08080a",
	width: "device-width",
	initialScale: 1,
};

export const metadata: Metadata = {
	metadataBase: new URL(DOMAINS.canonical),
	title: {
		default: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
		template: `%s · ${OWNER_INFO.name}`,
	},
	description:
		"Full-Stack Software Engineer based in Lagos building reliable backend systems, WordPress & web/mobile products, and practical AI automations.",
	keywords: [
		OWNER_INFO.name,
		OWNER_INFO.brand,
		"Full-Stack Software Engineer",
		"Backend Engineer",
		"Infrastructure as Code",
		"Go Developer",
		"WordPress Developer",
		"PHP Developer",
		"AI Automation Engineer",
		"n8n",
		"Mobile Engineer",
		"Next.js",
		"React",
		"TypeScript",
		"Swift",
		"Kotlin",
		"Node.js",
		"PostgreSQL",
		"Cloud Infrastructure",
	],
	authors: [{ name: OWNER_INFO.name, url: DOMAINS.canonical }],
	creator: OWNER_INFO.name,
	publisher: OWNER_INFO.name,
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-video-preview": -1,
			"max-image-preview": "large",
			"max-snippet": -1,
		},
	},
	openGraph: {
		type: "website",
		locale: "en_US",
		url: DOMAINS.canonical,
		siteName: OWNER_INFO.name,
		title: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
		description:
			"Full-Stack Software Engineer building reliable backend systems, web apps, and native mobile software.",
		images: [
			{
				url: "/og-image.png",
				width: 1200,
				height: 630,
				alt: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
		description:
			"Full-Stack Software Engineer building fast interfaces and calm backend infrastructure.",
		creator: `@${OWNER_INFO.brand}`,
		images: ["/og-image.png"],
	},
	alternates: {
		canonical: DOMAINS.canonical,
		types: {
			"text/plain": `${DOMAINS.canonical}/llms.txt`,
		},
	},
	category: "technology",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	const isVercel = process.env.VERCEL === "1";

	return (
		<html
			lang="en"
			data-scroll-behavior="smooth"
			className={`${sansFont.variable} ${monoFont.variable} dark scroll-smooth antialiased`}
		>
			<body className="min-h-dvh bg-[var(--bg)] font-sans text-[var(--ink)] selection:bg-[var(--gold)] selection:text-[var(--gold-fg)]">
				{children}
				<Toaster
					position="bottom-right"
					theme="dark"
					toastOptions={{
						style: {
							background: "#101115",
							border: "1px solid rgba(255,255,255,0.12)",
							color: "#f4f3ef",
						},
					}}
				/>
				{isVercel ? (
					<>
						<Analytics />
						<SpeedInsights />
					</>
				) : null}
			</body>
		</html>
	);
}
