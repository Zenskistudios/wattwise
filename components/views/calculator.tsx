"use client";

import { Plug } from "lucide-react";
import { useMemo } from "react";
import { ApplianceForm } from "@/components/appliance-form";
import { ApplianceList } from "@/components/appliance-list";
import { useMoney, useStore } from "@/components/store";
import { ButtonLink, Card, EmptyState, EstimateNote, PageHeader } from "@/components/ui";
import { summarise } from "@/lib/energy";
import { kwh } from "@/lib/format";

export function CalculatorView() {
  const { data } = useStore();
  const money = useMoney();
  const summary = useMemo(() => summarise(data.appliances, data.settings.tariff), [data]);

  return (
    <>
      <PageHeader title="Energy Calculator" intro="Enter an appliance and how you use it. The cost updates as you type." />
      <Card title="Add an appliance">
        <ApplianceForm split />
      </Card>

      <Card
        title="Your appliances"
        className="mt-4"
        action={
          data.appliances.length > 0 && (
            <p className="text-sm text-muted">
              Total <strong className="text-ink">{kwh(summary.totalKwh)}</strong> ·{" "}
              <strong className="text-ink">{money(summary.totalCost)}</strong> a month
            </p>
          )
        }
      >
        {data.appliances.length ? (
          <>
            <ApplianceList rows={summary.rows} />
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <ButtonLink href="/">View dashboard</ButtonLink>
              <ButtonLink href="/recommendations" variant="secondary">See saving tips</ButtonLink>
            </div>
          </>
        ) : (
          <EmptyState icon={Plug} title="Nothing added yet" text="Type any appliance you want to check, such as a hair dryer or a sewing machine." />
        )}
      </Card>
      <EstimateNote />
    </>
  );
}
