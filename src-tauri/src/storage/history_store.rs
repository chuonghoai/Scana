use crate::models::scan::{ScanHistorySummary, ScanReport};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub struct HistoryStore {
    history_dir: PathBuf,
    lock: Mutex<()>,
}

impl HistoryStore {
    pub fn new(data_dir: PathBuf) -> Result<Self, String> {
        let history_dir = data_dir.join("history");
        fs::create_dir_all(&history_dir).map_err(|e| {
            format!(
                "Không thể tạo thư mục lịch sử '{}': {e}",
                history_dir.display()
            )
        })?;
        Ok(Self {
            history_dir,
            lock: Mutex::new(()),
        })
    }

    fn index_path(&self) -> PathBuf {
        self.history_dir.join("index.json")
    }

    fn report_path(&self, session_id: &str) -> Result<PathBuf, String> {
        if session_id.is_empty()
            || session_id
                .chars()
                .any(|c| !(c.is_ascii_alphanumeric() || c == '-' || c == '_'))
        {
            return Err("Định dạng mã phiên quét không hợp lệ.".to_string());
        }
        Ok(self.history_dir.join(format!("{session_id}.json")))
    }

    pub fn save_report(&self, report: &ScanReport) -> Result<ScanHistorySummary, String> {
        let _guard = self.lock.lock().map_err(|e| e.to_string())?;
        let report_file = self.report_path(&report.session_id)?;
        write_json_atomic(&report_file, report)?;

        let summary = ScanHistorySummary {
            session_id: report.session_id.clone(),
            project_name: report.project_name.clone(),
            project_root_path: report.project_root_path.clone(),
            started_at: report.started_at.clone(),
            completed_at: report.completed_at.clone(),
            duration_ms: report.duration_ms,
            total_files: report.statistics.total_files,
            total_code_lines: report.statistics.total_code_lines,
            status: report.status,
        };

        let mut list = self.read_index_unlocked();
        list.retain(|item| item.session_id != summary.session_id);
        list.insert(0, summary.clone());
        write_json_atomic(&self.index_path(), &list)?;
        Ok(summary)
    }

    pub fn list_summaries(&self) -> Result<Vec<ScanHistorySummary>, String> {
        let _guard = self.lock.lock().map_err(|e| e.to_string())?;
        Ok(self.read_index_unlocked())
    }

    pub fn load_report(&self, session_id: &str) -> Result<ScanReport, String> {
        let _guard = self.lock.lock().map_err(|e| e.to_string())?;
        let path = self.report_path(session_id)?;
        let content = fs::read_to_string(&path).map_err(|e| {
            format!(
                "Không thể đọc báo cáo quét '{}' ({}): {e}",
                session_id,
                path.display()
            )
        })?;
        serde_json::from_str(&content)
            .map_err(|e| format!("Không thể phân tích dữ liệu báo cáo '{session_id}': {e}"))
    }

    pub fn delete_report(&self, session_id: &str) -> Result<(), String> {
        let _guard = self.lock.lock().map_err(|e| e.to_string())?;
        let path = self.report_path(session_id)?;
        if path.exists() {
            fs::remove_file(&path)
                .map_err(|e| format!("Không thể xóa báo cáo quét '{session_id}': {e}"))?;
        }
        let mut list = self.read_index_unlocked();
        list.retain(|item| item.session_id != session_id);
        write_json_atomic(&self.index_path(), &list)?;
        Ok(())
    }

    fn read_index_unlocked(&self) -> Vec<ScanHistorySummary> {
        let path = self.index_path();
        if !path.exists() {
            return Vec::new();
        }
        match fs::read_to_string(&path) {
            Ok(raw) => serde_json::from_str(&raw).unwrap_or_default(),
            Err(_) => Vec::new(),
        }
    }
}

fn write_json_atomic<T: serde::Serialize>(path: &Path, value: &T) -> Result<(), String> {
    let json = serde_json::to_string_pretty(value)
        .map_err(|e| format!("Failed to serialize JSON: {e}"))?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, json)
        .map_err(|e| format!("Failed to write '{}': {e}", tmp.display()))?;
    if path.exists() {
        let _ = fs::remove_file(path);
    }
    fs::rename(&tmp, path)
        .map_err(|e| format!("Failed to replace '{}': {e}", path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{ScanStatistics, ScanStatus};
    use crate::models::tree::SelectionRulesPayload;
    use std::collections::HashMap;

    #[test]
    fn saves_lists_loads_and_deletes_history() {
        let dir = tempfile::tempdir().unwrap();
        let store = HistoryStore::new(dir.path().to_path_buf()).unwrap();

        let report = ScanReport {
            session_id: "scan-123".into(),
            project_name: "Demo".into(),
            project_root_path: r"D:\Demo".into(),
            status: ScanStatus::Completed,
            started_at: "2026-11-30T10:00:00Z".into(),
            completed_at: Some("2026-11-30T10:00:05Z".into()),
            duration_ms: 5000,
            selection_rules: SelectionRulesPayload {
                root_selected: true,
                overrides: HashMap::new(),
                default_exclude_directories: vec![],
                default_include_directories: vec![],
            },
            statistics: ScanStatistics {
                total_files: 10,
                total_code_lines: 500,
                ..Default::default()
            },
            languages: vec![],
            directories: vec![],
            largest_files: vec![],
            files: vec![],
            errors: vec![],
        };

        store.save_report(&report).unwrap();
        let list = store.list_summaries().unwrap();
        assert_eq!(list.len(), 1);
        assert_eq!(list[0].session_id, "scan-123");

        let loaded = store.load_report("scan-123").unwrap();
        assert_eq!(loaded.statistics.total_code_lines, 500);

        store.delete_report("scan-123").unwrap();
        assert!(store.list_summaries().unwrap().is_empty());
    }
}
