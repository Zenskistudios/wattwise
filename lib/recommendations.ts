import { summarise } from "./energy.ts";
import type { Appliance } from "./types.ts";

export type Priority = "High" | "Medium" | "Tip";

export interface Recommendation {
  id: string;
  applianceId?: string;
  priority: Priority;
  title: string;
  detail: string;
  /** Estimated monthly saving; 0 when it cannot be quantified honestly. */
  savingKwh: number;
  savingCost: number;
}

const ALWAYS_ON_HOURS = 20;

export function recommend(appliances: Appliance[], tariff: number): Recommendation[] {
  const { rows } = summarise(appliances, tariff);
  const out: Recommendation[] = [];
  const add = (r: Omit<Recommendation, "savingCost">) => out.push({ ...r, savingCost: r.savingKwh * tariff });

  rows.forEach((row, index) => {
    const a = row.appliance;
    const heavy = row.share >= 0.25;
    const perHour = (a.watts * a.quantity * a.daysPerMonth) / 1000; // kWh per month for each daily hour
    const base = { applianceId: a.id };

    if (index === 0 && heavy && rows.length > 1) {
      add({
        ...base,
        id: `${a.id}-top`,
        priority: "High",
        title: `${a.name} is your biggest consumer`,
        detail: `It accounts for about ${Math.round(row.share * 100)}% of your estimated energy. Changes here will matter more than changes anywhere else.`,
        savingKwh: 0,
      });
    }

    if (a.category === "Refrigeration") {
      add({
        ...base,
        id: `${a.id}-fridge`,
        priority: heavy ? "Medium" : "Tip",
        title: `Help ${a.name} cycle less`,
        detail:
          "Keep it running for food safety, but check the door seal, leave space behind it for air, let hot food cool first and open it less often. The compressor cycles on and off, so real use is often below the rated-power estimate.",
        savingKwh: 0,
      });
      return;
    }

    if (a.category === "Lighting" && a.watts > 15) {
      const led = Math.max(5, Math.round(a.watts * 0.15));
      add({
        ...base,
        id: `${a.id}-led`,
        priority: "High",
        title: `Switch ${a.name} to LED`,
        detail: `A ${led} W LED can give similar light to many ${a.watts} W incandescent or halogen bulbs. Check the brightness (lumens) on the box. If yours is already LED, ignore this.`,
        savingKwh: ((a.watts - led) * a.quantity * a.hoursPerDay * a.daysPerMonth) / 1000,
      });
    }

    const cut =
      a.hoursPerDay >= ALWAYS_ON_HOURS ? 4 : a.hoursPerDay >= 8 ? 2 : a.hoursPerDay >= 3 ? 1 : a.hoursPerDay >= 1 ? 0.25 : 0;
    const savingKwh = cut * perHour;
    if (cut && savingKwh >= 1) {
      const time = cut === 0.25 ? "15 minutes" : `${cut} hour${cut > 1 ? "s" : ""}`;
      add({
        ...base,
        id: `${a.id}-hours`,
        priority: row.share >= 0.2 ? "High" : row.share >= 0.05 ? "Medium" : "Tip",
        title: `Run ${a.name} ${time} less each day`,
        detail: `From ${a.hoursPerDay} to ${a.hoursPerDay - cut} hours a day. Only count time you can genuinely do without.`,
        savingKwh,
      });
    }

    if (a.category === "Cooling" && a.watts >= 500) {
      add({
        ...base,
        id: `${a.id}-ac`,
        priority: "Medium",
        title: `Tune how you use ${a.name}`,
        detail:
          "Set it around 24–26 °C, close doors and windows, and clean the filter regularly. When replacing it, compare inverter models. The compressor cycles, so actual use can differ from this estimate.",
        savingKwh: 0,
      });
    } else if (a.category === "Cooling") {
      add({
        ...base,
        id: `${a.id}-fan`,
        priority: "Tip",
        title: `Switch off ${a.name} in empty rooms`,
        detail: "A fan cools people, not the room, so it does nothing useful when nobody is there.",
        savingKwh: 0,
      });
    } else if (a.category === "Electronics") {
      add({
        ...base,
        id: `${a.id}-standby`,
        priority: "Tip",
        title: `Switch ${a.name} off at the socket`,
        detail: "Chargers and devices on standby can keep drawing a little power. Unplug when you are done.",
        savingKwh: 0,
      });
    } else if (a.category === "Laundry") {
      add({
        ...base,
        id: `${a.id}-batch`,
        priority: "Tip",
        title: `Batch your ${a.name} sessions`,
        detail: "Iron or wash several items at once so less energy goes into repeated heating and part loads.",
        savingKwh: 0,
      });
    } else if (a.category === "Water" || a.category === "Kitchen") {
      add({
        ...base,
        id: `${a.id}-need`,
        priority: "Tip",
        title: `Use ${a.name} only for what you need`,
        detail: "Heat or pump just the amount required, and switch off as soon as the job is done.",
        savingKwh: 0,
      });
    }
  });

  const rank: Record<Priority, number> = { High: 0, Medium: 1, Tip: 2 };
  return out.sort((a, b) => rank[a.priority] - rank[b.priority] || b.savingKwh - a.savingKwh);
}

/** Largest single saving per appliance, so overlapping ideas are not counted twice. */
export function potentialSaving(list: Recommendation[]) {
  const best = new Map<string, Recommendation>();
  for (const r of list) {
    if (!r.applianceId) continue;
    const current = best.get(r.applianceId);
    if (!current || r.savingKwh > current.savingKwh) best.set(r.applianceId, r);
  }
  const picks = [...best.values()];
  return {
    kwh: picks.reduce((s, r) => s + r.savingKwh, 0),
    cost: picks.reduce((s, r) => s + r.savingCost, 0),
  };
}
