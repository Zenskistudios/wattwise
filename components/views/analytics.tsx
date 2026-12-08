"use client";

import { Calendar, Clock, Gauge, Trophy } from "lucide-react";
import { useState } from "react";
import { CategoryDonut, ComparisonBars, MonthlyBars } from "@/components/charts";
import { useInsightData, useStore } from "@/components/store";
import { Card, EstimateNote, PageHeader, SampleBanner, Stat, cx } from "@/components/ui";
import { sampleSnapshots } from "@/lib/catalog";
import { dailyKwh } from "@/lib/energy";
import { kwh, percent } from "@/lib/format";

export function AnalyticsView() {
  const { data } = useStore();
  const { isSample, summary, money, tariff } = useInsightData();
  const [metric, setMetric] = useState<"kwh" | "cost">("kwh");
  const format = (v: number) => (metric === "kwh" ? kwh(v) : money(v));
  const months = isSample ? sampleSnapshots(summary.totalKwh, tariff) : data.snapshots;
  const topThreeShare = summary.rows.slice(0, 3).reduce((s, r) => s + r.share, 0);
  const busiestDay = summary.rows.reduce((s, r) => s + dailyKwh(r.appliance), 0);
  const tag = isSample ? <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">Sample</span> : null;

  return (
    <>
      <PageHeader
        title="Energy Analytics"
        intro="See where your energy and money go."
        action={
          <div role="group" aria-label="Chart units" className="flex rounded-xl border border-line bg-white p-1">
            {(["kwh", "cost"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)} className={cx("min-h-9 rounded-lg px-4 text-sm font-semibold", metric === m ? "bg-brand text-white" : "text-muted")}>
                {m === "kwh" ? "kWh" : "Naira"}
              </button>
            ))}
          </div>
        }
      />
      {isSample && <SampleBanner />}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Calendar} label="Monthly total" value={format(metric === "kwh" ? summary.totalKwh : summary.totalCost)} />
        <Stat icon={Clock} label="Average day" value={format((metric === "kwh" ? summary.totalKwh : summary.totalCost) / 30)} note="Monthly total ÷ 30" />
        <Stat icon={Gauge} label="Everything in use" value={format(metric === "kwh" ? busiestDay : busiestDay * tariff)} note="A day when all appliances run" />
        <Stat icon={Trophy} label="Top 3 share" value={percent(topThreeShare)} note="Of monthly energy" />
      </div>

      <Card title="Monthly estimates" className="mt-4" action={tag}>
        <MonthlyBars data={months} metric={metric} money={money} sample={isSample} />
        <p className="mt-2 text-xs text-muted">
          {isSample
            ? "Illustrative six-month history for the example home."
            : months.length < 2
              ? "WATTWISE saves one estimate per month from your appliance list. Your trend builds up as the months pass."
              : "Each bar is the estimate last saved during that month. These are not meter readings."}
        </p>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Appliance comparison" action={tag}>
          <ComparisonBars label={metric === "kwh" ? "Monthly energy" : "Monthly cost"} format={format} data={summary.rows.slice(0, 10).map((r) => ({ name: r.appliance.name, category: r.appliance.category, value: Math.round((metric === "kwh" ? r.kwh : r.cost) * 100) / 100 }))} />
          {summary.rows.length > 10 && <p className="mt-2 text-xs text-muted">Showing the 10 largest of {summary.rows.length}.</p>}
        </Card>
        <Card title="Breakdown by category" action={tag}>
          <CategoryDonut data={summary.categories} money={money} metric={metric} />
        </Card>
      </div>

      <Card title="Highest consumers" className="mt-4" action={tag}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3 font-semibold">Appliance</th>
                <th scope="col" className="hidden py-2 pr-3 text-right font-semibold sm:table-cell">Per day of use</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Monthly</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Cost</th>
                <th scope="col" className="hidden py-2 text-right font-semibold sm:table-cell">Share</th>
              </tr>
            </thead>
            <tbody>
              {summary.rows.slice(0, 5).map((r, i) => (
                <tr key={r.appliance.id} className="border-b border-line last:border-0">
                  <th scope="row" className="py-3 pr-3 font-bold">{i + 1}. {r.appliance.name}</th>
                  <td className="hidden py-3 pr-3 text-right sm:table-cell">{kwh(dailyKwh(r.appliance))}</td>
                  <td className="py-3 pr-3 text-right">{kwh(r.kwh)}</td>
                  <td className="py-3 pr-3 text-right font-bold">{money(r.cost)}</td>
                  <td className="hidden py-3 text-right sm:table-cell">{percent(r.share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <EstimateNote />
    </>
  );
}
