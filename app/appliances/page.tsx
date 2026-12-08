import type { Metadata } from "next";
import { AppliancesView } from "@/components/views/appliances";

export const metadata: Metadata = { title: "Appliances" };

export default function Page() {
  return <AppliancesView />;
}
