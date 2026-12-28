import type { ReactElement } from "react";
import { Resend } from "resend";

// Minimal vendor-neutral email transport interface.
// Swap Resend for Postmark, SES, or SMTP in this single file.
export interface SendEmailInput {
	readonly from: string;
	readonly to: string;
	readonly subject: string;
	readonly react: ReactElement;
}

export interface SendEmailResult {
	readonly ok: boolean;
	readonly error?: string;
}

export function isEmailProviderConfigured(): boolean {
	return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(
	input: SendEmailInput,
): Promise<SendEmailResult> {
	const apiKey = process.env.RESEND_API_KEY;
	if (!apiKey) {
		return { ok: false, error: "Email service is not configured currently." };
	}

	try {
		const resend = new Resend(apiKey);
		const { error } = await resend.emails.send({
			from: input.from,
			to: input.to,
			subject: input.subject,
			react: input.react,
		});

		if (error) {
			return {
				ok: false,
				error: "Failed to send the message. Please try again later.",
			};
		}

		return { ok: true };
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		console.error("Email provider error:", message);
		return {
			ok: false,
			error: "An unexpected error occurred while sending your message.",
		};
	}
}
