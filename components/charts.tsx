"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORY_COLORS } from "@/lib/catalog";
import { kwh, monthLabel, percent } from "@/lib/format";
import type { Category, MonthSnapshot } from "@/lib/types";

const tooltipStyle = { borderRadius: 12, border: "1px solid #e1eae2", fontSize: 13 };
const tick = { fontSize: 12, fill: "#647067" };

export function CategoryDonut({
  data,
  money,
  metric = "kwh",
}: {
  data: { category: Category; kwh: number; cost: number; share: number }[];
  money: (v: number) => string;
  metric?: "kwh" | "cost";
}) {
  const show = (v: number) => (metric === "kwh" ? kwh(v) : money(v));
  return (
    <div className="@container">
      <div className="grid items-center gap-4 @sm:grid-cols-[11rem_1fr]">
        <div className="mx-auto h-44 w-44" role="img" aria-label={`Share by category: ${data.map((d) => `${d.category} ${percent(d.share)}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey={metric} nameKey="category" innerRadius={52} outerRadius={84} paddingAngle={data.length > 1 ? 2 : 0} stroke="none" isAnimationActive={false}>
                {data.map((d) => (
                  <Cell key={d.category} fill={CATEGORY_COLORS[d.category]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => show(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-2 text-sm">
          {data.map((d) => (
            <li key={d.category} className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: CATEGORY_COLORS[d.category] }} />
              <span className="flex-1 truncate">{d.category}</span>
              <span className="font-semibold">{show(d[metric])}</span>
              <span className="w-10 text-right text-xs text-muted">{percent(d.share)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ComparisonBars({
  data,
  format,
  label,
}: {
  data: { name: string; value: number; category: Category }[];
  format: (v: number) => string;
  label: string;
}) {
  const short = (s: string) => (s.length > 15 ? s.slice(0, 14) + "…" : s);
  return (
    <div style={{ height: Math.max(180, data.length * 38 + 30) }} role="img" aria-label={`${label}: ${data.map((d) => `${d.name} ${format(d.value)}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16 }}>
          <CartesianGrid horizontal={false} stroke="#e1eae2" />
          <XAxis type="number" tick={tick} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={112} tick={tick} tickFormatter={short} axisLine={false} tickLine={false} interval={0} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#dcfce7", opacity: 0.4 }} formatter={(v) => [format(Number(v)), label]} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={i} fill={CATEGORY_COLORS[d.category]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBars({
  data,
  metric,
  money,
  sample,
}: {
  data: MonthSnapshot[];
  metric: "kwh" | "cost";
  money: (v: number) => string;
  sample: boolean;
}) {
  const format = (v: number) => (metric === "kwh" ? kwh(v) : money(v));
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <div className="h-64" role="img" aria-label={`Monthly estimates: ${rows.map((r) => `${r.label} ${format(r[metric])}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ left: 0, right: 4 }}>
          <CartesianGrid vertical={false} stroke="#e1eae2" />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v))} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#dcfce7", opacity: 0.4 }} formatter={(v) => [format(Number(v)), sample ? "Sample" : "Your estimate"]} />
          <Bar dataKey={metric} fill={sample ? "#86c79a" : "#15803d"} radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
