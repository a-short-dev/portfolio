import { z } from "zod";

export const contactFormSchema = z.object({
	name: z.string().trim().min(2, "Please enter at least 2 characters."),
	email: z.string().trim().email("Please enter a valid email address."),
	message: z
		.string()
		.trim()
		.min(10, "Please share at least 10 characters.")
		.max(350, "Please keep your message under 350 characters."),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const WHATSAPP_TOPICS = [
	"Full-Time Engineering Role",
	"Contract / Technical Advisory",
	"System Architecture Review",
	"General Hello",
] as const;

export type WhatsAppTopic = (typeof WHATSAPP_TOPICS)[number];
