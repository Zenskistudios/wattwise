"use client";

import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState } from "react";

type Kind = "success" | "error";
interface Action { label: string; run: () => void }
interface Toast { id: number; message: string; kind: Kind; action?: Action }

const ToastContext = createContext<(message: string, kind?: Kind, action?: Action) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (message: string, kind: Kind = "success", action?: Action) => {
      const id = ++counter.current;
      setToasts((t) => [...t.slice(-2), { id, message, kind, action }]);
      setTimeout(() => dismiss(id), action ? 7000 : 4000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 sm:left-auto sm:items-end lg:bottom-6 lg:right-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-line bg-white p-3 pl-4 text-sm shadow-lg"
          >
            {t.kind === "success" ? (
              <CheckCircle2 aria-hidden className="size-5 shrink-0 text-brand" />
            ) : (
              <CircleAlert aria-hidden className="size-5 shrink-0 text-red-700" />
            )}
            <p className="flex-1">{t.message}</p>
            {t.action && (
              <button
                type="button"
                className="rounded-lg px-2 py-1 font-semibold text-brand hover:bg-mint"
                onClick={() => {
                  t.action!.run();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button type="button" aria-label="Dismiss" className="rounded-lg p-1 text-muted hover:bg-canvas" onClick={() => dismiss(t.id)}>
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
