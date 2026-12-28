import { Redis } from "@upstash/redis";

// Minimal vendor-neutral key-value store interface.
// Swap Upstash for Redis, Valkey, or Postgres without touching feature code.
export interface KvStore {
	readonly isConfigured: boolean;
	get<T>(key: string): Promise<T | null>;
	set<T>(key: string, value: T): Promise<void>;
	incr(key: string): Promise<number | null>;
	expire(key: string, seconds: number): Promise<void>;
}

const kvUrl =
	process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const kvToken =
	process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

let cachedClient: Redis | null = null;

function getUpstashClient(): Redis | null {
	if (!kvUrl || !kvToken) return null;
	if (!cachedClient) {
		cachedClient = new Redis({ url: kvUrl, token: kvToken });
	}
	return cachedClient;
}

export const kvStore: KvStore = {
	get isConfigured() {
		return Boolean(kvUrl && kvToken);
	},
	async get<T>(key: string): Promise<T | null> {
		const client = getUpstashClient();
		if (!client) return null;
		return client.get<T>(key);
	},
	async set<T>(key: string, value: T): Promise<void> {
		const client = getUpstashClient();
		if (!client) return;
		await client.set(key, value);
	},
	async incr(key: string): Promise<number | null> {
		const client = getUpstashClient();
		if (!client) return null;
		return client.incr(key);
	},
	async expire(key: string, seconds: number): Promise<void> {
		const client = getUpstashClient();
		if (!client) return;
		await client.expire(key, seconds);
	},
};
