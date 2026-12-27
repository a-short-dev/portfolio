"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { KineticButton } from "@/components/ui/kinetic-button";
import { SpotifyPulse } from "@/components/widgets/spotify-pulse";
import { EXPERIENCE_HIGHLIGHTS } from "@/data/projects";
import { SOCIAL_LINKS } from "@/lib/constants";

const GoldCoreCanvas = dynamic(
	() =>
		import("@/components/widgets/gold-core-canvas").then(
			(m) => m.GoldCoreCanvas,
		),
	{ ssr: false },
);

export interface IntroBlockProps {
	readonly onOpenContact: () => void;
	readonly onOpenAssistant: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatLagosTime(): string {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "Africa/Lagos",
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	}).format(new Date());
}

export function IntroBlock({
	onOpenContact,
	onOpenAssistant,
}: IntroBlockProps) {
	const [lagosTime, setLagosTime] = useState<string>("");

	useEffect(() => {
		setLagosTime(formatLagosTime());
		const id = window.setInterval(() => setLagosTime(formatLagosTime()), 30000);
		return () => window.clearInterval(id);
	}, []);

	return (
		<>
			{/* Intro */}
			<section id="intro" className="pt-24 pb-12 sm:pt-28 sm:pb-16">
				{/* Quiet Status & Live Lagos Clock */}
				<div className="mb-10 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
					<div className="inline-flex items-center gap-2">
						<span
							className="inline-block size-2 rounded-full bg-[var(--status-ok)]"
							aria-hidden="true"
						/>
						<span>open to full-stack, mobile &amp; backend roles</span>
					</div>
					<div className="font-mono tabular-nums">
						lagos{lagosTime ? ` · ${lagosTime} wat` : ""}
					</div>
				</div>

				{/* Asymmetric Editorial Intro + Floating 3D Gold Sculpture */}
				<div className="grid items-center gap-8 sm:grid-cols-12 sm:gap-6">
					<motion.div
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.45, ease: EASE_OUT }}
						className="space-y-5 sm:col-span-8"
					>
						<h1 className="text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--ink)] sm:text-[2.35rem]">
							hi, i&apos;m{" "}
							<span className="text-[var(--gold-soft)]">oluwaleke</span>. i
							build reliable backends and clean interfaces.
						</h1>

						<p className="max-w-[54ch] text-[15.5px] leading-[1.75] text-[var(--ink-muted)] sm:text-base">
							full-stack software engineer based in lagos. my strongest edge is
							on the backend and infrastructure—APIs, PostgreSQL, security, and
							deployments that stay calm under load—paired with sharp web and
							native mobile engineering so the product feels effortless to use.
						</p>

						<div className="flex flex-wrap items-center gap-3 pt-1">
							<KineticButton
								label="Let's talk"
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
								github
							</a>
							<a
								href={SOCIAL_LINKS.linkedin}
								target="_blank"
								rel="noopener noreferrer"
								className="gold-link"
							>
								linkedin
							</a>
							<a
								href={SOCIAL_LINKS.twitter}
								target="_blank"
								rel="noopener noreferrer"
								className="gold-link"
							>
								x / twitter
							</a>
							<a
								href={SOCIAL_LINKS.substack}
								target="_blank"
								rel="noopener noreferrer"
								className="gold-link"
							>
								writing
							</a>
						</div>
					</motion.div>

					{/* Frameless Floating 3D Brushed-Gold Sculpture */}
					<motion.div
						initial={{ opacity: 0, scale: 0.94 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
						className="flex justify-center sm:col-span-4 sm:justify-end"
					>
						<GoldCoreCanvas className="size-44 sm:size-48" />
					</motion.div>
				</div>

				{/* Smooth Async Spotify Pulse (Zero Layout Shift) */}
				<SpotifyPulse />
			</section>

			{/* Experience Bullets */}
			<section id="experience" className="py-10 sm:py-12">
				<h2 className="mb-5 text-base font-medium text-[var(--ink)]">
					where i&apos;ve shipped
				</h2>

				<ul className="space-y-3.5 text-[15px] leading-[1.7] text-[var(--ink-muted)]">
					{EXPERIENCE_HIGHLIGHTS.map((item) => (
						<li key={item.org} className="flex items-start gap-3">
							<span
								className="mt-2.5 inline-block size-1.5 shrink-0 rounded-full bg-[var(--gold)]"
								aria-hidden="true"
							/>
							<p className="max-w-[62ch]">
								<span className="text-[var(--ink)]">{item.role}</span>{" "}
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
								; {item.outcome}
							</p>
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
