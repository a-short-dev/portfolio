"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Send, X } from "lucide-react";
import Link from "next/link";
import type React from "react";
import {
	getContextualActions,
	QUICK_TOPICS,
	useAssistantChat,
} from "@/features/assistant/assistant.hooks";

export interface AssistantDrawerProps {
	readonly isOpen: boolean;
	readonly onOpenChange: (next: boolean) => void;
	readonly onOpenContact: () => void;
	readonly onSelectProjectBySlug: (slug: string) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AssistantDrawer({
	isOpen,
	onOpenChange,
	onOpenContact,
	onSelectProjectBySlug,
}: AssistantDrawerProps) {
	const {
		messages,
		inputMessage,
		setInputMessage,
		isLoading,
		messagesEndRef,
		inputRef,
		resetChat,
		sendPrompt,
	} = useAssistantChat(isOpen, onOpenChange);

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		void sendPrompt(inputMessage);
	}

	return (
		<AnimatePresence>
			{isOpen ? (
				<motion.div
					key="assistant-backdrop"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={() => onOpenChange(false)}
					className="fixed inset-0 z-50 flex items-end justify-end bg-black/65 backdrop-blur-sm sm:p-6"
					role="dialog"
					aria-modal="true"
					aria-label="Engineering Briefing Assistant"
				>
					<motion.div
						initial={{ opacity: 0, y: 20, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 16, scale: 0.98 }}
						transition={{ duration: 0.24, ease: EASE_OUT }}
						onClick={(e) => e.stopPropagation()}
						className="flex h-[78dvh] max-h-[600px] w-full flex-col overflow-hidden rounded-t-[18px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[0_24px_70px_rgba(0,0,0,0.75)] sm:w-[440px] sm:rounded-[16px]"
					>
						{/* Editorial Briefing Header */}
						<div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3.5">
							<div className="flex items-center gap-2.5">
								<span className="flex size-7 items-center justify-center rounded-[7px] border border-[var(--gold-ring)] bg-[var(--surface)] font-mono text-[11px] font-semibold text-[var(--gold-soft)]">
									OA
								</span>
								<div className="leading-tight">
									<h2 className="text-xs font-semibold text-[var(--ink)]">
										Engineering Briefing
									</h2>
									<p className="font-mono text-[10.5px] text-[var(--ink-muted)]">
										Instant answers on stack &amp; roles
									</p>
								</div>
							</div>

							<div className="flex items-center gap-1">
								{messages.length > 1 ? (
									<button
										type="button"
										onClick={resetChat}
										aria-label="Clear conversation"
										title="New briefing"
										className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
									>
										<RotateCcw className="size-3.5" aria-hidden="true" />
									</button>
								) : null}
								<button
									type="button"
									onClick={() => onOpenChange(false)}
									aria-label="Close briefing"
									className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
								>
									<X className="size-4" aria-hidden="true" />
								</button>
							</div>
						</div>

						{/* Conversation Feed */}
						<div className="atelier-scroll flex-1 space-y-4 overflow-y-auto px-4 py-4">
							{messages.map((msg) => {
								if (!msg.isUser && msg.content === "" && msg.isStreaming) {
									return (
										<div
											key={msg.id}
											className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--ink-muted)]"
										>
											Drafting briefing...
										</div>
									);
								}

								if (msg.isUser) {
									return (
										<div key={msg.id} className="flex justify-end">
											<div className="max-w-[85%] rounded-[12px] bg-[var(--gold)] px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-[var(--gold-fg)]">
												{msg.content}
											</div>
										</div>
									);
								}

								const actions =
									msg.id !== "welcome" && !msg.isStreaming
										? getContextualActions(msg.content)
										: [];

								return (
									<div key={msg.id} className="space-y-2">
										<div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5 text-[13.5px] leading-[1.68] text-[var(--ink)]">
											<div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--gold-soft)]">
												<span>Briefing note</span>
												{msg.isStreaming ? <span>Streaming...</span> : null}
											</div>
											<p className="whitespace-pre-wrap">{msg.content}</p>
										</div>

										{actions.length > 0 ? (
											<div className="flex flex-wrap gap-1.5 pl-0.5">
												{actions.map((action) =>
													action.kind === "route" ? (
														<Link
															key={action.label}
															href={action.target}
															onClick={() => onOpenChange(false)}
															className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)]"
														>
															<span>{action.label}</span>
															<ArrowUpRight
																className="size-3"
																aria-hidden="true"
															/>
														</Link>
													) : (
														<button
															key={action.label}
															type="button"
															onClick={() => {
																onOpenChange(false);
																if (action.kind === "contact") {
																	onOpenContact();
																} else {
																	onSelectProjectBySlug(action.target);
																}
															}}
															className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)]"
														>
															<span>{action.label}</span>
															<ArrowUpRight
																className="size-3"
																aria-hidden="true"
															/>
														</button>
													),
												)}
											</div>
										) : null}
									</div>
								);
							})}

							<div ref={messagesEndRef} />
						</div>

						{/* Always-Accessible Quick-Topic Strip */}
						<div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2.5">
							{QUICK_TOPICS.map((topic) => (
								<button
									key={topic.label}
									type="button"
									disabled={isLoading}
									onClick={() => void sendPrompt(topic.prompt)}
									className="min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--gold-ring)] hover:text-[var(--gold-soft)] disabled:opacity-40"
								>
									{topic.label}
								</button>
							))}
						</div>

						{/* Input Bar */}
						<form
							onSubmit={handleSubmit}
							className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
						>
							<input
								ref={inputRef}
								type="text"
								value={inputMessage}
								onChange={(e) => setInputMessage(e.target.value)}
								placeholder="Ask about Go, WordPress, AI, or roles..."
								disabled={isLoading}
								className="min-h-10 flex-1 bg-transparent px-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
							/>
							<button
								type="submit"
								disabled={!inputMessage.trim() || isLoading}
								aria-label="Send question"
								className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-fg)] transition-colors hover:bg-[var(--gold-soft)] disabled:cursor-not-allowed disabled:opacity-40"
							>
								<Send className="size-4" aria-hidden="true" />
							</button>
						</form>
					</motion.div>
				</motion.div>
			) : null}
		</AnimatePresence>
	);
}
