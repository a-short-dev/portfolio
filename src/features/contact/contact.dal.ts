import { EmailTemplate } from "@/features/contact/components/email-template";
import type { ContactFormValues } from "@/features/contact/contact.schema";
import { OWNER_INFO } from "@/infra/config/site.config";
import {
	isEmailProviderConfigured,
	type SendEmailResult,
	sendEmail,
} from "@/infra/email/email.provider";

export async function sendContactInquiry(
	input: ContactFormValues,
): Promise<SendEmailResult> {
	if (!isEmailProviderConfigured()) {
		return { ok: false, error: "Email service is not configured currently." };
	}

	return sendEmail({
		from: "onboarding@resend.dev",
		to: OWNER_INFO.email,
		subject: `Hiring / Engineering Inquiry from ${input.name}`,
		react: EmailTemplate({
			name: input.name,
			email: input.email,
			message: input.message,
		}),
	});
}
