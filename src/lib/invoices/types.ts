// Pure TypeScript types and defaults for the Nigerian Tech Invoice & Receipt Maker.

export type DocumentKind = "invoice" | "receipt";

export type EngagementType = "fixed" | "milestone" | "retainer" | "subcontract";

export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR" | "CAD";

export type BusinessStatus = "individual" | "registered";

export type TaxMode = "none" | "vat_7_5" | "export_zero" | "custom";

export type DiscountType = "percent" | "flat";

export type PaperTheme = "clean-light" | "warm-editorial" | "obsidian-gold";

export type PayoutRailKind =
	| "ngn_bank"
	| "usd_ach"
	| "gbp_uk"
	| "eur_iban"
	| "intl_swift"
	| "payment_link"
	| "crypto";

export interface PayoutRail {
	readonly id: string;
	readonly kind: PayoutRailKind;
	readonly label: string;
	readonly bankName: string;
	readonly accountName: string;
	readonly accountNumber: string;
	readonly routingOrSortCode: string;
	readonly swiftOrBic: string;
	readonly paymentUrl: string;
	readonly cryptoNetwork: string;
	readonly cryptoAddress: string;
}

export interface InvoiceLineItem {
	readonly id: string;
	readonly description: string;
	readonly quantity: number;
	readonly rate: number;
	readonly unitLabel: string;
}

export interface TeamSplitEntry {
	readonly id: string;
	readonly name: string;
	readonly role: string;
	readonly sharePercent: number;
}

export type LogoSize = "sm" | "md" | "lg";

export interface SenderParty {
	readonly businessStatus: BusinessStatus;
	readonly name: string;
	readonly roleOrTagline: string;
	readonly email: string;
	readonly phone: string;
	readonly address: string;
	readonly tin: string;
	readonly rcNumber: string;
	readonly vatNumber: string;
	readonly logoDataUrl: string;
	readonly logoSize?: LogoSize;
}

export interface ClientParty {
	readonly name: string;
	readonly company: string;
	readonly email: string;
	readonly phone: string;
	readonly address: string;
	readonly country: string;
}

export interface TaxConfig {
	readonly mode: TaxMode;
	readonly customRate: number;
	readonly whtEnabled: boolean;
	readonly whtRate: 5 | 10;
	readonly showWhtNote: boolean;
	readonly fxRateToNgn: number;
	readonly showFxOnPdf: boolean;
}

export interface ReceiptDetails {
	readonly paymentDate: string;
	readonly paymentMethod: string;
	readonly reference: string;
	readonly receivedBy: string;
}

export interface InvoiceDocument {
	readonly id: string;
	readonly kind: DocumentKind;
	readonly documentNumber: string;
	readonly issueDate: string;
	readonly dueDate: string;
	readonly currency: CurrencyCode;
	readonly engagementType: EngagementType;
	readonly projectTitle: string;
	readonly milestoneLabel: string;
	readonly retainerPeriod: string;
	readonly contractingNote: string;
	readonly sender: SenderParty;
	readonly client: ClientParty;
	readonly items: readonly InvoiceLineItem[];
	readonly discountType: DiscountType;
	readonly discountValue: number;
	readonly tax: TaxConfig;
	readonly amountPaid: number;
	readonly payoutRails: readonly PayoutRail[];
	readonly teamSplits: readonly TeamSplitEntry[];
	readonly showTeamSplitsOnPdf: boolean;
	readonly notes: string;
	readonly signatureName: string;
	readonly receipt: ReceiptDetails;
	readonly theme: PaperTheme;
	readonly showCreatorCredit: boolean;
	readonly updatedAt: string;
}

export interface SenderProfile {
	readonly id: string;
	readonly label: string;
	readonly sender: SenderParty;
	readonly payoutRails: readonly PayoutRail[];
	readonly signatureName: string;
}

export interface ClientPreset {
	readonly id: string;
	readonly label: string;
	readonly client: ClientParty;
	readonly defaultCurrency: CurrencyCode;
}

export interface CurrencyMeta {
	readonly code: CurrencyCode;
	readonly symbol: string;
	readonly label: string;
	readonly locale: string;
}

export const CURRENCIES: readonly CurrencyMeta[] = [
	{ code: "NGN", symbol: "₦", label: "NGN (Nigerian Naira)", locale: "en-NG" },
	{ code: "USD", symbol: "$", label: "USD (US Dollar)", locale: "en-US" },
	{ code: "GBP", symbol: "£", label: "GBP (British Pound)", locale: "en-GB" },
	{ code: "EUR", symbol: "€", label: "EUR (Euro)", locale: "en-IE" },
	{
		code: "CAD",
		symbol: "CA$",
		label: "CAD (Canadian Dollar)",
		locale: "en-CA",
	},
];

export const ENGAGEMENT_LABELS: Record<EngagementType, string> = {
	fixed: "Fixed scope",
	milestone: "Milestone / Deposit",
	retainer: "Monthly retainer",
	subcontract: "Subcontract / Agency",
};

export const PAYOUT_RAIL_LABELS: Record<PayoutRailKind, string> = {
	ngn_bank: "NGN Bank Transfer (NUBAN)",
	usd_ach: "USD Account (ACH / Grey / Raenest)",
	gbp_uk: "GBP UK Account (Sort Code)",
	eur_iban: "EUR Account (IBAN)",
	intl_swift: "International Wire (SWIFT)",
	payment_link: "Payment Link (Paystack / Flutterwave / Stripe)",
	crypto: "Stablecoin / Crypto (USDT / USDC)",
};

export const PAPER_THEMES: ReadonlyArray<{
	readonly id: PaperTheme;
	readonly label: string;
	readonly hint: string;
}> = [
	{
		id: "clean-light",
		label: "Clean Light",
		hint: "Best for corporate AP & printing",
	},
	{
		id: "warm-editorial",
		label: "Warm Editorial",
		hint: "Ivory paper with subtle brass ink",
	},
	{
		id: "obsidian-gold",
		label: "Obsidian Gold",
		hint: "Dark studio presentation",
	},
];

export function createId(prefix: string): string {
	return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function todayIsoDate(): string {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, "0");
	const d = String(now.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function addDaysIsoDate(isoDate: string, days: number): string {
	const base = new Date(`${isoDate}T00:00:00`);
	if (Number.isNaN(base.getTime())) return todayIsoDate();
	base.setDate(base.getDate() + days);
	const y = base.getFullYear();
	const m = String(base.getMonth() + 1).padStart(2, "0");
	const d = String(base.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function createEmptyPayoutRail(kind: PayoutRailKind): PayoutRail {
	return {
		id: createId("rail"),
		kind,
		label: PAYOUT_RAIL_LABELS[kind],
		bankName: "",
		accountName: "",
		accountNumber: "",
		routingOrSortCode: "",
		swiftOrBic: "",
		paymentUrl: "",
		cryptoNetwork: kind === "crypto" ? "USDC (Base / Solana / TRC20)" : "",
		cryptoAddress: "",
	};
}

export function sanitizeExternalUrl(raw: string): string | null {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	try {
		const normalized = /^https?:\/\//i.test(trimmed)
			? trimmed
			: `https://${trimmed}`;
		const parsed = new URL(normalized);
		if (parsed.protocol === "https:" || parsed.protocol === "http:") {
			return parsed.href;
		}
		return null;
	} catch {
		return null;
	}
}

export function createDefaultDocument(
	documentNumber = "INV-2026-001",
	options?: { readonly deterministic?: boolean; readonly issueDate?: string },
): InvoiceDocument {
	const deterministic = options?.deterministic ?? false;
	const issueDate =
		options?.issueDate ?? (deterministic ? "2026-12-28" : todayIsoDate());
	return {
		id: deterministic ? "doc_default" : createId("doc"),
		kind: "invoice",
		documentNumber,
		issueDate,
		dueDate: addDaysIsoDate(issueDate, 14),
		currency: "NGN",
		engagementType: "milestone",
		projectTitle: "Web App Frontend & API Integration",
		milestoneLabel: "Milestone 1 of 2 (50% Deposit)",
		retainerPeriod: "",
		contractingNote: "",
		sender: {
			businessStatus: "individual",
			name: "Tunde Adeyemi",
			roleOrTagline: "Full-Stack Software Engineer",
			email: "tunde@example.com",
			phone: "+234 800 000 0000",
			address: "Lagos, Nigeria",
			tin: "",
			rcNumber: "",
			vatNumber: "",
			logoDataUrl: "",
			logoSize: "md",
		},
		client: {
			name: "Adaeze Okafor",
			company: "Kora Studio Ltd",
			email: "accounts@korastudio.example",
			phone: "",
			address: "Victoria Island, Lagos",
			country: "Nigeria",
		},
		items: [
			{
				id: deterministic ? "item_default_1" : createId("item"),
				description: "Frontend architecture, responsive UI & component system",
				quantity: 1,
				rate: 450000,
				unitLabel: "milestone",
			},
			{
				id: deterministic ? "item_default_2" : createId("item"),
				description:
					"REST API integration, authentication & staging deployment",
				quantity: 1,
				rate: 300000,
				unitLabel: "milestone",
			},
		],
		discountType: "percent",
		discountValue: 0,
		tax: {
			mode: "none",
			customRate: 0,
			whtEnabled: false,
			whtRate: 5,
			showWhtNote: true,
			fxRateToNgn: 0,
			showFxOnPdf: false,
		},
		amountPaid: 0,
		payoutRails: [
			{
				id: deterministic ? "rail_default_ngn" : createId("rail"),
				kind: "ngn_bank",
				label: "NGN Bank Transfer",
				bankName: "GTBank",
				accountName: "Tunde Adeyemi",
				accountNumber: "0123456789",
				routingOrSortCode: "",
				swiftOrBic: "",
				paymentUrl: "",
				cryptoNetwork: "",
				cryptoAddress: "",
			},
		],
		teamSplits: [],
		showTeamSplitsOnPdf: false,
		notes:
			"Thank you for your business. Please include the invoice number in your transfer narration for quick reconciliation.",
		signatureName: "Tunde Adeyemi",
		receipt: {
			paymentDate: issueDate,
			paymentMethod: "Bank Transfer (NIP)",
			reference: "",
			receivedBy: "Tunde Adeyemi",
		},
		theme: "clean-light",
		showCreatorCredit: true,
		updatedAt: deterministic ? "" : new Date().toISOString(),
	};
}
