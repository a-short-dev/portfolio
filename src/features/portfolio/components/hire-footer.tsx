"use client";

import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AnimatedSignature } from "@/features/portfolio/components/animated-signature";
import { EngineerPass } from "@/features/portfolio/components/engineer-pass";
import { KineticButton } from "@/features/portfolio/components/kinetic-button";
import { OWNER_INFO, SOCIAL_LINKS } from "@/infra/config/site.config";

export interface HireFooterProps {
	readonly onOpenContact: () => void;
}

export function HireFooter({ onOpenContact }: HireFooterProps) {
	const [copied, setCopied] = useState(false);

	async function handleCopyEmail() {
		try {
			await navigator.clipboard.writeText(OWNER_INFO.email);
			setCopied(true);
			toast.success("Email copied to clipboard.");
			window.setTimeout(() => setCopied(false), 2200);
		} catch {
			toast.info(OWNER_INFO.email);
		}
	}

	return (
		<footer id="say-hi" className="pt-10 pb-28 sm:pt-14 sm:pb-24">
			{/* Hiring CTA + Draggable Engineer Pass */}
			<div className="grid items-center gap-10 border-t border-[var(--border-subtle)] pt-12 sm:grid-cols-12">
				<div className="space-y-5 sm:col-span-7">
					<h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
						Looking for a dedicated engineer for your team?
					</h2>

					<p className="max-w-[50ch] text-[15px] leading-[1.7] text-[var(--ink-muted)]">
						Outside of software engineering, I write poetry on{" "}
						<a
							href={SOCIAL_LINKS.substack}
							target="_blank"
							rel="noopener noreferrer"
							className="gold-link"
						>
							Substack
						</a>{" "}
						and spend time cooking. If you&apos;re hiring a full-stack or
						backend-focused engineer, I&apos;d love to hear about your team.
					</p>

					<div className="flex flex-wrap items-center gap-3 pt-1">
						<KineticButton
							label="Send a message"
							variant="gold"
							onClick={onOpenContact}
							icon={<ArrowUpRight className="size-4" aria-hidden="true" />}
						/>

						<button
							type="button"
							onClick={() => void handleCopyEmail()}
							className="atelier-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-4 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
						>
							{copied ? (
								<Check
									className="size-3.5 text-[var(--status-ok)]"
									aria-hidden="true"
								/>
							) : (
								<Copy
									className="size-3.5 text-[var(--ink-muted)]"
									aria-hidden="true"
								/>
							)}
							<span>{OWNER_INFO.email}</span>
						</button>
					</div>

					<div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm">
						<a
							href={SOCIAL_LINKS.github}
							target="_blank"
							rel="noopener noreferrer"
							className="gold-link"
						>
							GitHub
						</a>
						<a
							href={SOCIAL_LINKS.linkedin}
							target="_blank"
							rel="noopener noreferrer"
							className="gold-link"
						>
							LinkedIn
						</a>
						<a
							href={SOCIAL_LINKS.twitter}
							target="_blank"
							rel="noopener noreferrer"
							className="gold-link"
						>
							X (Twitter)
						</a>
						<a
							href={SOCIAL_LINKS.whatsapp}
							target="_blank"
							rel="noopener noreferrer"
							className="gold-link"
						>
							WhatsApp
						</a>
						<Link href="/invoices" className="gold-link">
							Free Invoice &amp; Receipt Maker
						</Link>
					</div>
				</div>

				<div className="flex justify-center sm:col-span-5 sm:justify-end">
					<EngineerPass />
				</div>
			</div>

			{/* Animated Handwritten Signature + Bottom Row */}
			<div className="mt-14 flex flex-wrap items-end justify-between gap-6 border-t border-[var(--border-subtle)] pt-10">
				<div className="space-y-3">
					<AnimatedSignature />
					<p className="font-mono text-xs text-[var(--ink-muted)]">
						© {new Date().getFullYear()} {OWNER_INFO.name} · Lagos, Nigeria.
					</p>
				</div>

				<a
					href="#intro"
					className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
				>
					<span>Back to top</span>
					<ArrowUp className="size-3.5" aria-hidden="true" />
				</a>
			</div>
		</footer>
	);
}
