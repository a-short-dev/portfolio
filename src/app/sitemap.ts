import type { MetadataRoute } from "next";
import { DOMAINS } from "@/infra/config/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
	const now = new Date();

	return [
		{
			url: DOMAINS.canonical,
			lastModified: now,
			changeFrequency: "weekly",
			priority: 1,
		},
		{
			url: `${DOMAINS.canonical}/invoices`,
			lastModified: now,
			changeFrequency: "monthly",
			priority: 0.9,
		},
	];
}
