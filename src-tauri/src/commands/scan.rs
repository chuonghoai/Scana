use crate::commands::AppState;
use crate::models::tree::SelectionRulesPayload;
use crate::services::scan_manager::TauriEventSink;
use std::sync::Arc;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn start_scan(
    project_root_path: String,
    selection_rules: SelectionRulesPayload,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let config = state.config_store.get();
    let sink = Arc::new(TauriEventSink::new(app));
    state.scan_manager.start_scan(
        project_root_path,
        selection_rules,
        config,
        Arc::clone(&state.history_store),
        sink,
    )
}

#[tauri::command]
pub fn pause_scan(session_id: String, state: State<'_, AppState>) -> Result<bool, String> {
    state.scan_manager.pause_scan(&session_id)
}

#[tauri::command]
pub fn resume_scan(session_id: String, state: State<'_, AppState>) -> Result<bool, String> {
    state.scan_manager.resume_scan(&session_id)
}

#[tauri::command]
pub fn cancel_scan(session_id: String, state: State<'_, AppState>) -> Result<bool, String> {
    state.scan_manager.cancel_scan(&session_id)
}
