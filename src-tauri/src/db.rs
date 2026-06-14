//! SQLite connection management and schema migrations for MoodSpace.
//!
//! A single connection is held behind a `Mutex` in Tauri's managed state.
//! The database file lives in the OS-appropriate app data directory so each
//! user's journal is private and local.

use std::sync::Mutex;

use rusqlite::Connection;
use tauri::{AppHandle, Manager};

/// Managed application state holding the SQLite connection.
pub struct AppState {
    pub conn: Mutex<Connection>,
}

/// Open (creating if needed) the database and run migrations.
pub fn initialize(app: &AppHandle) -> Result<AppState, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("failed to resolve app data dir: {e}"))?;

    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("failed to create app data dir: {e}"))?;

    let db_path = dir.join("moodspace.db");
    let conn = Connection::open(&db_path)
        .map_err(|e| format!("failed to open database: {e}"))?;

    run_migrations(&conn)?;

    Ok(AppState {
        conn: Mutex::new(conn),
    })
}

/// Create tables and indexes if they do not already exist.
fn run_migrations(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(
        "
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS mood_entries (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            mood_score  INTEGER NOT NULL CHECK (mood_score BETWEEN 1 AND 5),
            note        TEXT    NOT NULL DEFAULT '',
            tags        TEXT    NOT NULL DEFAULT '',
            created_at  TEXT    NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_mood_entries_created_at
            ON mood_entries (created_at DESC);
        ",
    )
    .map_err(|e| format!("migration failed: {e}"))
}
