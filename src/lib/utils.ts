import type { MoodOption, MoodScore } from "@/types";

/**
 * Lightweight className combiner (clsx-style) without external deps.
 * Accepts strings, falsy values, and objects of { className: condition }.
 */
export function cn(
  ...inputs: Array<string | false | null | undefined | Record<string, boolean>>
): string {
  const classes: string[] = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string") {
      classes.push(input);
    } else {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }
  return classes.join(" ");
}

/** Canonical, render-ready descriptors for the 1–5 mood scale. */
export const MOOD_OPTIONS: readonly MoodOption[] = [
  { score: 1, label: "Awful", emoji: "😣", color: "#ff6b6b" },
  { score: 2, label: "Low", emoji: "🙁", color: "#ff9f6b" },
  { score: 3, label: "Okay", emoji: "😐", color: "#ffd76b" },
  { score: 4, label: "Good", emoji: "🙂", color: "#8fd86b" },
  { score: 5, label: "Great", emoji: "😄", color: "#5cc8ff" },
] as const;

export function getMoodOption(score: MoodScore): MoodOption {
  return MOOD_OPTIONS[score - 1];
}

/** Time-of-day aware greeting, e.g. "Good morning". */
export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return "Good evening";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Human-friendly relative timestamp, e.g. "2h ago", "Yesterday". */
export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffMs = Date.now() - then;
  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;

  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

/** Today's date formatted like "Saturday, June 14". */
export function formatToday(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
