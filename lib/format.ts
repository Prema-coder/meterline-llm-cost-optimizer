const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function usd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  return Math.abs(n) >= 100 ? usd0.format(n) : usd2.format(n);
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

export function compact(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
