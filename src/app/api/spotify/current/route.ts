import { NextResponse } from "next/server";

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT =
	"https://api.spotify.com/v1/me/player/currently-playing";

interface SpotifyArtist {
	readonly name: string;
}

interface SpotifyNowPlayingResponse {
	readonly is_playing?: boolean;
	readonly progress_ms?: number;
	readonly item?: {
		readonly name: string;
		readonly duration_ms?: number;
		readonly artists: readonly SpotifyArtist[];
		readonly album: {
			readonly name: string;
			readonly images: ReadonlyArray<{ readonly url: string }>;
		};
		readonly external_urls: { readonly spotify?: string };
	} | null;
}

function getSpotifyCreds() {
	const clientId = process.env.SPOTIFY_CLIENT_ID;
	const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
	const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
	if (!clientId || !clientSecret || !refreshToken) {
		return null;
	}
	return { clientId, clientSecret, refreshToken };
}

async function getAccessToken(
	clientId: string,
	clientSecret: string,
	refreshToken: string,
): Promise<string | null> {
	const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
		"base64",
	);
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), 2000);

	try {
		const response = await fetch(TOKEN_ENDPOINT, {
			method: "POST",
			headers: {
				Authorization: `Basic ${basicAuth}`,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: new URLSearchParams({
				grant_type: "refresh_token",
				refresh_token: refreshToken,
			}),
			cache: "no-store",
			signal: controller.signal,
		});

		clearTimeout(timeoutId);
		if (!response.ok) return null;

		const data = (await response.json()) as { access_token?: string };
		return data.access_token ?? null;
	} catch {
		clearTimeout(timeoutId);
		return null;
	}
}

export async function GET() {
	const creds = getSpotifyCreds();
	if (!creds) {
		return NextResponse.json(
			{ configured: false, isPlaying: false },
			{ headers: { "Cache-Control": "public, max-age=300" } },
		);
	}

	try {
		const accessToken = await getAccessToken(
			creds.clientId,
			creds.clientSecret,
			creds.refreshToken,
		);
		if (!accessToken) {
			return NextResponse.json({ configured: true, isPlaying: false });
		}

		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(), 2000);

		const response = await fetch(NOW_PLAYING_ENDPOINT, {
			headers: { Authorization: `Bearer ${accessToken}` },
			next: { revalidate: 30 },
			signal: controller.signal,
		});

		clearTimeout(timeoutId);

		if (response.status === 204 || response.status >= 400) {
			return NextResponse.json({ configured: true, isPlaying: false });
		}

		const song = (await response.json()) as SpotifyNowPlayingResponse;
		if (!song.item) {
			return NextResponse.json({ configured: true, isPlaying: false });
		}

		const name = song.item.name;
		const artist = song.item.artists.map((a) => a.name).join(", ");
		const image = song.item.album.images[0]?.url;
		const url = song.item.external_urls.spotify;

		return NextResponse.json(
			{
				configured: true,
				isPlaying: Boolean(song.is_playing),
				name,
				artist,
				image,
				url,
			},
			{
				headers: {
					"Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
				},
			},
		);
	} catch {
		return NextResponse.json({ configured: true, isPlaying: false });
	}
}
