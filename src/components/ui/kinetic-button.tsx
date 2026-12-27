"use client";

import type { ReactNode } from "react";

export interface KineticButtonProps {
	readonly label: string;
	readonly icon?: ReactNode;
	readonly variant?: "gold" | "ghost";
	readonly onClick?: () => void;
	readonly href?: string;
	readonly className?: string;
}

function KineticText({ text }: { readonly text: string }) {
	const tokens = Array.from(text).map((char, offset) => ({
		char,
		offset,
		id: `${char.charCodeAt(0)}-${offset}`,
	}));
	return (
		<span className="relative inline-flex overflow-hidden leading-none">
			<span className="inline-flex" aria-hidden="true">
				{tokens.map((token) => (
					<span
						key={`top-${token.id}`}
						className="kinetic-char kinetic-char-top"
						style={{ transitionDelay: `${Math.min(token.offset * 14, 140)}ms` }}
					>
						{token.char === " " ? "\u00A0" : token.char}
					</span>
				))}
			</span>
			<span
				className="pointer-events-none absolute inset-0 inline-flex"
				aria-hidden="true"
			>
				{tokens.map((token) => (
					<span
						key={`bot-${token.id}`}
						className="kinetic-char kinetic-char-bot translate-y-[115%]"
						style={{ transitionDelay: `${Math.min(token.offset * 14, 140)}ms` }}
					>
						{token.char === " " ? "\u00A0" : token.char}
					</span>
				))}
			</span>
			<span className="sr-only">{text}</span>
		</span>
	);
}

export function KineticButton({
	label,
	icon,
	variant = "gold",
	onClick,
	href,
	className = "",
}: KineticButtonProps) {
	const styles =
		variant === "gold"
			? "bg-[var(--gold)] text-[var(--gold-fg)] font-semibold hover:bg-[var(--gold-soft)]"
			: "border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink)] font-medium hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)]";

	const shared = `group/kinetic atelier-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm transition-colors ${styles} ${className}`;

	if (href) {
		return (
			<a href={href} className={shared}>
				<KineticText text={label} />
				{icon}
			</a>
		);
	}

	return (
		<button type="button" onClick={onClick} className={shared}>
			<KineticText text={label} />
			{icon}
		</button>
	);
}
