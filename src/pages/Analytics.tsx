import { BarChart3 } from "lucide-react";
import { PagePlaceholder } from "@/components/layout/PagePlaceholder";

export function Analytics() {
  return (
    <PagePlaceholder
      title="Analytics"
      description="Trends, streaks, and mood patterns over time. Charts will be built on top of the same mood data layer."
      icon={<BarChart3 className="h-7 w-7 text-accent" />}
    />
  );
}
