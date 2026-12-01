import type { Metadata } from "next";
import { Holodex } from "@/components/holodex/Holodex";

export const metadata: Metadata = {
  title: "Holodex",
  description: "An interactive spatial directory of fictional professional profiles.",
  robots: { index: false, follow: false },
};

export default function HolodexPage() {
  return <Holodex />;
}
