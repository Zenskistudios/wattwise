"use client";

import { BarChart3, BookOpen, Calculator, LayoutDashboard, Lightbulb, MoreHorizontal, Plug, Settings, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { naira } from "@/lib/format";
import { useStore } from "./store";
import { Dialog, cx } from "./ui";

const NAV = [
  { href: "/", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { href: "/calculator", label: "Energy Calculator", short: "Calculate", icon: Calculator },
  { href: "/appliances", label: "Appliances", short: "Appliances", icon: Plug },
  { href: "/analytics", label: "Analytics", short: "Analytics", icon: BarChart3 },
  { href: "/recommendations", label: "Saving Tips", short: "Tips", icon: Lightbulb },
  { href: "/learn", label: "Physics Corner", short: "Learn", icon: BookOpen },
  { href: "/settings", label: "Settings", short: "Settings", icon: Settings },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="WATTWISE dashboard">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-white">
        <Zap aria-hidden className="size-5 fill-current" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-deep">WATTWISE</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { data, ready } = useStore();
  const [more, setMore] = useState(false);
  const tabs = NAV.slice(0, 4);
  const rest = NAV.slice(4);

  const link = (item: (typeof NAV)[number], onClick?: () => void) => {
    const active = path === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={cx(
          "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
          active ? "bg-mint text-deep" : "text-muted hover:bg-canvas hover:text-ink",
        )}
      >
        <item.icon aria-hidden className="size-[18px]" />
        {item.label}
      </Link>
    );
  };

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg">
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto border-r border-line bg-white p-4 lg:flex">
        <div className="px-1 py-2">
          <Logo />
        </div>
        <nav aria-label="Main" className="mt-6 flex flex-col gap-1">
          {NAV.map((item) => link(item))}
        </nav>
        <div className="mt-auto pt-6">
          <Link href="/settings" className="block rounded-2xl border border-line p-4 hover:border-brand">
            <p className="text-xs font-semibold text-muted">Your tariff</p>
            <p className="text-lg font-extrabold text-deep">{ready ? `${naira(data.settings.tariff, true)}/kWh` : "…"}</p>
          </Link>
          <p className="mt-4 px-1 text-xs leading-relaxed text-muted">Understand Your Energy. Make Smarter Choices.</p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Logo />
        <Link href="/settings" className="rounded-lg bg-mint px-2.5 py-1.5 text-xs font-bold text-deep">
          {ready ? `${naira(data.settings.tariff, true)}/kWh` : "…"}
        </Link>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
        {ready ? (
          children
        ) : (
          <div role="status" aria-label="Loading your data" className="animate-pulse space-y-4">
            <div className="h-9 w-56 rounded-lg bg-line" />
            <div className="h-40 rounded-2xl bg-line/70" />
            <div className="h-64 rounded-2xl bg-line/50" />
          </div>
        )}
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={path === item.href ? "page" : undefined}
            className={cx("flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold", path === item.href ? "text-brand" : "text-muted")}
          >
            <item.icon aria-hidden className="size-5" />
            {item.short}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setMore(true)}
          aria-haspopup="dialog"
          className={cx("flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold", rest.some((r) => r.href === path) ? "text-brand" : "text-muted")}
        >
          <MoreHorizontal aria-hidden className="size-5" />
          More
        </button>
      </nav>

      <Dialog open={more} onClose={() => setMore(false)} title="More">
        <nav aria-label="More pages" className="flex flex-col gap-1">
          {rest.map((item) => link(item, () => setMore(false)))}
        </nav>
      </Dialog>
    </div>
  );
}
