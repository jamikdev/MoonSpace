import { cn, MOOD_OPTIONS } from "@/lib/utils";
import type { MoodScore } from "@/types";

interface MoodSelectorProps {
  value: MoodScore | null;
  onChange: (score: MoodScore) => void;
}

/**
 * Interactive 1–5 mood selector with custom, tactile buttons.
 * The selected mood lifts, brightens, and adopts its signature color.
 */
export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Select your mood"
      className="grid grid-cols-5 gap-2.5 sm:gap-3"
    >
      {MOOD_OPTIONS.map((mood) => {
        const isSelected = value === mood.score;
        return (
          <button
            key={mood.score}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={mood.label}
            onClick={() => onChange(mood.score)}
            className={cn(
              "group relative flex flex-col items-center gap-2 rounded-2xl border px-1 py-4",
              "transition-all duration-300 ease-out",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              isSelected
                ? "-translate-y-1 border-transparent bg-surface-overlay shadow-soft"
                : "border-surface-border bg-surface-raised/50 hover:-translate-y-0.5 hover:bg-surface-overlay",
            )}
            style={
              isSelected
                ? { boxShadow: `0 8px 28px ${mood.color}40` }
                : undefined
            }
          >
            <span
              className={cn(
                "text-3xl transition-transform duration-300",
                isSelected
                  ? "scale-110"
                  : "grayscale-[0.35] group-hover:grayscale-0",
              )}
            >
              {mood.emoji}
            </span>
            <span
              className={cn(
                "text-xs font-medium transition-colors",
                isSelected ? "text-content-primary" : "text-content-tertiary",
              )}
            >
              {mood.label}
            </span>
            {isSelected && (
              <span
                aria-hidden
                className="absolute inset-x-4 -bottom-px h-0.5 rounded-full"
                style={{ backgroundColor: mood.color }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
