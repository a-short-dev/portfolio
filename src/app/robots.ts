import type { MetadataRoute } from "next";
import { DOMAINS } from "@/infra/config/site.config";

const DISALLOW = ["/api/", "/login", "/get-token", "/dev", "/client"];

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: "*",
				allow: ["/", "/invoices", "/llms.txt"],
				disallow: DISALLOW,
			},
			// AI Search & Agent Crawlers — explicitly welcome on public portfolio & llms.txt
			{
				userAgent: [
					"GPTBot",
					"OAI-SearchBot",
					"ChatGPT-User",
					"ClaudeBot",
					"Claude-Web",
					"Anthropic-AI",
					"Google-Extended",
					"PerplexityBot",
					"Applebot-Extended",
				],
				allow: ["/", "/invoices", "/llms.txt"],
				disallow: DISALLOW,
			},
		],
		sitemap: `${DOMAINS.canonical}/sitemap.xml`,
		host: DOMAINS.canonical,
	};
}
