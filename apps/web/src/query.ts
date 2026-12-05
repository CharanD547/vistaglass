import type { PackageId, QuoteRequest } from "@vistaglass/domain";

const PACKAGE_IDS: PackageId[] = [
  "elopement",
  "micro_wedding",
  "venue_only",
  "winter_promo_venue_only",
  "momentum",
  "three_day_signature",
];

export const FLAGSHIP_REQUEST: QuoteRequest = {
  packageId: "momentum",
  eventDate: "2027-10-16",
  guestCount: 140,
};

export function isPackageId(value: string | null): value is PackageId {
  return value !== null && PACKAGE_IDS.includes(value as PackageId);
}

function seededDate(packageId: PackageId): string {
  return packageId === "winter_promo_venue_only" ? "2028-02-12" : "2027-10-16";
}

function seededGuests(packageId: PackageId): number {
  if (packageId === "elopement") return 2;
  if (packageId === "micro_wedding") return 20;
  return 140;
}

export function proposalHref(
  packageId: PackageId,
  overrides: Partial<QuoteRequest> = {},
): string {
  const request: QuoteRequest = {
    packageId,
    eventDate: seededDate(packageId),
    guestCount: seededGuests(packageId),
    ...overrides,
  };
  const params = new URLSearchParams();
  params.set("package", request.packageId);
  params.set("date", request.eventDate);
  params.set("guests", String(request.guestCount));
  if (request.lodgingUnits !== undefined) {
    params.set("lodging", String(request.lodgingUnits));
  }
  if (request.bonusDay) params.set("bonus", "1");
  if (request.mocktailUpgrade) params.set("mocktails", "1");
  if (request.tourIncentive) params.set("tour", "1");
  if (request.payInFullCheck) params.set("pif", "1");
  return `/proposal?${params.toString()}`;
}

export function tourHref(
  packageId?: PackageId,
  overrides: { date?: string; guests?: number } = {},
): string {
  const params = new URLSearchParams();
  if (packageId) params.set("package", packageId);
  if (overrides.date) params.set("date", overrides.date);
  if (overrides.guests) params.set("guests", String(overrides.guests));
  const query = params.toString();
  return query ? `/tour?${query}` : "/tour";
}

export function parseProposalQuery(search: string): Partial<QuoteRequest> | null {
  const params = new URLSearchParams(search);
  const packageValue = params.get("package");
  if (!isPackageId(packageValue)) return null;

  const next: Partial<QuoteRequest> = { packageId: packageValue };
  const date = params.get("date");
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) next.eventDate = date;

  const guests = Number(params.get("guests"));
  if (Number.isInteger(guests) && guests >= 1 && guests <= 225) {
    next.guestCount = guests;
  }

  const lodging = Number(params.get("lodging"));
  if (Number.isInteger(lodging) && lodging >= 12 && lodging <= 15) {
    next.lodgingUnits = lodging;
  }

  if (params.get("bonus") === "1") next.bonusDay = true;
  if (params.get("mocktails") === "1") next.mocktailUpgrade = true;
  if (params.get("tour") === "1") next.tourIncentive = true;
  if (params.get("pif") === "1") next.payInFullCheck = true;
  return next;
}
