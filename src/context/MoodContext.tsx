/**
 * MoodContext — the single state layer that binds the UI to the data layer.
 *
 * It wraps `lib/db.ts`, so every component reads/writes mood data through this
 * context. Because the DB layer already abstracts Tauri vs. in-memory, the rest
 * of the app is completely decoupled from the persistence mechanism.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MoodEntry, NewMoodEntry } from "@/types";
import * as db from "@/lib/db";

interface MoodContextValue {
  entries: MoodEntry[];
  isLoading: boolean;
  error: string | null;
  /** The most recent entry created today, if any. */
  todaysEntry: MoodEntry | null;
  addEntry: (entry: NewMoodEntry) => Promise<MoodEntry>;
  deleteEntry: (id: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const MoodContext = createContext<MoodContextValue | undefined>(undefined);

function isSameDay(iso: string, ref: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

export function MoodProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await db.getMoodEntries();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load entries");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addEntry = useCallback(async (entry: NewMoodEntry) => {
    const created = await db.addMoodEntry(entry);
    setEntries((prev) =>
      [created, ...prev].sort(
        (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
      ),
    );
    return created;
  }, []);

  const deleteEntry = useCallback(async (id: number) => {
    await db.deleteMoodEntry(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const todaysEntry = useMemo(() => {
    const now = new Date();
    return entries.find((e) => isSameDay(e.created_at, now)) ?? null;
  }, [entries]);

  const value = useMemo<MoodContextValue>(
    () => ({
      entries,
      isLoading,
      error,
      todaysEntry,
      addEntry,
      deleteEntry,
      refresh,
    }),
    [entries, isLoading, error, todaysEntry, addEntry, deleteEntry, refresh],
  );

  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}

/** Access the mood data layer. Must be used within a <MoodProvider>. */
export function useMoodContext(): MoodContextValue {
  const ctx = useContext(MoodContext);
  if (!ctx) {
    throw new Error("useMoodContext must be used within a MoodProvider");
  }
  return ctx;
}
