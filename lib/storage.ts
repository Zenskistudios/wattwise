import { summarise, validate } from "./energy.ts";
import { monthKey } from "./format.ts";
import { CATEGORIES, PROFILE_TYPES, type AppData, type Appliance, type Calculation, type MonthSnapshot } from "./types.ts";

export const STORAGE_KEY = "wattwise:v1";

export const DEFAULT_DATA: AppData = {
  appliances: [],
  history: [],
  snapshots: [],
  settings: { tariff: 209.5, showKobo: false, displayName: "", profileType: "Household" },
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(isObject) : []);

/** LocalStorage can hold anything, so rebuild a clean object from whatever is there. */
export function parseData(raw: string | null): AppData {
  if (!raw) return DEFAULT_DATA;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return DEFAULT_DATA;
  }
  if (!isObject(data)) return DEFAULT_DATA;
  const s = isObject(data.settings) ? data.settings : {};

  const appliances = list(data.appliances).filter((a) => {
    const category = CATEGORIES.find((c) => c === a.category);
    if (!category || typeof a.id !== "string" || typeof a.name !== "string") return false;
    const { errors } = validate({
      name: a.name,
      category,
      watts: String(a.watts),
      quantity: String(a.quantity),
      hoursPerDay: String(a.hoursPerDay),
      daysPerMonth: String(a.daysPerMonth),
      tariff: "1",
    });
    return Object.keys(errors).length === 0;
  }) as unknown as Appliance[];

  return {
    appliances,
    history: list(data.history).filter(
      (h) => typeof h.name === "string" && Number.isFinite(h.monthlyKwh) && Number.isFinite(h.cost),
    ) as unknown as Calculation[],
    snapshots: list(data.snapshots).filter(
      (m) => typeof m.month === "string" && Number.isFinite(m.kwh) && Number.isFinite(m.cost),
    ) as unknown as MonthSnapshot[],
    settings: {
      tariff: typeof s.tariff === "number" && s.tariff > 0 ? s.tariff : DEFAULT_DATA.settings.tariff,
      showKobo: s.showKobo === true,
      displayName: typeof s.displayName === "string" ? s.displayName : "",
      profileType: PROFILE_TYPES.find((p) => p === s.profileType) ?? "Household",
    },
  };
}

/** Keep this month's saved estimate in step with the current appliance list. */
export function withSnapshot(data: AppData, month = monthKey()): AppData {
  const others = data.snapshots.filter((s) => s.month !== month);
  if (!data.appliances.length) return { ...data, snapshots: others };
  const { totalKwh, totalCost } = summarise(data.appliances, data.settings.tariff);
  const snapshots = [...others, { month, kwh: totalKwh, cost: totalCost }]
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);
  return { ...data, snapshots };
}
