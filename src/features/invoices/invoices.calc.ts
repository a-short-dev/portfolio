import {
	CURRENCIES,
	type CurrencyCode,
	type InvoiceDocument,
	type PayoutRail,
	todayIsoDate,
} from "@/features/invoices/invoices.schema";

export interface DocumentTotals {
	readonly subtotal: number;
	readonly discountAmount: number;
	readonly taxableBase: number;
	readonly vatRate: number;
	readonly vatAmount: number;
	readonly grossTotal: number;
	readonly whtRate: number;
	readonly whtAmount: number;
	readonly netPayable: number;
	readonly amountPaid: number;
	readonly balanceDue: number;
	readonly ngnEquivalent: number | null;
}

function roundMoney(value: number): number {
	if (!Number.isFinite(value)) return 0;
	return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeDocumentTotals(doc: InvoiceDocument): DocumentTotals {
	const subtotal = roundMoney(
		doc.items.reduce((acc, item) => {
			const qty = Math.max(
				0,
				Number.isFinite(item.quantity) ? item.quantity : 0,
			);
			const rate = Math.max(0, Number.isFinite(item.rate) ? item.rate : 0);
			return acc + qty * rate;
		}, 0),
	);

	const rawDiscount = Math.max(
		0,
		Number.isFinite(doc.discountValue) ? doc.discountValue : 0,
	);
	const discountAmount =
		doc.discountType === "percent"
			? roundMoney(subtotal * (Math.min(rawDiscount, 100) / 100))
			: roundMoney(Math.min(rawDiscount, subtotal));

	const taxableBase = roundMoney(Math.max(0, subtotal - discountAmount));

	let vatRate = 0;
	if (doc.tax.mode === "vat_7_5") {
		vatRate = 7.5;
	} else if (doc.tax.mode === "custom") {
		vatRate = Math.max(
			0,
			Math.min(
				100,
				Number.isFinite(doc.tax.customRate) ? doc.tax.customRate : 0,
			),
		);
	}

	const vatAmount = roundMoney(taxableBase * (vatRate / 100));
	const grossTotal = roundMoney(taxableBase + vatAmount);

	const whtRate = doc.tax.whtEnabled ? doc.tax.whtRate : 0;
	// Under Nigerian tax practice, WHT applies to the contract value (taxableBase, excluding VAT).
	const whtAmount = doc.tax.whtEnabled
		? roundMoney(taxableBase * (whtRate / 100))
		: 0;

	const netPayable = roundMoney(Math.max(0, grossTotal - whtAmount));
	const amountPaid = roundMoney(
		Math.max(0, Number.isFinite(doc.amountPaid) ? doc.amountPaid : 0),
	);
	const balanceDue = roundMoney(Math.max(0, netPayable - amountPaid));

	const ngnEquivalent =
		doc.currency !== "NGN" &&
		Number.isFinite(doc.tax.fxRateToNgn) &&
		doc.tax.fxRateToNgn > 0
			? roundMoney(netPayable * doc.tax.fxRateToNgn)
			: null;

	return {
		subtotal,
		discountAmount,
		taxableBase,
		vatRate,
		vatAmount,
		grossTotal,
		whtRate,
		whtAmount,
		netPayable,
		amountPaid,
		balanceDue,
		ngnEquivalent,
	};
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
	const meta =
		CURRENCIES.find((item) => item.code === currency) ?? CURRENCIES[0];
	const formatted = new Intl.NumberFormat(meta.locale, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(Number.isFinite(amount) ? amount : 0);
	return `${meta.symbol}${formatted}`;
}

export function formatDocDate(isoDate: string): string {
	if (!isoDate) return "—";
	const parsed = new Date(`${isoDate}T00:00:00`);
	if (Number.isNaN(parsed.getTime())) return isoDate;
	return new Intl.DateTimeFormat("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(parsed);
}

export function isForeignCountry(country: string): boolean {
	const cleaned = country.trim().toLowerCase();
	if (!cleaned) return false;
	return cleaned !== "nigeria" && cleaned !== "ng" && cleaned !== "naija";
}

export function formatRailCopyText(rail: PayoutRail): string {
	const lines: string[] = [];
	if (rail.bankName) lines.push(`Bank: ${rail.bankName}`);
	if (rail.accountName) lines.push(`Account Name: ${rail.accountName}`);
	if (rail.accountNumber) lines.push(`Account Number: ${rail.accountNumber}`);
	if (rail.routingOrSortCode) {
		const codeLabel = rail.kind === "gbp_uk" ? "Sort Code" : "Routing Number";
		lines.push(`${codeLabel}: ${rail.routingOrSortCode}`);
	}
	if (rail.swiftOrBic) lines.push(`SWIFT / BIC: ${rail.swiftOrBic}`);
	if (rail.paymentUrl) lines.push(`Payment Link: ${rail.paymentUrl}`);
	if (rail.cryptoAddress) {
		lines.push(`${rail.cryptoNetwork || "Crypto"}: ${rail.cryptoAddress}`);
	}
	return lines.join("\n");
}

export function buildWhatsAppMessage(
	doc: InvoiceDocument,
	totals: DocumentTotals,
): string {
	const isReceipt = doc.kind === "receipt";
	const header = isReceipt
		? `Receipt ${doc.documentNumber}`
		: `Invoice ${doc.documentNumber}`;
	const clientGreeting = doc.client.name ? `Hi ${doc.client.name},` : "Hello,";

	const lines: string[] = [
		clientGreeting,
		"",
		isReceipt
			? `Please find the payment receipt details for *${doc.projectTitle || "our work"}*.`
			: `Please find the invoice summary for *${doc.projectTitle || "our project"}*.`,
		"",
		`*${header}*`,
		isReceipt
			? `Amount Paid: *${formatMoney(totals.amountPaid || totals.netPayable, doc.currency)}*`
			: `Balance Due: *${formatMoney(totals.balanceDue, doc.currency)}*`,
	];

	if (isReceipt) {
		lines.push(`Payment Date: ${formatDocDate(doc.receipt.paymentDate)}`);
		if (doc.receipt.paymentMethod) {
			lines.push(`Method: ${doc.receipt.paymentMethod}`);
		}
		if (doc.receipt.reference) {
			lines.push(`Ref: ${doc.receipt.reference}`);
		}
	} else {
		lines.push(`Due Date: ${formatDocDate(doc.dueDate)}`);
		if (totals.whtAmount > 0) {
			lines.push(
				`Note: Net payable reflects ${totals.whtRate}% WHT (${formatMoney(totals.whtAmount, doc.currency)}) deducted at source.`,
			);
		}
		const primaryRail = doc.payoutRails[0];
		if (primaryRail) {
			const railText = formatRailCopyText(primaryRail);
			if (railText) {
				lines.push("", "*Payment Details:*", railText);
			}
		}
	}

	if (doc.sender.name) {
		lines.push("", `— ${doc.sender.name}`);
	}

	return lines.join("\n");
}

export function convertInvoiceToReceipt(
	doc: InvoiceDocument,
	overrides?: {
		readonly paymentDate?: string;
		readonly paymentMethod?: string;
		readonly reference?: string;
	},
): InvoiceDocument {
	const totals = computeDocumentTotals(doc);
	const receiptNumber = doc.documentNumber.startsWith("INV")
		? doc.documentNumber.replace(/^INV/, "RCT")
		: `RCT-${doc.documentNumber}`;

	return {
		...doc,
		kind: "receipt",
		documentNumber: receiptNumber,
		amountPaid: totals.netPayable,
		receipt: {
			paymentDate: overrides?.paymentDate ?? todayIsoDate(),
			paymentMethod:
				overrides?.paymentMethod ??
				(doc.receipt.paymentMethod || "Bank Transfer (NIP)"),
			reference: overrides?.reference ?? doc.receipt.reference,
			receivedBy: doc.sender.name || doc.receipt.receivedBy,
		},
		updatedAt: new Date().toISOString(),
	};
}
