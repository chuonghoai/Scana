use crate::commands::AppState;
use crate::core::export::excel_exporter::export_excel;
use crate::core::export::json_exporter::export_json;
use crate::core::export::markdown_exporter::export_markdown;
use crate::models::scan::ScanReport;
use std::path::{Component, Path, PathBuf};
use tauri::State;

fn resolve_report(session_id: &str, state: &State<'_, AppState>) -> Result<ScanReport, String> {
    if let Some(latest) = state.scan_manager.get_latest_report()
        && latest.session_id == session_id
    {
        return Ok(latest);
    }
    state.history_store.load_report(session_id)
}

pub fn validate_export_path(output_path: &str, expected_ext: &str) -> Result<PathBuf, String> {
    let trimmed = output_path.trim();
    if trimmed.is_empty() {
        return Err("Đường dẫn xuất báo cáo không được để trống.".to_string());
    }

    let path = Path::new(trimmed);
    if path.components().any(|c| matches!(c, Component::ParentDir)) {
        return Err("Đường dẫn xuất báo cáo không được chứa thành phần '..'.".to_string());
    }

    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();
    if ext != expected_ext.to_ascii_lowercase() {
        return Err(format!(
            "Định dạng tệp xuất phải có phần mở rộng .{expected_ext}."
        ));
    }

    let parent = path
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .ok_or_else(|| "Đường dẫn xuất báo cáo thiếu thư mục đích hợp lệ.".to_string())?;
    if !parent.is_dir() {
        return Err(format!(
            "Thư mục đích để xuất báo cáo không tồn tại: {}",
            parent.display()
        ));
    }

    Ok(path.to_path_buf())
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
    let validated = validate_export_path(&output_path, "json")?;
    let report = resolve_report(&session_id, &state)?;
    export_json(&report, &validated)
}

#[tauri::command]
pub fn export_report_excel(
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let validated = validate_export_path(&output_path, "xlsx")?;
    let report = resolve_report(&session_id, &state)?;
    export_excel(&report, &validated)
}

#[tauri::command]
pub fn export_report_markdown(
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let validated = validate_export_path(&output_path, "md")?;
    let report = resolve_report(&session_id, &state)?;
    export_markdown(&report, &validated)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_export_path_and_blocks_traversal() {
        let dir = tempfile::tempdir().unwrap();
        let valid = dir.path().join("out.json");
        assert!(validate_export_path(&valid.to_string_lossy(), "json").is_ok());

        let traversal = dir.path().join("..\\escape.json");
        assert!(validate_export_path(&traversal.to_string_lossy(), "json").is_err());

        let wrong_ext = dir.path().join("out.txt");
        assert!(validate_export_path(&wrong_ext.to_string_lossy(), "json").is_err());
        assert!(validate_export_path("", "json").is_err());
    }
}
