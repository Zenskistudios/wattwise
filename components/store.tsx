"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE_APPLIANCES } from "@/lib/catalog";
import { monthlyKwh, summarise } from "@/lib/energy";
import { naira } from "@/lib/format";
import { DEFAULT_DATA, STORAGE_KEY, parseData, withSnapshot } from "@/lib/storage";
import type { AppData, Appliance, ApplianceInput, Settings } from "@/lib/types";
import { useToast } from "./toast";

interface Store {
  data: AppData;
  ready: boolean;
  saveAppliance: (input: ApplianceInput, tariff: number, id?: string) => void;
  removeAppliance: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => boolean;
  clearAll: () => void;
}

const StoreContext = createContext<Store | null>(null);

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [ready, setReady] = useState(false);
  const ref = useRef(data);
  const toast = useToast();

  useEffect(() => {
    const load = () => {
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch {
        toast("Browser storage is blocked, so changes will not be saved.", "error");
      }
      ref.current = parseData(raw);
      setData(ref.current);
      setReady(true);
    };
    load();
    // Stay in step with other open tabs.
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [toast]);

  const commit = useCallback(
    (next: AppData) => {
      ref.current = next;
      setData(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return true;
      } catch {
        toast("Could not save to this browser. Your change will be lost on refresh.", "error");
        return false;
      }
    },
    [toast],
  );

  const saveAppliance = useCallback<Store["saveAppliance"]>(
    (input, tariff, id) => {
      const current = ref.current;
      const exists = id ? current.appliances.some((a) => a.id === id) : false;
      const appliance: Appliance = exists
        ? { ...current.appliances.find((a) => a.id === id)!, ...input }
        : { ...input, id: newId(), createdAt: new Date().toISOString() };
      const kwh = monthlyKwh(input);
      const ok = commit(
        withSnapshot({
          ...current,
          settings: { ...current.settings, tariff },
          appliances: exists
            ? current.appliances.map((a) => (a.id === id ? appliance : a))
            : [...current.appliances, appliance],
          history: [
            {
              id: newId(),
              at: new Date().toISOString(),
              action: exists ? ("Updated" as const) : ("Added" as const),
              name: input.name,
              monthlyKwh: kwh,
              cost: kwh * tariff,
            },
            ...current.history,
          ].slice(0, 20),
        }),
      );
      if (ok) toast(`${input.name} ${exists ? "updated" : "added"}: about ${naira(kwh * tariff)} a month.`);
    },
    [commit, toast],
  );

  const removeAppliance = useCallback(
    (id: string) => {
      const current = ref.current;
      const target = current.appliances.find((a) => a.id === id);
      if (!target) return;
      const ok = commit(withSnapshot({ ...current, appliances: current.appliances.filter((a) => a.id !== id) }));
      if (ok)
        toast(`${target.name} removed.`, "success", {
          label: "Undo",
          run: () => commit(withSnapshot({ ...ref.current, appliances: [...ref.current.appliances, target] })),
        });
    },
    [commit, toast],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) =>
      commit(withSnapshot({ ...ref.current, settings: { ...ref.current.settings, ...patch } })),
    [commit],
  );

  const clearAll = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      ref.current = DEFAULT_DATA;
      setData(DEFAULT_DATA);
      toast("All WATTWISE data on this device has been cleared.");
    } catch {
      toast("Could not clear browser storage.", "error");
    }
  }, [toast]);

  const value = useMemo(
    () => ({ data, ready, saveAppliance, removeAppliance, updateSettings, clearAll }),
    [data, ready, saveAppliance, removeAppliance, updateSettings, clearAll],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

/** The user's appliances, or clearly flagged sample data while they have none. */
export function useInsightData() {
  const { data } = useStore();
  const isSample = data.appliances.length === 0;
  const appliances = isSample ? SAMPLE_APPLIANCES : data.appliances;
  const summary = useMemo(() => summarise(appliances, data.settings.tariff), [appliances, data.settings.tariff]);
  const money = (v: number) => naira(v, data.settings.showKobo);
  return { appliances, isSample, summary, money, tariff: data.settings.tariff };
}

export function useMoney() {
  const { data } = useStore();
  return (v: number) => naira(v, data.settings.showKobo);
}
