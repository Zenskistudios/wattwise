"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { CATEGORY_COLORS } from "@/lib/catalog";
import type { Row } from "@/lib/energy";
import { kwh, percent } from "@/lib/format";
import type { Appliance } from "@/lib/types";
import { ApplianceForm } from "./appliance-form";
import { useMoney, useStore } from "./store";
import { Dialog } from "./ui";

export function ApplianceList({ rows }: { rows: Row<Appliance>[] }) {
  const money = useMoney();
  const { removeAppliance } = useStore();
  const [editing, setEditing] = useState<Appliance>();

  return (
    <>
      <ul className="divide-y divide-line">
        {rows.map(({ appliance: a, kwh: energy, cost, share }) => (
          <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
            <div className="min-w-40 flex-1">
              <p className="flex items-center gap-2 font-bold break-all">
                <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: CATEGORY_COLORS[a.category] }} />
                {a.name}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {a.category} · {a.quantity} × {a.watts} W · {a.hoursPerDay} h/day · {a.daysPerMonth} days
              </p>
            </div>
            <div className="text-sm sm:w-28 sm:text-right">
              <p className="font-semibold">{kwh(energy)}</p>
              <p className="text-xs text-muted">{percent(share)} of total</p>
            </div>
            <div className="text-right text-sm sm:w-28">
              <p className="font-extrabold">{money(cost)}</p>
              <p className="text-xs text-muted">per month</p>
            </div>
            <div className="ml-auto flex">
              <button type="button" aria-label={`Edit ${a.name}`} onClick={() => setEditing(a)} className="grid size-11 place-items-center rounded-xl text-muted hover:bg-mint hover:text-deep">
                <Pencil aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label={`Delete ${a.name}`} onClick={() => removeAppliance(a.id)} className="grid size-11 place-items-center rounded-xl text-muted hover:bg-red-50 hover:text-red-700">
                <Trash2 aria-hidden className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(editing)} onClose={() => setEditing(undefined)} title="Edit appliance">
        {editing && <ApplianceForm key={editing.id} editing={editing} onDone={() => setEditing(undefined)} />}
      </Dialog>
    </>
  );
}
