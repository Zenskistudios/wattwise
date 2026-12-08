import type { Metadata } from "next";
import { CalculatorView } from "@/components/views/calculator";

export const metadata: Metadata = { title: "Energy Calculator" };

export default function Page() {
  return <CalculatorView />;
}
