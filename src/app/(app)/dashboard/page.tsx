import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress, daily goal, streak and next steps on the applied AI engineer track.",
  alternates: { canonical: "/dashboard" },
};

export default function DashboardPage() {
  return <Dashboard />;
}
