"use client";

import { Info } from "lucide-react";
import { useEffect, useState } from "react";
import { PRESETS } from "@/lib/catalog";
import { dailyKwh, monthlyKwh, validate, type Errors, type FormValues } from "@/lib/energy";
import { kwh } from "@/lib/format";
import { CATEGORIES, type Appliance, type ApplianceInput, type Category } from "@/lib/types";
import { useMoney, useStore } from "./store";
import { Button, Field, cx } from "./ui";

const blank = (tariff: number): FormValues => ({
  name: "",
  category: "Other",
  watts: "",
  quantity: "1",
  hoursPerDay: "",
  daysPerMonth: "30",
  tariff: String(tariff),
});

const fromAppliance = (a: ApplianceInput, tariff: number): FormValues => ({
  name: a.name,
  category: a.category,
  watts: String(a.watts),
  quantity: String(a.quantity),
  hoursPerDay: String(a.hoursPerDay),
  daysPerMonth: String(a.daysPerMonth),
  tariff: String(tariff),
});

export function ApplianceForm({
  editing,
  onDone,
  split = false,
}: {
  editing?: Appliance;
  onDone?: () => void;
  split?: boolean;
}) {
  const { data, saveAppliance } = useStore();
  const money = useMoney();
  const saved = data.settings.tariff;
  const [values, setValues] = useState<FormValues>(() => (editing ? fromAppliance(editing, saved) : blank(saved)));
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    setValues((v) => ({ ...v, tariff: String(saved) }));
  }, [saved]);

  const set = (key: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const check = validate(values);
  // The preview needs the numbers only; a missing name should not hide it.
  const previewReady = Object.keys(check.errors).every((k) => k === "name");
  const { input, tariff } = check;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors(check.errors);
    const first = Object.keys(check.errors)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    saveAppliance(input, tariff, editing?.id);
    if (!editing) setValues(blank(tariff));
    onDone?.();
  }

  const numberProps = { type: "number", inputMode: "decimal" as const, step: "any", min: 0, className: "input" };

  return (
    <form onSubmit={submit} noValidate className={cx("grid gap-5", split && "lg:grid-cols-[1.3fr_1fr]")}>
      <div className="min-w-0 space-y-4">
        {!editing && (
          <Field label="Quick start" hint="Fills typical values. Check your appliance's label and adjust.">
            {(p) => (
              <select
                {...p}
                className="input"
                value=""
                onChange={(e) => {
                  const preset = PRESETS.find((x) => x.name === e.target.value);
                  if (preset) {
                    setValues(fromAppliance(preset, Number(values.tariff) || saved));
                    setErrors({});
                  }
                }}
              >
                <option value="">Choose a common appliance…</option>
                {PRESETS.map((x) => (
                  <option key={x.name} value={x.name}>
                    {x.name} ({x.watts} W)
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Appliance name" error={errors.name}>
            {(p) => <input {...p} name="name" className="input" value={values.name} onChange={set("name")} placeholder="e.g. Bedroom fan" maxLength={60} />}
          </Field>
          <Field label="Category">
            {(p) => (
              <select {...p} className="input" value={values.category} onChange={(e) => setValues((v) => ({ ...v, category: e.target.value as Category }))}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Power rating" suffix="watts, each" error={errors.watts} hint="1 HP is about 746 W of motor output.">
            {(p) => <input {...p} {...numberProps} name="watts" value={values.watts} onChange={set("watts")} placeholder="e.g. 60" />}
          </Field>
          <Field label="Quantity" error={errors.quantity}>
            {(p) => <input {...p} {...numberProps} step={1} name="quantity" value={values.quantity} onChange={set("quantity")} />}
          </Field>
          <Field label="Hours used daily" error={errors.hoursPerDay} hint="Use 0.5 for 30 minutes.">
            {(p) => <input {...p} {...numberProps} name="hoursPerDay" value={values.hoursPerDay} onChange={set("hoursPerDay")} placeholder="e.g. 8" />}
          </Field>
          <Field label="Days used monthly" error={errors.daysPerMonth}>
            {(p) => <input {...p} {...numberProps} step={1} name="daysPerMonth" value={values.daysPerMonth} onChange={set("daysPerMonth")} />}
          </Field>
        </div>

        <Field label="Electricity tariff" suffix="₦ per kWh" error={errors.tariff} hint="Check your bill or token receipt. Saving applies this rate to all appliances.">
          {(p) => <input {...p} {...numberProps} name="tariff" value={values.tariff} onChange={set("tariff")} />}
        </Field>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="rounded-2xl border border-brand/20 bg-mint/50 p-5">
          <h3 className="text-sm font-bold text-deep">Live estimate</h3>
          {previewReady ? (
            <>
              <p className="mt-2 text-3xl font-extrabold tracking-tight break-words text-deep" data-testid="preview-cost">
                {money(monthlyKwh(input) * tariff)}
                <span className="text-sm font-semibold text-muted"> / month</span>
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted">Monthly energy</dt>
                  <dd className="font-bold" data-testid="preview-monthly">{kwh(monthlyKwh(input))}</dd>
                </div>
                <div>
                  <dt className="text-muted">Per day of use</dt>
                  <dd className="font-bold" data-testid="preview-daily">{kwh(dailyKwh(input))}</dd>
                </div>
              </dl>
              <div className="mt-4 space-y-2 border-t border-brand/20 pt-3 text-xs leading-relaxed">
                <p className="font-bold text-deep">How we worked it out</p>
                <p>
                  {input.watts} W × {input.quantity} × {input.hoursPerDay} h × {input.daysPerMonth} days ÷ 1000 ={" "}
                  <strong>{kwh(monthlyKwh(input))}</strong>
                </p>
                <p>
                  {kwh(monthlyKwh(input))} × ₦{tariff} = <strong>{money(monthlyKwh(input) * tariff)}</strong>
                </p>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Enter the power rating and hours of use to see the cost as you type.</p>
          )}
        </div>

        {(values.category === "Refrigeration" || values.category === "Cooling") && (
          <p className="flex gap-2 rounded-xl border border-line bg-white p-3 text-xs leading-relaxed text-muted">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            Fridges, freezers and air conditioners switch their compressors on and off, so actual consumption can differ
            from this rated-power estimate. Fans do not cycle, but speed settings change their draw.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="flex-1">
            {editing ? "Save changes" : "Add appliance"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              if (editing) onDone?.();
              else {
                setValues(blank(saved));
                setErrors({});
              }
            }}
          >
            {editing ? "Cancel" : "Reset"}
          </Button>
        </div>
      </div>
    </form>
  );
}
