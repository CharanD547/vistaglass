import { describe, expect, it } from "vitest";
import {
  calculateCashBarStaffing,
  calculateQuote,
  MAX_EVENT_CAPACITY,
  QuoteValidationError,
  type QuoteRequest,
} from "./index.js";

const flagship: QuoteRequest = {
  packageId: "momentum",
  eventDate: "2027-10-16",
  guestCount: 140,
};

function quote(overrides: Partial<QuoteRequest> = {}) {
  return calculateQuote({ ...flagship, ...overrides });
}

describe("Vistaglass deterministic pricing — PRD acceptance suite", () => {
  it("TC-01: prices the flagship 140-guest peak Saturday Momentum proposal", () => {
    const result = quote();

    expect(result.venueBaseCents).toBe(2_008_800);
    expect(result.fbBaseCents).toBe(1_120_000);
    expect(result.serviceChargeCents).toBe(224_000);
    expect(result.taxLowCents).toBe(83_720);
    expect(result.taxHighCents).toBe(100_464);
    expect(result.totalLowCents).toBe(3_436_520);
    expect(result.totalHighCents).toBe(3_453_264);
    expect(result.perGuestLowCents).toBe(24_547);
    expect(result.perGuestHighCents).toBe(24_666);
    expect(result.paymentPlan.mode).toBe("three_installments");
    expect(result.paymentPlan.installments[0]?.amountCents).toBe(669_600);
    expect(result.curfew.musicAndBarEnd).toBe("11:00 PM");
  });

  it("TC-02: applies the Friday pivot and both conditional incentives", () => {
    const friday = quote({ eventDate: "2027-10-15" });

    expect(friday.venueBaseCents).toBe(1_900_000);
    expect(friday.totalLowCents).toBe(3_327_720);
    expect(friday.totalHighCents).toBe(3_344_464);
    expect(friday.paymentPlan.installments[0]?.amountCents).toBe(633_333);
    expect(friday.curfew.musicAndBarEnd).toBe("10:30 PM");

    const incentivised = quote({
      eventDate: "2027-10-15",
      tourIncentive: true,
      payInFullCheck: true,
    });

    expect(incentivised.incentiveCents).toBe(100_000);
    expect(incentivised.venueNetCents).toBe(1_800_000);
    expect(incentivised.totalLowCents).toBe(3_227_720);
    expect(incentivised.totalHighCents).toBe(3_244_464);
    expect(incentivised.paymentPlan.mode).toBe("pay_in_full_check");
    expect(incentivised.paymentPlan.installments).toHaveLength(1);
    expect(incentivised.paymentPlan.installments[0]?.amountCents).toBe(1_800_000);
  });

  it("TC-03: prices off-peak Saturday Momentum and stacks incentive savings", () => {
    const result = quote({ eventDate: "2028-02-12" });

    expect(result.season).toBe("off_peak");
    expect(result.venueBaseCents).toBe(1_834_000);
    expect(result.totalLowCents).toBe(3_261_720);
    expect(result.totalHighCents).toBe(3_278_464);

    const incentivised = quote({
      eventDate: "2028-02-12",
      tourIncentive: true,
      payInFullCheck: true,
    });
    expect(incentivised.totalLowCents).toBe(3_161_720);
  });

  it("TC-04: prices maximum capacity with Bonus Day and mocktails", () => {
    const result = quote({
      guestCount: MAX_EVENT_CAPACITY,
      bonusDay: true,
      mocktailUpgrade: true,
    });

    expect(result.venueBaseCents + result.bonusDayCents).toBe(2_344_400);
    expect(result.fbBaseCents).toBe(2_250_000);
    expect(result.serviceChargeCents).toBe(450_000);
    expect(result.taxLowCents).toBe(168_188);
    expect(result.taxHighCents).toBe(201_825);
    expect(result.totalLowCents).toBe(5_212_588);
    expect(result.totalHighCents).toBe(5_246_225);
    expect(result.perGuestLowCents).toBe(23_167);
    expect(result.perGuestHighCents).toBe(23_317);
    expect(result.paymentPlan.installments[0]?.amountCents).toBe(781_467);
  });

  it("TC-05: enforces Micro-Wedding bounds across 20, 50 and 55 guests", () => {
    const twenty = quote({ packageId: "micro_wedding", guestCount: 20 });
    const fifty = quote({ packageId: "micro_wedding", guestCount: 50 });

    expect(twenty.totalLowCents).toBe(1_160_250);
    expect(fifty.totalLowCents).toBe(1_310_250);
    expect(() => quote({ packageId: "micro_wedding", guestCount: 55 })).toThrow(
      QuoteValidationError,
    );
    expect(() => quote({ packageId: "micro_wedding", guestCount: 55 })).toThrow(
      /capped at 50 guests/i,
    );
  });

  it("TC-06: reconciles the 3-Day Signature Estate peak and off-peak totals", () => {
    const peak = quote({ packageId: "three_day_signature", lodgingUnits: 12 });
    const offPeak = quote({
      packageId: "three_day_signature",
      eventDate: "2028-02-12",
      lodgingUnits: 12,
    });

    expect(peak.lodgingCents).toBe(900_000);
    expect(peak.cleaningCents).toBe(102_000);
    expect(peak.totalLowCents).toBe(3_448_080);
    expect(peak.paymentPlan.installments[0]?.amountCents).toBe(815_360);
    expect(offPeak.lodgingCents).toBe(810_000);
    expect(offPeak.cleaningCents).toBe(102_000);
    expect(offPeak.totalLowCents).toBe(3_112_000);
  });

  it("TC-07: prices both Winter Promo Venue-Only day bands and flags eligibility", () => {
    const saturday = quote({
      packageId: "winter_promo_venue_only",
      eventDate: "2027-01-16",
    });
    const friday = quote({
      packageId: "winter_promo_venue_only",
      eventDate: "2027-01-15",
    });

    expect(saturday.totalLowCents).toBe(1_058_400);
    expect(friday.totalLowCents).toBe(948_000);
    expect(saturday.promotionalCreditsCents).toBe(100_000);
    expect(saturday.disclosures.some((item) => item.code === "WINTER_PROMO_ELIGIBILITY")).toBe(true);
  });

  it("TC-08: scales cash-bar staffing at the published boundaries", () => {
    expect(calculateCashBarStaffing(75)).toEqual({
      bartenders: 1,
      staffFeeCents: 30_000,
    });
    expect(calculateCashBarStaffing(76)).toEqual({
      bartenders: 2,
      staffFeeCents: 60_000,
    });
    expect(calculateCashBarStaffing(140)).toEqual({
      bartenders: 2,
      staffFeeCents: 60_000,
    });
    expect(calculateCashBarStaffing(151)).toEqual({
      bartenders: 3,
      staffFeeCents: 90_000,
    });
    expect(calculateCashBarStaffing(225)).toEqual({
      bartenders: 3,
      staffFeeCents: 90_000,
    });
  });
});

describe("guardrails", () => {
  it("rejects requests above the 225-guest hall capacity", () => {
    expect(() => quote({ guestCount: 226 })).toThrow(/between 1 and 225/i);
  });

  it("rejects unpublished Momentum weekday rates instead of inventing one", () => {
    expect(() => quote({ eventDate: "2027-10-18" })).toThrow(/no published/i);
  });

  it("rejects Winter Promo dates outside January–March", () => {
    expect(() =>
      quote({ packageId: "winter_promo_venue_only", eventDate: "2027-04-17" }),
    ).toThrow(/January–March/i);
  });

  it("enforces the 12–15 unit Canopy Village block", () => {
    expect(() =>
      quote({ packageId: "three_day_signature", lodgingUnits: 11 }),
    ).toThrow(/between 12 and 15/i);
  });

  it("does not apply Momentum-only mocktails to Venue-Only", () => {
    const venueOnly = quote({
      packageId: "venue_only",
      mocktailUpgrade: true,
    });
    expect(venueOnly.fbBaseCents).toBe(0);
    expect(venueOnly.lines.some((line) => line.id === "culinary-bar")).toBe(false);
  });

  it("keeps the estimate explicitly nonbinding", () => {
    const result = quote();
    expect(result.disclosures.some((item) => item.code === "RATE_LOCK")).toBe(true);
    expect(result.disclosures.some((item) => item.code === "AVAILABILITY_UNCONFIRMED")).toBe(true);
  });
});
