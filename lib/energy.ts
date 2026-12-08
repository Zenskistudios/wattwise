import type { ApplianceInput, Category } from "./types.ts";

/** Energy (kWh) = Power (W) × quantity × daily hours × monthly days ÷ 1000 */
export function monthlyKwh(a: ApplianceInput): number {
  return (a.watts * a.quantity * a.hoursPerDay * a.daysPerMonth) / 1000;
}

/** Energy used on a day when the appliance is in use. */
export function dailyKwh(a: ApplianceInput): number {
  return (a.watts * a.quantity * a.hoursPerDay) / 1000;
}

export function monthlyCost(a: ApplianceInput, tariff: number): number {
  return monthlyKwh(a) * tariff;
}

export interface Row<T extends ApplianceInput> {
  appliance: T;
  kwh: number;
  cost: number;
  share: number; // 0..1 of total monthly kWh
}

export function summarise<T extends ApplianceInput>(appliances: T[], tariff: number) {
  const totalKwh = appliances.reduce((sum, a) => sum + monthlyKwh(a), 0);
  const rows: Row<T>[] = appliances
    .map((appliance) => {
      const kwh = monthlyKwh(appliance);
      return { appliance, kwh, cost: kwh * tariff, share: totalKwh ? kwh / totalKwh : 0 };
    })
    .sort((a, b) => b.kwh - a.kwh);

  const byCategory = new Map<Category, number>();
  for (const r of rows) {
    byCategory.set(r.appliance.category, (byCategory.get(r.appliance.category) ?? 0) + r.kwh);
  }

  return {
    rows,
    totalKwh,
    totalCost: totalKwh * tariff,
    /** Average per calendar day over a 30-day month. */
    averageDailyKwh: totalKwh / 30,
    units: appliances.reduce((sum, a) => sum + a.quantity, 0),
    top: rows[0],
    categories: [...byCategory]
      .map(([category, kwh]) => ({ category, kwh, cost: kwh * tariff, share: totalKwh ? kwh / totalKwh : 0 }))
      .sort((a, b) => b.kwh - a.kwh),
  };
}

export type Errors = Partial<Record<keyof ApplianceInput | "tariff", string>>;

export interface FormValues {
  name: string;
  category: Category;
  watts: string;
  quantity: string;
  hoursPerDay: string;
  daysPerMonth: string;
  tariff: string;
}

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export function validate(v: FormValues): { errors: Errors; input: ApplianceInput; tariff: number } {
  const errors: Errors = {};
  const watts = num(v.watts);
  const quantity = num(v.quantity);
  const hoursPerDay = num(v.hoursPerDay);
  const daysPerMonth = num(v.daysPerMonth);
  const tariff = num(v.tariff);

  if (!v.name.trim()) errors.name = "Give the appliance a name.";
  if (!(watts > 0 && watts <= 100000)) errors.watts = "Enter a power rating from 1 to 100,000 W.";
  if (!(Number.isInteger(quantity) && quantity >= 1 && quantity <= 500))
    errors.quantity = "Enter a whole number from 1 to 500.";
  if (!(hoursPerDay > 0 && hoursPerDay <= 24)) errors.hoursPerDay = "Hours must be more than 0 and at most 24.";
  if (!(Number.isInteger(daysPerMonth) && daysPerMonth >= 1 && daysPerMonth <= 31))
    errors.daysPerMonth = "Enter whole days from 1 to 31.";
  if (!(tariff > 0 && tariff <= 10000)) errors.tariff = "Enter a tariff above ₦0 (up to ₦10,000).";

  return {
    errors,
    input: { name: v.name.trim(), category: v.category, watts, quantity, hoursPerDay, daysPerMonth },
    tariff,
  };
}
