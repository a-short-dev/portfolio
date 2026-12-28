import { OpenRouter } from "@openrouter/agent";
import { DOMAINS } from "@/infra/config/site.config";

// Minimal vendor-neutral LLM streaming interface.
// Swap OpenRouter for OpenAI, Anthropic, or local Ollama in this single file.
export interface LlmChatTurn {
	readonly role: "user" | "assistant";
	readonly content: string;
}

export interface StreamLlmInput {
	readonly model: string;
	readonly instructions: string;
	readonly message: string;
	readonly history?: readonly LlmChatTurn[];
	readonly firstTokenTimeoutMs?: number;
}

export function isLlmConfigured(): boolean {
	return Boolean(process.env.OPENROUTER_API_KEY);
}

export async function* streamLlmText(
	input: StreamLlmInput,
): AsyncGenerator<string, void, unknown> {
	const apiKey = process.env.OPENROUTER_API_KEY;
	if (!apiKey) {
		throw new Error("LLM provider API key is not configured.");
	}

	const client = new OpenRouter({
		apiKey,
		httpReferer: process.env.NEXT_PUBLIC_SITE_URL || DOMAINS.canonical,
		appTitle: "Oluwaleke Portfolio AI Assistant",
	});

	const modelInput =
		input.history && input.history.length > 0
			? [
					...input.history.map(
						(turn) =>
							`${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`,
					),
					`User: ${input.message}`,
				].join("\n\n")
			: input.message;

	const response = client.callModel({
		model: input.model,
		instructions: input.instructions,
		input: modelInput,
	});

	const iterator = response.getTextStream()[Symbol.asyncIterator]();
	const timeoutMs = input.firstTokenTimeoutMs ?? 20000;

	let nextResult = await Promise.race([
		iterator.next(),
		new Promise<never>((_, reject) =>
			setTimeout(
				() =>
					reject(
						new Error(`Timeout waiting for first token from ${input.model}`),
					),
				timeoutMs,
			),
		),
	]);

	while (!nextResult.done) {
		if (nextResult.value) {
			yield nextResult.value;
		}
		nextResult = await iterator.next();
	}
}
