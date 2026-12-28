import { z } from "zod";
import {
	type ClientPreset,
	createDefaultDocument,
	type DocumentKind,
	type InvoiceDocument,
	type SenderProfile,
} from "@/features/invoices/invoices.schema";

const STORAGE_KEYS = {
	draft: "oluwaleke_invoices_draft_v1",
	saved: "oluwaleke_invoices_saved_v1",
	profiles: "oluwaleke_invoices_profiles_v1",
	clients: "oluwaleke_invoices_clients_v1",
} as const;

export interface InvoiceBackupPayload {
	readonly version: 1;
	readonly exportedAt: string;
	readonly saved: readonly InvoiceDocument[];
	readonly profiles: readonly SenderProfile[];
	readonly clients: readonly ClientPreset[];
}

const backupSchema = z.object({
	version: z.literal(1),
	exportedAt: z.string(),
	saved: z.array(z.record(z.string(), z.unknown())),
	profiles: z.array(z.record(z.string(), z.unknown())).optional().default([]),
	clients: z.array(z.record(z.string(), z.unknown())).optional().default([]),
});

function hasStorage(): boolean {
	return (
		typeof window !== "undefined" && typeof window.localStorage !== "undefined"
	);
}

function safeReadJson<T>(key: string, fallback: T): T {
	if (!hasStorage()) return fallback;
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return fallback;
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

function safeWriteJson(key: string, value: unknown): boolean {
	if (!hasStorage()) return false;
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

export function loadDraftDocument(): InvoiceDocument {
	const stored = safeReadJson<InvoiceDocument | null>(STORAGE_KEYS.draft, null);
	if (
		stored &&
		typeof stored.documentNumber === "string" &&
		Array.isArray(stored.items)
	) {
		return stored;
	}
	return createDefaultDocument();
}

export function saveDraftDocument(doc: InvoiceDocument): boolean {
	return safeWriteJson(STORAGE_KEYS.draft, doc);
}

export function loadSavedDocuments(): InvoiceDocument[] {
	const items = safeReadJson<InvoiceDocument[]>(STORAGE_KEYS.saved, []);
	return Array.isArray(items) ? items : [];
}

export function upsertSavedDocument(doc: InvoiceDocument): InvoiceDocument[] {
	const existing = loadSavedDocuments();
	const stamped: InvoiceDocument = {
		...doc,
		updatedAt: new Date().toISOString(),
	};
	const idx = existing.findIndex((item) => item.id === stamped.id);
	const next =
		idx >= 0
			? existing.map((item) => (item.id === stamped.id ? stamped : item))
			: [stamped, ...existing];
	safeWriteJson(STORAGE_KEYS.saved, next);
	return next;
}

export function deleteSavedDocument(id: string): InvoiceDocument[] {
	const next = loadSavedDocuments().filter((item) => item.id !== id);
	safeWriteJson(STORAGE_KEYS.saved, next);
	return next;
}

export function loadSenderProfiles(): SenderProfile[] {
	const items = safeReadJson<SenderProfile[]>(STORAGE_KEYS.profiles, []);
	return Array.isArray(items) ? items : [];
}

export function saveSenderProfile(profile: SenderProfile): SenderProfile[] {
	const existing = loadSenderProfiles();
	const idx = existing.findIndex((item) => item.id === profile.id);
	const next =
		idx >= 0
			? existing.map((item) => (item.id === profile.id ? profile : item))
			: [profile, ...existing];
	safeWriteJson(STORAGE_KEYS.profiles, next);
	return next;
}

export function deleteSenderProfile(id: string): SenderProfile[] {
	const next = loadSenderProfiles().filter((item) => item.id !== id);
	safeWriteJson(STORAGE_KEYS.profiles, next);
	return next;
}

export function loadClientPresets(): ClientPreset[] {
	const items = safeReadJson<ClientPreset[]>(STORAGE_KEYS.clients, []);
	return Array.isArray(items) ? items : [];
}

export function saveClientPreset(preset: ClientPreset): ClientPreset[] {
	const existing = loadClientPresets();
	const idx = existing.findIndex((item) => item.id === preset.id);
	const next =
		idx >= 0
			? existing.map((item) => (item.id === preset.id ? preset : item))
			: [preset, ...existing];
	safeWriteJson(STORAGE_KEYS.clients, next);
	return next;
}

export function deleteClientPreset(id: string): ClientPreset[] {
	const next = loadClientPresets().filter((item) => item.id !== id);
	safeWriteJson(STORAGE_KEYS.clients, next);
	return next;
}

export function generateNextDocumentNumber(
	kind: DocumentKind,
	savedDocs: readonly InvoiceDocument[],
): string {
	const prefix = kind === "receipt" ? "RCT" : "INV";
	const year = new Date().getFullYear();
	const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);

	let maxSeq = 0;
	for (const doc of savedDocs) {
		const match = doc.documentNumber.match(pattern);
		if (match?.[1]) {
			const parsed = Number.parseInt(match[1], 10);
			if (parsed > maxSeq) maxSeq = parsed;
		}
	}

	const nextSeq = String(maxSeq + 1).padStart(3, "0");
	return `${prefix}-${year}-${nextSeq}`;
}

export function exportInvoiceBackup(): string {
	const payload: InvoiceBackupPayload = {
		version: 1,
		exportedAt: new Date().toISOString(),
		saved: loadSavedDocuments(),
		profiles: loadSenderProfiles(),
		clients: loadClientPresets(),
	};
	return JSON.stringify(payload, null, 2);
}

export function importInvoiceBackup(rawJson: string): {
	readonly ok: boolean;
	readonly error?: string;
	readonly savedCount?: number;
} {
	try {
		const parsed: unknown = JSON.parse(rawJson);
		const result = backupSchema.safeParse(parsed);
		if (!result.success) {
			return {
				ok: false,
				error:
					"Invalid backup format. Please select a JSON file exported from this tool.",
			};
		}

		const data = result.data;
		safeWriteJson(STORAGE_KEYS.saved, data.saved);
		safeWriteJson(STORAGE_KEYS.profiles, data.profiles);
		safeWriteJson(STORAGE_KEYS.clients, data.clients);
		return {
			ok: true,
			savedCount: data.saved.length,
		};
	} catch {
		return {
			ok: false,
			error: "Could not read JSON file. Please check the file and try again.",
		};
	}
}
