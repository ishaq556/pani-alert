import type { Metadata } from "next";
import ReportsClient from "@/components/ReportsClient";

export const metadata: Metadata = {
  title: "Reports – Paani Alert",
  description:
    "Recent community-submitted water supply, shortage, leakage, and rain waterlogging reports across Karachi.",
};

export default function ReportsPage() {
  return <ReportsClient />;
}
