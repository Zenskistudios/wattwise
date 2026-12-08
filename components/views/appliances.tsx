"use client";

import { Plug, Plus, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { ApplianceList } from "@/components/appliance-list";
import { useMoney, useStore } from "@/components/store";
import { Button, ButtonLink, Card, EmptyState, EstimateNote, PageHeader } from "@/components/ui";
import { summarise } from "@/lib/energy";
import { kwh } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";

const SORTS = { usage: "Highest usage", low: "Lowest usage", name: "Name A–Z", newest: "Newest first" };

export function AppliancesView() {
  const { data } = useStore();
  const money = useMoney();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<keyof typeof SORTS>("usage");

  const summary = useMemo(() => summarise(data.appliances, data.settings.tariff), [data]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = summary.rows.filter(
      (r) => (category === "All" || r.appliance.category === category) && r.appliance.name.toLowerCase().includes(q),
    );
    if (sort === "low") found.reverse();
    if (sort === "name") found.sort((a, b) => a.appliance.name.localeCompare(b.appliance.name));
    if (sort === "newest") found.sort((a, b) => b.appliance.createdAt.localeCompare(a.appliance.createdAt));
    return found;
  }, [summary, query, category, sort]);

  const filtered = query !== "" || category !== "All";
  const reset = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <>
      <PageHeader
        title="Appliances"
        intro="Search, filter, edit and remove everything you are tracking."
        action={
          <ButtonLink href="/calculator">
            <Plus aria-hidden className="size-4" /> Add appliance
          </ButtonLink>
        }
      />
      {!data.appliances.length ? (
        <Card>
          <EmptyState icon={Plug} title="No appliances yet" text="Add your first appliance and it will be listed here with its monthly energy and cost." action={<ButtonLink href="/calculator">Add an appliance</ButtonLink>} />
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input type="search" aria-label="Search appliances" placeholder="Search by name" className="input !pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <select aria-label="Filter by category" className="input sm:!w-48" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c} ({data.appliances.filter((a) => a.category === c).length})
                </option>
              ))}
            </select>
            <select aria-label="Sort appliances" className="input sm:!w-44" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <p className="my-3 text-sm text-muted" aria-live="polite">
            Showing {rows.length} of {data.appliances.length} ·{" "}
            <strong className="text-ink">{kwh(rows.reduce((s, r) => s + r.kwh, 0))}</strong> ·{" "}
            <strong className="text-ink">{money(rows.reduce((s, r) => s + r.cost, 0))}</strong> a month
            {filtered && (
              <button type="button" onClick={reset} className="ml-2 font-semibold text-brand underline">Clear filters</button>
            )}
          </p>

          <Card>
            {rows.length ? (
              <ApplianceList rows={rows} />
            ) : (
              <EmptyState icon={SearchX} title="No matches" text="Try a different name or category." action={<Button variant="secondary" onClick={reset}>Clear filters</Button>} />
            )}
          </Card>
        </>
      )}
      <EstimateNote />
    </>
  );
}
