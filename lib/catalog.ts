import type { Appliance, ApplianceInput, Category, MonthSnapshot } from "./types.ts";

/** Typical ratings only. The label on the appliance is always better. */
export const PRESETS: ApplianceInput[] = [
  { name: "LED bulb", category: "Lighting", watts: 9, quantity: 4, hoursPerDay: 6, daysPerMonth: 30 },
  { name: "Standing fan", category: "Cooling", watts: 60, quantity: 1, hoursPerDay: 8, daysPerMonth: 30 },
  { name: "Ceiling fan", category: "Cooling", watts: 75, quantity: 1, hoursPerDay: 8, daysPerMonth: 30 },
  { name: "Air conditioner (1.5 HP)", category: "Cooling", watts: 1200, quantity: 1, hoursPerDay: 5, daysPerMonth: 30 },
  { name: "Refrigerator", category: "Refrigeration", watts: 150, quantity: 1, hoursPerDay: 24, daysPerMonth: 30 },
  { name: "Chest freezer", category: "Refrigeration", watts: 200, quantity: 1, hoursPerDay: 24, daysPerMonth: 30 },
  { name: "Television", category: "Electronics", watts: 90, quantity: 1, hoursPerDay: 5, daysPerMonth: 30 },
  { name: "Laptop", category: "Electronics", watts: 65, quantity: 1, hoursPerDay: 6, daysPerMonth: 26 },
  { name: "Phone charger", category: "Electronics", watts: 18, quantity: 2, hoursPerDay: 3, daysPerMonth: 30 },
  { name: "Electric iron", category: "Laundry", watts: 1000, quantity: 1, hoursPerDay: 1, daysPerMonth: 8 },
  { name: "Washing machine", category: "Laundry", watts: 500, quantity: 1, hoursPerDay: 1, daysPerMonth: 8 },
  { name: "Microwave", category: "Kitchen", watts: 1100, quantity: 1, hoursPerDay: 0.25, daysPerMonth: 30 },
  { name: "Electric kettle", category: "Kitchen", watts: 1500, quantity: 1, hoursPerDay: 0.25, daysPerMonth: 30 },
  { name: "Water pump (1 HP)", category: "Water", watts: 750, quantity: 1, hoursPerDay: 1, daysPerMonth: 20 },
  { name: "Water heater", category: "Water", watts: 3000, quantity: 1, hoursPerDay: 1, daysPerMonth: 30 },
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Cooling: "#15803d",
  Refrigeration: "#0e7490",
  Lighting: "#ca8a04",
  Electronics: "#4d7c0f",
  Kitchen: "#c2410c",
  Laundry: "#6d5bd0",
  Water: "#14532d",
  Other: "#78716c",
};

const sample = (name: string): Appliance => {
  const preset = PRESETS.find((p) => p.name === name)!;
  return { ...preset, id: `sample-${name}`, createdAt: "2026-01-01T00:00:00.000Z" };
};

/** Demonstration data. Shown only while the user has no appliances; never saved. */
export const SAMPLE_APPLIANCES: Appliance[] = [
  "Air conditioner (1.5 HP)",
  "Refrigerator",
  "Standing fan",
  "Television",
  "LED bulb",
  "Laptop",
  "Electric iron",
  "Water pump (1 HP)",
].map(sample);

export function sampleSnapshots(currentKwh: number, tariff: number, now = new Date()): MonthSnapshot[] {
  const factors = [0.86, 0.93, 1.08, 1.12, 0.97, 1];
  return factors.map((f, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (factors.length - 1 - i), 1);
    const kwh = currentKwh * f;
    return { month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, kwh, cost: kwh * tariff };
  });
}

export const TARIFF_PRESETS = [
  { band: "A", hours: "20+ hrs/day", rate: 209.5 },
  { band: "B", hours: "16+ hrs/day", rate: 63 },
  { band: "C", hours: "12+ hrs/day", rate: 50 },
];

const KEYWORDS: [Category, RegExp][] = [
  ["Refrigeration", /fridge|freezer|refrigerat|cooler box/i],
  ["Cooling", /\bfan\b|\bac\b|air ?con|cooler/i],
  ["Lighting", /bulb|light|lamp|led|tube/i],
  ["Laundry", /\biron\b|wash|clothes dryer|tumble|laundry/i],
  ["Kitchen", /kettle|microwave|oven|blender|toaster|cooker|fryer|stove|dispenser/i],
  ["Water", /pump|water|geyser|heater/i],
  ["Electronics", /tv|television|laptop|phone|charger|router|decoder|computer|monitor|speaker|printer|console|radio|projector/i],
];

/** Best-effort category from a free-typed name. The user can always change it. */
export function guessCategory(name: string): Category {
  return KEYWORDS.find(([, re]) => re.test(name))?.[0] ?? "Other";
}
