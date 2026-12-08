import type { Metadata } from "next";
import { RecommendationsView } from "@/components/views/recommendations";

export const metadata: Metadata = { title: "Saving Tips" };

export default function Page() {
  return <RecommendationsView />;
}
