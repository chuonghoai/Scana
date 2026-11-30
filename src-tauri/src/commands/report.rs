use crate::commands::AppState;
use crate::core::export::excel_exporter::export_excel;
use crate::core::export::json_exporter::export_json;
use crate::core::export::markdown_exporter::export_markdown;
use crate::models::scan::ScanReport;
use std::path::Path;
use tauri::State;

fn resolve_report(session_id: &str, state: &State<'_, AppState>) -> Result<ScanReport, String> {
    if let Some(latest) = state.scan_manager.get_latest_report() {
        if latest.session_id == session_id {
            return Ok(latest);
        }
    }
    state.history_store.load_report(session_id)
}

#[tauri::command]
pub fn get_scan_report(
    session_id: String,
    state: State<'_, AppState>,
) -> Result<ScanReport, String> {
    resolve_report(&session_id, &state)
}

#[tauri::command]
pub fn export_report_json(
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let report = resolve_report(&session_id, &state)?;
    export_json(&report, Path::new(&output_path))
}

#[tauri::command]
pub fn export_report_excel(
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let report = resolve_report(&session_id, &state)?;
    export_excel(&report, Path::new(&output_path))
}

#[tauri::command]
pub fn export_report_markdown(
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let report = resolve_report(&session_id, &state)?;
    export_markdown(&report, Path::new(&output_path))
}
