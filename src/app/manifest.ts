import type { MetadataRoute } from "next";
import { OWNER_INFO } from "@/infra/config/site.config";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: `${OWNER_INFO.name} — ${OWNER_INFO.title}`,
		short_name: OWNER_INFO.shortName,
		description:
			"Full-Stack Software Engineer based in Lagos building Go Infrastructure-as-Code systems, reliable APIs, and sharp web & native mobile products.",
		start_url: "/",
		display: "standalone",
		background_color: "#08080a",
		theme_color: "#08080a",
		icons: [
			{
				src: "/favicon.ico",
				sizes: "any",
				type: "image/x-icon",
			},
		],
	};
}
