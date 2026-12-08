import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app-shell";
import { StoreProvider } from "@/components/store";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "WATTWISE — Understand Your Energy", template: "%s · WATTWISE" },
  description: "Estimate and manage electricity use and cost for Nigerian homes, students and small businesses.",
};

export const viewport: Viewport = { themeColor: "#15803d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body className="font-sans antialiased">
        <ToastProvider>
          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
