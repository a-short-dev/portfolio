"use client";

import { useEffect, useRef, useState } from "react";
import type {
	ChatMessage,
	ContextualAction,
} from "@/features/assistant/assistant.schema";

const STORAGE_KEY = "leke_portfolio_chat_v3";

export const QUICK_TOPICS: ReadonlyArray<{
	readonly label: string;
	readonly prompt: string;
}> = [
	{
		label: "Backend & Go",
		prompt: "Tell me about OpenPaaS and Oluwaleke's Go & backend work.",
	},
	{
		label: "WordPress",
		prompt: "What did Oluwaleke build at Businessfront / Techpoint Africa?",
	},
	{
		label: "AI & Automation",
		prompt: "What AI systems and code/no-code automations has he built?",
	},
	{
		label: "Invoice Tool",
		prompt: "Tell me about the free Nigerian Invoice & Receipt Maker.",
	},
	{
		label: "Availability",
		prompt: "Is Oluwaleke available for full-time engineering roles?",
	},
];

const INITIAL_MESSAGE: ChatMessage = {
	id: "welcome",
	content:
		"Ask anything about Oluwaleke's backend & Go infrastructure work, WordPress & mobile builds, AI automations, or full-time availability—or tap a topic below.",
	isUser: false,
	timestamp: new Date(),
};

export function getContextualActions(text: string): ContextualAction[] {
	const lower = text.toLowerCase();
	const actions: ContextualAction[] = [];

	if (lower.includes("openpaas")) {
		actions.push({
			label: "Inspect OpenPaaS",
			kind: "project",
			target: "openpaas",
		});
	}
	if (lower.includes("techpoint") || lower.includes("businessfront")) {
		actions.push({
			label: "View Techpoint work",
			kind: "project",
			target: "businessfront-techpoint",
		});
	}
	if (lower.includes("doings")) {
		actions.push({
			label: "View Doings",
			kind: "project",
			target: "doings",
		});
	}
	if (lower.includes("/invoices") || lower.includes("invoice")) {
		actions.push({
			label: "Open Invoice Maker",
			kind: "route",
			target: "/invoices",
		});
	}
	if (
		lower.includes("available") ||
		lower.includes("whatsapp") ||
		lower.includes("contact") ||
		lower.includes("lakessyde")
	) {
		actions.push({
			label: "Contact Oluwaleke",
			kind: "contact",
			target: "contact",
		});
	}

	return actions.slice(0, 2);
}

export function useAssistantChat(
	isOpen: boolean,
	onOpenChange: (next: boolean) => void,
) {
	const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
	const [inputMessage, setInputMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isHydrated, setIsHydrated] = useState(false);

	const abortControllerRef = useRef<AbortController | null>(null);
	const messagesEndRef = useRef<HTMLDivElement | null>(null);
	const inputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) {
				const parsed = JSON.parse(saved) as Array<
					Omit<ChatMessage, "timestamp"> & { timestamp: string }
				>;
				if (Array.isArray(parsed) && parsed.length > 0) {
					setMessages(
						parsed.map((m) => ({ ...m, timestamp: new Date(m.timestamp) })),
					);
				}
			}
		} catch {
			// Ignore storage errors
		} finally {
			setIsHydrated(true);
		}
	}, []);

	useEffect(() => {
		if (!isHydrated) return;
		try {
			const completed = messages.filter((m) => !m.isStreaming);
			if (completed.length > 0) {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
			}
		} catch {
			// Ignore quota errors
		}
	}, [messages, isHydrated]);

	useEffect(() => {
		if (messages.length > 0) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages]);

	useEffect(() => {
		if (!isOpen) return;
		window.setTimeout(() => inputRef.current?.focus(), 120);
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onOpenChange(false);
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isOpen, onOpenChange]);

	function resetChat() {
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}
		setIsLoading(false);
		setMessages([INITIAL_MESSAGE]);
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			// Ignore storage errors
		}
		inputRef.current?.focus();
	}

	async function sendPrompt(text: string) {
		const trimmed = text.trim();
		if (!trimmed || isLoading) return;

		const userMsg: ChatMessage = {
			id: Date.now().toString(),
			content: trimmed,
			isUser: true,
			timestamp: new Date(),
		};

		const aiMessageId = (Date.now() + 1).toString();
		const aiPlaceholder: ChatMessage = {
			id: aiMessageId,
			content: "",
			isUser: false,
			timestamp: new Date(),
			isStreaming: true,
		};

		const historyPayload = messages.slice(-10).map((m) => ({
			role: m.isUser ? ("user" as const) : ("assistant" as const),
			content: m.content,
		}));

		setMessages((prev) => [...prev, userMsg, aiPlaceholder]);
		setInputMessage("");
		setIsLoading(true);

		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}
		const abortController = new AbortController();
		abortControllerRef.current = abortController;

		let chunkTimeout: number | undefined;
		const resetTimeout = () => {
			if (chunkTimeout) window.clearTimeout(chunkTimeout);
			chunkTimeout = window.setTimeout(() => {
				abortController.abort();
			}, 25000);
		};

		try {
			resetTimeout();
			const response = await fetch("/api/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					message: trimmed,
					history: historyPayload,
				}),
				signal: abortController.signal,
			});

			if (!response.ok) {
				throw new Error("Assistant temporarily unavailable");
			}

			const reader = response.body?.getReader();
			const decoder = new TextDecoder();
			let buffer = "";

			if (reader) {
				while (true) {
					resetTimeout();
					const { done, value } = await reader.read();
					if (done) break;

					buffer += decoder.decode(value, { stream: true });
					const lines = buffer.split("\n");
					buffer = lines.pop() ?? "";

					for (const line of lines) {
						if (!line.startsWith("data: ")) continue;
						try {
							const data = JSON.parse(line.slice(6)) as {
								type: string;
								data?: { content?: string; message?: string };
							};
							if (data.type === "content" && data.data?.content) {
								const chunk = data.data.content;
								setMessages((prev) =>
									prev.map((m) =>
										m.id === aiMessageId
											? { ...m, content: m.content + chunk }
											: m,
									),
								);
							} else if (data.type === "final_stats") {
								setMessages((prev) =>
									prev.map((m) =>
										m.id === aiMessageId ? { ...m, isStreaming: false } : m,
									),
								);
							} else if (data.type === "error") {
								throw new Error(data.data?.message || "Stream error");
							}
						} catch {
							// Ignore partial JSON lines
						}
					}
				}
			}

			setMessages((prev) =>
				prev.map((m) =>
					m.id === aiMessageId ? { ...m, isStreaming: false } : m,
				),
			);
		} catch {
			setMessages((prev) =>
				prev.map((m) =>
					m.id === aiMessageId
						? {
								...m,
								content:
									m.content ||
									"I couldn't reach the live assistant right now. You can reach Oluwaleke directly via Email or WhatsApp.",
								isStreaming: false,
								hasWhatsAppOption: true,
							}
						: m,
				),
			);
		} finally {
			if (chunkTimeout) window.clearTimeout(chunkTimeout);
			setIsLoading(false);
			if (abortControllerRef.current === abortController) {
				abortControllerRef.current = null;
			}
			inputRef.current?.focus();
		}
	}

	return {
		messages,
		inputMessage,
		setInputMessage,
		isLoading,
		messagesEndRef,
		inputRef,
		resetChat,
		sendPrompt,
	};
}
