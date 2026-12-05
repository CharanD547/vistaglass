export const PRICING_VERSION = "vistaglass-prd-2026-12-04" as const;

export const MAX_EVENT_CAPACITY = 225;
export const MICRO_WEDDING_MAX = 50;
export const SERVICE_CHARGE_RATE = 0.2;
export const MISSOURI_FB_TAX_RATE = 0.07475;

export type PackageId =
  | "elopement"
  | "micro_wedding"
  | "venue_only"
  | "winter_promo_venue_only"
  | "momentum"
  | "three_day_signature";

export type Season = "peak" | "off_peak";
export type DayBand = "monday_thursday" | "friday_sunday" | "saturday";
export type BarPlan = "none" | "cash" | "consumption";

export interface PackageCapabilities {
  dayRates: boolean;
  incentives: boolean;
  bonusDay: boolean;
  mocktailUpgrade: boolean;
  lodgingUnits: boolean;
  barPlan: boolean;
}

export interface PackageDefinition {
  id: PackageId;
  tier: "T1" | "T2" | "T3" | "T4" | "T5" | "T6";
  name: string;
  shortName: string;
  eyebrow: string;
  description: string;
  pricingSummary: string;
  capacityNote: string;
  inclusions: string[];
  boundaries: string[];
  capabilities: PackageCapabilities;
  startingAt?: boolean;
  eligibilityRequiresConfirmation?: boolean;
}

export interface QuoteRequest {
  packageId: PackageId;
  eventDate: string;
  guestCount: number;
  mocktailUpgrade?: boolean;
  bonusDay?: boolean;
  tourIncentive?: boolean;
  payInFullCheck?: boolean;
  lodgingUnits?: number;
  barPlan?: BarPlan;
}

export type QuoteLineCategory =
  | "venue"
  | "credit"
  | "addon"
  | "catering"
  | "service"
  | "tax"
  | "lodging"
  | "fee"
  | "note";

export interface QuoteLine {
  id: string;
  label: string;
  category: QuoteLineCategory;
  amountCents?: number;
  lowCents?: number;
  highCents?: number;
  note?: string;
  tone?: "standard" | "credit" | "muted";
}

export interface PaymentInstallment {
  label: string;
  due: string;
  amountCents: number;
}

export interface PaymentPlan {
  mode: "three_installments" | "pay_in_full_check" | "contact_estate";
  label: string;
  installments: PaymentInstallment[];
  note?: string;
}

export interface QuoteDisclosure {
  code: string;
  message: string;
  severity: "info" | "attention";
}

export interface QuoteResult {
  pricingVersion: string;
  calculatedAt: string;
  packageId: PackageId;
  packageName: string;
  eventDate: string;
  season: Season;
  seasonLabel: string;
  dayBand: DayBand;
  dayLabel: string;
  dayOfWeek: string;
  guestCount: number;
  curfew: {
    venueClose: string;
    musicAndBarEnd: string;
  };
  venueBaseCents: number;
  incentiveCents: number;
  bonusDayCents: number;
  venueNetCents: number;
  fbBaseCents: number;
  serviceChargeCents: number;
  taxLowCents: number;
  taxHighCents: number;
  lodgingCents: number;
  cleaningCents: number;
  cashBarStaffCents: number;
  promotionalCreditsCents: number;
  totalLowCents: number;
  totalHighCents: number;
  perGuestLowCents: number;
  perGuestHighCents: number;
  insuranceRangeCents: { low: number; high: number } | null;
  lines: QuoteLine[];
  paymentPlan: PaymentPlan;
  disclosures: QuoteDisclosure[];
  capabilities: PackageCapabilities;
  isStartingAt: boolean;
  isFullyPriced: boolean;
  cashBarStaffing: { bartenders: number; staffFeeCents: number } | null;
}

export class QuoteValidationError extends Error {
  readonly code: string;
  readonly field: string;

  constructor(code: string, message: string, field = "quote") {
    super(message);
    this.name = "QuoteValidationError";
    this.code = code;
    this.field = field;
  }
}
