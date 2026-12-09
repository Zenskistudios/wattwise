"use client";

import { Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PRESETS, guessCategory } from "@/lib/catalog";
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
  const [volts, setVolts] = useState("230");
  const [amps, setAmps] = useState("");
  // Once the user picks a category themselves, stop guessing it from the name.
  const categoryTouched = useRef(Boolean(editing));

  useEffect(() => {
    setValues((v) => ({ ...v, tariff: String(saved) }));
  }, [saved]);

  const set = (key: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const applyPreset = (preset: ApplianceInput) => {
    categoryTouched.current = false;
    setValues((v) => fromAppliance(preset, Number(v.tariff) || saved));
    setErrors({});
  };

  const onName = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const exact = PRESETS.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
    setErrors((x) => ({ ...x, name: undefined }));
    setValues((v) => {
      // Picking a suggestion fills the blanks. Anything already typed is kept.
      if (exact && v.watts === "" && v.hoursPerDay === "") {
        categoryTouched.current = false;
        return { ...fromAppliance({ ...exact, name }, Number(v.tariff) || saved) };
      }
      return { ...v, name, category: categoryTouched.current ? v.category : guessCategory(name) };
    });
  };

  const voltAmpWatts = Number(volts) * Number(amps);
  const canUseVoltAmps = voltAmpWatts > 0 && Number.isFinite(voltAmpWatts);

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
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Appliance name" error={errors.name}>
            {(p) => (
              <>
                <input {...p} name="name" list="appliance-suggestions" autoComplete="off" className="input" value={values.name} onChange={onName} placeholder="Type anything, e.g. Hair dryer" maxLength={60} />
                <datalist id="appliance-suggestions">
                  {PRESETS.map((x) => (
                    <option key={x.name} value={x.name} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
          <Field label="Category">
            {(p) => (
              <select {...p} className="input" value={values.category} onChange={(e) => {
                  categoryTouched.current = true;
                  setValues((v) => ({ ...v, category: e.target.value as Category }));
                }}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Power rating" suffix="watts, each" error={errors.watts} hint="Printed on the label or adapter. No label? Use the helper below.">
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

        <details className="rounded-xl border border-line bg-white p-3 text-sm">
          <summary className="cursor-pointer font-semibold">Don't know the watts?</summary>
          <p className="mt-2 text-xs text-muted">Watts = volts × amps. Many labels show amps (A) instead of watts. A 1 HP motor is roughly 746 W.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Volts" suffix="V">
              {(p) => <input {...p} {...numberProps} value={volts} onChange={(e) => setVolts(e.target.value)} />}
            </Field>
            <Field label="Amps" suffix="A">
              {(p) => <input {...p} {...numberProps} value={amps} onChange={(e) => setAmps(e.target.value)} placeholder="e.g. 4.5" />}
            </Field>
          </div>
          <Button
            variant="secondary"
            className="mt-3"
            disabled={!canUseVoltAmps}
            onClick={() => {
              setValues((v) => ({ ...v, watts: String(Math.round(voltAmpWatts * 100) / 100) }));
              setErrors((x) => ({ ...x, watts: undefined }));
            }}
          >
            {canUseVoltAmps ? `Use ${Math.round(voltAmpWatts)} W` : "Use these values"}
          </Button>
        </details>

        {!editing && (
          <details className="rounded-xl border border-line bg-white p-3 text-sm">
            <summary className="cursor-pointer font-semibold">Common appliances (optional)</summary>
            <p className="mt-2 text-xs text-muted">Tap one to fill typical values, then change anything. Or ignore this and enter your own.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((x) => (
                <button key={x.name} type="button" onClick={() => applyPreset(x)} className="min-h-9 rounded-full border border-line px-3 text-xs font-semibold text-muted hover:border-brand hover:text-brand">
                  {x.name}
                </button>
              ))}
            </div>
          </details>
        )}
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
