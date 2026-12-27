import type { MetadataRoute } from "next";
import { DOMAINS } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
	const now = new Date();

	return [
		{
			url: DOMAINS.canonical,
			lastModified: now,
			changeFrequency: "weekly",
			priority: 1,
		},
	];
}
