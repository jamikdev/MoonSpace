//! Data models and Tauri command handlers for mood entries.
//!
//! `tags` are stored in SQLite as a comma-separated string but exposed to the
//! frontend as a `Vec<String>`, matching the TypeScript `MoodEntry` interface.

use chrono::Utc;
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::AppState;

/// A mood entry as exposed to the frontend (mirrors `src/types/index.ts`).
#[derive(Debug, Serialize, Deserialize)]
pub struct MoodEntry {
    pub id: i64,
    pub mood_score: i64,
    pub note: String,
    pub created_at: String,
    pub tags: Vec<String>,
}

/// Payload for creating a new entry (id + timestamp assigned here).
#[derive(Debug, Deserialize)]
pub struct NewMoodEntry {
    pub mood_score: i64,
    pub note: String,
    pub tags: Vec<String>,
}

fn encode_tags(tags: &[String]) -> String {
    tags.iter()
        .map(|t| t.trim())
        .filter(|t| !t.is_empty())
        .collect::<Vec<_>>()
        .join(",")
}

fn decode_tags(raw: &str) -> Vec<String> {
    raw.split(',')
        .map(|t| t.trim().to_string())
        .filter(|t| !t.is_empty())
        .collect()
}

/// Return all mood entries, newest first.
#[tauri::command]
pub fn get_mood_entries(state: State<'_, AppState>) -> Result<Vec<MoodEntry>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, mood_score, note, tags, created_at
             FROM mood_entries
             ORDER BY created_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map([], |row| {
            let tags: String = row.get(3)?;
            Ok(MoodEntry {
                id: row.get(0)?,
                mood_score: row.get(1)?,
                note: row.get(2)?,
                tags: decode_tags(&tags),
                created_at: row.get(4)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut entries = Vec::new();
    for entry in rows {
        entries.push(entry.map_err(|e| e.to_string())?);
    }
    Ok(entries)
}

/// Insert a new mood entry and return the stored row.
#[tauri::command]
pub fn add_mood_entry(
    state: State<'_, AppState>,
    entry: NewMoodEntry,
) -> Result<MoodEntry, String> {
    if !(1..=5).contains(&entry.mood_score) {
        return Err("mood_score must be between 1 and 5".into());
    }

    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let created_at = Utc::now().to_rfc3339();
    let encoded = encode_tags(&entry.tags);

    conn.execute(
        "INSERT INTO mood_entries (mood_score, note, tags, created_at)
         VALUES (?1, ?2, ?3, ?4)",
        rusqlite::params![entry.mood_score, entry.note, encoded, created_at],
    )
    .map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();

    Ok(MoodEntry {
        id,
        mood_score: entry.mood_score,
        note: entry.note,
        tags: entry.tags,
        created_at,
    })
}

/// Delete a mood entry by id.
#[tauri::command]
pub fn delete_mood_entry(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM mood_entries WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
