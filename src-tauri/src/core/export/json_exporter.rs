use crate::models::scan::ScanReport;
use std::fs;
use std::path::Path;

pub fn export_json(report: &ScanReport, output_path: &Path) -> Result<(), String> {
    let json = serde_json::to_string_pretty(report)
        .map_err(|e| format!("Không thể chuyển đổi báo cáo sang JSON: {e}"))?;
    fs::write(output_path, json).map_err(|e| {
        format!(
            "Không thể ghi tệp báo cáo JSON '{}': {e}",
            output_path.display()
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{ScanStatistics, ScanStatus};
    use crate::models::tree::SelectionRulesPayload;
    use std::collections::HashMap;

    #[test]
    fn exports_valid_json_roundtrip() {
        let dir = tempfile::tempdir().unwrap();
        let out = dir.path().join("report.json");
        let report = ScanReport {
            session_id: "sess-1".into(),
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
            statistics: ScanStatistics::default(),
            languages: vec![],
            directories: vec![],
            largest_files: vec![],
            files: vec![],
            errors: vec![],
        };

        export_json(&report, &out).unwrap();
        let content = fs::read_to_string(&out).unwrap();
        let parsed: serde_json::Value = serde_json::from_str(&content).unwrap();
        assert_eq!(parsed["sessionId"], "sess-1");
        assert_eq!(parsed["projectName"], "Demo");
    }
}
