use crate::commands::AppState;
use crate::models::scan::{ScanHistorySummary, ScanReport};
use tauri::State;

#[tauri::command]
pub fn list_scan_history(state: State<'_, AppState>) -> Result<Vec<ScanHistorySummary>, String> {
    state.history_store.list_summaries()
}

#[tauri::command]
pub fn load_scan_history_detail(
    session_id: String,
    state: State<'_, AppState>,
) -> Result<ScanReport, String> {
    let report = state.history_store.load_report(&session_id)?;
    state.scan_manager.set_latest_report(report.clone());
    Ok(report)
}

#[tauri::command]
pub fn delete_scan_history(
    session_id: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    if state.scan_manager.active_session_id().as_deref() == Some(session_id.as_str()) {
        return Err("Không thể xóa phiên quét đang hoạt động.".to_string());
    }
    state.history_store.delete_report(&session_id)
}
