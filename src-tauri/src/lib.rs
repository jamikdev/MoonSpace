//! MoodSpace Tauri application entry point.
//!
//! Wires up the SQLite-backed managed state and registers the mood commands
//! that the React frontend invokes via `@tauri-apps/api`.

mod db;
mod models;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let state = db::initialize(app.handle())?;
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            models::get_mood_entries,
            models::add_mood_entry,
            models::delete_mood_entry,
        ])
        .run(tauri::generate_context!())
        .expect("error while running MoodSpace");
}
