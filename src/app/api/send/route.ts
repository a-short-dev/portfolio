import { type NextRequest, NextResponse } from "next/server";
import { sendContactInquiry } from "@/features/contact/contact.dal";
import { contactFormSchema } from "@/features/contact/contact.schema";
import { getClientIp, isRateLimited } from "@/infra/security/rate-limit";

export async function POST(req: NextRequest) {
	const clientIp = getClientIp(req);

	if (await isRateLimited(clientIp, "email", 5, 60 * 60 * 1000)) {
		return NextResponse.json(
			{
				error:
					"Too many messages sent. Please wait a while before trying again.",
			},
			{ status: 429 },
		);
	}

	try {
		const body: unknown = await req.json();
		const parsed = contactFormSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: "Invalid form input data.", details: parsed.error.format() },
				{ status: 400 },
			);
		}

		const result = await sendContactInquiry(parsed.data);
		if (!result.ok) {
			return NextResponse.json(
				{ error: result.error ?? "Failed to send message." },
				{ status: 500 },
			);
		}

		return NextResponse.json({ success: true });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		console.error("Contact API unexpected error:", message);
		return NextResponse.json(
			{ error: "An unexpected error occurred while processing your request." },
			{ status: 500 },
		);
	}
}
