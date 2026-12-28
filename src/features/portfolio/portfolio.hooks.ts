"use client";

import { useEffect, useState } from "react";

export interface SpotifyTrack {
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

function formatLagosTime(): string {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "Africa/Lagos",
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	}).format(new Date());
}

export function useLagosTime(): string {
	const [lagosTime, setLagosTime] = useState<string>("");

	useEffect(() => {
		setLagosTime(formatLagosTime());
		const id = window.setInterval(() => setLagosTime(formatLagosTime()), 30000);
		return () => window.clearInterval(id);
	}, []);

	return lagosTime;
}

export function useActiveSection(sectionIds: readonly string[]): string {
	const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "intro");

	useEffect(() => {
		const els = sectionIds
			.map((id) => document.getElementById(id))
			.filter((el): el is HTMLElement => el !== null);
		if (els.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setActiveId(entry.target.id);
					}
				}
			},
			{ rootMargin: "-22% 0px -58% 0px", threshold: 0.01 },
		);

		for (const el of els) observer.observe(el);
		return () => observer.disconnect();
	}, [sectionIds]);

	return activeId;
}

export function useSpotifyTrack(): SpotifyTrack | null {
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

	return track;
}
