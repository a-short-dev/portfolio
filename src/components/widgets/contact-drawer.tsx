"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageSquare, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { OWNER_INFO } from "@/lib/constants";

export interface ContactDrawerProps {
	readonly open: boolean;
	readonly onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const emailSchema = z.object({
	name: z.string().min(2, "Please enter at least 2 characters."),
	email: z.string().email("Please enter a valid email address."),
	message: z
		.string()
		.min(10, "Please share at least 10 characters.")
		.max(350, "Please keep your message under 350 characters."),
});

type EmailValues = z.infer<typeof emailSchema>;

const WHATSAPP_TOPICS = [
	"Full-Time Engineering Role",
	"Contract / Technical Advisory",
	"System Architecture Review",
	"General Hello",
] as const;

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
	const [tab, setTab] = useState<"email" | "whatsapp">("email");
	const [submitting, setSubmitting] = useState(false);
	const [waName, setWaName] = useState("");
	const [waTopic, setWaTopic] = useState<string>(WHATSAPP_TOPICS[0]);
	const [waNote, setWaNote] = useState("");

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<EmailValues>({
		resolver: zodResolver(emailSchema),
		defaultValues: { name: "", email: "", message: "" },
	});

	useEffect(() => {
		if (!open) return;
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	async function onSubmitEmail(data: EmailValues) {
		if (submitting) return;
		setSubmitting(true);
		try {
			const res = await fetch("/api/send", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = (await res.json()) as {
				error?: string;
				message?: string;
			};
			if (!res.ok) {
				throw new Error(
					result.error || result.message || "Could not send message",
				);
			}
			toast.success("Message sent. I will reply shortly.");
			reset();
			onClose();
		} catch (err: unknown) {
			const msg = err instanceof Error ? err.message : "Failed to send message";
			toast.error(msg);
		} finally {
			setSubmitting(false);
		}
	}

	function handleOpenWhatsApp() {
		const cleanPhone = OWNER_INFO.phone.replace(/\+/g, "");
		const text = `Hi Leke, I'm ${waName.trim() || "reaching out"} regarding: ${waTopic}.${waNote.trim() ? `\n\n${waNote.trim()}` : ""}`;
		const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
		window.open(url, "_blank", "noopener,noreferrer");
		onClose();
	}

	return (
		<AnimatePresence>
			{open ? (
				<motion.div
					key="contact-backdrop"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={onClose}
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
					role="dialog"
					aria-modal="true"
					aria-label="Contact Oluwaleke Abiodun"
				>
					<motion.div
						initial={{ opacity: 0, scale: 0.98, y: 10 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.98, y: 10 }}
						transition={{ duration: 0.22, ease: EASE_OUT }}
						onClick={(e) => e.stopPropagation()}
						className="w-full max-w-md overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)]"
					>
						{/* Header */}
						<div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
							<div>
								<h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
									Get in Touch
								</h2>
								<p className="font-mono text-xs text-[var(--ink-muted)]">
									{OWNER_INFO.email} · WhatsApp
								</p>
							</div>
							<button
								type="button"
								onClick={onClose}
								aria-label="Close contact dialog"
								className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
							>
								<X className="size-4" aria-hidden="true" />
							</button>
						</div>

						{/* Channel Tabs */}
						<div
							role="tablist"
							aria-label="Contact method"
							className="grid grid-cols-2 border-b border-[var(--border-subtle)] bg-[var(--bg)]"
						>
							<button
								type="button"
								role="tab"
								aria-selected={tab === "email"}
								onClick={() => setTab("email")}
								className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 text-xs transition-colors ${
									tab === "email"
										? "border-b-2 border-[var(--gold)] bg-[var(--surface)] font-medium text-[var(--ink)]"
										: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
								}`}
							>
								<Mail className="size-3.5" aria-hidden="true" />
								Email
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={tab === "whatsapp"}
								onClick={() => setTab("whatsapp")}
								className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 text-xs transition-colors ${
									tab === "whatsapp"
										? "border-b-2 border-[var(--gold)] bg-[var(--surface)] font-medium text-[var(--ink)]"
										: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
								}`}
							>
								<MessageSquare className="size-3.5" aria-hidden="true" />
								WhatsApp
							</button>
						</div>

						{/* Body */}
						{tab === "email" ? (
							<form
								onSubmit={handleSubmit(onSubmitEmail)}
								className="space-y-4 p-6"
							>
								<div>
									<label
										htmlFor="contact-name"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Your name
									</label>
									<input
										id="contact-name"
										type="text"
										{...register("name")}
										placeholder="Adaobi Okafor"
										className="min-h-11 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none"
									/>
									{errors.name ? (
										<p className="mt-1 text-xs text-[var(--gold-soft)]">
											{errors.name.message}
										</p>
									) : null}
								</div>

								<div>
									<label
										htmlFor="contact-email"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Email address
									</label>
									<input
										id="contact-email"
										type="email"
										{...register("email")}
										placeholder="adaobi@company.com"
										className="min-h-11 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none"
									/>
									{errors.email ? (
										<p className="mt-1 text-xs text-[var(--gold-soft)]">
											{errors.email.message}
										</p>
									) : null}
								</div>

								<div>
									<label
										htmlFor="contact-message"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Message
									</label>
									<textarea
										id="contact-message"
										rows={4}
										{...register("message")}
										placeholder="Tell me about the role, team, or problem you're hiring for..."
										className="w-full resize-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none"
									/>
									{errors.message ? (
										<p className="mt-1 text-xs text-[var(--gold-soft)]">
											{errors.message.message}
										</p>
									) : null}
								</div>

								<button
									type="submit"
									disabled={submitting}
									className="atelier-press inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-4 text-sm font-semibold text-[var(--gold-fg)] hover:bg-[var(--gold-soft)] disabled:cursor-not-allowed disabled:opacity-50"
								>
									<Send className="size-3.5" aria-hidden="true" />
									{submitting ? "Sending..." : "Send Email"}
								</button>
							</form>
						) : (
							<div className="space-y-4 p-6">
								<div>
									<label
										htmlFor="wa-name"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Your name (optional)
									</label>
									<input
										id="wa-name"
										type="text"
										value={waName}
										onChange={(e) => setWaName(e.target.value)}
										placeholder="Your name or company"
										className="min-h-11 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none"
									/>
								</div>

								<div>
									<label
										htmlFor="wa-topic"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Topic
									</label>
									<select
										id="wa-topic"
										value={waTopic}
										onChange={(e) => setWaTopic(e.target.value)}
										className="min-h-11 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--gold)] focus:outline-none"
									>
										{WHATSAPP_TOPICS.map((topic) => (
											<option key={topic} value={topic}>
												{topic}
											</option>
										))}
									</select>
								</div>

								<div>
									<label
										htmlFor="wa-note"
										className="mb-1.5 block text-xs text-[var(--ink-muted)]"
									>
										Short note (optional)
									</label>
									<textarea
										id="wa-note"
										rows={3}
										value={waNote}
										onChange={(e) => setWaNote(e.target.value)}
										placeholder="Anything you'd like to share before we chat..."
										className="w-full resize-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none"
									/>
								</div>

								<button
									type="button"
									onClick={handleOpenWhatsApp}
									className="atelier-press inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-4 text-sm font-semibold text-[var(--gold-fg)] hover:bg-[var(--gold-soft)]"
								>
									<MessageSquare className="size-3.5" aria-hidden="true" />
									Continue to WhatsApp
								</button>
							</div>
						)}
					</motion.div>
				</motion.div>
			) : null}
		</AnimatePresence>
	);
}
