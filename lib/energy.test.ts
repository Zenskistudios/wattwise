import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyKwh, monthlyCost, monthlyKwh, summarise, validate } from "./energy.ts";
import { potentialSaving, recommend } from "./recommendations.ts";
import { DEFAULT_DATA, parseData, withSnapshot } from "./storage.ts";
import type { Appliance } from "./types.ts";

const ac: Appliance = {
  id: "ac", createdAt: "", name: "AC", category: "Cooling",
  watts: 1200, quantity: 1, hoursPerDay: 5, daysPerMonth: 30,
};
const bulbs: Appliance = {
  id: "b", createdAt: "", name: "Bulbs", category: "Lighting",
  watts: 60, quantity: 4, hoursPerDay: 5, daysPerMonth: 30,
};

test("energy and cost formulas", () => {
  assert.equal(monthlyKwh(ac), 180);
  assert.equal(dailyKwh(ac), 6);
  assert.equal(monthlyCost(ac, 200), 36000);
  assert.equal(monthlyKwh(bulbs), 36);
});

test("summary totals and ranking", () => {
  const s = summarise([bulbs, ac], 100);
  assert.equal(s.totalKwh, 216);
  assert.equal(s.totalCost, 21600);
  assert.equal(s.top.appliance.id, "ac");
  assert.equal(s.units, 5);
  assert.equal(summarise([], 100).totalKwh, 0);
});

test("validation rejects impossible values", () => {
  const { errors } = validate({
    name: " ", category: "Other", watts: "-1", quantity: "1.5",
    hoursPerDay: "25", daysPerMonth: "32", tariff: "",
  });
  assert.deepEqual(Object.keys(errors).sort(), ["daysPerMonth", "hoursPerDay", "name", "quantity", "tariff", "watts"]);
});

test("recommendations follow the user's appliances without double counting", () => {
  assert.equal(recommend([], 200).length, 0);
  const recs = recommend([ac, bulbs], 200);
  assert.ok(recs.some((r) => r.id === "b-led"));
  assert.ok(recs.every((r) => r.applianceId === "ac" || r.applianceId === "b"));
  const total = potentialSaving(recs);
  assert.ok(total.kwh > 0 && total.kwh < 216);
});

test("stored data is sanitised and snapshots track the current month", () => {
  assert.deepEqual(parseData("not json"), DEFAULT_DATA);
  const parsed = parseData(JSON.stringify({ appliances: [ac, { id: "x" }, null], settings: { tariff: -5 } }));
  assert.equal(parsed.appliances.length, 1);
  assert.equal(parsed.settings.tariff, 209.5);
  const snap = withSnapshot(parsed, "2026-12");
  assert.equal(snap.snapshots[0].kwh, 180);
  assert.equal(withSnapshot({ ...snap, appliances: [] }, "2026-12").snapshots.length, 0);
});
