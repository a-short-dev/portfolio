"use client";

import {
	type ChangeEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import {
	buildWhatsAppMessage,
	computeDocumentTotals,
	convertInvoiceToReceipt,
	formatRailCopyText,
} from "@/features/invoices/invoices.calc";
import {
	deleteSavedDocument,
	exportInvoiceBackup,
	generateNextDocumentNumber,
	importInvoiceBackup,
	loadClientPresets,
	loadDraftDocument,
	loadSavedDocuments,
	loadSenderProfiles,
	saveClientPreset,
	saveDraftDocument,
	saveSenderProfile,
	upsertSavedDocument,
} from "@/features/invoices/invoices.dal";
import {
	type ClientPreset,
	createDefaultDocument,
	createId,
	type InvoiceDocument,
	type SenderProfile,
} from "@/features/invoices/invoices.schema";

export type EditorStep = 0 | 1 | 2 | 3;

export function useInvoiceWorkspace() {
	const [doc, setDoc] = useState<InvoiceDocument>(() =>
		createDefaultDocument("INV-2026-001", { deterministic: true }),
	);
	const [hydrated, setHydrated] = useState(false);
	const [step, setStep] = useState<EditorStep>(0);
	const [savedDocs, setSavedDocs] = useState<InvoiceDocument[]>([]);
	const [profiles, setProfiles] = useState<SenderProfile[]>([]);
	const [clients, setClients] = useState<ClientPreset[]>([]);
	const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
	const [historyOpen, setHistoryOpen] = useState(false);
	const [historyFilter, setHistoryFilter] = useState<
		"all" | "invoice" | "receipt"
	>("all");
	const historyBtnRef = useRef<HTMLButtonElement | null>(null);

	useEffect(() => {
		setDoc(loadDraftDocument());
		setSavedDocs(loadSavedDocuments());
		setProfiles(loadSenderProfiles());
		setClients(loadClientPresets());
		setHydrated(true);
	}, []);

	useEffect(() => {
		if (!hydrated) return;
		saveDraftDocument(doc);
	}, [doc, hydrated]);

	const handleSaveCurrent = useCallback(() => {
		const next = upsertSavedDocument(doc);
		setSavedDocs(next);
		toast.success(
			`${doc.kind === "receipt" ? "Receipt" : "Invoice"} ${doc.documentNumber} saved locally`,
		);
	}, [doc]);

	const handlePrintPdf = useCallback(() => {
		const previousTitle = document.title;
		const cleanName =
			`${doc.documentNumber || "document"}-${doc.client.company || doc.client.name || "client"}`
				.replace(/[^a-zA-Z0-9-_]+/g, "-")
				.replace(/-+/g, "-")
				.replace(/^-|-$/g, "");
		document.title = cleanName || "invoice";
		window.print();
		window.setTimeout(() => {
			document.title = previousTitle;
		}, 600);
	}, [doc.client.company, doc.client.name, doc.documentNumber]);

	useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape" && historyOpen) {
				setHistoryOpen(false);
				historyBtnRef.current?.focus();
				return;
			}
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
				e.preventDefault();
				handleSaveCurrent();
				return;
			}
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
				e.preventDefault();
				handlePrintPdf();
				return;
			}
			if (e.altKey && ["1", "2", "3", "4"].includes(e.key)) {
				e.preventDefault();
				setStep((Number(e.key) - 1) as EditorStep);
			}
		}

		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [handlePrintPdf, handleSaveCurrent, historyOpen]);

	const totals = computeDocumentTotals(doc);

	function handleCloseHistory() {
		setHistoryOpen(false);
		window.setTimeout(() => historyBtnRef.current?.focus(), 0);
	}

	function handleNewDocument() {
		const nextNum = generateNextDocumentNumber("invoice", savedDocs);
		const fresh = createDefaultDocument(nextNum);
		setDoc({
			...fresh,
			sender: doc.sender,
			payoutRails: doc.payoutRails,
			signatureName: doc.signatureName,
			theme: doc.theme,
		});
		setStep(0);
		setMobileTab("edit");
		toast.success(`Started new invoice ${nextNum}`);
	}

	async function handleCopyPrimaryDetails() {
		const primaryRail = doc.payoutRails[0];
		const text = primaryRail
			? formatRailCopyText(primaryRail)
			: buildWhatsAppMessage(doc, totals);
		if (!text) {
			toast.info("Add a payment method in Step 4 first.");
			return;
		}
		try {
			await navigator.clipboard.writeText(text);
			toast.success("Payment details copied");
		} catch {
			toast.info(text);
		}
	}

	function handleShareWhatsApp() {
		const message = buildWhatsAppMessage(doc, totals);
		const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
		window.open(url, "_blank", "noopener,noreferrer");
	}

	function handleMarkPaidAsReceipt(targetDoc: InvoiceDocument) {
		const receiptDoc = convertInvoiceToReceipt(targetDoc);
		setSavedDocs(upsertSavedDocument(receiptDoc));
		setDoc(receiptDoc);
		setHistoryOpen(false);
		setMobileTab("preview");
		toast.success(`Issued receipt ${receiptDoc.documentNumber}`);
	}

	function handleDuplicateSaved(targetDoc: InvoiceDocument) {
		const nextNum = generateNextDocumentNumber(targetDoc.kind, savedDocs);
		setDoc({
			...targetDoc,
			id: createId("doc"),
			documentNumber: nextNum,
			updatedAt: new Date().toISOString(),
		});
		setHistoryOpen(false);
		setStep(0);
		setMobileTab("edit");
		toast.success(`Duplicated as ${nextNum}`);
	}

	function handleDeleteSaved(id: string) {
		setSavedDocs(deleteSavedDocument(id));
		toast.success("Document removed from local history");
	}

	function handleSaveProfile() {
		const label = doc.sender.name.trim() || "My Profile";
		setProfiles(
			saveSenderProfile({
				id: createId("profile"),
				label,
				sender: doc.sender,
				payoutRails: doc.payoutRails,
				signatureName: doc.signatureName,
			}),
		);
		toast.success(`Saved sender profile "${label}"`);
	}

	function handleApplyProfile(profile: SenderProfile) {
		setDoc((prev) => ({
			...prev,
			sender: profile.sender,
			payoutRails:
				profile.payoutRails.length > 0 ? profile.payoutRails : prev.payoutRails,
			signatureName: profile.signatureName || prev.signatureName,
			updatedAt: new Date().toISOString(),
		}));
		toast.success(`Applied profile "${profile.label}"`);
	}

	function handleSaveClient() {
		const label =
			doc.client.company.trim() || doc.client.name.trim() || "Saved Client";
		setClients(
			saveClientPreset({
				id: createId("client"),
				label,
				client: doc.client,
				defaultCurrency: doc.currency,
			}),
		);
		toast.success(`Saved client "${label}"`);
	}

	function handleApplyClient(preset: ClientPreset) {
		setDoc((prev) => ({
			...prev,
			client: preset.client,
			currency: preset.defaultCurrency,
			updatedAt: new Date().toISOString(),
		}));
		toast.success(`Loaded client "${preset.label}"`);
	}

	function handleExportBackup() {
		const json = exportInvoiceBackup();
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = `invoices-backup-${new Date().toISOString().slice(0, 10)}.json`;
		anchor.click();
		URL.revokeObjectURL(url);
		toast.success("Backup JSON downloaded");
	}

	function handleImportBackup(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			const raw = typeof reader.result === "string" ? reader.result : "";
			const result = importInvoiceBackup(raw);
			if (!result.ok) {
				toast.error(result.error ?? "Import failed");
				return;
			}
			setSavedDocs(loadSavedDocuments());
			setProfiles(loadSenderProfiles());
			setClients(loadClientPresets());
			toast.success(
				`Restored ${result.savedCount ?? 0} saved document${result.savedCount === 1 ? "" : "s"}`,
			);
		};
		reader.readAsText(file);
		event.target.value = "";
	}

	const filteredHistory =
		historyFilter === "all"
			? savedDocs
			: savedDocs.filter((item) => item.kind === historyFilter);

	return {
		doc,
		setDoc,
		step,
		setStep,
		savedDocs,
		filteredHistory,
		profiles,
		clients,
		mobileTab,
		setMobileTab,
		historyOpen,
		setHistoryOpen,
		historyFilter,
		setHistoryFilter,
		historyBtnRef,
		handleCloseHistory,
		handleSaveCurrent,
		handlePrintPdf,
		handleNewDocument,
		handleCopyPrimaryDetails,
		handleShareWhatsApp,
		handleMarkPaidAsReceipt,
		handleDuplicateSaved,
		handleDeleteSaved,
		handleSaveProfile,
		handleApplyProfile,
		handleSaveClient,
		handleApplyClient,
		handleExportBackup,
		handleImportBackup,
	};
}
