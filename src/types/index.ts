/**
 * Strict, shared type definitions for MoodSpace.
 * These mirror the Rust structs in `src-tauri/src/models.rs` and the
 * SQLite schema in `src-tauri/src/db.rs`, and are the single source of
 * truth for the frontend.
 */

/** Mood score on a 1 (lowest) – 5 (highest) scale. */
export type MoodScore = 1 | 2 | 3 | 4 | 5;

/**
 * A single mood journal entry as stored in SQLite.
 * `created_at` is an ISO-8601 UTC string; `tags` is the parsed form of the
 * comma-separated string persisted in the database.
 */
export interface MoodEntry {
  id: number;
  mood_score: MoodScore;
  note: string;
  created_at: string;
  tags: string[];
}

/** Payload for creating a new entry (id and timestamp assigned by backend). */
export interface NewMoodEntry {
  mood_score: MoodScore;
  note: string;
  tags: string[];
}

/** Static descriptor used to render the mood selector UI. */
export interface MoodOption {
  score: MoodScore;
  label: string;
  emoji: string;
  color: string;
}

/** Application navigation routes shown in the sidebar. */
export type RouteKey = "dashboard" | "journal" | "analytics" | "settings";

export interface NavItem {
  key: RouteKey;
  label: string;
  path: string;
}

/** Async resource status used across the data layer. */
export type SaveStatus = "idle" | "saving" | "saved" | "error";
