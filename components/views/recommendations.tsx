"use client";

import { Lightbulb, PiggyBank } from "lucide-react";
import { useState } from "react";
import { useInsightData } from "@/components/store";
import { Card, EmptyState, EstimateNote, PageHeader, SampleBanner, cx } from "@/components/ui";
import { kwh } from "@/lib/format";
import { potentialSaving, recommend, type Priority } from "@/lib/recommendations";

const FILTERS = ["All", "High", "Medium", "Tip"] as const;
const badge: Record<Priority, string> = {
  High: "bg-amber-100 text-amber-900",
  Medium: "bg-mint text-deep",
  Tip: "bg-stone-100 text-stone-700",
};

export function RecommendationsView() {
  const { appliances, isSample, money, tariff } = useInsightData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const all = recommend(appliances, tariff);
  const shown = all.filter((r) => filter === "All" || r.priority === filter);
  const saving = potentialSaving(all);

  return (
    <>
      <PageHeader title="Saving Tips" intro="Practical steps based on the appliances and hours you entered." />
      {isSample && <SampleBanner />}

      <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-brand/20 bg-mint p-5">
        <PiggyBank aria-hidden className="size-9 text-deep" />
        <div>
          <p className="text-sm font-semibold text-deep">{isSample ? "Sample potential saving" : "Potential monthly saving"}</p>
          <p className="text-3xl font-extrabold text-deep">{money(saving.cost)}</p>
        </div>
        <p className="min-w-52 flex-1 text-xs leading-relaxed text-deep">
          Up to {kwh(saving.kwh)}, counting only the biggest measurable change for each appliance so ideas are not added twice.
        </p>
      </div>

      <div role="group" aria-label="Filter by priority" className="my-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cx("min-h-10 rounded-full border px-4 text-sm font-semibold", filter === f ? "border-brand bg-brand text-white" : "border-line bg-white text-muted")}>
            {f === "Tip" ? "Good habits" : f === "All" ? "All" : `${f} priority`} ({f === "All" ? all.length : all.filter((r) => r.priority === f).length})
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {shown.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <span className={cx("rounded-full px-2.5 py-1 text-xs font-bold", badge[r.priority])}>
                {r.priority === "Tip" ? "Good habit" : `${r.priority} priority`}
              </span>
              <h2 className="mt-3 font-bold">{r.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{r.detail}</p>
              {r.savingKwh > 0 && (
                <p className="mt-3 border-t border-line pt-3 text-sm">
                  Save about <strong className="text-brand">{money(r.savingCost)}</strong> ({kwh(r.savingKwh)}) a month
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <EmptyState icon={Lightbulb} title="No tips in this group" text="Choose another priority to see more." />
        </Card>
      )}
      <EstimateNote />
    </>
  );
}
