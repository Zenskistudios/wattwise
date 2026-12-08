export function naira(value: number, showKobo = false): string {
  const digits = showKobo ? 2 : 0;
  return "₦" + value.toLocaleString("en-NG", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function kwh(value: number): string {
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return value.toLocaleString("en-NG", { maximumFractionDigits: digits }) + " kWh";
}

export function percent(share: number): string {
  if (share > 0 && share < 0.01) return "<1%";
  return Math.round(share * 100) + "%";
}

export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-NG", { month: "short", year: "2-digit" });
}

export function dateLabel(iso: string): string {
  return new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
