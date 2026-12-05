import type { PackageDefinition, PackageId } from "./types.js";

const noCapabilities = {
  dayRates: false,
  incentives: false,
  bonusDay: false,
  mocktailUpgrade: false,
  lodgingUnits: false,
  barPlan: false,
} as const;

export const PACKAGES: PackageDefinition[] = [
  {
    id: "elopement",
    tier: "T1",
    name: "Elopement",
    shortName: "Elopement",
    eyebrow: "An intimate beginning",
    description:
      "A quiet lakefront ceremony for two, with the estate's architecture as the witness.",
    pricingSummary: "From $1,905",
    capacityNote: "Intimate ceremony window",
    inclusions: [
      "Lakefront ceremony setting",
      "Estate ceremony coordination touchpoint",
      "Optional Canopy Village lodging for an added fee",
    ],
    boundaries: [
      "Published price is a starting rate and is confirmed for the selected date.",
    ],
    capabilities: noCapabilities,
    startingAt: true,
  },
  {
    id: "micro_wedding",
    tier: "T2",
    name: "Micro-Wedding",
    shortName: "Micro",
    eyebrow: "Forty guests, one room",
    description:
      "A dedicated micro-event window with the Glass Pavilion as an indoor rain backup.",
    pricingSummary: "$11,602.50 for up to 20 guests; +$50 per guest to 50 guests",
    capacityNote: "20 guests included · 50 guest maximum",
    inclusions: [
      "Dedicated micro-event window",
      "In-house bouquet borrow",
      "Glass Pavilion indoor rain backup",
      "Customisable in-house bar available",
    ],
    boundaries: [
      "Photography is excluded; the estate notes a typical three-hour photographer range of $1,500–$1,800.",
      "Micro-Weddings above 50 guests route to Venue-Only or Momentum.",
    ],
    capabilities: noCapabilities,
  },
  {
    id: "venue_only",
    tier: "T3",
    name: "Single-Day Venue-Only",
    shortName: "Venue-Only",
    eyebrow: "The estate, your way",
    description:
      "Exclusive ceremony and reception access with the Estate Decor Vault, suites and on-site events team.",
    pricingSummary: "Peak from $7,998 · Saturday $13,860",
    capacityNote: "225 guest maximum",
    inclusions: [
      "Exclusive ceremony and reception access",
      "Bridal, groom and family suites from 8am",
      "Tables, chairs, china and Estate Decor Vault access",
      "On-site events team",
      "Optional Bonus Day from $3,356",
    ],
    boundaries: [
      "Culinary, bar, photography and florals are selected separately.",
      "Closing time means breakdown is complete; allow a one-hour vendor buffer.",
    ],
    capabilities: {
      ...noCapabilities,
      dayRates: true,
      incentives: true,
      bonusDay: true,
      barPlan: true,
    },
  },
  {
    id: "winter_promo_venue_only",
    tier: "T4",
    name: "Winter Promo Venue-Only",
    shortName: "Winter Promo",
    eyebrow: "Select early-year dates",
    description:
      "The venue-only estate experience for published January–March promotional dates.",
    pricingSummary: "Friday/Sunday $9,480 · Saturday $10,584",
    capacityNote: "225 guest maximum",
    inclusions: [
      "Same day-of-week access windows as Venue-Only",
      "Friday bookings include Thursday 2–5pm decor setup",
      "$500 bar credit for January–March dates",
      "$500 decor credit for January–April dates",
    ],
    boundaries: [
      "Published for select January–March 2026 dates; future-year eligibility requires confirmation at tour.",
      "Credits are shown as inclusions and are not silently deducted from the venue rate.",
    ],
    capabilities: {
      ...noCapabilities,
      dayRates: true,
      barPlan: true,
    },
    eligibilityRequiresConfirmation: true,
  },
  {
    id: "momentum",
    tier: "T5",
    name: "Momentum Almost All-Inclusive",
    shortName: "Momentum",
    eyebrow: "The flagship gathering",
    description:
      "Venue, month-of coordination, DJ, cake, officiant and Culinary & Bar in one considered proposal.",
    pricingSummary: "Peak from $19,000 · plus $80 per guest Culinary & Bar",
    capacityNote: "225 guest maximum",
    inclusions: [
      "Everything in Venue-Only",
      "Month-of coordination with four planning meetings",
      "Five-hour DJ and dance-floor lighting",
      "Three-tier cake and officiant",
      "Bridal coffee bar",
      "Culinary & Bar: two beers, two wines and two seltzers per guest",
    ],
    boundaries: [
      "No hard liquor is included in the Momentum baseline.",
      "Couples bring photography, attire, fresh florals, hair and makeup.",
      "Service charge is 20% of food and beverage; Missouri tax is shown as both published bounds.",
    ],
    capabilities: {
      ...noCapabilities,
      dayRates: true,
      incentives: true,
      bonusDay: true,
      mocktailUpgrade: true,
    },
  },
  {
    id: "three_day_signature",
    tier: "T6",
    name: "3-Day Signature Estate",
    shortName: "3-Day Estate",
    eyebrow: "A weekend in residence",
    description:
      "A full twenty-acre weekend buyout with rehearsal space, farewell brunch space and Canopy Village lodgings.",
    pricingSummary: "Peak from $24,460.80 + $9,000 room block",
    capacityNote: "15 Canopy Village units · 12-unit minimum",
    inclusions: [
      "Three-day estate buyout and vendor access",
      "Welcome, rehearsal dinner and farewell brunch space",
      "Complimentary Honeymoon Treehouse",
      "Exclusive Canopy Village access, 12–15 units",
    ],
    boundaries: [
      "Room block, $85-per-unit cleaning, lodging tax and F&B are quoted separately.",
      "Peak room block is $9,000; off-peak room block is $8,100.",
    ],
    capabilities: {
      ...noCapabilities,
      incentives: true,
      lodgingUnits: true,
    },
  },
];

export const PACKAGE_MAP: Record<PackageId, PackageDefinition> = Object.fromEntries(
  PACKAGES.map((pkg) => [pkg.id, pkg]),
) as Record<PackageId, PackageDefinition>;

export function getPackageDefinition(packageId: PackageId): PackageDefinition | undefined {
  return PACKAGE_MAP[packageId];
}

export function isPackageId(value: unknown): value is PackageId {
  return typeof value === "string" && value in PACKAGE_MAP;
}
