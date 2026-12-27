"use client";

import { Disc3 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface SpotifyTrack {
	readonly isPlaying: boolean;
	readonly name: string;
	readonly artist: string;
	readonly image?: string;
	readonly url?: string;
}

interface SpotifyApiPayload {
	readonly configured?: boolean;
	readonly isPlaying?: boolean;
	readonly name?: string;
	readonly title?: string;
	readonly artist?: string;
	readonly image?: string;
	readonly albumImageUrl?: string;
	readonly url?: string;
	readonly songUrl?: string;
}

export function SpotifyPulse() {
	const [track, setTrack] = useState<SpotifyTrack | null>(null);

	useEffect(() => {
		let mounted = true;
		let intervalId: number | undefined;

		function stopPolling() {
			if (intervalId !== undefined) {
				window.clearInterval(intervalId);
				intervalId = undefined;
			}
		}

		async function loadTrack() {
			if (document.hidden) return;
			try {
				const res = await fetch("/api/spotify/current");
				if (!res.ok) {
					stopPolling();
					return;
				}
				const data = (await res.json()) as SpotifyApiPayload;
				if (!mounted) return;

				// Stop polling cleanly when Spotify env vars are not configured
				if (data.configured === false) {
					stopPolling();
					return;
				}

				const name = data.name ?? data.title;
				if (name && data.artist) {
					setTrack({
						isPlaying: Boolean(data.isPlaying),
						name,
						artist: data.artist,
						image: data.image ?? data.albumImageUrl,
						url: data.url ?? data.songUrl,
					});
				}
			} catch {
				// Stop polling on network / connection error so console stays clean
				stopPolling();
			}
		}

		void loadTrack();
		intervalId = window.setInterval(() => {
			void loadTrack();
		}, 45000);

		return () => {
			mounted = false;
			stopPolling();
		};
	}, []);

	return (
		<div
			className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
				track ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
			}`}
		>
			<div className="overflow-hidden">
				{track ? (
					<div className="flex flex-wrap items-center gap-2 pt-5 text-sm text-[var(--ink-muted)]">
						<span>{track.isPlaying ? "listening to" : "last played"}</span>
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
