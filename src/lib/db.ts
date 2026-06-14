/**
 * Data-access layer for MoodSpace.
 *
 * Every function here is a thin, typed wrapper around a Tauri command defined
 * in `src-tauri/src/models.rs`. The frontend talks to SQLite exclusively
 * through these wrappers via `invoke()`.
 *
 * To keep the UI runnable in a plain browser during Phase 1 development (i.e.
 * before/without the Rust runtime), each call gracefully falls back to an
 * in-memory store when the Tauri runtime is not detected. Swapping in the real
 * backend requires no UI changes.
 */
import { invoke } from "@tauri-apps/api/core";
import type { MoodEntry, NewMoodEntry } from "@/types";

/** True when running inside the Tauri webview (vs. a plain browser tab). */
function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

// ---------------------------------------------------------------------------
// In-memory fallback (development / browser preview only)
// ---------------------------------------------------------------------------
const memoryStore: MoodEntry[] = [
  {
    id: 1,
    mood_score: 4,
    note: "Shipped the first build of MoodSpace. Feeling productive.",
    created_at: new Date(Date.now() - 3 * 3_600_000).toISOString(),
    tags: ["work", "focus"],
  },
  {
    id: 2,
    mood_score: 5,
    note: "Long walk at sunset. Cleared my head completely.",
    created_at: new Date(Date.now() - 28 * 3_600_000).toISOString(),
    tags: ["outdoors"],
  },
  {
    id: 3,
    mood_score: 3,
    note: "Average day. A bit tired but steady.",
    created_at: new Date(Date.now() - 52 * 3_600_000).toISOString(),
    tags: [],
  },
];
let memoryNextId = memoryStore.length + 1;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Fetch all mood entries, newest first. */
export async function getMoodEntries(): Promise<MoodEntry[]> {
  if (isTauri()) {
    return invoke<MoodEntry[]>("get_mood_entries");
  }
  return [...memoryStore].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

/** Persist a new mood entry and return the stored row (with id + timestamp). */
export async function addMoodEntry(entry: NewMoodEntry): Promise<MoodEntry> {
  if (isTauri()) {
    return invoke<MoodEntry>("add_mood_entry", { entry });
  }
  const created: MoodEntry = {
    id: memoryNextId++,
    mood_score: entry.mood_score,
    note: entry.note,
    tags: entry.tags,
    created_at: new Date().toISOString(),
  };
  memoryStore.push(created);
  return created;
}

/** Delete a mood entry by id. */
export async function deleteMoodEntry(id: number): Promise<void> {
  if (isTauri()) {
    await invoke("delete_mood_entry", { id });
    return;
  }
  const idx = memoryStore.findIndex((e) => e.id === id);
  if (idx !== -1) memoryStore.splice(idx, 1);
}
