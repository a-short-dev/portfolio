"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { KineticButton } from "@/components/ui/kinetic-button";
import { SpotifyPulse } from "@/components/widgets/spotify-pulse";
import { EXPERIENCE_HIGHLIGHTS, type StackAreaId } from "@/data/projects";
import { SOCIAL_LINKS } from "@/lib/constants";

export interface IntroBlockProps {
	readonly onOpenContact: () => void;
	readonly onOpenAssistant: () => void;
	readonly onJumpToStack: (areaId: StackAreaId) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface BlueprintLayer {
	readonly index: string;
	readonly stackId: StackAreaId;
	readonly title: string;
	readonly detail: string;
}

const BLUEPRINT_LAYERS: readonly BlueprintLayer[] = [
	{
		index: "01",
		stackId: "infra",
		title: "Infrastructure & IaC",
		detail: "Go orchestration, OpenResty, Docker, WireGuard",
	},
	{
		index: "02",
		stackId: "backend",
		title: "Backend & Data",
		detail: "Go, Node.js, PHP, PostgreSQL RLS, Redis",
	},
	{
		index: "03",
		stackId: "frontend",
		title: "Web, WordPress & Mobile",
		detail: "Next.js, WordPress plugins, Swift & Kotlin",
	},
	{
		index: "04",
		stackId: "ai",
		title: "AI & Automation",
		detail: "LLM agents, n8n, Make, Zapier & webhooks",
	},
];

export function IntroBlock({
	onOpenContact,
	onOpenAssistant,
	onJumpToStack,
}: IntroBlockProps) {
	const [hoveredLayer, setHoveredLayer] = useState<string>("01");

	return (
		<>
			{/* Asymmetric Editorial Hero + Interactive 4-Layer Architecture Ledger */}
			<section id="intro" className="pt-12 pb-14 sm:pt-16 sm:pb-18">
				<div className="mb-7 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
					<span
						className="inline-block size-2 shrink-0 rounded-full bg-[var(--status-ok)]"
						aria-hidden="true"
					/>
					<span>
						Open to full-time engineering roles (Remote &amp; Relocation)
					</span>
				</div>

				<div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
					{/* Left Editorial Pitch */}
					<motion.div
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.42, ease: EASE_OUT }}
						className="space-y-6 lg:col-span-7"
					>
						<div className="space-y-3">
							<p className="font-mono text-xs text-[var(--gold-soft)]">
								Full-Stack Software Engineer
							</p>
							<h1 className="text-[2.1rem] font-semibold leading-[1.09] tracking-[-0.03em] text-[var(--ink)] sm:text-[2.7rem]">
								Hi, I&apos;m{" "}
								<span className="text-[var(--gold-soft)]">Oluwaleke</span>. I
								build reliable backends, clean products, and practical AI
								automations.
							</h1>
						</div>

						<p className="max-w-[54ch] text-[15.5px] leading-[1.75] text-[var(--ink-muted)] sm:text-base">
							I specialize in backend systems, APIs, databases, and cloud
							infrastructure in Go, Node.js, and PHP. I also ship web,
							WordPress, and native mobile interfaces, and build code or no-code
							AI workflows that automate real operational work from server to
							screen.
						</p>

						<div className="flex flex-wrap items-center gap-3 pt-1">
							<KineticButton
								label="Get in touch"
								variant="gold"
								onClick={onOpenContact}
								icon={<ArrowUpRight className="size-4" aria-hidden="true" />}
							/>
							<KineticButton
								label="Ask AI about me"
								variant="ghost"
								onClick={onOpenAssistant}
								icon={
									<MessageSquareText
										className="size-4 text-[var(--gold-soft)]"
										aria-hidden="true"
									/>
								}
							/>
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
								href={SOCIAL_LINKS.substack}
								target="_blank"
								rel="noopener noreferrer"
								className="gold-link"
							>
								Writing
							</a>
							<Link href="/invoices" className="gold-link">
								Free Invoice Maker
							</Link>
						</div>
					</motion.div>

					{/* Right Interactive End-to-End Architecture Ledger */}
					<motion.aside
						initial={{ opacity: 0, y: 14 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.48, delay: 0.08, ease: EASE_OUT }}
						aria-label="Engineering layers"
						className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)]/85 p-4 backdrop-blur-sm lg:col-span-5"
					>
						<div className="mb-3 flex items-center justify-between px-2">
							<span className="text-xs font-medium text-[var(--ink)]">
								End-to-end layers I ship
							</span>
							<span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
								01 – 04
							</span>
						</div>

						<div className="divide-y divide-[var(--border-subtle)]">
							{BLUEPRINT_LAYERS.map((layer) => {
								const active = hoveredLayer === layer.index;
								return (
									<button
										key={layer.index}
										type="button"
										onMouseEnter={() => setHoveredLayer(layer.index)}
										onFocus={() => setHoveredLayer(layer.index)}
										onClick={() => onJumpToStack(layer.stackId)}
										className="group relative flex w-full cursor-pointer items-start justify-between gap-3 rounded-[8px] px-2.5 py-3 text-left transition-colors hover:bg-[var(--bg)]/70"
									>
										{active ? (
											<motion.span
												layoutId="hero-layer-highlight"
												transition={{
													type: "spring",
													stiffness: 480,
													damping: 36,
												}}
												className="pointer-events-none absolute inset-0 rounded-[8px] bg-[var(--gold-tint)]"
											/>
										) : null}

										<div className="relative z-10 flex min-w-0 items-start gap-3">
											<span
												className={`mt-0.5 font-mono text-[11px] tabular-nums transition-colors ${
													active
														? "text-[var(--gold-soft)]"
														: "text-[var(--ink-muted)]"
												}`}
											>
												{layer.index}
											</span>
											<div className="min-w-0">
												<span className="block text-sm font-medium text-[var(--ink)]">
													{layer.title}
												</span>
												<span className="mt-0.5 block text-xs leading-relaxed text-[var(--ink-muted)]">
													{layer.detail}
												</span>
											</div>
										</div>

										<ArrowUpRight
											className={`relative z-10 mt-0.5 size-3.5 shrink-0 transition-transform duration-200 ${
												active
													? "translate-x-0.5 -translate-y-0.5 text-[var(--gold-soft)]"
													: "text-[var(--ink-muted)]"
											}`}
											aria-hidden="true"
										/>
									</button>
								);
							})}
						</div>
					</motion.aside>
				</div>

				{/* Smooth Async Spotify Pulse */}
				<SpotifyPulse />
			</section>

			{/* Experience Editorial Ledger */}
			<section id="experience" className="py-10 sm:py-14">
				<div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
					<h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
						Experience
					</h2>
					<span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
						Production roles &amp; client delivery
					</span>
				</div>

				<div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
					{EXPERIENCE_HIGHLIGHTS.map((item) => (
						<article
							key={item.org}
							className="grid gap-4 px-2 py-5 transition-colors hover:bg-[var(--surface)]/65 sm:grid-cols-12 sm:gap-6 sm:px-3"
						>
							<div className="space-y-1 sm:col-span-5">
								<div className="flex items-center gap-2.5 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
									<span className="text-[var(--gold-soft)]">{item.index}</span>
									<span>{item.period}</span>
								</div>
								<h3 className="text-[15px] font-medium leading-snug text-[var(--ink)]">
									{item.role}
								</h3>
								<p className="text-sm">
									{item.url ? (
										<a
											href={item.url}
											target="_blank"
											rel="noopener noreferrer"
											className="gold-link"
										>
											{item.org}
										</a>
									) : (
										<span className="text-[var(--gold-soft)]">{item.org}</span>
									)}
								</p>
							</div>

							<div className="space-y-3 sm:col-span-7">
								<p className="text-[14.5px] leading-[1.7] text-[var(--ink-muted)]">
									{item.outcome}
								</p>
								<div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--ink)]/75">
									{item.focus.map((tag) => (
										<span key={tag}>{tag}</span>
									))}
								</div>
							</div>
						</article>
					))}
				</div>
			</section>
		</>
	);
}
