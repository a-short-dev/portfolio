"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageSquareText, Send, X } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import type { Message } from "@/components/chat/types";

export interface AssistantDrawerProps {
	readonly isOpen: boolean;
	readonly onOpenChange: (next: boolean) => void;
	readonly onOpenContact: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const STORAGE_KEY = "leke_portfolio_chat_v2";

const SUGGESTED_PROMPTS = [
	"What did Oluwaleke build at Businessfront / Techpoint Africa?",
	"What backend and infrastructure experience does he have?",
	"Tell me about OpenPaaS and his Go engineering work.",
	"Is Oluwaleke available for full-time roles?",
] as const;

const INITIAL_MESSAGE: Message = {
	id: "welcome",
	content:
		"Hi! I'm Oluwaleke's portfolio assistant. Ask me about his work history, backend and infrastructure skills, or any project on this page.",
	isUser: false,
	timestamp: new Date(),
};

export function AssistantDrawer({
	isOpen,
	onOpenChange,
	onOpenContact,
}: AssistantDrawerProps) {
	const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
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
					Omit<Message, "timestamp"> & { timestamp: string }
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
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onOpenChange(false);
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isOpen, onOpenChange]);

	async function sendPrompt(text: string) {
		const trimmed = text.trim();
		if (!trimmed || isLoading) return;

		const userMsg: Message = {
			id: Date.now().toString(),
			content: trimmed,
			isUser: true,
			timestamp: new Date(),
		};

		const aiMessageId = (Date.now() + 1).toString();
		const aiPlaceholder: Message = {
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
		} catch {
			setMessages((prev) =>
				prev.map((m) =>
					m.id === aiMessageId
						? {
								...m,
								content:
									m.content ||
									"I couldn't reach the assistant right now. You can reach Leke directly via Email or WhatsApp.",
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

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		void sendPrompt(inputMessage);
	}

	return (
		<>
			{/* Quiet Floating Pill */}
			<button
				type="button"
				onClick={() => onOpenChange(!isOpen)}
				aria-expanded={isOpen}
				aria-label={isOpen ? "Close assistant" : "Ask about Leke"}
				className="atelier-press fixed right-5 bottom-5 z-40 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--gold-ring)] bg-[var(--surface)]/95 px-4 text-xs font-medium text-[var(--ink)] backdrop-blur-md hover:border-[var(--gold)] sm:right-6 sm:bottom-6"
			>
				<MessageSquareText
					className="size-4 text-[var(--gold-soft)]"
					aria-hidden="true"
				/>
				<span>Ask AI</span>
			</button>

			{/* Drawer */}
			<AnimatePresence>
				{isOpen ? (
					<motion.div
						key="assistant-panel"
						initial={{ opacity: 0, y: 14, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 14, scale: 0.98 }}
						transition={{ duration: 0.22, ease: EASE_OUT }}
						className="fixed inset-x-3 bottom-20 z-50 flex h-[68dvh] max-h-[520px] flex-col overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[400px]"
						role="dialog"
						aria-label="Engineering Briefing Assistant"
					>
						{/* Header */}
						<div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3">
							<div className="flex items-center gap-2 text-xs">
								<span
									className="inline-block size-2 rounded-full bg-[var(--status-ok)]"
									aria-hidden="true"
								/>
								<span className="font-medium text-[var(--ink)]">
									Portfolio Assistant
								</span>
							</div>
							<button
								type="button"
								onClick={() => onOpenChange(false)}
								aria-label="Close assistant"
								className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
							>
								<X className="size-4" aria-hidden="true" />
							</button>
						</div>

						{/* Messages */}
						<div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-sm">
							{messages.map((msg) => {
								if (!msg.isUser && msg.content === "" && msg.isStreaming) {
									return null;
								}
								return (
									<div
										key={msg.id}
										className={`flex flex-col ${
											msg.isUser ? "items-end" : "items-start"
										}`}
									>
										<div
											className={`max-w-[88%] rounded-[12px] border px-3.5 py-2.5 leading-relaxed ${
												msg.isUser
													? "border-[var(--gold)] bg-[var(--gold)] font-medium text-[var(--gold-fg)]"
													: "border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--ink)]"
											}`}
										>
											{msg.content}
										</div>
										{msg.hasWhatsAppOption ? (
											<button
												type="button"
												onClick={() => {
													onOpenChange(false);
													onOpenContact();
												}}
												className="mt-2 text-xs text-[var(--gold-soft)] hover:underline"
											>
												Open Contact Form →
											</button>
										) : null}
									</div>
								);
							})}

							{messages.length === 1 && !isLoading ? (
								<div className="grid grid-cols-1 gap-2 pt-1">
									{SUGGESTED_PROMPTS.map((prompt) => (
										<button
											key={prompt}
											type="button"
											onClick={() => void sendPrompt(prompt)}
											className="cursor-pointer rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-left text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--gold-ring)] hover:text-[var(--ink)]"
										>
											{prompt}
										</button>
									))}
								</div>
							) : null}

							<div ref={messagesEndRef} />
						</div>

						{/* Input */}
						<form
							onSubmit={handleSubmit}
							className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg)] p-3"
						>
							<input
								ref={inputRef}
								type="text"
								value={inputMessage}
								onChange={(e) => setInputMessage(e.target.value)}
								placeholder="Ask about stack, projects, or roles..."
								disabled={isLoading}
								className="min-h-10 flex-1 bg-transparent px-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
							/>
							<button
								type="submit"
								disabled={!inputMessage.trim() || isLoading}
								aria-label="Send question"
								className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-fg)] disabled:cursor-not-allowed disabled:opacity-40"
							>
								<Send className="size-4" aria-hidden="true" />
							</button>
						</form>
					</motion.div>
				) : null}
			</AnimatePresence>
		</>
	);
}
