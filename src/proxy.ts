import { type NextRequest, NextResponse } from "next/server";
import { DOMAINS } from "@/infra/config/site.config";

const ALLOWED_ORIGINS = new Set([
	DOMAINS.canonical,
	`https://www.${DOMAINS.canonical.replace("https://", "")}`,
	DOMAINS.vercel,
]);

const FORBIDDEN_HEADERS = [
	"x-middleware-subrequest",
	"x-middleware-invoke",
	"x-middleware-prefetch",
] as const;

const IS_DEV = process.env.NODE_ENV === "development";

// Pre-computed CSP header string (zero per-request allocation, allows Next.js hydration,
// Framer Motion / Tailwind inline styles, Three.js WebGL, and Vercel Analytics/Speed Insights)
const CSP_HEADER = [
	"default-src 'self'",
	`script-src 'self' 'unsafe-inline'${IS_DEV ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob: https://i.scdn.co https://*.scdn.co",
	"font-src 'self' data:",
	"connect-src 'self' https://*.vercel-insights.com https://vitals.vercel-analytics.com",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
	...(IS_DEV ? [] : ["upgrade-insecure-requests"]),
].join("; ");

function isOriginAllowed(origin: string | null): boolean {
	if (!origin) return false;
	if (ALLOWED_ORIGINS.has(origin)) return true;
	return IS_DEV && /^https?:\/\/localhost(:\d+)?$/.test(origin);
}

function applyCorsHeaders(response: NextResponse, origin: string) {
	response.headers.set("Access-Control-Allow-Origin", origin);
	response.headers.set("Access-Control-Allow-Credentials", "true");
	response.headers.set(
		"Access-Control-Allow-Headers",
		"Content-Type, Authorization, X-Requested-With",
	);
	response.headers.set(
		"Access-Control-Allow-Methods",
		"GET, POST, PUT, DELETE, OPTIONS",
	);
	response.headers.set("Vary", "Origin");
}

export function proxy(req: NextRequest) {
	for (const header of FORBIDDEN_HEADERS) {
		if (req.headers.has(header)) {
			return new NextResponse("Bad Request", { status: 400 });
		}
	}

	const { pathname } = req.nextUrl;
	const origin = req.headers.get("origin");
	const allowed = isOriginAllowed(origin);

	// API CORS handling
	if (pathname.startsWith("/api")) {
		if (req.method === "OPTIONS") {
			const res = new NextResponse(null, { status: 204 });
			if (allowed && origin) {
				applyCorsHeaders(res, origin);
				res.headers.set("Access-Control-Max-Age", "86400");
			}
			return res;
		}

		const res = NextResponse.next();
		if (allowed && origin) {
			applyCorsHeaders(res, origin);
		}
		res.headers.set("X-Content-Type-Options", "nosniff");
		return res;
	}

	// Document security headers (fast, zero dynamic nonce overhead so / stays Edge-cacheable)
	const response = NextResponse.next();
	response.headers.set("Content-Security-Policy", CSP_HEADER);
	response.headers.set("X-Frame-Options", "DENY");
	response.headers.set("X-Content-Type-Options", "nosniff");
	response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
	response.headers.set("X-Permitted-Cross-Domain-Policies", "none");
	response.headers.set("X-DNS-Prefetch-Control", "on");
	response.headers.set(
		"Permissions-Policy",
		"camera=(), microphone=(), geolocation=()",
	);
	if (!IS_DEV) {
		response.headers.set(
			"Strict-Transport-Security",
			"max-age=31536000; includeSubDomains; preload",
		);
	}

	return response;
}

export const config = {
	matcher: [
		// Skip static assets, crawler files, and Vercel edge telemetry endpoints
		"/((?!_next/static|_next/image|_vercel/|favicon.ico|robots.txt|sitemap.xml|llms.txt|manifest.webmanifest|og-image.png|projects/).*)",
	],
};
