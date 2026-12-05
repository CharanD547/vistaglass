import { getPackageDefinition, isPackageId } from "./catalog.js";
import {
  MAX_EVENT_CAPACITY,
  MICRO_WEDDING_MAX,
  MISSOURI_FB_TAX_RATE,
  PRICING_VERSION,
  QuoteValidationError,
  SERVICE_CHARGE_RATE,
  type DayBand,
  type PackageCapabilities,
  type PaymentInstallment,
  type PaymentPlan,
  type QuoteDisclosure,
  type QuoteLine,
  type QuoteLineCategory,
  type QuoteRequest,
  type QuoteResult,
  type Season,
} from "./types.js";

const MOMENTUM_FB_PER_GUEST_CENTS = 8_000;
const MOCKTAIL_UPGRADE_PER_GUEST_CENTS = 2_000;
const BONUS_DAY_CENTS = 335_600;
const TOUR_INCENTIVE_CENTS = 50_000;
const PAY_IN_FULL_INCENTIVE_CENTS = 50_000;
const LODGING_CLEANING_PER_UNIT_CENTS = 8_500;
const CASH_BAR_STAFF_PER_BARTENDER_CENTS = 30_000;

type VenueRateTable = Partial<Record<DayBand, number>>;

const VENUE_ONLY_RATES: Record<Season, VenueRateTable> = {
  peak: {
    monday_thursday: 799_800,
    friday_sunday: 1_199_800,
    saturday: 1_386_000,
  },
  off_peak: {
    monday_thursday: 719_800,
    friday_sunday: 1_079_800,
    saturday: 1_247_400,
  },
};

const MOMENTUM_RATES: Record<Season, VenueRateTable> = {
  peak: {
    friday_sunday: 1_900_000,
    saturday: 2_008_800,
  },
  off_peak: {
    friday_sunday: 1_696_000,
    saturday: 1_834_000,
  },
};

const WINTER_PROMO_RATES: Record<"peak" | "off_peak", VenueRateTable> = {
  peak: {
    friday_sunday: 948_000,
    saturday: 1_058_400,
  },
  off_peak: {
    friday_sunday: 948_000,
    saturday: 1_058_400,
  },
};

const THREE_DAY_VENUE_RATES: Record<Season, number> = {
  peak: 2_446_080,
  off_peak: 2_200_000,
};

const THREE_DAY_ROOM_BLOCK_CENTS: Record<Season, number> = {
  peak: 900_000,
  off_peak: 810_000,
};

const DAY_LABELS: Record<DayBand, string> = {
  monday_thursday: "Monday–Thursday",
  friday_sunday: "Friday or Sunday",
  saturday: "Saturday",
};

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const DISCLOSURE_RATE_LOCK =
  "Planning estimate only. Rates and terms lock on the date the contract is written, not the tour date.";
const DISCLOSURE_INSURANCE =
  "A $1,000,000 event insurance policy listing the estate as additional insured is required and purchased separately.";
const DISCLOSURE_SERVICE_TAX =
  "Missouri food-and-beverage tax is shown as a range because published terms do not resolve whether the 20% service charge is taxable.";
const DISCLOSURE_NO_LIQUOR =
  "Momentum includes two beers, two wines and two seltzers. Hard liquor and BYOB are not included in the venue.";
const DISCLOSURE_AVAILABILITY =
  "Availability, promotional eligibility and final pricing are confirmed by the estate; this is not a booking.";

function roundRatio(value: number, numerator: number, denominator: number): number {
  return Math.round((value * numerator) / denominator);
}

function assertInteger(value: number, field: string, min: number, max?: number): void {
  if (!Number.isInteger(value) || value < min || (max !== undefined && value > max)) {
    const range = max === undefined ? `at least ${min}` : `between ${min} and ${max}`;
    throw new QuoteValidationError(
      "INVALID_INTEGER",
      `${field} must be a whole number ${range}.`,
      field,
    );
  }
}

interface ParsedEventDate {
  iso: string;
  year: number;
  month: number;
  day: number;
  weekday: number;
}

function parseEventDate(raw: string): ParsedEventDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new QuoteValidationError(
      "INVALID_DATE",
      "Choose a valid event date in YYYY-MM-DD format.",
      "eventDate",
    );
  }

  const [yearPart, monthPart, dayPart] = raw.split("-");
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new QuoteValidationError(
      "INVALID_DATE",
      "Choose a real calendar date.",
      "eventDate",
    );
  }

  return { iso: raw, year, month, day, weekday: date.getUTCDay() };
}

function seasonForMonth(month: number): Season {
  return month >= 4 && month <= 11 ? "peak" : "off_peak";
}

function dayBandForWeekday(weekday: number): DayBand {
  if (weekday === 6) return "saturday";
  if (weekday === 0 || weekday === 5) return "friday_sunday";
  return "monday_thursday";
}

function curfewForWeekday(weekday: number): QuoteResult["curfew"] {
  switch (weekday) {
    case 0:
      return { venueClose: "11:00 PM", musicAndBarEnd: "9:30 PM" };
    case 5:
      return { venueClose: "11:00 PM", musicAndBarEnd: "10:30 PM" };
    case 6:
      return { venueClose: "12:00 AM", musicAndBarEnd: "11:00 PM" };
    default:
      return { venueClose: "10:00 PM", musicAndBarEnd: "Confirm with estate" };
  }
}

function lookupRate(table: VenueRateTable, band: DayBand, packageName: string): number {
  const rate = table[band];
  if (rate === undefined) {
    throw new QuoteValidationError(
      "DAY_RATE_NOT_PUBLISHED",
      `${packageName} has no published ${DAY_LABELS[band]} rate. Request a weekday quote from the estate.`,
      "eventDate",
    );
  }
  return rate;
}

export function calculateCashBarStaffing(guestCount: number): {
  bartenders: number;
  staffFeeCents: number;
} {
  assertInteger(guestCount, "guestCount", 1, MAX_EVENT_CAPACITY);
  const bartenders = Math.ceil(guestCount / 75);
  return {
    bartenders,
    staffFeeCents: bartenders * CASH_BAR_STAFF_PER_BARTENDER_CENTS,
  };
}

function buildInstallments(amountCents: number): PaymentInstallment[] {
  const first = Math.round(amountCents / 3);
  const second = first;
  const third = amountCents - first - second;
  return [
    { label: "First instalment", due: "Contract signing", amountCents: first },
    { label: "Second instalment", due: "12 months prior", amountCents: second },
    { label: "Third instalment", due: "60 days prior", amountCents: third },
  ];
}

function buildPaymentPlan(
  packageId: QuoteRequest["packageId"],
  venueNetCents: number,
  payInFullCheck: boolean,
  capabilities: PackageCapabilities,
): PaymentPlan {
  if (packageId === "elopement" || packageId === "micro_wedding") {
    return {
      mode: "contact_estate",
      label: "Payment schedule confirmed with the estate",
      installments: [],
      note: "This package is not presented with the venue-only instalment schedule.",
    };
  }

  if (payInFullCheck && capabilities.incentives) {
    return {
      mode: "pay_in_full_check",
      label: "Pay in full by check",
      installments: [
        {
          label: "Venue payment in full",
          due: "Contract signing",
          amountCents: venueNetCents,
        },
      ],
      note: "Food and beverage remains invoiced separately after the final guest count is due 30 days prior.",
    };
  }

  return {
    mode: "three_installments",
    label: "Three equal venue instalments",
    installments: buildInstallments(venueNetCents),
    note:
      packageId === "three_day_signature"
        ? "Instalments apply to the venue fee. Room block, cleaning, lodging tax and F&B are invoiced separately."
        : "Food and beverage is invoiced separately after the final guest count is due 30 days prior.",
  };
}

function insuranceForPackage(
  packageId: QuoteRequest["packageId"],
): { low: number; high: number } | null {
  switch (packageId) {
    case "micro_wedding":
      return { low: 15_000, high: 20_000 };
    case "three_day_signature":
      return { low: 20_000, high: 35_000 };
    case "elopement":
      return null;
    default:
      return { low: 20_000, high: 25_000 };
  }
}

export function calculateQuote(request: QuoteRequest): QuoteResult {
  if (!isPackageId(request.packageId)) {
    throw new QuoteValidationError(
      "UNKNOWN_PACKAGE",
      "Choose one of the six published Vistaglass packages.",
      "packageId",
    );
  }

  const pkg = getPackageDefinition(request.packageId);
  if (!pkg) {
    throw new QuoteValidationError(
      "UNKNOWN_PACKAGE",
      "Choose one of the six published Vistaglass packages.",
      "packageId",
    );
  }

  const eventDate = parseEventDate(request.eventDate);
  assertInteger(request.guestCount, "guestCount", 1, MAX_EVENT_CAPACITY);

  if (request.packageId === "micro_wedding" && request.guestCount > MICRO_WEDDING_MAX) {
    throw new QuoteValidationError(
      "MICRO_WEDDING_CAPACITY",
      "Micro-Weddings are capped at 50 guests. Choose Venue-Only or Momentum for a larger gathering.",
      "guestCount",
    );
  }

  const season = seasonForMonth(eventDate.month);
  const band = dayBandForWeekday(eventDate.weekday);
  const capabilities = pkg.capabilities;
  const dayLabel = DAY_LABELS[band];
  const curfew = curfewForWeekday(eventDate.weekday);

  const tourIncentive = Boolean(request.tourIncentive && capabilities.incentives);
  const payInFullCheck = Boolean(request.payInFullCheck && capabilities.incentives);
  const incentiveCents =
    (tourIncentive ? TOUR_INCENTIVE_CENTS : 0) +
    (payInFullCheck ? PAY_IN_FULL_INCENTIVE_CENTS : 0);

  const bonusDayCents =
    request.bonusDay && capabilities.bonusDay ? BONUS_DAY_CENTS : 0;
  const mocktailUpgrade = Boolean(request.mocktailUpgrade && capabilities.mocktailUpgrade);
  const barPlan = capabilities.barPlan ? (request.barPlan ?? "none") : "none";

  let venueBaseCents = 0;
  let lodgingCents = 0;
  let cleaningCents = 0;
  let fbBaseCents = 0;
  let serviceChargeCents = 0;
  let taxLowCents = 0;
  let taxHighCents = 0;
  let cashBarStaffCents = 0;
  let promotionalCreditsCents = 0;
  let cashBarStaffing: QuoteResult["cashBarStaffing"] = null;

  const lines: QuoteLine[] = [];
  const disclosures: QuoteDisclosure[] = [];
  const addDisclosure = (
    code: string,
    message: string,
    severity: QuoteDisclosure["severity"] = "info",
  ) => {
    disclosures.push({ code, message, severity });
  };

  const addLine = (line: QuoteLine) => {
    lines.push(line);
  };

  switch (request.packageId) {
    case "elopement": {
      venueBaseCents = 190_500;
      addLine({
        id: "elopement-base",
        label: "Elopement package — published starting rate",
        category: "venue",
        amountCents: venueBaseCents,
        note: "The estate confirms the selected date and final ceremony details.",
      });
      addDisclosure("ELOPEMENT_STARTING_RATE", "The Elopement price is a starting rate, not a final date-specific quote.", "attention");
      break;
    }

    case "micro_wedding": {
      const includedGuests = 20;
      const extraGuests = Math.max(0, request.guestCount - includedGuests);
      venueBaseCents = 1_160_250 + extraGuests * 5_000;
      addLine({
        id: "micro-base",
        label: "Micro-Wedding base · up to 20 guests",
        category: "venue",
        amountCents: 1_160_250,
      });
      if (extraGuests > 0) {
        addLine({
          id: "micro-extra-guests",
          label: `Additional guests · ${extraGuests} × $50`,
          category: "venue",
          amountCents: extraGuests * 5_000,
        });
      }
      addDisclosure(
        "PHOTOGRAPHY_EXCLUDED",
        "Photography is excluded. The estate notes a typical three-hour photographer range of $1,500–$1,800.",
      );
      break;
    }

    case "venue_only": {
      venueBaseCents = lookupRate(VENUE_ONLY_RATES[season], band, pkg.name);
      addLine({
        id: "venue-base",
        label: `Venue base · ${season === "peak" ? "Peak" : "Off-Peak"} ${dayLabel}`,
        category: "venue",
        amountCents: venueBaseCents,
      });
      if (bonusDayCents > 0) {
        addLine({
          id: "bonus-day",
          label: "Optional Bonus Day",
          category: "addon",
          amountCents: bonusDayCents,
        });
      }
      if (barPlan === "cash") {
        cashBarStaffing = calculateCashBarStaffing(request.guestCount);
        cashBarStaffCents = cashBarStaffing.staffFeeCents;
        addLine({
          id: "cash-bar-staff",
          label: `Cash bar staffing · ${cashBarStaffing.bartenders} bartender${cashBarStaffing.bartenders === 1 ? "" : "s"}`,
          category: "fee",
          amountCents: cashBarStaffCents,
          note: "Bartender staffing only. Beverage consumption is billed separately.",
        });
      } else if (barPlan === "consumption") {
        addLine({
          id: "consumption-bar",
          label: "Consumption bar",
          category: "note",
          note: "A $2,000–$4,000 non-refundable deposit applies; the balance is settled at the end of the evening with 20% bartender gratuity and 7% sales tax.",
          tone: "muted",
        });
      }
      addDisclosure(
        "VENUE_ONLY_EXCLUSIONS",
        "Culinary, bar, photography, florals, hair and makeup are selected separately from the venue fee.",
      );
      break;
    }

    case "winter_promo_venue_only": {
      if (eventDate.month < 1 || eventDate.month > 3) {
        throw new QuoteValidationError(
          "WINTER_PROMO_OUTSIDE_WINDOW",
          "Winter Promo Venue-Only is published for select January–March dates. Choose a date in that window or request a standard quote.",
          "eventDate",
        );
      }
      venueBaseCents = lookupRate(WINTER_PROMO_RATES.peak, band, pkg.name);
      promotionalCreditsCents = 100_000;
      addLine({
        id: "winter-promo-base",
        label: `Winter Promo Venue-Only · ${dayLabel}`,
        category: "venue",
        amountCents: venueBaseCents,
      });
      addLine({
        id: "winter-promo-credits",
        label: "Published promotional credits included",
        category: "note",
        note: "$500 bar credit for January–March and $500 decor credit for January–April. Credits are not deducted from the venue rate here.",
        tone: "muted",
      });
      addDisclosure(
        "WINTER_PROMO_ELIGIBILITY",
        "This promotional rate is a historical January–March reference. Future-year eligibility must be confirmed at tour.",
        "attention",
      );
      break;
    }

    case "momentum": {
      venueBaseCents = lookupRate(MOMENTUM_RATES[season], band, pkg.name);
      const fbPerGuestCents =
        MOMENTUM_FB_PER_GUEST_CENTS +
        (mocktailUpgrade ? MOCKTAIL_UPGRADE_PER_GUEST_CENTS : 0);
      fbBaseCents = request.guestCount * fbPerGuestCents;
      serviceChargeCents = roundRatio(
        fbBaseCents,
        Math.round(SERVICE_CHARGE_RATE * 10_000),
        10_000,
      );
      taxLowCents = roundRatio(
        fbBaseCents,
        Math.round(MISSOURI_FB_TAX_RATE * 100_000),
        100_000,
      );
      taxHighCents = roundRatio(
        fbBaseCents + serviceChargeCents,
        Math.round(MISSOURI_FB_TAX_RATE * 100_000),
        100_000,
      );

      addLine({
        id: "venue-base",
        label: `Venue base · ${season === "peak" ? "Peak" : "Off-Peak"} ${dayLabel}`,
        category: "venue",
        amountCents: venueBaseCents,
      });
      if (bonusDayCents > 0) {
        addLine({
          id: "bonus-day",
          label: "Optional Bonus Day",
          category: "addon",
          amountCents: bonusDayCents,
        });
      }
      addLine({
        id: "culinary-bar",
        label: "Culinary & Bar",
        category: "catering",
        amountCents: fbBaseCents,
        note: mocktailUpgrade
          ? `$${fbPerGuestCents / 100} per guest, including the Level Up mocktail upgrade.`
          : `$${fbPerGuestCents / 100} per guest · two beers, two wines and two seltzers.`,
      });
      addLine({
        id: "service-charge",
        label: "Service charge · 20% of F&B",
        category: "service",
        amountCents: serviceChargeCents,
      });
      addLine({
        id: "missouri-tax",
        label: "Missouri F&B tax · 7.475%",
        category: "tax",
        lowCents: taxLowCents,
        highCents: taxHighCents,
        note: "Range reflects the unresolved question of whether tax applies to the service charge.",
      });
      addDisclosure("MOMENTUM_NO_HARD_LIQUOR", DISCLOSURE_NO_LIQUOR, "attention");
      addDisclosure("MOMENTUM_TAX_RANGE", DISCLOSURE_SERVICE_TAX);
      break;
    }

    case "three_day_signature": {
      const units = request.lodgingUnits ?? 12;
      assertInteger(units, "lodgingUnits", 12, 15);
      venueBaseCents = THREE_DAY_VENUE_RATES[season];
      lodgingCents = THREE_DAY_ROOM_BLOCK_CENTS[season];
      cleaningCents = units * LODGING_CLEANING_PER_UNIT_CENTS;
      addLine({
        id: "three-day-venue",
        label: `3-Day Signature Estate venue · ${season === "peak" ? "Peak" : "Off-Peak"}`,
        category: "venue",
        amountCents: venueBaseCents,
      });
      addLine({
        id: "room-block",
        label: `Canopy Village room block · ${units} units`,
        category: "lodging",
        amountCents: lodgingCents,
        note: "Room block is a fixed published amount for the minimum 12-unit block.",
      });
      addLine({
        id: "lodging-cleaning",
        label: `Lodging cleaning · ${units} × $85`,
        category: "fee",
        amountCents: cleaningCents,
      });
      if (barPlan === "cash") {
        cashBarStaffing = calculateCashBarStaffing(request.guestCount);
        cashBarStaffCents = cashBarStaffing.staffFeeCents;
        addLine({
          id: "cash-bar-staff",
          label: `Cash bar staffing · ${cashBarStaffing.bartenders} bartender${cashBarStaffing.bartenders === 1 ? "" : "s"}`,
          category: "fee",
          amountCents: cashBarStaffCents,
        });
      } else if (barPlan === "consumption") {
        addLine({
          id: "consumption-bar",
          label: "Consumption bar",
          category: "note",
          note: "A $2,000–$4,000 non-refundable deposit applies; balance and gratuity settle after the event.",
          tone: "muted",
        });
      }
      addDisclosure(
        "THREE_DAY_SEPARATE_COSTS",
        "Lodging tax and food and beverage are not included in this estimate and are quoted separately.",
        "attention",
      );
      break;
    }
  }

  const venueNetCents = Math.max(
    0,
    venueBaseCents - incentiveCents + bonusDayCents,
  );

  if (incentiveCents > 0) {
    addLine({
      id: "incentives",
      label: "Conditional venue incentives",
      category: "credit",
      amountCents: -incentiveCents,
      note: "Applied only when the corresponding eligibility condition is met.",
      tone: "credit",
    });
  }

  let totalLowCents = 0;
  let totalHighCents = 0;

  switch (request.packageId) {
    case "momentum":
      totalLowCents =
        venueNetCents + fbBaseCents + serviceChargeCents + taxLowCents;
      totalHighCents =
        venueNetCents + fbBaseCents + serviceChargeCents + taxHighCents;
      break;
    case "three_day_signature":
      totalLowCents =
        venueNetCents + lodgingCents + cleaningCents + cashBarStaffCents;
      totalHighCents = totalLowCents;
      break;
    default:
      totalLowCents = venueNetCents + cashBarStaffCents;
      totalHighCents = totalLowCents;
      break;
  }

  const insuranceRangeCents = insuranceForPackage(request.packageId);
  if (insuranceRangeCents) {
    addLine({
      id: "event-insurance",
      label: "$1,000,000 event insurance",
      category: "note",
      lowCents: insuranceRangeCents.low,
      highCents: insuranceRangeCents.high,
      note: "Separate third-party compliance item; not included in the estate total.",
      tone: "muted",
    });
  }

  const lineOrder: Record<QuoteLineCategory, number> = {
    venue: 0,
    addon: 1,
    credit: 2,
    catering: 3,
    service: 4,
    tax: 5,
    lodging: 6,
    fee: 7,
    note: 8,
  };
  lines.sort((left, right) => lineOrder[left.category] - lineOrder[right.category]);

  const paymentPlan = buildPaymentPlan(
    request.packageId,
    venueNetCents,
    payInFullCheck,
    capabilities,
  );

  addDisclosure("RATE_LOCK", DISCLOSURE_RATE_LOCK);
  addDisclosure("INSURANCE_REQUIRED", DISCLOSURE_INSURANCE, "attention");
  addDisclosure("AVAILABILITY_UNCONFIRMED", DISCLOSURE_AVAILABILITY);

  const isStartingAt = Boolean(pkg.startingAt);
  const isFullyPriced =
    !isStartingAt && request.packageId !== "three_day_signature";

  return {
    pricingVersion: PRICING_VERSION,
    calculatedAt: new Date().toISOString(),
    packageId: request.packageId,
    packageName: pkg.name,
    eventDate: eventDate.iso,
    season,
    seasonLabel: season === "peak" ? "Peak season" : "Off-peak season",
    dayBand: band,
    dayLabel,
    dayOfWeek: WEEKDAY_NAMES[eventDate.weekday] ?? "Unknown",
    guestCount: request.guestCount,
    curfew,
    venueBaseCents,
    incentiveCents,
    bonusDayCents,
    venueNetCents,
    fbBaseCents,
    serviceChargeCents,
    taxLowCents,
    taxHighCents,
    lodgingCents,
    cleaningCents,
    cashBarStaffCents,
    promotionalCreditsCents,
    totalLowCents,
    totalHighCents,
    perGuestLowCents: Math.round(totalLowCents / request.guestCount),
    perGuestHighCents: Math.round(totalHighCents / request.guestCount),
    insuranceRangeCents,
    lines,
    paymentPlan,
    disclosures,
    capabilities,
    isStartingAt,
    isFullyPriced,
    cashBarStaffing,
  };
}
