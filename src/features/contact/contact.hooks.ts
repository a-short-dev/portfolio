"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
	type ContactFormValues,
	contactFormSchema,
	WHATSAPP_TOPICS,
} from "@/features/contact/contact.schema";
import { OWNER_INFO } from "@/infra/config/site.config";

export function useContactDrawer(open: boolean, onClose: () => void) {
	const [tab, setTab] = useState<"email" | "whatsapp">("email");
	const [submitting, setSubmitting] = useState(false);
	const [waName, setWaName] = useState("");
	const [waTopic, setWaTopic] = useState<string>(WHATSAPP_TOPICS[0]);
	const [waNote, setWaNote] = useState("");

	const form = useForm<ContactFormValues>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: { name: "", email: "", message: "" },
	});

	useEffect(() => {
		if (!open) return;
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	async function onSubmitEmail(data: ContactFormValues) {
		if (submitting) return;
		setSubmitting(true);
		try {
			const res = await fetch("/api/send", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = (await res.json()) as {
				error?: string;
				message?: string;
			};
			if (!res.ok) {
				throw new Error(
					result.error || result.message || "Could not send message",
				);
			}
			toast.success("Message sent. I will reply shortly.");
			form.reset();
			onClose();
		} catch (err: unknown) {
			const msg = err instanceof Error ? err.message : "Failed to send message";
			toast.error(msg);
		} finally {
			setSubmitting(false);
		}
	}

	function openWhatsApp() {
		const cleanPhone = OWNER_INFO.phone.replace(/\+/g, "");
		const text = `Hi Leke, I'm ${waName.trim() || "reaching out"} regarding: ${waTopic}.${waNote.trim() ? `\n\n${waNote.trim()}` : ""}`;
		const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
		window.open(url, "_blank", "noopener,noreferrer");
		onClose();
	}

	return {
		tab,
		setTab,
		submitting,
		waName,
		setWaName,
		waTopic,
		setWaTopic,
		waNote,
		setWaNote,
		form,
		onSubmitEmail,
		openWhatsApp,
	};
}
