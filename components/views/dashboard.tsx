"use client";

import { ArrowRight, Calculator, Clock, History, Lightbulb, Plug, Zap } from "lucide-react";
import Link from "next/link";
import { CategoryDonut } from "@/components/charts";
import { useInsightData, useStore } from "@/components/store";
import { ButtonLink, Card, EmptyState, EstimateNote, PageHeader, SampleBanner, Stat } from "@/components/ui";
import { dateLabel, kwh, percent } from "@/lib/format";
import { potentialSaving, recommend } from "@/lib/recommendations";

export function DashboardView() {
  const { data } = useStore();
  const { appliances, isSample, summary, money, tariff } = useInsightData();
  const recs = recommend(appliances, tariff);
  const saving = potentialSaving(recs);
  const name = data.settings.displayName.trim();
  const strip = summary.rows.slice(0, 5);
  const otherShare = summary.rows.slice(5).reduce((s, r) => s + r.share, 0);

  return (
    <>
      <PageHeader
        title={name ? `Hello, ${name}` : "Your energy overview"}
        intro={`Estimated monthly electricity use and cost for your ${data.settings.profileType.toLowerCase()}.`}
        action={
          <ButtonLink href="/calculator">
            <Calculator aria-hidden className="size-4" /> Add appliance
          </ButtonLink>
        }
      />
      {isSample && <SampleBanner />}

      <section aria-label="Monthly summary" className="rounded-3xl bg-deep p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-mint">{isSample ? "Sample monthly cost" : "Estimated monthly cost"}</p>
            <p className="text-4xl font-extrabold tracking-tight sm:text-5xl" data-testid="total-cost">{money(summary.totalCost)}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm font-semibold text-mint">Monthly consumption</p>
            <p className="text-2xl font-extrabold sm:text-3xl" data-testid="total-kwh">{kwh(summary.totalKwh)}</p>
          </div>
        </div>
        {/* Load strip: each appliance's slice of the bill. */}
        <div aria-hidden className="mt-5 flex h-4 gap-0.5 overflow-hidden rounded-full bg-white/10">
          {strip.map((r, i) => (
            <span key={r.appliance.id} style={{ width: `${r.share * 100}%`, background: ["#ffffff", "#bbf7d0", "#86efac", "#4ade80", "#22c55e"][i] }} />
          ))}
          {otherShare > 0 && <span style={{ width: `${otherShare * 100}%`, background: "#5f8a6d" }} />}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-mint">
          {strip.map((r, i) => (
            <li key={r.appliance.id} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full" style={{ background: ["#ffffff", "#bbf7d0", "#86efac", "#4ade80", "#22c55e"][i] }} />
              {r.appliance.name} <strong className="text-white">{percent(r.share)}</strong>
            </li>
          ))}
          {otherShare > 0 && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full bg-[#5f8a6d]" />
              Everything else <strong className="text-white">{percent(otherShare)}</strong>
            </li>
          )}
        </ul>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Plug} label="Appliances tracked" value={String(isSample ? 0 : appliances.length)} note={isSample ? "Sample not counted" : `${summary.units} unit${summary.units === 1 ? "" : "s"} in total`} />
        <Stat icon={Zap} label="Highest consumer" value={summary.top.appliance.name} note={`${kwh(summary.top.kwh)} · ${money(summary.top.cost)}`} />
        <Stat icon={Clock} label="Average per day" value={kwh(summary.averageDailyKwh)} note={`About ${money(summary.totalCost / 30)}`} />
        <Stat icon={Lightbulb} label="Possible saving" value={money(saving.cost)} note={`Up to ${kwh(saving.kwh)} a month`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Consumption by category">
          <CategoryDonut data={summary.categories} money={money} />
        </Card>
        <Card
          title="Energy-saving insights"
          action={
            <Link href="/recommendations" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
              All tips <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        >
          <ul className="space-y-3">
            {recs.slice(0, 3).map((r) => (
              <li key={r.id} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint text-deep">
                  <Lightbulb aria-hidden className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold">{r.title}</p>
                  <p className="text-xs text-muted">{r.savingKwh ? `Could save about ${money(r.savingCost)} a month` : r.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Recent calculations" className="mt-4">
        {data.history.length ? (
          <ul className="divide-y divide-line text-sm">
            {data.history.slice(0, 5).map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate font-bold">{h.name}</p>
                  <p className="text-xs text-muted">{h.action} · {dateLabel(h.at)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-extrabold">{money(h.cost)}</p>
                  <p className="text-xs text-muted">{kwh(h.monthlyKwh)}/month</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={History} title="No calculations yet" text="Appliances you add or edit show up here." action={<ButtonLink href="/calculator" variant="secondary">Make your first calculation</ButtonLink>} />
        )}
      </Card>

      <EstimateNote />
    </>
  );
}
