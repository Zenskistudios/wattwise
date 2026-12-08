import type { Metadata } from "next";
import { LearnView } from "@/components/views/learn";

export const metadata: Metadata = { title: "Physics Corner" };

export default function Page() {
  return <LearnView />;
}
