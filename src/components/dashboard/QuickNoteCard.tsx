import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, Button, Textarea } from "@/components/ui";
import { MoodSelector } from "./MoodSelector";
import { useMoods } from "@/hooks/useMoods";
import { cn } from "@/lib/utils";
import type { MoodScore, SaveStatus } from "@/types";

/**
 * Combined "log today's mood" card: mood selector + quick note with a
 * premium, self-resetting saving state.
 */
export function QuickNoteCard() {
  const { addEntry, todaysEntry } = useMoods();
  const [score, setScore] = useState<MoodScore | null>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const resetTimer = useRef<number | null>(null);

  // Reflect an existing entry for today (e.g. after reload).
  useEffect(() => {
    if (todaysEntry) {
      setScore(todaysEntry.mood_score);
      setNote(todaysEntry.note);
    }
  }, [todaysEntry]);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const canSave = score !== null && status !== "saving";

  async function handleSave() {
    if (score === null) return;
    setStatus("saving");
    try {
      await addEntry({
        mood_score: score,
        note: note.trim(),
        tags: [],
      });
      setStatus("saved");
      resetTimer.current = window.setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("error");
    }
  }

  return (
    <Card elevated className="animate-scale-in">
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Today&apos;s mood</CardTitle>
        <Sparkles className="h-4 w-4 text-accent" />
      </CardHeader>
      <CardContent className="space-y-5">
        <MoodSelector value={score} onChange={setScore} />

        <Textarea
          name="quick-note"
          rows={3}
          placeholder="Add a quick note about your day… (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="flex items-center justify-between">
          <StatusIndicator status={status} />
          <Button
            onClick={handleSave}
            disabled={!canSave}
            isLoading={status === "saving"}
          >
            {status === "saving" ? "Saving" : "Save entry"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusIndicator({ status }: { status: SaveStatus }) {
  if (status === "idle") {
    return (
      <span className="text-xs text-content-tertiary">
        Pick a mood to log your day
      </span>
    );
  }
  if (status === "saving") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-content-secondary">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving your entry…
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="text-xs text-mood-1">
        Couldn&apos;t save — please try again
      </span>
    );
  }
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium text-mood-4",
        "animate-fade-in",
      )}
    >
      <Check className="h-3.5 w-3.5" /> Saved
    </span>
  );
}
