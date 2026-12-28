import { z } from "zod";

export const chatInputSchema = z.object({
	message: z
		.string()
		.min(1, "Message cannot be empty")
		.max(1000, "Message is too long"),
	history: z
		.array(
			z.object({
				role: z.enum(["user", "assistant"]),
				content: z.string(),
			}),
		)
		.optional(),
});

export type ChatInput = z.infer<typeof chatInputSchema>;

export interface ChatMessage {
	readonly id: string;
	readonly content: string;
	readonly isUser: boolean;
	readonly timestamp: Date;
	readonly isStreaming?: boolean;
	readonly hasWhatsAppOption?: boolean;
}

export interface GuardrailResult {
	readonly isSafe: boolean;
	readonly reason?: string;
	readonly fallbackResponse?: string;
}

export interface AgentMemory {
	totalQuestionsCount: number;
	topicsOfInterest: Record<string, number>;
	learnedInsights: string[];
	lastUpdated: string;
}

export type RoutingCategory = "marketing" | "technical" | "general";

export interface RouteDecision {
	readonly model: string;
	readonly category: RoutingCategory;
	readonly explanation: string;
}

export interface ContextualAction {
	readonly label: string;
	readonly kind: "project" | "contact" | "route";
	readonly target: string;
}
