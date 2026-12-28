"use client";

import { Disc3 } from "lucide-react";
import Image from "next/image";
import { useSpotifyTrack } from "@/features/portfolio/portfolio.hooks";

export function SpotifyPulse() {
	const track = useSpotifyTrack();

	return (
		<div
			className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
				track ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
			}`}
		>
			<div className="overflow-hidden">
				{track ? (
					<div className="flex flex-wrap items-center gap-2 pt-5 text-sm text-[var(--ink-muted)]">
						<span>{track.isPlaying ? "Listening to" : "Last played"}</span>
						<span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] py-0.5 pr-3 pl-1">
							{track.image ? (
								<Image
									src={track.image}
									alt={track.name}
									width={20}
									height={20}
									unoptimized
									className="size-5 rounded-full object-cover"
								/>
							) : (
								<Disc3
									className="size-4 text-[var(--gold-soft)]"
									aria-hidden="true"
								/>
							)}
							{track.url ? (
								<a
									href={track.url}
									target="_blank"
									rel="noopener noreferrer"
									className="max-w-[220px] truncate text-[var(--ink)] hover:text-[var(--gold-soft)]"
								>
									{track.name}
								</a>
							) : (
								<span className="max-w-[220px] truncate text-[var(--ink)]">
									{track.name}
								</span>
							)}
						</span>
						<span className="truncate">by {track.artist}</span>
					</div>
				) : null}
			</div>
		</div>
	);
}
