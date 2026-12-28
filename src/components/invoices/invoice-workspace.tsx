"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
	ArrowLeft,
	CheckCircle2,
	Copy,
	Download,
	Eye,
	FilePlus2,
	History,
	MessageCircle,
	PenLine,
	Printer,
	Save,
	Trash2,
	Upload,
	X,
} from "lucide-react";
import Link from "next/link";
import {
	type ChangeEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import {
	type EditorStep,
	InvoiceEditor,
} from "@/components/invoices/invoice-editor";
import { InvoicePaper } from "@/components/invoices/invoice-paper";
import {
	buildWhatsAppMessage,
	computeDocumentTotals,
	convertInvoiceToReceipt,
	formatDocDate,
	formatMoney,
	formatRailCopyText,
} from "@/lib/invoices/calculations";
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
} from "@/lib/invoices/storage";
import {
	type ClientPreset,
	createDefaultDocument,
	createId,
	type InvoiceDocument,
	type SenderProfile,
} from "@/lib/invoices/types";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function InvoiceWorkspace() {
	// Deterministic initial state prevents SSR/client hydration mismatches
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

	// Hydrate safely from localStorage on client mount
	useEffect(() => {
		setDoc(loadDraftDocument());
		setSavedDocs(loadSavedDocuments());
		setProfiles(loadSenderProfiles());
		setClients(loadClientPresets());
		setHydrated(true);
	}, []);

	// Persist draft automatically after hydration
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

	// Keyboard shortcuts: Cmd/Ctrl+S saves, Cmd/Ctrl+P exports clean PDF, Alt+1..4 switches steps, Esc closes History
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
		const withCurrentSender: InvoiceDocument = {
			...fresh,
			sender: doc.sender,
			payoutRails: doc.payoutRails,
			signatureName: doc.signatureName,
			theme: doc.theme,
		};
		setDoc(withCurrentSender);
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
		const next = upsertSavedDocument(receiptDoc);
		setSavedDocs(next);
		setDoc(receiptDoc);
		setHistoryOpen(false);
		setMobileTab("preview");
		toast.success(`Issued receipt ${receiptDoc.documentNumber}`);
	}

	function handleDuplicateSaved(targetDoc: InvoiceDocument) {
		const nextNum = generateNextDocumentNumber(targetDoc.kind, savedDocs);
		const copy: InvoiceDocument = {
			...targetDoc,
			id: createId("doc"),
			documentNumber: nextNum,
			updatedAt: new Date().toISOString(),
		};
		setDoc(copy);
		setHistoryOpen(false);
		setStep(0);
		setMobileTab("edit");
		toast.success(`Duplicated as ${nextNum}`);
	}

	function handleDeleteSaved(id: string) {
		const next = deleteSavedDocument(id);
		setSavedDocs(next);
		toast.success("Document removed from local history");
	}

	function handleSaveProfile() {
		const label = doc.sender.name.trim() || "My Profile";
		const profile: SenderProfile = {
			id: createId("profile"),
			label,
			sender: doc.sender,
			payoutRails: doc.payoutRails,
			signatureName: doc.signatureName,
		};
		setProfiles(saveSenderProfile(profile));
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
		const preset: ClientPreset = {
			id: createId("client"),
			label,
			client: doc.client,
			defaultCurrency: doc.currency,
		};
		setClients(saveClientPreset(preset));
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

	return (
		<div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
			{/* Slim Top Action Bar (Hidden in Print) */}
			<header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg)]/92 backdrop-blur-xl">
				<div className="mx-auto flex max-w-[78rem] items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3">
					<div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
						<Link
							href="/"
							className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>Oluwaleke</span>
						</Link>
						<div className="hidden min-w-0 sm:block">
							<h1 className="truncate text-sm font-semibold text-[var(--ink)]">
								Invoice &amp; Receipt Maker
							</h1>
							<p className="text-[11px] text-[var(--ink-muted)]">
								Free, private, stored on your device
							</p>
						</div>
					</div>

					<div className="flex items-center gap-1.5 sm:gap-2">
						<button
							type="button"
							onClick={handleNewDocument}
							title="New invoice"
							aria-label="New invoice"
							className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] sm:px-3"
						>
							<FilePlus2 className="size-3.5" aria-hidden="true" />
							<span className="hidden sm:inline">New</span>
						</button>

						<button
							type="button"
							onClick={handleSaveCurrent}
							title="Save locally (Cmd/Ctrl+S)"
							aria-label="Save locally"
							className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] sm:px-3"
						>
							<Save className="size-3.5" aria-hidden="true" />
							<span className="hidden sm:inline">Save</span>
						</button>

						<button
							ref={historyBtnRef}
							type="button"
							onClick={() => setHistoryOpen(true)}
							className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] sm:px-3"
						>
							<History className="size-3.5" aria-hidden="true" />
							<span className="hidden sm:inline">History</span>
							{savedDocs.length > 0 ? (
								<span className="font-mono text-[11px] tabular-nums text-[var(--gold-soft)]">
									{savedDocs.length}
								</span>
							) : null}
						</button>

						{/* Single Primary Filled Action */}
						<button
							type="button"
							onClick={handlePrintPdf}
							title="Download PDF (Cmd/Ctrl+P)"
							className="atelier-press inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--gold)] px-3.5 text-xs font-semibold text-[var(--gold-fg)] transition-colors hover:bg-[var(--gold-soft)] sm:px-4"
						>
							<Printer className="size-3.5" aria-hidden="true" />
							<span className="sm:hidden">PDF</span>
							<span className="hidden sm:inline">Download PDF</span>
						</button>
					</div>
				</div>
			</header>

			{/* Main Split Workspace */}
			<main className="invoice-print-host mx-auto max-w-[78rem] px-4 pt-5 pb-32 sm:px-6 lg:pb-14">
				{/* Quiet Quick Action Strip on Desktop */}
				<div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
					<p className="text-xs text-[var(--ink-muted)]">
						4 quick steps — NGN/FX banks, Paystack/Stripe links, VAT 7.5% / 0%
						export, WHT &amp; instant receipts.
					</p>

					<div className="hidden items-center gap-2 lg:flex">
						{doc.kind === "invoice" ? (
							<button
								type="button"
								onClick={() => handleMarkPaidAsReceipt(doc)}
								className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--gold)]"
							>
								<CheckCircle2
									className="size-3.5 text-[var(--status-ok)]"
									aria-hidden="true"
								/>
								Mark paid &amp; issue receipt
							</button>
						) : null}

						<button
							type="button"
							onClick={() => void handleCopyPrimaryDetails()}
							className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
						>
							<Copy className="size-3.5" aria-hidden="true" />
							Copy payout details
						</button>

						<button
							type="button"
							onClick={handleShareWhatsApp}
							className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
						>
							<MessageCircle className="size-3.5" aria-hidden="true" />
							Share on WhatsApp
						</button>
					</div>
				</div>

				<div className="grid items-start gap-6 lg:grid-cols-12">
					{/* Editor Column (Hidden in Print) */}
					<div
						className={`no-print lg:col-span-5 ${
							mobileTab === "edit" ? "block" : "hidden lg:block"
						}`}
					>
						<InvoiceEditor
							doc={doc}
							onChange={setDoc}
							step={step}
							onStepChange={setStep}
							profiles={profiles}
							clients={clients}
							onSaveProfile={handleSaveProfile}
							onApplyProfile={handleApplyProfile}
							onSaveClient={handleSaveClient}
							onApplyClient={handleApplyClient}
							onPreviewMobile={() => setMobileTab("preview")}
						/>
					</div>

					{/* Sticky Print-Exact A4 Preview Column */}
					<div
						className={`min-w-0 lg:sticky lg:top-20 lg:col-span-7 ${
							mobileTab === "preview" ? "block" : "hidden lg:block"
						}`}
					>
						<InvoicePaper doc={doc} />
					</div>
				</div>
			</main>

			{/* Mobile Thumb-Zone Dock: Mode Switch + Quick Actions (Hidden in Print & Desktop) */}
			<nav
				aria-label="Mobile invoice controls"
				className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface)]/95 px-2.5 pt-2 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
			>
				<div className="mx-auto grid max-w-lg grid-cols-4 gap-1.5">
					{/* Thumb-reachable Edit / Preview Toggle */}
					<button
						type="button"
						onClick={() =>
							setMobileTab((prev) => (prev === "edit" ? "preview" : "edit"))
						}
						className="inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-2 text-[11.5px] font-medium text-[var(--gold-soft)]"
					>
						{mobileTab === "edit" ? (
							<>
								<Eye className="size-3.5 shrink-0" aria-hidden="true" />
								<span>Preview</span>
							</>
						) : (
							<>
								<PenLine className="size-3.5 shrink-0" aria-hidden="true" />
								<span>Edit</span>
							</>
						)}
					</button>

					<button
						type="button"
						onClick={() => void handleCopyPrimaryDetails()}
						aria-label="Copy payment details"
						className="inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-2 text-[11.5px] font-medium text-[var(--ink)]"
					>
						<Copy className="size-3.5 shrink-0" aria-hidden="true" />
						<span>Copy</span>
					</button>

					<button
						type="button"
						onClick={handleShareWhatsApp}
						aria-label="Share on WhatsApp"
						className="inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-2 text-[11.5px] font-medium text-[var(--ink)]"
					>
						<MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
						<span>Share</span>
					</button>

					{doc.kind === "invoice" ? (
						<button
							type="button"
							onClick={() => handleMarkPaidAsReceipt(doc)}
							className="inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[var(--gold)] px-2 text-[11.5px] font-semibold text-[var(--gold-fg)]"
						>
							<CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
							<span>Receipt</span>
						</button>
					) : (
						<button
							type="button"
							onClick={handlePrintPdf}
							className="inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[var(--gold)] px-2 text-[11.5px] font-semibold text-[var(--gold-fg)]"
						>
							<Printer className="size-3.5 shrink-0" aria-hidden="true" />
							<span>PDF</span>
						</button>
					)}
				</div>
			</nav>

			{/* Saved History & JSON Backup Drawer */}
			<AnimatePresence>
				{historyOpen ? (
					<motion.div
						key="invoice-history-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={handleCloseHistory}
						className="no-print fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
						role="dialog"
						aria-modal="true"
						aria-label="Saved invoices and backup"
					>
						<motion.div
							initial={{ x: "100%" }}
							animate={{ x: 0 }}
							exit={{ x: "100%" }}
							transition={{ duration: 0.26, ease: EASE_OUT }}
							onClick={(e) => e.stopPropagation()}
							className="flex h-dvh w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--surface)]"
						>
							<div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
								<div>
									<h2 className="text-base font-semibold text-[var(--ink)]">
										Saved history &amp; backup
									</h2>
									<p className="text-xs text-[var(--ink-muted)]">
										Stored locally in your browser
									</p>
								</div>
								<button
									type="button"
									onClick={handleCloseHistory}
									aria-label="Close history"
									className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
								>
									<X className="size-4" aria-hidden="true" />
								</button>
							</div>

							{/* Filter Pills */}
							<div className="flex gap-1.5 border-b border-[var(--border-subtle)] px-5 py-3">
								{(
									[
										["all", "All"],
										["invoice", "Invoices"],
										["receipt", "Receipts"],
									] as const
								).map(([key, label]) => {
									const active = historyFilter === key;
									return (
										<button
											key={key}
											type="button"
											onClick={() => setHistoryFilter(key)}
											className={`min-h-8 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors ${
												active
													? "bg-[var(--gold)] text-[var(--gold-fg)]"
													: "bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
											}`}
										>
											{label}
										</button>
									);
								})}
							</div>

							{/* Saved Documents List */}
							<div className="atelier-scroll flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
								{filteredHistory.length === 0 ? (
									<div className="rounded-[10px] bg-[var(--bg)] p-5 text-center text-xs leading-relaxed text-[var(--ink-muted)]">
										No saved documents yet. Click <strong>Save</strong> in the
										top bar (or press <kbd className="font-mono">⌘S</kbd>) to
										store invoices or receipts here.
									</div>
								) : (
									filteredHistory.map((item) => {
										const itemTotals = computeDocumentTotals(item);
										return (
											<div
												key={item.id}
												className="space-y-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5"
											>
												<button
													type="button"
													onClick={() => {
														setDoc(item);
														handleCloseHistory();
													}}
													className="w-full cursor-pointer text-left"
												>
													<div className="flex items-center justify-between gap-2">
														<span className="font-mono text-xs font-medium text-[var(--gold-soft)] tabular-nums">
															{item.documentNumber}
														</span>
														<span className="font-mono text-xs font-medium text-[var(--ink)] tabular-nums">
															{formatMoney(
																itemTotals.netPayable,
																item.currency,
															)}
														</span>
													</div>
													<p className="mt-1 truncate text-sm font-medium text-[var(--ink)]">
														{item.client.company ||
															item.client.name ||
															"Untitled client"}
													</p>
													<p className="mt-0.5 text-xs text-[var(--ink-muted)]">
														{item.projectTitle || "No title"} ·{" "}
														{formatDocDate(item.issueDate)}
													</p>
												</button>

												<div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
													<div className="flex items-center gap-2">
														{item.kind === "invoice" ? (
															<button
																type="button"
																onClick={() => handleMarkPaidAsReceipt(item)}
																className="cursor-pointer text-xs font-medium text-[var(--status-ok)] hover:underline"
															>
																Issue receipt
															</button>
														) : null}
														<button
															type="button"
															onClick={() => handleDuplicateSaved(item)}
															className="cursor-pointer text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
														>
															Duplicate
														</button>
													</div>

													<button
														type="button"
														onClick={() => handleDeleteSaved(item.id)}
														aria-label={`Delete ${item.documentNumber}`}
														className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
													>
														<Trash2 className="size-3.5" aria-hidden="true" />
													</button>
												</div>
											</div>
										);
									})
								)}
							</div>

							{/* Backup Export / Import Footer */}
							<div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-5 py-4">
								<button
									type="button"
									onClick={handleExportBackup}
									className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
								>
									<Download className="size-3.5" aria-hidden="true" />
									Export JSON
								</button>

								<label className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]">
									<Upload className="size-3.5" aria-hidden="true" />
									Import JSON
									<input
										type="file"
										accept="application/json"
										onChange={handleImportBackup}
										className="sr-only"
									/>
								</label>
							</div>
						</motion.div>
					</motion.div>
				) : null}
			</AnimatePresence>
		</div>
	);
}
