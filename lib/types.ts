export const CATEGORIES = [
  "Cooling",
  "Refrigeration",
  "Lighting",
  "Electronics",
  "Kitchen",
  "Laundry",
  "Water",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface ApplianceInput {
  name: string;
  category: Category;
  watts: number;
  quantity: number;
  hoursPerDay: number;
  daysPerMonth: number;
}

export interface Appliance extends ApplianceInput {
  id: string;
  createdAt: string;
}

export interface Calculation {
  id: string;
  at: string;
  action: "Added" | "Updated";
  name: string;
  monthlyKwh: number;
  cost: number;
}

export interface MonthSnapshot {
  month: string; // YYYY-MM
  kwh: number;
  cost: number;
}

export const PROFILE_TYPES = ["Household", "Student", "Small business"] as const;

export interface Settings {
  tariff: number;
  showKobo: boolean;
  displayName: string;
  profileType: (typeof PROFILE_TYPES)[number];
}

export interface AppData {
  appliances: Appliance[];
  history: Calculation[];
  snapshots: MonthSnapshot[];
  settings: Settings;
}
