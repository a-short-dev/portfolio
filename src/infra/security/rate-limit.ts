import type { NextRequest } from "next/server";
import { kvStore } from "@/infra/kv/kv.client";

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const DEFAULT_MAX_REQUESTS = 12;

export function getClientIp(request: NextRequest): string {
	const forwarded = request.headers.get("x-forwarded-for");
	const realIp = request.headers.get("x-real-ip");
	const remoteAddr = request.headers.get("remote-addr");

	if (forwarded) return forwarded.split(",")[0].trim();
	if (realIp) return realIp;
	if (remoteAddr) return remoteAddr;
	return "unknown";
}

export async function isRateLimited(
	clientIp: string,
	actionKey = "chat",
	limit = DEFAULT_MAX_REQUESTS,
	windowMs = DEFAULT_RATE_LIMIT_WINDOW_MS,
): Promise<boolean> {
	if (!kvStore.isConfigured) return false;

	const key = `rate_limit:${actionKey}:${clientIp}`;
	try {
		const count = await kvStore.incr(key);
		if (count === null) return false;
		if (count === 1) {
			await kvStore.expire(key, Math.ceil(windowMs / 1000));
		}
		return count > limit;
	} catch (error) {
		console.error(`Rate limiting error for key ${key}:`, error);
		return false;
	}
}
