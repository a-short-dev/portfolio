import { type NextRequest, NextResponse } from "next/server";
import {
	buildInstantBriefingReply,
	constructSystemPrompt,
	getAgentMemory,
	learnFromQuestion,
	MODEL_FALLBACKS,
	routeToModel,
	runInputGuardrails,
} from "@/features/assistant/assistant.dal";
import { chatInputSchema } from "@/features/assistant/assistant.schema";
import { isLlmConfigured, streamLlmText } from "@/infra/llm/llm.provider";
import { getClientIp, isRateLimited } from "@/infra/security/rate-limit";

export const maxDuration = 60;

const SSE_HEADERS = {
	"Content-Type": "text/event-stream",
	"Cache-Control": "no-cache",
	Connection: "keep-alive",
} as const;

function createSingleTextSseResponse(
	content: string,
	startTime: number,
	extraHeaders?: Record<string, string>,
): Response {
	const encoder = new TextEncoder();
	const stream = new ReadableStream({
		start(controller) {
			controller.enqueue(
				encoder.encode(
					`data: ${JSON.stringify({ type: "content", data: { content } })}\n\n`,
				),
			);
			controller.enqueue(
				encoder.encode(
					`data: ${JSON.stringify({
						type: "final_stats",
						data: {
							outputTokens: Math.ceil(content.length / 4),
							responseTime: Date.now() - startTime,
						},
					})}\n\n`,
				),
			);
			controller.close();
		},
	});

	return new Response(stream, {
		headers: { ...SSE_HEADERS, ...extraHeaders },
	});
}

export async function POST(request: NextRequest) {
	const startTime = Date.now();
	const clientIp = getClientIp(request);

	try {
		if (await isRateLimited(clientIp)) {
			return NextResponse.json(
				{
					error: "Too many requests. Please wait a moment before trying again.",
					retryAfter: 60,
				},
				{
					status: 429,
					headers: {
						"Retry-After": "60",
						"X-RateLimit-Limit": "12",
						"X-RateLimit-Window": "60000",
					},
				},
			);
		}

		const body: unknown = await request.json();
		const parsed = chatInputSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: "Invalid request payload" },
				{ status: 400 },
			);
		}

		const { message, history } = parsed.data;
		const ownerSecret = process.env.OWNER_SECRET_KEY;
		const lowerMessage = message.toLowerCase().trim();
		const ownerCookie = request.cookies.get("owner_session")?.value;
		const isOwner = Boolean(ownerSecret && ownerCookie === ownerSecret);

		// Administrative session toggle
		const isAuthCommand =
			lowerMessage.startsWith("/sudo auth ") ||
			lowerMessage.startsWith("/auth ");
		const isLogoutCommand =
			lowerMessage === "/sudo logout" || lowerMessage === "/logout";

		if (isAuthCommand || isLogoutCommand) {
			const parts = message.trim().split(/\s+/);
			const providedKey = parts[2] || parts[1];
			const authSuccess = Boolean(
				isAuthCommand && ownerSecret && providedKey === ownerSecret,
			);

			const statusMessage = isLogoutCommand
				? "Administrative session terminated."
				: authSuccess
					? "Owner authentication successful."
					: "Access denied. Invalid administrative key.";

			const baseResponse = createSingleTextSseResponse(
				statusMessage,
				startTime,
			);
			const nextRes = new NextResponse(baseResponse.body, {
				headers: SSE_HEADERS,
			});

			if (authSuccess && ownerSecret) {
				nextRes.cookies.set("owner_session", ownerSecret, {
					maxAge: 60 * 60 * 24 * 30,
					httpOnly: true,
					secure: process.env.NODE_ENV === "production",
					sameSite: "strict",
					path: "/",
				});
			} else {
				nextRes.cookies.delete("owner_session");
			}
			return nextRes;
		}

		if (!isOwner) {
			const guardrail = runInputGuardrails(message);
			if (!guardrail.isSafe) {
				return NextResponse.json(
					{ error: guardrail.fallbackResponse },
					{ status: 400 },
				);
			}
		}

		// Fast deterministic briefing when no LLM key is configured
		if (!isLlmConfigured()) {
			return createSingleTextSseResponse(
				buildInstantBriefingReply(message),
				startTime,
			);
		}

		if (!isOwner) {
			await learnFromQuestion(message);
		}
		const memory = await getAgentMemory();
		const routing = routeToModel(message);
		const isReturning = Boolean(request.cookies.get("returning_visitor"));
		const visitorType = isOwner ? "owner" : isReturning ? "returning" : "new";
		const systemPrompt = constructSystemPrompt(visitorType, memory);

		const modelCandidates = [
			routing.model,
			...(MODEL_FALLBACKS[routing.model] ?? []),
		];

		const encoder = new TextEncoder();
		const responseStream = new ReadableStream({
			async start(controller) {
				let streamedAny = false;
				let fullResponse = "";
				let tokenCount = 0;

				const safeEnqueue = (payload: Record<string, unknown>) => {
					try {
						if (controller.desiredSize !== null) {
							controller.enqueue(
								encoder.encode(`data: ${JSON.stringify(payload)}\n\n`),
							);
						}
					} catch {
						// Ignore closed stream writes
					}
				};

				for (const candidate of modelCandidates) {
					try {
						for await (const chunk of streamLlmText({
							model: candidate,
							instructions: systemPrompt,
							message,
							history,
							firstTokenTimeoutMs: 20000,
						})) {
							streamedAny = true;
							fullResponse += chunk;
							tokenCount += 1;
							safeEnqueue({ type: "content", data: { content: chunk } });
						}
						if (streamedAny) break;
					} catch (err: unknown) {
						console.warn(
							`[Assistant Router] Candidate ${candidate} failed:`,
							err instanceof Error ? err.message : String(err),
						);
					}
				}

				if (!streamedAny) {
					const fallback = buildInstantBriefingReply(message);
					fullResponse = fallback;
					tokenCount = Math.ceil(fallback.length / 4);
					safeEnqueue({ type: "content", data: { content: fallback } });
				}

				safeEnqueue({
					type: "final_stats",
					data: {
						outputTokens: tokenCount,
						totalTokens: Math.ceil(message.length / 4) + tokenCount,
						responseTime: Date.now() - startTime,
						charactersGenerated: fullResponse.length,
						completionTime: new Date().toISOString(),
					},
				});

				try {
					controller.close();
				} catch {
					// Already closed
				}
			},
		});

		const headers = new Headers(SSE_HEADERS);
		if (!isReturning && !isOwner) {
			headers.append(
				"Set-Cookie",
				"returning_visitor=true; Path=/; Max-Age=31536000; SameSite=Lax",
			);
		}

		return new Response(responseStream, { headers });
	} catch (error: unknown) {
		const errMsg = error instanceof Error ? error.message : String(error);
		console.error(`Assistant API error (IP: ${clientIp}):`, errMsg);
		return NextResponse.json(
			{
				error:
					"I ran into an issue reaching the assistant. Please try again in a second.",
			},
			{ status: 500 },
		);
	}
}

export async function GET() {
	const memory = await getAgentMemory();
	return NextResponse.json({
		status: "Active",
		llmConfigured: isLlmConfigured(),
		adaptiveMemory: {
			totalQuestionsCount: memory.totalQuestionsCount,
			topicsOfInterest: memory.topicsOfInterest,
		},
	});
}
