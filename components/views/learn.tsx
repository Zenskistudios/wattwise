"use client";

import { Activity, BatteryCharging, Gauge, Leaf, PlugZap, Timer } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store";
import { Card, Field, PageHeader } from "@/components/ui";
import { naira } from "@/lib/format";

interface Input { key: string; label: string; unit: string; initial: number }
interface Topic {
  id: string;
  title: string;
  icon: React.ElementType;
  formula: string;
  explain: string;
  example: string;
  inputs: Input[];
  solve: (v: Record<string, number>) => string;
}

const f = (n: number) => n.toLocaleString("en-NG", { maximumFractionDigits: 2 });

function topics(tariff: number): Topic[] {
  return [
    {
      id: "power", title: "Electrical power", icon: PlugZap, formula: "P = V × I",
      explain: "Power is how fast an appliance uses energy, measured in watts (W). A 1,500 W kettle uses energy much faster than a 9 W bulb.",
      example: "A device on a 230 V supply drawing 2 A uses 230 × 2 = 460 W.",
      inputs: [{ key: "v", label: "Voltage", unit: "V", initial: 230 }, { key: "i", label: "Current", unit: "A", initial: 2 }],
      solve: ({ v, i }) => `Power = ${f(v * i)} W`,
    },
    {
      id: "energy", title: "Electrical energy", icon: BatteryCharging, formula: "E = P × t",
      explain: "Energy is the total used over time. It depends on both power and how long the appliance runs. In science it is measured in joules (J): one watt for one second is one joule.",
      example: "A 60 W fan running for 1 hour (3,600 s) uses 60 × 3,600 = 216,000 J, or 216 kJ.",
      inputs: [{ key: "p", label: "Power", unit: "W", initial: 60 }, { key: "t", label: "Time", unit: "hours", initial: 1 }],
      solve: ({ p, t }) => `Energy = ${f((p * t * 3600) / 1000)} kJ (${f((p * t) / 1000)} kWh)`,
    },
    {
      id: "voltage", title: "Voltage", icon: Activity, formula: "V = I × R",
      explain: "Voltage is the electrical push that drives charge around a circuit, measured in volts (V). Nigerian household mains is nominally 230 V, though the real supply can rise and fall.",
      example: "A current of 5 A through a 46 Ω heating element needs 5 × 46 = 230 V.",
      inputs: [{ key: "i", label: "Current", unit: "A", initial: 5 }, { key: "r", label: "Resistance", unit: "Ω", initial: 46 }],
      solve: ({ i, r }) => `Voltage = ${f(i * r)} V`,
    },
    {
      id: "current", title: "Current", icon: Gauge, formula: "I = P ÷ V",
      explain: "Current is the rate of flow of electric charge, measured in amperes (A). Too much current on one socket or cable causes heating, which is why high-power appliances should not share an extension box. This simple formula suits heaters; motors draw somewhat more.",
      example: "A 1,000 W iron on 230 V draws 1,000 ÷ 230 ≈ 4.35 A.",
      inputs: [{ key: "p", label: "Power", unit: "W", initial: 1000 }, { key: "v", label: "Voltage", unit: "V", initial: 230 }],
      solve: ({ p, v }) => (v > 0 ? `Current = ${f(p / v)} A` : "Voltage must be above 0"),
    },
    {
      id: "kwh", title: "Kilowatt-hours", icon: Timer, formula: "kWh = W × hours ÷ 1000",
      explain: "A kilowatt-hour is the “unit” on your prepaid meter: 1,000 W used for one hour. It equals 3.6 million joules. Your cost is units multiplied by your tariff.",
      example: "A 150 W appliance drawing full power for 10 hours uses 1.5 kWh.",
      inputs: [{ key: "p", label: "Power", unit: "W", initial: 150 }, { key: "t", label: "Time", unit: "hours", initial: 10 }],
      solve: ({ p, t }) => `${f((p * t) / 1000)} kWh, costing about ${naira(((p * t) / 1000) * tariff, true)}`,
    },
    {
      id: "efficiency", title: "Energy efficiency", icon: Leaf, formula: "η = useful output ÷ input × 100%",
      explain: "Efficiency is the share of input energy that becomes what you actually want. The rest is usually lost as heat. An efficient appliance does the same job with less energy.",
      example: "A motor taking in 1,000 J and delivering 750 J of useful work is 75% efficient.",
      inputs: [{ key: "o", label: "Useful output", unit: "J", initial: 750 }, { key: "n", label: "Energy input", unit: "J", initial: 1000 }],
      solve: ({ o, n }) => (n > 0 && o <= n ? `Efficiency = ${f((o / n) * 100)}%` : "Input must be above 0 and at least equal to the output"),
    },
  ];
}

function TryIt({ topic }: { topic: Topic }) {
  const [values, setValues] = useState(() => Object.fromEntries(topic.inputs.map((i) => [i.key, String(i.initial)])));
  const numbers = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === "" ? NaN : Number(v)]));
  const valid = Object.values(numbers).every((n) => Number.isFinite(n) && n >= 0);
  return (
    <div className="rounded-xl bg-canvas p-4">
      <p className="mb-2 text-xs font-bold text-deep">Try it yourself</p>
      <div className="grid grid-cols-2 gap-3">
        {topic.inputs.map((input) => (
          <Field key={input.key} label={input.label} suffix={input.unit}>
            {(p) => <input {...p} type="number" inputMode="decimal" min={0} step="any" className="input" value={values[input.key]} onChange={(e) => setValues((v) => ({ ...v, [input.key]: e.target.value }))} />}
          </Field>
        ))}
      </div>
      <output className="mt-3 block font-extrabold text-brand">{valid ? topic.solve(numbers) : "Enter positive numbers"}</output>
    </div>
  );
}

export function LearnView() {
  const { data } = useStore();
  const list = topics(data.settings.tariff);
  return (
    <>
      <PageHeader title="Physics Learning Corner" intro="The ideas behind your electricity bill, with worked examples you can change." />
      <nav aria-label="Topics" className="mb-4 flex flex-wrap gap-2">
        {list.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold text-muted hover:border-brand hover:text-brand">
            {t.title}
          </a>
        ))}
      </nav>
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((t) => (
          <div key={t.id} id={t.id} className="scroll-mt-24">
            <Card className="flex h-full flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-mint text-deep">
                  <t.icon aria-hidden className="size-5" />
                </span>
                <h2 className="text-lg font-bold">{t.title}</h2>
              </div>
              <p className="rounded-xl border border-line px-4 py-2.5 text-center font-extrabold text-deep">{t.formula}</p>
              <p className="text-sm leading-relaxed text-muted">{t.explain}</p>
              <p className="text-sm leading-relaxed"><strong>Example: </strong>{t.example}</p>
              <TryIt topic={t} />
            </Card>
          </div>
        ))}
      </div>
    </>
  );
}
