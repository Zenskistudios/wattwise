"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/store";
import { useToast } from "@/components/toast";
import { Button, Card, Dialog, Field, PageHeader, cx } from "@/components/ui";
import { TARIFF_PRESETS } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { PROFILE_TYPES, type Settings } from "@/lib/types";

export function SettingsView() {
  const { data, updateSettings, clearAll } = useStore();
  const toast = useToast();
  const { settings } = data;
  const [tariff, setTariff] = useState(String(settings.tariff));
  const [error, setError] = useState<string>();
  const [name, setName] = useState(settings.displayName);
  const [type, setType] = useState<Settings["profileType"]>(settings.profileType);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => setTariff(String(settings.tariff)), [settings.tariff]);
  useEffect(() => {
    setName(settings.displayName);
    setType(settings.profileType);
  }, [settings.displayName, settings.profileType]);

  function saveTariff(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(tariff);
    if (!(value > 0 && value <= 10000)) {
      setError("Enter a tariff above ₦0 (up to ₦10,000).");
      toast("Tariff not saved. Check the value.", "error");
      return;
    }
    setError(undefined);
    if (updateSettings({ tariff: value })) toast(`Tariff saved: ${naira(value, true)} per kWh.`);
  }

  return (
    <>
      <PageHeader title="Settings" intro="Everything here is stored in this browser only." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="Electricity tariff">
          <form onSubmit={saveTariff} noValidate className="space-y-4">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Start from a band</legend>
              <div className="grid grid-cols-3 gap-2">
                {TARIFF_PRESETS.map((p) => (
                  <button key={p.band} type="button" aria-pressed={Number(tariff) === p.rate} onClick={() => { setTariff(String(p.rate)); setError(undefined); }} className={cx("rounded-xl border p-3 text-left", Number(tariff) === p.rate ? "border-brand bg-mint" : "border-line")}>
                    <span className="block text-sm font-bold">Band {p.band}</span>
                    <span className="block text-sm font-extrabold text-deep">≈ ₦{p.rate}</span>
                    <span className="block text-xs text-muted">{p.hours}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <Field label="Your rate" suffix="₦ per kWh" error={error} hint="Band rates are approximate and differ by DisCo and over time. Your bill or token receipt shows your real rate.">
              {(p) => <input {...p} type="number" inputMode="decimal" min={0} step="any" className="input" value={tariff} onChange={(e) => setTariff(e.target.value)} />}
            </Field>
            <Button type="submit">Save tariff</Button>
          </form>
        </Card>

        <Card title="Profile">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (updateSettings({ displayName: name.trim(), profileType: type })) toast("Profile saved.");
            }}
          >
            <Field label="Display name" hint="Optional. Used to greet you on the dashboard.">
              {(p) => <input {...p} className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />}
            </Field>
            <Field label="I am tracking a">
              {(p) => (
                <select {...p} className="input" value={type} onChange={(e) => setType(e.target.value as Settings["profileType"])}>
                  {PROFILE_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              )}
            </Field>
            <Button type="submit">Save profile</Button>
          </form>
        </Card>

        <Card title="Currency display">
          <p className="text-sm">Currency: <strong>Nigerian Naira (NGN ₦)</strong></p>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="size-5 accent-brand" checked={settings.showKobo} onChange={(e) => { if (updateSettings({ showKobo: e.target.checked })) toast("Currency display updated."); }} />
            Show kobo (two decimal places)
          </label>
          <p className="mt-1 text-sm text-muted">Preview: {naira(12345.678, settings.showKobo)}</p>
        </Card>

        <Card title="Your data" className="!border-red-200">
          <p className="text-sm text-muted">
            Removes your {data.appliances.length} appliance{data.appliances.length === 1 ? "" : "s"}, calculation history, monthly estimates and preferences from this browser.
          </p>
          <Button variant="danger" className="mt-4" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden className="size-4" /> Clear all data
          </Button>
        </Card>
      </div>

      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Clear all data?">
        <p className="text-sm text-muted">This cannot be undone.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirming(false)}>Keep my data</Button>
          <Button variant="danger" onClick={() => { clearAll(); setConfirming(false); }}>Yes, clear everything</Button>
        </div>
      </Dialog>
    </>
  );
}
