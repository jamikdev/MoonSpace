import { GreetingSection } from "@/components/dashboard/GreetingSection";
import { QuickNoteCard } from "@/components/dashboard/QuickNoteCard";
import { RecentHistory } from "@/components/dashboard/RecentHistory";
import { useMoods } from "@/hooks/useMoods";
import { Card, CardContent } from "@/components/ui";
import { Flame, TrendingUp } from "lucide-react";

export function Dashboard() {
  const { entries, averageScore } = useMoods();

  return (
    <div className="space-y-8">
      <GreetingSection userName="Otabek" />

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<TrendingUp className="h-4 w-4 text-accent" />}
          label="Average mood"
          value={averageScore !== null ? `${averageScore} / 5` : "—"}
        />
        <StatCard
          icon={<Flame className="h-4 w-4 text-mood-2" />}
          label="Entries logged"
          value={String(entries.length)}
        />
        <StatCard
          className="hidden sm:flex"
          icon={<span className="text-base">🌙</span>}
          label="Status"
          value="Private & local"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <QuickNoteCard />
        </div>
        <div className="lg:col-span-2">
          <RecentHistory />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardContent className="flex items-center gap-3 px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-overlay">
          {icon}
        </div>
        <div className="leading-tight">
          <p className="text-xs text-content-tertiary">{label}</p>
          <p className="text-base font-semibold text-content-primary">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
