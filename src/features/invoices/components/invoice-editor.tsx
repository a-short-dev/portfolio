"use client";

import {
	ArrowLeft,
	ArrowRight,
	Copy,
	Globe,
	ImagePlus,
	Link2,
	Plus,
	Save,
	Trash2,
	Users,
} from "lucide-react";
import { type ChangeEvent, type KeyboardEvent, useRef, useState } from "react";
import { toast } from "sonner";
import {
	computeDocumentTotals,
	formatMoney,
	isForeignCountry,
} from "@/features/invoices/invoices.calc";
import {
	addDaysIsoDate,
	type BusinessStatus,
	type ClientPreset,
	CURRENCIES,
	type CurrencyCode,
	createEmptyPayoutRail,
	createId,
	type DiscountType,
	type DocumentKind,
	ENGAGEMENT_LABELS,
	type EngagementType,
	type InvoiceDocument,
	type InvoiceLineItem,
	PAPER_THEMES,
	type PayoutRail,
	type PayoutRailKind,
	type SenderProfile,
	sanitizeExternalUrl,
	type TaxMode,
	type TeamSplitEntry,
} from "@/features/invoices/invoices.schema";

export type EditorStep = 0 | 1 | 2 | 3;

export interface InvoiceEditorProps {
	readonly doc: InvoiceDocument;
	readonly onChange: (next: InvoiceDocument) => void;
	readonly step: EditorStep;
	readonly onStepChange: (next: EditorStep) => void;
	readonly profiles: readonly SenderProfile[];
	readonly clients: readonly ClientPreset[];
	readonly onSaveProfile: () => void;
	readonly onApplyProfile: (profile: SenderProfile) => void;
	readonly onSaveClient: () => void;
	readonly onApplyClient: (preset: ClientPreset) => void;
	readonly onPreviewMobile: () => void;
}

const STEPS: ReadonlyArray<{
	readonly id: EditorStep;
	readonly num: string;
	readonly label: string;
	readonly hint: string;
}> = [
	{ id: 0, num: "1", label: "Basics", hint: "Type, dates & currency" },
	{ id: 1, num: "2", label: "Parties", hint: "Logo, sender & client" },
	{ id: 2, num: "3", label: "Items", hint: "Deliverables, VAT & WHT" },
	{ id: 3, num: "4", label: "Pay & Style", hint: "Banks, links & theme" },
];

const QUICK_RAILS: ReadonlyArray<{
	readonly kind: PayoutRailKind;
	readonly shortLabel: string;
}> = [
	{ kind: "ngn_bank", shortLabel: "NGN Bank" },
	{ kind: "payment_link", shortLabel: "Paystack / Link" },
	{ kind: "usd_ach", shortLabel: "USD ACH" },
	{ kind: "gbp_uk", shortLabel: "GBP UK" },
	{ kind: "eur_iban", shortLabel: "EUR IBAN" },
	{ kind: "intl_swift", shortLabel: "SWIFT Wire" },
	{ kind: "crypto", shortLabel: "USDC / USDT" },
];

const INPUT_CLASS =
	"min-h-11 w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 transition-colors focus:border-[var(--gold)] focus:outline-none";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-[var(--ink-muted)]";

export function InvoiceEditor({
	doc,
	onChange,
	step,
	onStepChange,
	profiles,
	clients,
	onSaveProfile,
	onApplyProfile,
	onSaveClient,
	onApplyClient,
	onPreviewMobile,
}: InvoiceEditorProps) {
	const [logoUrlInput, setLogoUrlInput] = useState("");
	const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const panelTopRef = useRef<HTMLDivElement | null>(null);

	const totals = computeDocumentTotals(doc);
	const foreignClient = isForeignCountry(doc.client.country);

	function patchDoc(partial: Partial<InvoiceDocument>) {
		onChange({
			...doc,
			...partial,
			updatedAt: new Date().toISOString(),
		});
	}

	function patchSender(partial: Partial<InvoiceDocument["sender"]>) {
		patchDoc({ sender: { ...doc.sender, ...partial } });
	}

	function patchClient(partial: Partial<InvoiceDocument["client"]>) {
		patchDoc({ client: { ...doc.client, ...partial } });
	}

	function patchTax(partial: Partial<InvoiceDocument["tax"]>) {
		patchDoc({ tax: { ...doc.tax, ...partial } });
	}

	function patchReceipt(partial: Partial<InvoiceDocument["receipt"]>) {
		patchDoc({ receipt: { ...doc.receipt, ...partial } });
	}

	function goToStep(next: EditorStep) {
		onStepChange(next);
		panelTopRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "nearest",
		});
	}

	function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
		if (e.key === "ArrowRight") {
			e.preventDefault();
			const next = ((idx + 1) % STEPS.length) as EditorStep;
			goToStep(next);
			tabRefs.current[next]?.focus();
		} else if (e.key === "ArrowLeft") {
			e.preventDefault();
			const prev = ((idx - 1 + STEPS.length) % STEPS.length) as EditorStep;
			goToStep(prev);
			tabRefs.current[prev]?.focus();
		} else if (e.key === "Home") {
			e.preventDefault();
			goToStep(0);
			tabRefs.current[0]?.focus();
		} else if (e.key === "End") {
			e.preventDefault();
			goToStep(3);
			tabRefs.current[3]?.focus();
		}
	}

	function updateItem(id: string, partial: Partial<InvoiceLineItem>) {
		patchDoc({
			items: doc.items.map((item) =>
				item.id === id ? { ...item, ...partial } : item,
			),
		});
	}

	function addItem() {
		patchDoc({
			items: [
				...doc.items,
				{
					id: createId("item"),
					description: "",
					quantity: 1,
					rate: 0,
					unitLabel: "",
				},
			],
		});
	}

	function duplicateItem(item: InvoiceLineItem) {
		patchDoc({
			items: [...doc.items, { ...item, id: createId("item") }],
		});
	}

	function removeItem(id: string) {
		if (doc.items.length <= 1) {
			toast.info("Keep at least one line item.");
			return;
		}
		patchDoc({ items: doc.items.filter((item) => item.id !== id) });
	}

	function updateRail(id: string, partial: Partial<PayoutRail>) {
		patchDoc({
			payoutRails: doc.payoutRails.map((rail) =>
				rail.id === id ? { ...rail, ...partial } : rail,
			),
		});
	}

	function addRail(kind: PayoutRailKind) {
		const fresh = createEmptyPayoutRail(kind);
		const prefilled: PayoutRail =
			kind === "ngn_bank" ||
			kind === "usd_ach" ||
			kind === "gbp_uk" ||
			kind === "eur_iban" ||
			kind === "intl_swift"
				? { ...fresh, accountName: doc.sender.name }
				: fresh;
		patchDoc({
			payoutRails: [...doc.payoutRails, prefilled],
		});
		toast.success(`Added ${prefilled.label}`);
	}

	function removeRail(id: string) {
		patchDoc({
			payoutRails: doc.payoutRails.filter((rail) => rail.id !== id),
		});
	}

	function addTeamSplit() {
		const next: TeamSplitEntry = {
			id: createId("split"),
			name: "",
			role: "",
			sharePercent: 50,
		};
		patchDoc({ teamSplits: [...doc.teamSplits, next] });
	}

	function updateTeamSplit(id: string, partial: Partial<TeamSplitEntry>) {
		patchDoc({
			teamSplits: doc.teamSplits.map((entry) =>
				entry.id === id ? { ...entry, ...partial } : entry,
			),
		});
	}

	function removeTeamSplit(id: string) {
		patchDoc({
			teamSplits: doc.teamSplits.filter((entry) => entry.id !== id),
		});
	}

	function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			toast.error("Please select a PNG, JPG, SVG, or WebP image.");
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			const src = typeof reader.result === "string" ? reader.result : "";
			if (!src) return;
			if (file.type === "image/svg+xml") {
				patchSender({ logoDataUrl: src });
				toast.success("SVG logo added");
				return;
			}
			const img = new Image();
			img.onload = () => {
				const maxSide = 280;
				const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.width * scale));
				canvas.height = Math.max(1, Math.round(img.height * scale));
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					patchSender({ logoDataUrl: src });
					return;
				}
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				patchSender({ logoDataUrl: canvas.toDataURL("image/png") });
				toast.success("Logo added");
			};
			img.src = src;
		};
		reader.readAsDataURL(file);
		event.target.value = "";
	}

	function handleApplyLogoUrl() {
		const safe = sanitizeExternalUrl(logoUrlInput);
		if (!safe) {
			toast.error("Enter a valid https:// image URL.");
			return;
		}
		patchSender({ logoDataUrl: safe });
		setLogoUrlInput("");
		toast.success("Logo URL applied");
	}

	function handleSwitchKind(nextKind: DocumentKind) {
		if (nextKind === doc.kind) return;
		const nextNum =
			nextKind === "receipt"
				? doc.documentNumber.replace(/^INV/, "RCT")
				: doc.documentNumber.replace(/^RCT/, "INV");
		patchDoc({
			kind: nextKind,
			documentNumber: nextNum,
			amountPaid:
				nextKind === "receipt" && doc.amountPaid === 0
					? totals.netPayable
					: doc.amountPaid,
		});
	}

	const activeMeta = STEPS[step];

	return (
		<div ref={panelTopRef} className="space-y-4">
			{/* 4-Step Non-Linear Stepper (WAI-ARIA Tablist, Keyboard Arrow Support) */}
			<div
				role="tablist"
				aria-label="Invoice creation steps"
				className="grid grid-cols-4 gap-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-1.5"
			>
				{STEPS.map((item, idx) => {
					const active = step === item.id;
					return (
						<button
							key={item.id}
							ref={(el) => {
								tabRefs.current[idx] = el;
							}}
							id={`step-tab-${item.id}`}
							type="button"
							role="tab"
							aria-selected={active}
							aria-controls={`step-panel-${item.id}`}
							tabIndex={active ? 0 : -1}
							onClick={() => goToStep(item.id)}
							onKeyDown={(e) => handleTabKeyDown(e, idx)}
							className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-[8px] px-1.5 py-1.5 text-center transition-colors ${
								active
									? "bg-[var(--gold)] text-[var(--gold-fg)]"
									: "text-[var(--ink-muted)] hover:bg-[var(--bg)]/60 hover:text-[var(--ink)]"
							}`}
						>
							<span className="font-mono text-[10px] font-medium tabular-nums opacity-80">
								0{item.num}
							</span>
							<span className="text-[11.5px] font-medium leading-tight">
								{item.label}
							</span>
						</button>
					);
				})}
			</div>

			{/* Active Step Surface */}
			<div
				id={`step-panel-${step}`}
				role="tabpanel"
				aria-labelledby={`step-tab-${step}`}
				className="space-y-5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5"
			>
				<div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
					<div>
						<h2 className="text-sm font-semibold text-[var(--ink)]">
							{activeMeta.label}
						</h2>
						<p className="text-xs text-[var(--ink-muted)]">{activeMeta.hint}</p>
					</div>
					<span
						aria-live="polite"
						className="font-mono text-xs font-medium tabular-nums text-[var(--gold-soft)]"
					>
						{formatMoney(totals.balanceDue, doc.currency)}
					</span>
				</div>

				{/* STEP 1: BASICS */}
				{step === 0 ? (
					<div className="space-y-4">
						{/* Invoice vs Receipt Mode */}
						<div className="grid grid-cols-2 gap-2 rounded-[10px] bg-[var(--bg)] p-1">
							{(["invoice", "receipt"] as const).map((kind) => {
								const active = doc.kind === kind;
								return (
									<button
										key={kind}
										type="button"
										onClick={() => handleSwitchKind(kind)}
										className={`min-h-10 cursor-pointer rounded-[8px] text-xs font-medium transition-colors ${
											active
												? "bg-[var(--gold)] text-[var(--gold-fg)]"
												: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
										}`}
									>
										{kind === "invoice" ? "Invoice" : "Payment receipt"}
									</button>
								);
							})}
						</div>

						<div className="grid gap-3 sm:grid-cols-2">
							<div>
								<label htmlFor="doc-number" className={LABEL_CLASS}>
									{doc.kind === "receipt" ? "Receipt number" : "Invoice number"}
								</label>
								<input
									id="doc-number"
									type="text"
									value={doc.documentNumber}
									onChange={(e) => patchDoc({ documentNumber: e.target.value })}
									className={`${INPUT_CLASS} font-mono tabular-nums`}
								/>
							</div>

							<div>
								<label htmlFor="doc-currency" className={LABEL_CLASS}>
									Currency
								</label>
								<select
									id="doc-currency"
									value={doc.currency}
									onChange={(e) =>
										patchDoc({ currency: e.target.value as CurrencyCode })
									}
									className={INPUT_CLASS}
								>
									{CURRENCIES.map((item) => (
										<option key={item.code} value={item.code}>
											{item.label}
										</option>
									))}
								</select>
							</div>

							<div>
								<label htmlFor="doc-issue-date" className={LABEL_CLASS}>
									Issue date
								</label>
								<input
									id="doc-issue-date"
									type="date"
									value={doc.issueDate}
									onChange={(e) => patchDoc({ issueDate: e.target.value })}
									className={`${INPUT_CLASS} font-mono tabular-nums`}
								/>
							</div>

							{doc.kind === "invoice" ? (
								<div>
									<div className="mb-1.5 flex items-center justify-between">
										<label
											htmlFor="doc-due-date"
											className="text-xs font-medium text-[var(--ink-muted)]"
										>
											Due date
										</label>
										<div className="flex gap-2 font-mono text-[11px]">
											{[0, 7, 14, 30].map((days) => (
												<button
													key={days}
													type="button"
													onClick={() =>
														patchDoc({
															dueDate: addDaysIsoDate(doc.issueDate, days),
														})
													}
													className="cursor-pointer text-[var(--gold-soft)] hover:underline"
												>
													{days === 0 ? "Now" : `+${days}d`}
												</button>
											))}
										</div>
									</div>
									<input
										id="doc-due-date"
										type="date"
										value={doc.dueDate}
										onChange={(e) => patchDoc({ dueDate: e.target.value })}
										className={`${INPUT_CLASS} font-mono tabular-nums`}
									/>
								</div>
							) : (
								<div>
									<label htmlFor="receipt-pay-date" className={LABEL_CLASS}>
										Payment date
									</label>
									<input
										id="receipt-pay-date"
										type="date"
										value={doc.receipt.paymentDate}
										onChange={(e) =>
											patchReceipt({ paymentDate: e.target.value })
										}
										className={`${INPUT_CLASS} font-mono tabular-nums`}
									/>
								</div>
							)}
						</div>

						{doc.kind === "receipt" ? (
							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="receipt-method" className={LABEL_CLASS}>
										Payment method
									</label>
									<input
										id="receipt-method"
										type="text"
										placeholder="Bank Transfer (NIP), Wise, Grey, Paystack"
										value={doc.receipt.paymentMethod}
										onChange={(e) =>
											patchReceipt({ paymentMethod: e.target.value })
										}
										className={INPUT_CLASS}
									/>
								</div>
								<div>
									<label htmlFor="receipt-ref" className={LABEL_CLASS}>
										Transaction reference
									</label>
									<input
										id="receipt-ref"
										type="text"
										placeholder="NIP Session ID / Transfer Ref"
										value={doc.receipt.reference}
										onChange={(e) =>
											patchReceipt({ reference: e.target.value })
										}
										className={`${INPUT_CLASS} font-mono`}
									/>
								</div>
							</div>
						) : null}

						<div className="grid gap-3 sm:grid-cols-2">
							<div>
								<label htmlFor="doc-engagement" className={LABEL_CLASS}>
									Work arrangement
								</label>
								<select
									id="doc-engagement"
									value={doc.engagementType}
									onChange={(e) =>
										patchDoc({
											engagementType: e.target.value as EngagementType,
										})
									}
									className={INPUT_CLASS}
								>
									{(
										Object.entries(ENGAGEMENT_LABELS) as [
											EngagementType,
											string,
										][]
									).map(([value, label]) => (
										<option key={value} value={value}>
											{label}
										</option>
									))}
								</select>
							</div>

							<div>
								<label htmlFor="doc-project" className={LABEL_CLASS}>
									Project title
								</label>
								<input
									id="doc-project"
									type="text"
									placeholder="e.g. Mobile App Sprint 2"
									value={doc.projectTitle}
									onChange={(e) => patchDoc({ projectTitle: e.target.value })}
									className={INPUT_CLASS}
								/>
							</div>
						</div>

						{doc.engagementType === "milestone" ? (
							<div>
								<label htmlFor="doc-milestone" className={LABEL_CLASS}>
									Milestone label
								</label>
								<input
									id="doc-milestone"
									type="text"
									placeholder="e.g. Milestone 1 of 2 (50% Upfront Deposit)"
									value={doc.milestoneLabel}
									onChange={(e) => patchDoc({ milestoneLabel: e.target.value })}
									className={INPUT_CLASS}
								/>
							</div>
						) : null}

						{doc.engagementType === "retainer" ? (
							<div>
								<label htmlFor="doc-retainer" className={LABEL_CLASS}>
									Billing period
								</label>
								<input
									id="doc-retainer"
									type="text"
									placeholder="e.g. 01 Dec 2026 – 31 Dec 2026"
									value={doc.retainerPeriod}
									onChange={(e) => patchDoc({ retainerPeriod: e.target.value })}
									className={INPUT_CLASS}
								/>
							</div>
						) : null}

						{doc.engagementType === "subcontract" ? (
							<div>
								<label htmlFor="doc-subcontract" className={LABEL_CLASS}>
									Subcontract / agency note
								</label>
								<input
									id="doc-subcontract"
									type="text"
									placeholder="e.g. Subcontracted frontend engineering via Studio X"
									value={doc.contractingNote}
									onChange={(e) =>
										patchDoc({ contractingNote: e.target.value })
									}
									className={INPUT_CLASS}
								/>
							</div>
						) : null}
					</div>
				) : null}

				{/* STEP 2: PARTIES & BRAND LOGO */}
				{step === 1 ? (
					<div className="space-y-6">
						{/* Prominent Brand Logo Controls */}
						<div className="space-y-3 rounded-[10px] bg-[var(--bg)] p-3.5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<span className="text-xs font-medium text-[var(--ink)]">
									Brand logo (optional)
								</span>
								{doc.sender.logoDataUrl ? (
									<div className="flex items-center gap-1.5">
										{(["sm", "md", "lg"] as const).map((sz) => (
											<button
												key={sz}
												type="button"
												onClick={() => patchSender({ logoSize: sz })}
												className={`min-h-7 cursor-pointer rounded-full px-2.5 font-mono text-[11px] font-medium ${
													(doc.sender.logoSize ?? "md") === sz
														? "bg-[var(--gold)] text-[var(--gold-fg)]"
														: "bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
												}`}
											>
												{sz.toUpperCase()}
											</button>
										))}
										<button
											type="button"
											onClick={() => patchSender({ logoDataUrl: "" })}
											className="ml-1 cursor-pointer text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
										>
											Remove
										</button>
									</div>
								) : null}
							</div>

							<div className="flex flex-wrap items-center gap-3">
								{doc.sender.logoDataUrl ? (
									// biome-ignore lint/performance/noImgElement: Local data URL or pasted brand logo preview
									<img
										src={doc.sender.logoDataUrl}
										alt="Brand logo preview"
										className="h-11 w-auto max-w-28 rounded-[6px] bg-white/95 p-1 object-contain"
									/>
								) : null}

								<label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3.5 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)]">
									<ImagePlus className="size-4" aria-hidden="true" />
									<span>
										{doc.sender.logoDataUrl
											? "Change file"
											: "Upload PNG / SVG"}
									</span>
									<input
										type="file"
										accept="image/*"
										onChange={handleLogoUpload}
										className="sr-only"
									/>
								</label>

								<div className="flex min-w-[200px] flex-1 items-center gap-1.5">
									<input
										type="url"
										aria-label="Paste logo image URL"
										placeholder="Or paste logo URL (https://...)"
										value={logoUrlInput}
										onChange={(e) => setLogoUrlInput(e.target.value)}
										className="min-h-10 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--gold)] focus:outline-none"
									/>
									<button
										type="button"
										onClick={handleApplyLogoUrl}
										className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
									>
										Use URL
									</button>
								</div>
							</div>
						</div>

						{/* Your Details (From) */}
						<div className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h3 className="text-xs font-semibold text-[var(--gold-soft)]">
									Your details (From)
								</h3>
								<button
									type="button"
									onClick={onSaveProfile}
									className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--gold-soft)] hover:underline"
								>
									<Save className="size-3.5" aria-hidden="true" />
									Save profile
								</button>
							</div>

							{profiles.length > 0 ? (
								<div className="flex flex-wrap gap-1.5">
									{profiles.map((profile) => (
										<button
											key={profile.id}
											type="button"
											onClick={() => onApplyProfile(profile)}
											className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--ink)] hover:border-[var(--gold)]"
										>
											{profile.label}
										</button>
									))}
								</div>
							) : null}

							<div className="grid grid-cols-2 gap-2 rounded-[10px] bg-[var(--bg)] p-1">
								{(
									[
										["individual", "Individual / Freelancer"],
										["registered", "Registered (BN / LTD)"],
									] as readonly [BusinessStatus, string][]
								).map(([status, label]) => {
									const active = doc.sender.businessStatus === status;
									return (
										<button
											key={status}
											type="button"
											onClick={() => patchSender({ businessStatus: status })}
											className={`min-h-9 cursor-pointer rounded-[8px] px-2 text-xs font-medium transition-colors ${
												active
													? "bg-[var(--surface-raised)] text-[var(--gold-soft)]"
													: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
											}`}
										>
											{label}
										</button>
									);
								})}
							</div>

							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="sender-name" className={LABEL_CLASS}>
										{doc.sender.businessStatus === "registered"
											? "Registered business name"
											: "Your full name"}
									</label>
									<input
										id="sender-name"
										type="text"
										value={doc.sender.name}
										onChange={(e) => patchSender({ name: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="sender-role" className={LABEL_CLASS}>
										Role or service line
									</label>
									<input
										id="sender-role"
										type="text"
										placeholder="Full-Stack Developer, Designer..."
										value={doc.sender.roleOrTagline}
										onChange={(e) =>
											patchSender({ roleOrTagline: e.target.value })
										}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="sender-email" className={LABEL_CLASS}>
										Email
									</label>
									<input
										id="sender-email"
										type="email"
										value={doc.sender.email}
										onChange={(e) => patchSender({ email: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="sender-phone" className={LABEL_CLASS}>
										Phone / WhatsApp
									</label>
									<input
										id="sender-phone"
										type="tel"
										value={doc.sender.phone}
										onChange={(e) => patchSender({ phone: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div className="sm:col-span-2">
									<label htmlFor="sender-address" className={LABEL_CLASS}>
										Address
									</label>
									<input
										id="sender-address"
										type="text"
										value={doc.sender.address}
										onChange={(e) => patchSender({ address: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="sender-tin" className={LABEL_CLASS}>
										TIN (optional)
									</label>
									<input
										id="sender-tin"
										type="text"
										placeholder="10-digit Tax ID"
										value={doc.sender.tin}
										onChange={(e) => patchSender({ tin: e.target.value })}
										className={`${INPUT_CLASS} font-mono tabular-nums`}
									/>
								</div>

								{doc.sender.businessStatus === "registered" ? (
									<>
										<div>
											<label htmlFor="sender-rc" className={LABEL_CLASS}>
												CAC RC / BN number
											</label>
											<input
												id="sender-rc"
												type="text"
												placeholder="RC 1234567"
												value={doc.sender.rcNumber}
												onChange={(e) =>
													patchSender({ rcNumber: e.target.value })
												}
												className={`${INPUT_CLASS} font-mono`}
											/>
										</div>
										<div>
											<label htmlFor="sender-vat" className={LABEL_CLASS}>
												VAT number (optional)
											</label>
											<input
												id="sender-vat"
												type="text"
												value={doc.sender.vatNumber}
												onChange={(e) =>
													patchSender({ vatNumber: e.target.value })
												}
												className={`${INPUT_CLASS} font-mono`}
											/>
										</div>
									</>
								) : null}
							</div>
						</div>

						{/* Client Details (Bill To) */}
						<div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h3 className="text-xs font-semibold text-[var(--gold-soft)]">
									Client details (Bill to)
								</h3>
								<button
									type="button"
									onClick={onSaveClient}
									className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
								>
									<Save className="size-3.5" aria-hidden="true" />
									Save client
								</button>
							</div>

							{clients.length > 0 ? (
								<div className="flex flex-wrap gap-1.5">
									{clients.map((preset) => (
										<button
											key={preset.id}
											type="button"
											onClick={() => onApplyClient(preset)}
											className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--ink)] hover:border-[var(--gold)]"
										>
											{preset.label}
										</button>
									))}
								</div>
							) : null}

							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="client-company" className={LABEL_CLASS}>
										Client company or brand
									</label>
									<input
										id="client-company"
										type="text"
										value={doc.client.company}
										onChange={(e) => patchClient({ company: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="client-name" className={LABEL_CLASS}>
										Contact person
									</label>
									<input
										id="client-name"
										type="text"
										value={doc.client.name}
										onChange={(e) => patchClient({ name: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="client-email" className={LABEL_CLASS}>
										Client email
									</label>
									<input
										id="client-email"
										type="email"
										value={doc.client.email}
										onChange={(e) => patchClient({ email: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div>
									<label htmlFor="client-country" className={LABEL_CLASS}>
										Country
									</label>
									<input
										id="client-country"
										type="text"
										placeholder="Nigeria, United States, UK..."
										value={doc.client.country}
										onChange={(e) => patchClient({ country: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>

								<div className="sm:col-span-2">
									<label htmlFor="client-address" className={LABEL_CLASS}>
										Client address
									</label>
									<input
										id="client-address"
										type="text"
										value={doc.client.address}
										onChange={(e) => patchClient({ address: e.target.value })}
										className={INPUT_CLASS}
									/>
								</div>
							</div>

							{foreignClient && doc.tax.mode !== "export_zero" ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-[var(--bg)] px-3 py-2.5 text-xs text-[var(--ink-muted)]">
									<span className="inline-flex items-center gap-2">
										<Globe
											className="size-3.5 shrink-0 text-[var(--gold-soft)]"
											aria-hidden="true"
										/>
										Foreign client detected — exported services are typically 0%
										VAT.
									</span>
									<button
										type="button"
										onClick={() =>
											patchTax({ mode: "export_zero", whtEnabled: false })
										}
										className="cursor-pointer font-medium text-[var(--gold-soft)] hover:underline"
									>
										Apply 0% export VAT
									</button>
								</div>
							) : null}
						</div>
					</div>
				) : null}

				{/* STEP 3: ITEMS, TEAM SPLIT & TAXES */}
				{step === 2 ? (
					<div className="space-y-5">
						{/* Line Items */}
						<div className="space-y-3">
							{doc.items.map((item, index) => {
								const lineTotal =
									(Number.isFinite(item.quantity) ? item.quantity : 0) *
									(Number.isFinite(item.rate) ? item.rate : 0);
								return (
									<div
										key={item.id}
										className="space-y-2.5 rounded-[10px] bg-[var(--bg)] p-3.5"
									>
										<div className="flex items-center justify-between gap-2">
											<span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
												Item {String(index + 1).padStart(2, "0")} —{" "}
												<span className="text-[var(--gold-soft)]">
													{formatMoney(lineTotal, doc.currency)}
												</span>
											</span>
											<div className="flex items-center gap-1">
												<button
													type="button"
													onClick={() => duplicateItem(item)}
													aria-label={`Duplicate item ${index + 1}`}
													title="Duplicate item"
													className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
												>
													<Copy className="size-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													onClick={() => removeItem(item.id)}
													aria-label={`Remove item ${index + 1}`}
													title="Remove item"
													className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
												>
													<Trash2 className="size-3.5" aria-hidden="true" />
												</button>
											</div>
										</div>

										<div>
											<label
												htmlFor={`item-desc-${item.id}`}
												className={LABEL_CLASS}
											>
												Description
											</label>
											<input
												id={`item-desc-${item.id}`}
												type="text"
												placeholder="e.g. Next.js dashboard & Paystack integration"
												value={item.description}
												onChange={(e) =>
													updateItem(item.id, { description: e.target.value })
												}
												className={INPUT_CLASS}
											/>
										</div>

										<div className="grid grid-cols-3 gap-2">
											<div>
												<label
													htmlFor={`item-qty-${item.id}`}
													className={LABEL_CLASS}
												>
													Qty
												</label>
												<input
													id={`item-qty-${item.id}`}
													type="number"
													min="0"
													step="any"
													value={item.quantity}
													onChange={(e) =>
														updateItem(item.id, {
															quantity: Number.parseFloat(e.target.value) || 0,
														})
													}
													className={`${INPUT_CLASS} font-mono tabular-nums`}
												/>
											</div>
											<div>
												<label
													htmlFor={`item-rate-${item.id}`}
													className={LABEL_CLASS}
												>
													Rate ({doc.currency})
												</label>
												<input
													id={`item-rate-${item.id}`}
													type="number"
													min="0"
													step="any"
													value={item.rate}
													onChange={(e) =>
														updateItem(item.id, {
															rate: Number.parseFloat(e.target.value) || 0,
														})
													}
													className={`${INPUT_CLASS} font-mono tabular-nums`}
												/>
											</div>
											<div>
												<label
													htmlFor={`item-unit-${item.id}`}
													className={LABEL_CLASS}
												>
													Unit
												</label>
												<input
													id={`item-unit-${item.id}`}
													type="text"
													placeholder="hr / sprint"
													value={item.unitLabel}
													onChange={(e) =>
														updateItem(item.id, { unitLabel: e.target.value })
													}
													className={INPUT_CLASS}
												/>
											</div>
										</div>
									</div>
								);
							})}

							<div className="flex flex-wrap items-center justify-between gap-2">
								<button
									type="button"
									onClick={addItem}
									className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3.5 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)]"
								>
									<Plus className="size-3.5" aria-hidden="true" />
									Add line item
								</button>

								<button
									type="button"
									onClick={addTeamSplit}
									className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
								>
									<Users className="size-3.5" aria-hidden="true" />
									Add team split
								</button>
							</div>
						</div>

						{/* Optional Team Splits */}
						{doc.teamSplits.length > 0 ? (
							<div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<span className="text-xs font-medium text-[var(--ink)]">
										Collaborator / team split
									</span>
									<label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-muted)]">
										<input
											type="checkbox"
											checked={doc.showTeamSplitsOnPdf}
											onChange={(e) =>
												patchDoc({ showTeamSplitsOnPdf: e.target.checked })
											}
											className="accent-[var(--gold)]"
										/>
										Show on client PDF
									</label>
								</div>

								{doc.teamSplits.map((member) => (
									<div
										key={member.id}
										className="grid grid-cols-12 items-end gap-2"
									>
										<div className="col-span-5">
											<label
												htmlFor={`split-name-${member.id}`}
												className={LABEL_CLASS}
											>
												Name
											</label>
											<input
												id={`split-name-${member.id}`}
												type="text"
												placeholder="Collaborator"
												value={member.name}
												onChange={(e) =>
													updateTeamSplit(member.id, { name: e.target.value })
												}
												className={INPUT_CLASS}
											/>
										</div>
										<div className="col-span-4">
											<label
												htmlFor={`split-role-${member.id}`}
												className={LABEL_CLASS}
											>
												Role
											</label>
											<input
												id={`split-role-${member.id}`}
												type="text"
												placeholder="UI Design"
												value={member.role}
												onChange={(e) =>
													updateTeamSplit(member.id, { role: e.target.value })
												}
												className={INPUT_CLASS}
											/>
										</div>
										<div className="col-span-2">
											<label
												htmlFor={`split-pct-${member.id}`}
												className={LABEL_CLASS}
											>
												%
											</label>
											<input
												id={`split-pct-${member.id}`}
												type="number"
												min="0"
												max="100"
												value={member.sharePercent}
												onChange={(e) =>
													updateTeamSplit(member.id, {
														sharePercent:
															Number.parseFloat(e.target.value) || 0,
													})
												}
												className={`${INPUT_CLASS} font-mono tabular-nums`}
											/>
										</div>
										<div className="col-span-1 flex justify-end">
											<button
												type="button"
												onClick={() => removeTeamSplit(member.id)}
												aria-label="Remove collaborator"
												className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
											>
												<Trash2 className="size-3.5" aria-hidden="true" />
											</button>
										</div>
									</div>
								))}
							</div>
						) : null}

						{/* Taxes, Discount & Deposit */}
						<div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
							<h3 className="text-xs font-semibold text-[var(--gold-soft)]">
								Taxes, discount &amp; deposit
							</h3>

							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="tax-mode" className={LABEL_CLASS}>
										VAT treatment
									</label>
									<select
										id="tax-mode"
										value={doc.tax.mode}
										onChange={(e) =>
											patchTax({ mode: e.target.value as TaxMode })
										}
										className={INPUT_CLASS}
									>
										<option value="none">No VAT / Exempt</option>
										<option value="vat_7_5">Nigeria Standard VAT (7.5%)</option>
										<option value="export_zero">
											Export of Services (0% Zero-Rated)
										</option>
										<option value="custom">Custom VAT rate (%)</option>
									</select>
								</div>

								{doc.tax.mode === "custom" ? (
									<div>
										<label htmlFor="tax-custom-rate" className={LABEL_CLASS}>
											Custom VAT %
										</label>
										<input
											id="tax-custom-rate"
											type="number"
											min="0"
											max="100"
											step="0.5"
											value={doc.tax.customRate}
											onChange={(e) =>
												patchTax({
													customRate: Number.parseFloat(e.target.value) || 0,
												})
											}
											className={`${INPUT_CLASS} font-mono tabular-nums`}
										/>
									</div>
								) : (
									<div>
										<label htmlFor="amount-paid" className={LABEL_CLASS}>
											{doc.kind === "receipt"
												? `Amount paid (${doc.currency})`
												: `Previously paid / deposit (${doc.currency})`}
										</label>
										<input
											id="amount-paid"
											type="number"
											min="0"
											step="any"
											value={doc.amountPaid}
											onChange={(e) =>
												patchDoc({
													amountPaid: Number.parseFloat(e.target.value) || 0,
												})
											}
											className={`${INPUT_CLASS} font-mono tabular-nums`}
										/>
									</div>
								)}

								<div>
									<label htmlFor="discount-type" className={LABEL_CLASS}>
										Discount type
									</label>
									<select
										id="discount-type"
										value={doc.discountType}
										onChange={(e) =>
											patchDoc({ discountType: e.target.value as DiscountType })
										}
										className={INPUT_CLASS}
									>
										<option value="percent">Percentage (%)</option>
										<option value="flat">Flat amount ({doc.currency})</option>
									</select>
								</div>

								<div>
									<label htmlFor="discount-value" className={LABEL_CLASS}>
										Discount value
									</label>
									<input
										id="discount-value"
										type="number"
										min="0"
										step="any"
										value={doc.discountValue}
										onChange={(e) =>
											patchDoc({
												discountValue: Number.parseFloat(e.target.value) || 0,
											})
										}
										className={`${INPUT_CLASS} font-mono tabular-nums`}
									/>
								</div>
							</div>

							{/* WHT */}
							<div className="space-y-3 rounded-[10px] bg-[var(--bg)] p-3.5">
								<label className="flex cursor-pointer items-center justify-between gap-3">
									<div>
										<span className="block text-xs font-medium text-[var(--ink)]">
											Deduct Withholding Tax (WHT)
										</span>
										<span className="block text-[11px] text-[var(--ink-muted)]">
											For Nigerian corporate clients deducting 5% or 10% at
											source
										</span>
									</div>
									<input
										type="checkbox"
										checked={doc.tax.whtEnabled}
										onChange={(e) => patchTax({ whtEnabled: e.target.checked })}
										className="size-4 accent-[var(--gold)]"
									/>
								</label>

								{doc.tax.whtEnabled ? (
									<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
										<div className="flex gap-2">
											{([5, 10] as const).map((rate) => (
												<button
													key={rate}
													type="button"
													onClick={() => patchTax({ whtRate: rate })}
													className={`min-h-8 cursor-pointer rounded-full border px-3 font-mono text-xs font-medium ${
														doc.tax.whtRate === rate
															? "border-[var(--gold)] bg-[var(--gold-tint)] text-[var(--gold-soft)]"
															: "border-[var(--border-subtle)] text-[var(--ink-muted)]"
													}`}
												>
													{rate}% WHT
												</button>
											))}
										</div>
										<label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-muted)]">
											<input
												type="checkbox"
												checked={doc.tax.showWhtNote}
												onChange={(e) =>
													patchTax({ showWhtNote: e.target.checked })
												}
												className="accent-[var(--gold)]"
											/>
											Credit Note reminder
										</label>
									</div>
								) : null}
							</div>

							{doc.currency !== "NGN" ? (
								<div className="grid gap-3 rounded-[10px] bg-[var(--bg)] p-3.5 sm:grid-cols-2">
									<div>
										<label htmlFor="fx-rate" className={LABEL_CLASS}>
											Recordkeeping FX rate (₦ / 1 {doc.currency})
										</label>
										<input
											id="fx-rate"
											type="number"
											min="0"
											step="any"
											placeholder="e.g. 1550"
											value={doc.tax.fxRateToNgn || ""}
											onChange={(e) =>
												patchTax({
													fxRateToNgn: Number.parseFloat(e.target.value) || 0,
												})
											}
											className={`${INPUT_CLASS} font-mono tabular-nums`}
										/>
									</div>
									<div className="flex items-end pb-2">
										<label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-muted)]">
											<input
												type="checkbox"
												checked={doc.tax.showFxOnPdf}
												onChange={(e) =>
													patchTax({ showFxOnPdf: e.target.checked })
												}
												className="accent-[var(--gold)]"
											/>
											Show ₦ equivalent on PDF
										</label>
									</div>
								</div>
							) : null}
						</div>
					</div>
				) : null}

				{/* STEP 4: PAYMENT METHODS (1-TAP RAILS + LINKS) & APPEARANCE */}
				{step === 3 ? (
					<div className="space-y-6">
						{/* 1-Tap Quick-Add Payment Rails & Payment Links */}
						<div className="space-y-2.5">
							<span className="block text-xs font-semibold text-[var(--gold-soft)]">
								Quick-add payment method or link
							</span>
							<div className="flex flex-wrap gap-1.5">
								{QUICK_RAILS.map((item) => (
									<button
										key={item.kind}
										type="button"
										onClick={() => addRail(item.kind)}
										className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-soft)]"
									>
										{item.kind === "payment_link" ? (
											<Link2 className="size-3.5" aria-hidden="true" />
										) : (
											<Plus className="size-3.5" aria-hidden="true" />
										)}
										<span>{item.shortLabel}</span>
									</button>
								))}
							</div>
						</div>

						{/* Active Payout Rails */}
						<div className="space-y-3">
							{doc.payoutRails.map((rail) => (
								<div
									key={rail.id}
									className="space-y-3 rounded-[10px] bg-[var(--bg)] p-3.5"
								>
									<div className="flex items-center justify-between gap-2">
										<input
											type="text"
											aria-label="Payment method label"
											value={rail.label}
											onChange={(e) =>
												updateRail(rail.id, { label: e.target.value })
											}
											className="w-full bg-transparent text-xs font-medium text-[var(--gold-soft)] focus:outline-none"
										/>
										<button
											type="button"
											onClick={() => removeRail(rail.id)}
											aria-label="Remove payment method"
											className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
										>
											<Trash2 className="size-3.5" aria-hidden="true" />
										</button>
									</div>

									{rail.kind === "payment_link" ? (
										<div>
											<label
												htmlFor={`rail-url-${rail.id}`}
												className={LABEL_CLASS}
											>
												Payment URL (Paystack, Flutterwave, Stripe, Selar, Wise)
											</label>
											<input
												id={`rail-url-${rail.id}`}
												type="url"
												placeholder="https://paystack.com/pay/your-link"
												value={rail.paymentUrl}
												onChange={(e) =>
													updateRail(rail.id, { paymentUrl: e.target.value })
												}
												className={INPUT_CLASS}
											/>
										</div>
									) : rail.kind === "crypto" ? (
										<div className="grid gap-2.5 sm:grid-cols-2">
											<div>
												<label
													htmlFor={`rail-net-${rail.id}`}
													className={LABEL_CLASS}
												>
													Asset &amp; network
												</label>
												<input
													id={`rail-net-${rail.id}`}
													type="text"
													placeholder="USDC (Base / TRC20)"
													value={rail.cryptoNetwork}
													onChange={(e) =>
														updateRail(rail.id, {
															cryptoNetwork: e.target.value,
														})
													}
													className={INPUT_CLASS}
												/>
											</div>
											<div>
												<label
													htmlFor={`rail-addr-${rail.id}`}
													className={LABEL_CLASS}
												>
													Wallet address
												</label>
												<input
													id={`rail-addr-${rail.id}`}
													type="text"
													value={rail.cryptoAddress}
													onChange={(e) =>
														updateRail(rail.id, {
															cryptoAddress: e.target.value,
														})
													}
													className={`${INPUT_CLASS} font-mono text-xs`}
												/>
											</div>
										</div>
									) : (
										<div className="grid gap-2.5 sm:grid-cols-2">
											<div>
												<label
													htmlFor={`rail-bank-${rail.id}`}
													className={LABEL_CLASS}
												>
													Bank / provider
												</label>
												<input
													id={`rail-bank-${rail.id}`}
													type="text"
													placeholder={
														rail.kind === "ngn_bank"
															? "GTBank, Kuda, Moniepoint, Zenith..."
															: "Lead Bank (Grey), Column Bank (Raenest)..."
													}
													value={rail.bankName}
													onChange={(e) =>
														updateRail(rail.id, { bankName: e.target.value })
													}
													className={INPUT_CLASS}
												/>
											</div>
											<div>
												<label
													htmlFor={`rail-acctname-${rail.id}`}
													className={LABEL_CLASS}
												>
													Account name
												</label>
												<input
													id={`rail-acctname-${rail.id}`}
													type="text"
													value={rail.accountName}
													onChange={(e) =>
														updateRail(rail.id, { accountName: e.target.value })
													}
													className={INPUT_CLASS}
												/>
											</div>
											<div>
												<label
													htmlFor={`rail-acctnum-${rail.id}`}
													className={LABEL_CLASS}
												>
													{rail.kind === "eur_iban"
														? "IBAN"
														: rail.kind === "ngn_bank"
															? "10-digit NUBAN"
															: "Account number"}
												</label>
												<input
													id={`rail-acctnum-${rail.id}`}
													type="text"
													value={rail.accountNumber}
													onChange={(e) =>
														updateRail(rail.id, {
															accountNumber: e.target.value,
														})
													}
													className={`${INPUT_CLASS} font-mono tabular-nums`}
												/>
											</div>
											{rail.kind === "usd_ach" || rail.kind === "gbp_uk" ? (
												<div>
													<label
														htmlFor={`rail-route-${rail.id}`}
														className={LABEL_CLASS}
													>
														{rail.kind === "gbp_uk"
															? "Sort code"
															: "ACH routing number"}
													</label>
													<input
														id={`rail-route-${rail.id}`}
														type="text"
														value={rail.routingOrSortCode}
														onChange={(e) =>
															updateRail(rail.id, {
																routingOrSortCode: e.target.value,
															})
														}
														className={`${INPUT_CLASS} font-mono tabular-nums`}
													/>
												</div>
											) : null}
											{rail.kind === "eur_iban" ||
											rail.kind === "intl_swift" ? (
												<div>
													<label
														htmlFor={`rail-swift-${rail.id}`}
														className={LABEL_CLASS}
													>
														SWIFT / BIC
													</label>
													<input
														id={`rail-swift-${rail.id}`}
														type="text"
														value={rail.swiftOrBic}
														onChange={(e) =>
															updateRail(rail.id, {
																swiftOrBic: e.target.value,
															})
														}
														className={`${INPUT_CLASS} font-mono`}
													/>
												</div>
											) : null}
										</div>
									)}
								</div>
							))}
						</div>

						{/* Paper Theme, Notes & Signature */}
						<div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
							<div>
								<span className={LABEL_CLASS}>Paper theme</span>
								<div className="grid gap-2 sm:grid-cols-3">
									{PAPER_THEMES.map((theme) => {
										const active = doc.theme === theme.id;
										return (
											<button
												key={theme.id}
												type="button"
												onClick={() => patchDoc({ theme: theme.id })}
												className={`min-h-14 cursor-pointer rounded-[10px] border p-3 text-left transition-colors ${
													active
														? "border-[var(--gold)] bg-[var(--gold-tint)]"
														: "border-[var(--border-subtle)] bg-[var(--bg)] hover:border-[var(--border-strong)]"
												}`}
											>
												<span className="block text-xs font-medium text-[var(--ink)]">
													{theme.label}
												</span>
												<span className="mt-0.5 block text-[11px] text-[var(--ink-muted)]">
													{theme.hint}
												</span>
											</button>
										);
									})}
								</div>
							</div>

							<div>
								<label htmlFor="doc-notes" className={LABEL_CLASS}>
									Notes or payment terms
								</label>
								<textarea
									id="doc-notes"
									rows={3}
									value={doc.notes}
									onChange={(e) => patchDoc({ notes: e.target.value })}
									className={`${INPUT_CLASS} min-h-20 resize-y`}
								/>
							</div>

							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="doc-signature" className={LABEL_CLASS}>
										Signature name (optional)
									</label>
									<input
										id="doc-signature"
										type="text"
										value={doc.signatureName}
										onChange={(e) =>
											patchDoc({ signatureName: e.target.value })
										}
										className={INPUT_CLASS}
									/>
								</div>

								<div className="flex items-end pb-2">
									<label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-muted)]">
										<input
											type="checkbox"
											checked={doc.showCreatorCredit}
											onChange={(e) =>
												patchDoc({ showCreatorCredit: e.target.checked })
											}
											className="accent-[var(--gold)]"
										/>
										Show subtle tool credit
									</label>
								</div>
							</div>
						</div>
					</div>
				) : null}

				{/* Step Footer Navigation (Back / Next Step) */}
				<div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
					{step > 0 ? (
						<button
							type="button"
							onClick={() => goToStep((step - 1) as EditorStep)}
							className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>Back</span>
						</button>
					) : (
						<span className="font-mono text-[11px] text-[var(--ink-muted)]">
							Step 1 of 4
						</span>
					)}

					{step < 3 ? (
						<button
							type="button"
							onClick={() => goToStep((step + 1) as EditorStep)}
							className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-4 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)]"
						>
							<span>Next: {STEPS[step + 1]?.label}</span>
							<ArrowRight className="size-3.5" aria-hidden="true" />
						</button>
					) : (
						<button
							type="button"
							onClick={onPreviewMobile}
							className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-4 text-xs font-medium text-[var(--gold-soft)] hover:border-[var(--gold)] lg:hidden"
						>
							<span>Review document</span>
							<ArrowRight className="size-3.5" aria-hidden="true" />
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
