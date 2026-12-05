const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateLong = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMoney(cents: number): string {
  return money.format(cents / 100);
}

export function formatMoneyRange(lowCents: number, highCents: number): string {
  if (lowCents === highCents) return formatMoney(lowCents);
  return `${formatMoney(lowCents)} – ${formatMoney(highCents)}`;
}

export function formatDate(iso: string): string {
  return dateLong.format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
