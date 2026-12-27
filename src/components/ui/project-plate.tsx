"use client";

import Image from "next/image";
import type { ProjectCaseStudy } from "@/data/projects";

export interface ProjectPlateProps {
	readonly project: ProjectCaseStudy;
	readonly priority?: boolean;
	readonly className?: string;
}

function BlueprintSchematic({
	variant,
}: {
	readonly variant: "publishing" | "saas" | "iac";
}) {
	if (variant === "iac") {
		return (
			<svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
				<rect
					x="16"
					y="18"
					width="288"
					height="164"
					rx="8"
					fill="none"
					stroke="currentColor"
					strokeOpacity="0.14"
				/>
				<rect
					x="32"
					y="42"
					width="82"
					height="44"
					rx="6"
					fill="currentColor"
					fillOpacity="0.07"
					stroke="var(--gold)"
					strokeOpacity="0.7"
				/>
				<text
					x="73"
					y="62"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="9.5"
					fontFamily="monospace"
				>
					GO ENGINE
				</text>
				<text
					x="73"
					y="75"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8"
					fontFamily="monospace"
				>
					IAC RECONCILE
				</text>
				<line
					x1="114"
					y1="64"
					x2="132"
					y2="64"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="132"
					y="42"
					width="76"
					height="44"
					rx="6"
					fill="currentColor"
					fillOpacity="0.05"
					stroke="currentColor"
					strokeOpacity="0.3"
				/>
				<text
					x="170"
					y="62"
					textAnchor="middle"
					fill="currentColor"
					fontSize="9.5"
					fontFamily="monospace"
				>
					OPENRESTY
				</text>
				<text
					x="170"
					y="75"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8"
					fontFamily="monospace"
				>
					LUA + REDIS
				</text>
				<line
					x1="208"
					y1="64"
					x2="226"
					y2="64"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="226"
					y="42"
					width="62"
					height="44"
					rx="6"
					fill="currentColor"
					fillOpacity="0.05"
					stroke="currentColor"
					strokeOpacity="0.3"
				/>
				<text
					x="257"
					y="62"
					textAnchor="middle"
					fill="currentColor"
					fontSize="9.5"
					fontFamily="monospace"
				>
					SANDBOX
				</text>
				<text
					x="257"
					y="75"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8"
					fontFamily="monospace"
				>
					PODMAN/VM
				</text>
				<rect
					x="32"
					y="112"
					width="256"
					height="48"
					rx="6"
					fill="currentColor"
					fillOpacity="0.04"
					stroke="var(--gold)"
					strokeOpacity="0.4"
					strokeDasharray="4 4"
				/>
				<text
					x="160"
					y="133"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="9.5"
					fontFamily="monospace"
				>
					OPENPAAS · CLOUD-AGNOSTIC CONTROL PLANE
				</text>
				<text
					x="160"
					y="148"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8.5"
					fontFamily="monospace"
				>
					WIREGUARD MESH · ZERO-RELOAD TLS · SUB-20S BUILDS
				</text>
			</svg>
		);
	}

	if (variant === "publishing") {
		return (
			<svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
				<rect
					x="16"
					y="18"
					width="288"
					height="164"
					rx="8"
					fill="none"
					stroke="currentColor"
					strokeOpacity="0.14"
				/>
				<rect
					x="32"
					y="44"
					width="76"
					height="42"
					rx="6"
					fill="currentColor"
					fillOpacity="0.05"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="70"
					y="69"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					CMS CORE
				</text>
				<line
					x1="108"
					y1="65"
					x2="128"
					y2="65"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="128"
					y="44"
					width="80"
					height="42"
					rx="6"
					fill="currentColor"
					fillOpacity="0.07"
					stroke="var(--gold)"
					strokeOpacity="0.65"
				/>
				<text
					x="168"
					y="69"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="10"
					fontFamily="monospace"
				>
					PHP PLUGINS
				</text>
				<line
					x1="208"
					y1="65"
					x2="228"
					y2="65"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="228"
					y="44"
					width="60"
					height="42"
					rx="6"
					fill="currentColor"
					fillOpacity="0.05"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="258"
					y="69"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					CACHE
				</text>
				<rect
					x="32"
					y="112"
					width="256"
					height="48"
					rx="6"
					fill="currentColor"
					fillOpacity="0.03"
					stroke="currentColor"
					strokeOpacity="0.16"
					strokeDasharray="4 4"
				/>
				<text
					x="160"
					y="140"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.72"
					fontSize="10"
					fontFamily="monospace"
				>
					TECHPOINT AFRICA · MEDIA INFRA
				</text>
			</svg>
		);
	}

	return (
		<svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
			<rect
				x="16"
				y="18"
				width="288"
				height="164"
				rx="8"
				fill="none"
				stroke="currentColor"
				strokeOpacity="0.14"
			/>
			<rect
				x="32"
				y="40"
				width="114"
				height="48"
				rx="6"
				fill="currentColor"
				fillOpacity="0.05"
				stroke="currentColor"
				strokeOpacity="0.28"
			/>
			<text
				x="89"
				y="68"
				textAnchor="middle"
				fill="currentColor"
				fontSize="10"
				fontFamily="monospace"
			>
				TENANT ORDERS
			</text>
			<rect
				x="174"
				y="40"
				width="114"
				height="48"
				rx="6"
				fill="currentColor"
				fillOpacity="0.05"
				stroke="currentColor"
				strokeOpacity="0.28"
			/>
			<text
				x="231"
				y="68"
				textAnchor="middle"
				fill="currentColor"
				fontSize="10"
				fontFamily="monospace"
			>
				BILLING &amp; RBAC
			</text>
			<line
				x1="89"
				y1="88"
				x2="89"
				y2="112"
				stroke="var(--gold)"
				strokeWidth="1.5"
			/>
			<line
				x1="231"
				y1="88"
				x2="231"
				y2="112"
				stroke="var(--gold)"
				strokeWidth="1.5"
			/>
			<rect
				x="32"
				y="112"
				width="256"
				height="48"
				rx="6"
				fill="currentColor"
				fillOpacity="0.07"
				stroke="var(--gold)"
				strokeOpacity="0.65"
			/>
			<text
				x="160"
				y="140"
				textAnchor="middle"
				fill="var(--gold-soft)"
				fontSize="10"
				fontFamily="monospace"
			>
				AGBAFOMATE · ISOLATED POSTGRES + AI
			</text>
		</svg>
	);
}

export function ProjectPlate({
	project,
	priority = false,
	className = "",
}: ProjectPlateProps) {
	return (
		<div
			className={`overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg)] ${className}`}
		>
			<div className="relative aspect-[16/9] w-full overflow-hidden">
				{project.img ? (
					<Image
						src={project.img}
						alt={project.title}
						fill
						priority={priority}
						sizes="(max-width: 640px) 92vw, 520px"
						className="object-cover object-center"
					/>
				) : (
					<div className="flex h-full w-full items-center justify-center p-4 text-[var(--ink)]">
						<BlueprintSchematic variant={project.schematic ?? "saas"} />
					</div>
				)}
			</div>
		</div>
	);
}
