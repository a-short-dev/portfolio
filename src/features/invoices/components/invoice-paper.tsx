"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	computeDocumentTotals,
	formatDocDate,
	formatMoney,
	formatRailCopyText,
} from "@/features/invoices/invoices.calc";
import {
	ENGAGEMENT_LABELS,
	type InvoiceDocument,
	type LogoSize,
	type PaperTheme,
	type PayoutRail,
	sanitizeExternalUrl,
} from "@/features/invoices/invoices.schema";

const LOGO_SIZE_CLASS: Record<LogoSize, string> = {
	sm: "h-9 max-w-24",
	md: "h-12 max-w-32",
	lg: "h-16 max-w-44",
};

export interface InvoicePaperProps {
	readonly doc: InvoiceDocument;
}

interface ThemeClasses {
	readonly sheet: string;
	readonly muted: string;
	readonly subtleBorder: string;
	readonly surface: string;
	readonly accentText: string;
	readonly totalBar: string;
	readonly badgePaid: string;
	readonly badgePartial: string;
}

const THEME_MAP: Record<PaperTheme, ThemeClasses> = {
	"clean-light": {
		sheet: "bg-[#ffffff] text-[#111216] border-[#e5e7eb]",
		muted: "text-[#525866]",
		subtleBorder: "border-[#e5e7eb]",
		surface: "bg-[#f8f9fb]",
		accentText: "text-[#926b14]",
		totalBar: "bg-[#111216] text-[#ffffff]",
		badgePaid: "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]",
		badgePartial: "bg-[#fffbeb] text-[#b45309] border-[#fde68a]",
	},
	"warm-editorial": {
		sheet: "bg-[#faf8f3] text-[#191714] border-[#e5dfd2]",
		muted: "text-[#635c50]",
		subtleBorder: "border-[#e5dfd2]",
		surface: "bg-[#f2ede2]",
		accentText: "text-[#8a6312]",
		totalBar: "bg-[#231f1a] text-[#faf8f3]",
		badgePaid: "bg-[#ebf7f0] text-[#166534] border-[#bbf7d0]",
		badgePartial: "bg-[#fef5e7] text-[#9a5b13] border-[#f3d4a3]",
	},
	"obsidian-gold": {
		sheet: "bg-[#0d0e12] text-[#f4f3ef] border-[rgba(255,255,255,0.12)]",
		muted: "text-[#9b9992]",
		subtleBorder: "border-[rgba(255,255,255,0.1)]",
		surface: "bg-[#14161c]",
		accentText: "text-[#e7cb74]",
		totalBar: "bg-[#d4af37] text-[#08080a]",
		badgePaid:
			"bg-[rgba(52,211,153,0.12)] text-[#34d399] border-[rgba(52,211,153,0.3)]",
		badgePartial:
			"bg-[rgba(245,158,11,0.12)] text-[#fbbf24] border-[rgba(245,158,11,0.3)]",
	},
};

export function InvoicePaper({ doc }: InvoicePaperProps) {
	const [copiedRailId, setCopiedRailId] = useState<string | null>(null);
	const totals = computeDocumentTotals(doc);
	const theme = THEME_MAP[doc.theme];
	const isReceipt = doc.kind === "receipt";
	const isPaidInFull =
		isReceipt || (totals.netPayable > 0 && totals.balanceDue <= 0.009);
	const isPartPaid =
		!isPaidInFull && totals.amountPaid > 0 && totals.balanceDue > 0.009;

	async function handleCopyRail(rail: PayoutRail) {
		const text = formatRailCopyText(rail);
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			setCopiedRailId(rail.id);
			toast.success(`${rail.label || "Payment details"} copied`);
			window.setTimeout(() => setCopiedRailId(null), 2000);
		} catch {
			toast.info(text);
		}
	}

	return (
		<article
			aria-label={`${isReceipt ? "Receipt" : "Invoice"} preview`}
			className={`invoice-print-sheet min-w-0 w-full overflow-hidden rounded-[14px] border p-5 shadow-[0_18px_50px_rgba(0,0,0,0.28)] sm:p-9 ${theme.sheet}`}
		>
			{/* Top Header: Sender Brand & Document Metadata */}
			<div
				className={`flex flex-col justify-between gap-6 border-b pb-6 sm:flex-row sm:items-start ${theme.subtleBorder}`}
			>
				<div className="space-y-2">
					<div className="flex items-center gap-3">
						{doc.sender.logoDataUrl ? (
							// biome-ignore lint/performance/noImgElement: User-uploaded local data URL or brand logo URL for print PDF
							<img
								src={doc.sender.logoDataUrl}
								alt={doc.sender.name || "Sender logo"}
								className={`${LOGO_SIZE_CLASS[doc.sender.logoSize ?? "md"]} w-auto rounded-[8px] object-contain`}
							/>
						) : null}
						<div>
							<h2 className="text-lg font-semibold tracking-tight">
								{doc.sender.name || "Your Name or Studio"}
							</h2>
							{doc.sender.roleOrTagline ? (
								<p className={`text-xs ${theme.muted}`}>
									{doc.sender.roleOrTagline}
								</p>
							) : null}
						</div>
					</div>

					<div className={`space-y-0.5 text-xs leading-relaxed ${theme.muted}`}>
						{doc.sender.address ? <p>{doc.sender.address}</p> : null}
						<div className="flex flex-wrap gap-x-4 gap-y-0.5">
							{doc.sender.email ? <span>{doc.sender.email}</span> : null}
							{doc.sender.phone ? <span>{doc.sender.phone}</span> : null}
						</div>
						{doc.sender.rcNumber || doc.sender.tin || doc.sender.vatNumber ? (
							<div className="flex flex-wrap gap-x-4 gap-y-0.5 pt-1 font-mono text-[11px] tabular-nums">
								{doc.sender.rcNumber ? (
									<span>RC/BN: {doc.sender.rcNumber}</span>
								) : null}
								{doc.sender.tin ? <span>TIN: {doc.sender.tin}</span> : null}
								{doc.sender.vatNumber ? (
									<span>VAT: {doc.sender.vatNumber}</span>
								) : null}
							</div>
						) : null}
					</div>
				</div>

				<div className="space-y-2 sm:text-right">
					<div className="flex items-center gap-2.5 sm:justify-end">
						<span className="text-2xl font-semibold tracking-tight">
							{isReceipt ? "Receipt" : "Invoice"}
						</span>
						{isPaidInFull ? (
							<span
								className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${theme.badgePaid}`}
							>
								Paid
							</span>
						) : isPartPaid ? (
							<span
								className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${theme.badgePartial}`}
							>
								Part paid
							</span>
						) : null}
					</div>

					<p
						className={`font-mono text-sm font-medium tabular-nums ${theme.accentText}`}
					>
						{doc.documentNumber || "INV-001"}
					</p>

					<dl className={`space-y-1 text-xs ${theme.muted}`}>
						<div className="flex justify-between gap-4 sm:justify-end">
							<dt>Issue date</dt>
							<dd className="font-mono tabular-nums">
								{formatDocDate(doc.issueDate)}
							</dd>
						</div>
						{isReceipt ? (
							<div className="flex justify-between gap-4 sm:justify-end">
								<dt>Payment date</dt>
								<dd className="font-mono tabular-nums">
									{formatDocDate(doc.receipt.paymentDate)}
								</dd>
							</div>
						) : (
							<div className="flex justify-between gap-4 sm:justify-end">
								<dt>Due date</dt>
								<dd className="font-mono tabular-nums">
									{formatDocDate(doc.dueDate)}
								</dd>
							</div>
						)}
					</dl>
				</div>
			</div>

			{/* Bill To & Project Context */}
			<div className="grid gap-6 py-6 sm:grid-cols-2">
				<div className="space-y-1.5">
					<p className={`text-xs font-medium ${theme.accentText}`}>
						{isReceipt ? "Received from" : "Bill to"}
					</p>
					<p className="text-sm font-semibold">
						{doc.client.company || doc.client.name || "Client Name"}
					</p>
					{doc.client.company && doc.client.name ? (
						<p className={`text-xs ${theme.muted}`}>Attn: {doc.client.name}</p>
					) : null}
					{doc.client.address || doc.client.country ? (
						<p className={`text-xs leading-relaxed ${theme.muted}`}>
							{[doc.client.address, doc.client.country]
								.filter(Boolean)
								.join(", ")}
						</p>
					) : null}
					{doc.client.email || doc.client.phone ? (
						<p className={`text-xs ${theme.muted}`}>
							{[doc.client.email, doc.client.phone].filter(Boolean).join("  ")}
						</p>
					) : null}
				</div>

				<div className="space-y-1.5 sm:text-right">
					<p className={`text-xs font-medium ${theme.accentText}`}>
						{ENGAGEMENT_LABELS[doc.engagementType]}
					</p>
					{doc.projectTitle ? (
						<p className="text-sm font-semibold">{doc.projectTitle}</p>
					) : null}
					{doc.engagementType === "milestone" && doc.milestoneLabel ? (
						<p className={`text-xs ${theme.muted}`}>{doc.milestoneLabel}</p>
					) : null}
					{doc.engagementType === "retainer" && doc.retainerPeriod ? (
						<p className={`text-xs ${theme.muted}`}>
							Billing period: {doc.retainerPeriod}
						</p>
					) : null}
					{doc.engagementType === "subcontract" && doc.contractingNote ? (
						<p className={`text-xs ${theme.muted}`}>{doc.contractingNote}</p>
					) : null}
					{isReceipt && (doc.receipt.paymentMethod || doc.receipt.reference) ? (
						<p className={`font-mono text-xs tabular-nums ${theme.muted}`}>
							{[
								doc.receipt.paymentMethod,
								doc.receipt.reference ? `Ref: ${doc.receipt.reference}` : "",
							]
								.filter(Boolean)
								.join("  ")}
						</p>
					) : null}
				</div>
			</div>

			{/* Line Items Table */}
			<div className="overflow-x-auto">
				<table className="w-full border-collapse text-left text-xs sm:text-[13px]">
					<thead>
						<tr className={`border-y ${theme.subtleBorder} ${theme.muted}`}>
							<th className="py-2.5 pr-3 font-medium">Description</th>
							<th className="py-2.5 px-2 text-right font-medium">Qty</th>
							<th className="py-2.5 px-2 text-right font-medium">Rate</th>
							<th className="py-2.5 pl-3 text-right font-medium">Amount</th>
						</tr>
					</thead>
					<tbody className={`divide-y ${theme.subtleBorder}`}>
						{doc.items.map((item) => {
							const lineTotal =
								(Number.isFinite(item.quantity) ? item.quantity : 0) *
								(Number.isFinite(item.rate) ? item.rate : 0);
							return (
								<tr key={item.id}>
									<td className="py-3 pr-3 align-top">
										<p className="font-medium leading-snug">
											{item.description || "Deliverable"}
										</p>
										{item.unitLabel ? (
											<p className={`mt-0.5 text-[11px] ${theme.muted}`}>
												Per {item.unitLabel}
											</p>
										) : null}
									</td>
									<td className="py-3 px-2 text-right align-top font-mono tabular-nums">
										{item.quantity}
									</td>
									<td className="py-3 px-2 text-right align-top font-mono tabular-nums">
										{formatMoney(item.rate, doc.currency)}
									</td>
									<td className="py-3 pl-3 text-right align-top font-mono font-medium tabular-nums">
										{formatMoney(lineTotal, doc.currency)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>

			{/* Totals Summary */}
			<div className="invoice-avoid-break mt-6 flex justify-end">
				<div className="w-full max-w-xs space-y-2 text-xs">
					<div className="flex items-center justify-between">
						<span className={theme.muted}>Subtotal</span>
						<span className="font-mono tabular-nums">
							{formatMoney(totals.subtotal, doc.currency)}
						</span>
					</div>

					{totals.discountAmount > 0 ? (
						<div className="flex items-center justify-between">
							<span className={theme.muted}>
								Discount
								{doc.discountType === "percent"
									? ` (${doc.discountValue}%)`
									: ""}
							</span>
							<span className="font-mono tabular-nums">
								-{formatMoney(totals.discountAmount, doc.currency)}
							</span>
						</div>
					) : null}

					{doc.tax.mode === "vat_7_5" ||
					(doc.tax.mode === "custom" && totals.vatRate > 0) ? (
						<div className="flex items-center justify-between">
							<span className={theme.muted}>VAT ({totals.vatRate}%)</span>
							<span className="font-mono tabular-nums">
								{formatMoney(totals.vatAmount, doc.currency)}
							</span>
						</div>
					) : null}

					{doc.tax.mode === "export_zero" ? (
						<div className="flex items-center justify-between">
							<span className={theme.muted}>Export of services (VAT)</span>
							<span className="font-mono tabular-nums">0% (Zero-rated)</span>
						</div>
					) : null}

					{totals.whtAmount > 0 ? (
						<div className="flex items-center justify-between">
							<span className={theme.muted}>
								Less WHT ({totals.whtRate}% deducted at source)
							</span>
							<span className="font-mono tabular-nums">
								-{formatMoney(totals.whtAmount, doc.currency)}
							</span>
						</div>
					) : null}

					<div
						className={`flex items-center justify-between border-t pt-2.5 text-sm font-semibold ${theme.subtleBorder}`}
					>
						<span>{totals.whtAmount > 0 ? "Net payable" : "Total"}</span>
						<span className="font-mono tabular-nums">
							{formatMoney(totals.netPayable, doc.currency)}
						</span>
					</div>

					{totals.amountPaid > 0 ? (
						<div className="flex items-center justify-between">
							<span className={theme.muted}>
								{isReceipt ? "Amount received" : "Previously paid"}
							</span>
							<span className="font-mono tabular-nums">
								{formatMoney(totals.amountPaid, doc.currency)}
							</span>
						</div>
					) : null}

					<div
						className={`mt-2 flex items-center justify-between rounded-[8px] px-3.5 py-2.5 text-sm font-semibold ${theme.totalBar}`}
					>
						<span>{isReceipt ? "Balance remaining" : "Balance due"}</span>
						<span className="font-mono tabular-nums">
							{formatMoney(totals.balanceDue, doc.currency)}
						</span>
					</div>

					{doc.tax.showFxOnPdf && totals.ngnEquivalent !== null ? (
						<p
							className={`pt-1 text-right font-mono text-[11px] tabular-nums ${theme.muted}`}
						>
							Recordkeeping FX: {formatMoney(totals.ngnEquivalent, "NGN")} at ₦
							{doc.tax.fxRateToNgn.toLocaleString("en-NG")}/{doc.currency}
						</p>
					) : null}
				</div>
			</div>

			{/* Team Split Breakdown (Only if explicitly enabled for Client PDF) */}
			{doc.showTeamSplitsOnPdf && doc.teamSplits.length > 0 ? (
				<div
					className={`invoice-avoid-break mt-6 rounded-[10px] p-4 ${theme.surface}`}
				>
					<p className={`mb-2 text-xs font-medium ${theme.accentText}`}>
						Project contributors
					</p>
					<div className="grid gap-2 sm:grid-cols-2">
						{doc.teamSplits.map((member) => {
							const shareAmount =
								(totals.netPayable *
									Math.max(0, Math.min(100, member.sharePercent))) /
								100;
							return (
								<div
									key={member.id}
									className="flex items-center justify-between text-xs"
								>
									<span>
										<span className="font-medium">
											{member.name || "Contributor"}
										</span>
										{member.role ? (
											<span className={`ml-1.5 ${theme.muted}`}>
												({member.role})
											</span>
										) : null}
									</span>
									<span className="font-mono tabular-nums">
										{member.sharePercent}% (
										{formatMoney(shareAmount, doc.currency)})
									</span>
								</div>
							);
						})}
					</div>
				</div>
			) : null}

			{/* Payment Instructions (Shown on Invoices, hidden if empty) */}
			{!isReceipt && doc.payoutRails.length > 0 ? (
				<div className="invoice-avoid-break mt-7 space-y-3">
					<p className={`text-xs font-medium ${theme.accentText}`}>
						Payment instructions
					</p>
					<div
						className={`grid gap-3 ${
							doc.payoutRails.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"
						}`}
					>
						{doc.payoutRails.map((rail) => {
							const copied = copiedRailId === rail.id;
							return (
								<div
									key={rail.id}
									className={`rounded-[10px] p-4 text-xs ${theme.surface}`}
								>
									<div className="mb-2 flex items-center justify-between gap-2">
										<span className="font-semibold">
											{rail.label || "Payment account"}
										</span>
										<button
											type="button"
											onClick={() => void handleCopyRail(rail)}
											className={`no-print inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${theme.subtleBorder} ${theme.muted} hover:opacity-100`}
										>
											{copied ? (
												<Check className="size-3" aria-hidden="true" />
											) : (
												<Copy className="size-3" aria-hidden="true" />
											)}
											<span>{copied ? "Copied" : "Copy"}</span>
										</button>
									</div>

									<dl className="space-y-1 leading-relaxed">
										{rail.bankName ? (
											<div className="flex justify-between gap-3">
												<dt className={theme.muted}>Bank</dt>
												<dd className="text-right font-medium">
													{rail.bankName}
												</dd>
											</div>
										) : null}
										{rail.accountName ? (
											<div className="flex justify-between gap-3">
												<dt className={theme.muted}>Account name</dt>
												<dd className="text-right font-medium">
													{rail.accountName}
												</dd>
											</div>
										) : null}
										{rail.accountNumber ? (
											<div className="flex justify-between gap-3">
												<dt className={theme.muted}>
													{rail.kind === "eur_iban"
														? "IBAN"
														: rail.kind === "ngn_bank"
															? "Account number (NUBAN)"
															: "Account number"}
												</dt>
												<dd className="text-right font-mono font-medium tabular-nums">
													{rail.accountNumber}
												</dd>
											</div>
										) : null}
										{rail.routingOrSortCode ? (
											<div className="flex justify-between gap-3">
												<dt className={theme.muted}>
													{rail.kind === "gbp_uk"
														? "Sort code"
														: "Routing number"}
												</dt>
												<dd className="text-right font-mono tabular-nums">
													{rail.routingOrSortCode}
												</dd>
											</div>
										) : null}
										{rail.swiftOrBic ? (
											<div className="flex justify-between gap-3">
												<dt className={theme.muted}>SWIFT / BIC</dt>
												<dd className="text-right font-mono">
													{rail.swiftOrBic}
												</dd>
											</div>
										) : null}
										{rail.paymentUrl
											? (() => {
													const safeHref = sanitizeExternalUrl(rail.paymentUrl);
													return (
														<div className="space-y-1.5 pt-0.5">
															<div className="flex items-center justify-between gap-3">
																<dt className={theme.muted}>Payment link</dt>
																{safeHref ? (
																	<a
																		href={safeHref}
																		target="_blank"
																		rel="noopener noreferrer"
																		className={`inline-flex items-center gap-1 font-medium underline underline-offset-2 ${theme.accentText}`}
																	>
																		<span>Pay online</span>
																		<ArrowUpRight
																			className="size-3"
																			aria-hidden="true"
																		/>
																	</a>
																) : null}
															</div>
															<dd
																className={`break-all font-mono text-[11px] ${theme.muted}`}
															>
																{safeHref ?? rail.paymentUrl}
															</dd>
														</div>
													);
												})()
											: null}
										{rail.cryptoAddress ? (
											<div className="space-y-0.5 pt-0.5">
												<dt className={theme.muted}>
													{rail.cryptoNetwork || "Wallet"}
												</dt>
												<dd className="break-all font-mono text-[11px]">
													{rail.cryptoAddress}
												</dd>
											</div>
										) : null}
									</dl>
								</div>
							);
						})}
					</div>
				</div>
			) : null}

			{/* Notes, Tax Compliance Footer & Signature */}
			<div
				className={`invoice-avoid-break mt-7 flex flex-col justify-between gap-6 border-t pt-5 sm:flex-row sm:items-end ${theme.subtleBorder}`}
			>
				<div
					className={`max-w-md space-y-2 text-xs leading-relaxed ${theme.muted}`}
				>
					{doc.notes ? <p>{doc.notes}</p> : null}
					{totals.whtAmount > 0 && doc.tax.showWhtNote ? (
						<p>
							Withholding Tax note: Please remit the deducted WHT to the
							relevant tax authority and share the official WHT Credit Note for
							filing.
						</p>
					) : null}
					{doc.tax.mode === "export_zero" ? (
						<p>
							Zero-rated export of services supplied to a client outside
							Nigeria.
						</p>
					) : null}
				</div>

				{doc.signatureName ? (
					<div className="shrink-0 sm:text-right">
						<p className="font-sans text-lg italic tracking-tight">
							{doc.signatureName}
						</p>
						<p className={`text-[11px] ${theme.muted}`}>
							{isReceipt ? "Payment confirmed by" : "Authorized signature"}
						</p>
					</div>
				) : null}
			</div>

			{doc.showCreatorCredit ? (
				<p className={`mt-6 text-center font-mono text-[10px] ${theme.muted}`}>
					Generated free with oluwaleke.dev/invoices
				</p>
			) : null}
		</article>
	);
}
