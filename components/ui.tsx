"use client";

import { FlaskConical, Info, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";

export const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

const buttonStyles = {
  primary: "bg-brand text-white hover:bg-deep",
  secondary: "border border-line bg-white text-ink hover:border-brand hover:text-brand",
  danger: "bg-red-700 text-white hover:bg-red-800",
  ghost: "text-muted hover:bg-mint hover:text-deep",
};

export const buttonClass = (variant: keyof typeof buttonStyles = "primary") =>
  cx(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50",
    buttonStyles[variant],
  );

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof buttonStyles }) {
  return <button type="button" className={cx(buttonClass(variant), className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: keyof typeof buttonStyles;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant)}>
      {children}
    </Link>
  );
}

export function Card({
  title,
  action,
  className,
  children,
}: {
  title?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cx("min-w-0 rounded-2xl border border-line bg-white p-5 shadow-card", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, intro, action }: { title: string; intro: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{intro}</p>
      </div>
      {action}
    </header>
  );
}

export function Stat({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string;
  note?: string;
  icon: React.ElementType;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-muted">{label}</p>
        <Icon aria-hidden className="size-4 shrink-0 text-brand" />
      </div>
      <p className="mt-2 text-xl font-extrabold tracking-tight break-words sm:text-2xl">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-mint text-deep">
        <Icon aria-hidden className="size-6" />
      </span>
      <h3 className="mt-3 font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SampleBanner() {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-amber-600 bg-amber-50 p-4">
      <FlaskConical aria-hidden className="size-5 shrink-0 text-amber-800" />
      <p className="min-w-48 flex-1 text-sm text-amber-950">
        <strong>Sample data.</strong> These figures describe an example home, not yours. Add one appliance and your own
        numbers replace them.
      </p>
      <ButtonLink href="/calculator">Add my appliances</ButtonLink>
    </div>
  );
}

export function EstimateNote() {
  return (
    <p className="mt-6 flex gap-2 text-xs leading-relaxed text-muted">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        All figures are estimates from the details you enter, not meter readings. Refrigerators, freezers and air
        conditioners cycle on and off, so their real use can differ noticeably from a rated-power calculation. Taxes and
        other charges are not included.
      </span>
    </p>
  );
}

export function Field({
  label,
  hint,
  error,
  suffix,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  suffix?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {suffix && <span className="font-normal text-muted"> ({suffix})</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={cx("mt-1 text-xs", error ? "font-semibold text-red-700" : "text-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}

/** Native modal dialog: focus trapping and Escape come from the browser. */
export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[90dvh] w-[min(38rem,calc(100%-2rem))] rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/40"
    >
      {open && (
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-canvas">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
