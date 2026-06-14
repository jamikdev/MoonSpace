import { Trash2 } from "lucide-react";
import { Card, CardContent, Button } from "@/components/ui";
import { useMoods } from "@/hooks/useMoods";
import { formatRelativeTime, getMoodOption } from "@/lib/utils";
import { PagePlaceholder } from "@/components/layout/PagePlaceholder";

export function Journal() {
  const { entries, deleteEntry, isLoading } = useMoods();

  if (!isLoading && entries.length === 0) {
    return (
      <PagePlaceholder
        title="Journal"
        description="Your logged moods and notes will live here. Log your first mood from the Dashboard."
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="animate-fade-in">
        <h1 className="text-3xl font-semibold tracking-tight">Journal</h1>
        <p className="mt-2 text-content-secondary">
          A complete, chronological record of how you&apos;ve felt.
        </p>
      </header>

      <div className="space-y-3">
        {entries.map((entry) => {
          const mood = getMoodOption(entry.mood_score);
          return (
            <Card key={entry.id} className="animate-fade-in">
              <CardContent className="flex items-start gap-4 px-5 py-4">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                  style={{ backgroundColor: `${mood.color}1f` }}
                >
                  {mood.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-content-primary">
                      {mood.label}
                    </p>
                    <span className="text-xs text-content-tertiary">
                      · {formatRelativeTime(entry.created_at)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-sm leading-relaxed text-content-secondary">
                      {entry.note}
                    </p>
                  )}
                  {entry.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-surface-overlay px-2 py-0.5 text-[11px] text-content-secondary"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Delete entry"
                  onClick={() => deleteEntry(entry.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
