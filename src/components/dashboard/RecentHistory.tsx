import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { useMoods } from "@/hooks/useMoods";
import { formatRelativeTime, getMoodOption } from "@/lib/utils";
import type { MoodEntry } from "@/types";

/** Elegant preview of the most recent mood entries with a sparkline. */
export function RecentHistory() {
  const { recent, isLoading } = useMoods();

  return (
    <Card elevated className="animate-scale-in">
      <CardHeader>
        <CardTitle>Recent history</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Sparkline entries={recent} />

        {isLoading ? (
          <SkeletonList />
        ) : recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-content-tertiary">
            No entries yet. Your mood history will appear here.
          </p>
        ) : (
          <ul className="space-y-1">
            {recent.map((entry) => (
              <HistoryRow key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function HistoryRow({ entry }: { entry: MoodEntry }) {
  const mood = getMoodOption(entry.mood_score);
  return (
    <li className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-overlay">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg"
        style={{ backgroundColor: `${mood.color}1f` }}
      >
        {mood.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-content-primary">
          {entry.note || <span className="text-content-tertiary">{mood.label}</span>}
        </p>
        <p className="text-xs text-content-tertiary">
          {formatRelativeTime(entry.created_at)}
        </p>
      </div>
      {entry.tags.length > 0 && (
        <span className="rounded-full bg-surface-overlay px-2 py-0.5 text-[11px] text-content-secondary">
          #{entry.tags[0]}
        </span>
      )}
    </li>
  );
}

/** Minimal bar sparkline of recent scores (placeholder for full Analytics). */
function Sparkline({ entries }: { entries: MoodEntry[] }) {
  const series = [...entries].reverse(); // oldest → newest
  return (
    <div className="flex h-16 items-end gap-1.5 rounded-xl bg-surface-base/40 px-3 py-2">
      {series.length === 0
        ? Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm bg-surface-overlay"
              style={{ height: "20%" }}
            />
          ))
        : series.map((entry) => {
            const mood = getMoodOption(entry.mood_score);
            return (
              <div
                key={entry.id}
                title={`${mood.label} · ${formatRelativeTime(entry.created_at)}`}
                className="flex-1 rounded-sm transition-all duration-300"
                style={{
                  height: `${(entry.mood_score / 5) * 100}%`,
                  backgroundColor: mood.color,
                  opacity: 0.85,
                }}
              />
            );
          })}
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="space-y-1">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-2 py-2">
          <div className="h-9 w-9 rounded-full bg-surface-overlay" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-3/4 rounded bg-surface-overlay" />
            <div className="h-2.5 w-1/4 rounded bg-surface-overlay" />
          </div>
        </li>
      ))}
    </ul>
  );
}
