import { useMemo } from "react";
import { useMoodContext } from "@/context/MoodContext";
import type { MoodEntry } from "@/types";

/**
 * Convenience hook over MoodContext that exposes the raw data plus a few
 * derived selectors commonly needed by dashboard widgets.
 */
export function useMoods() {
  const ctx = useMoodContext();

  const recent = useMemo<MoodEntry[]>(
    () => ctx.entries.slice(0, 5),
    [ctx.entries],
  );

  const averageScore = useMemo<number | null>(() => {
    if (ctx.entries.length === 0) return null;
    const sum = ctx.entries.reduce((acc, e) => acc + e.mood_score, 0);
    return Math.round((sum / ctx.entries.length) * 10) / 10;
  }, [ctx.entries]);

  return { ...ctx, recent, averageScore };
}
