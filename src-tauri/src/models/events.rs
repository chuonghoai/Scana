use crate::models::scan::{
    FileScanResult, LanguageCategory, LanguageStats, ScanReport, ScanStatistics, ScanStatus,
};
use serde::Serialize;

pub const EVENT_SCAN_STARTED: &str = "scan:started";
pub const EVENT_SCAN_PROGRESS: &str = "scan:progress";
pub const EVENT_SCAN_FILE_STARTED: &str = "scan:file-started";
pub const EVENT_SCAN_FILE_COMPLETED: &str = "scan:file-completed";
pub const EVENT_SCAN_FILE_FAILED: &str = "scan:file-failed";
pub const EVENT_SCAN_STATISTICS_UPDATED: &str = "scan:statistics-updated";
pub const EVENT_SCAN_PAUSED: &str = "scan:paused";
pub const EVENT_SCAN_RESUMED: &str = "scan:resumed";
pub const EVENT_SCAN_COMPLETED: &str = "scan:completed";
pub const EVENT_SCAN_CANCELLED: &str = "scan:cancelled";
pub const EVENT_SCAN_ERROR: &str = "scan:error";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanStartedPayload {
    pub session_id: String,
    pub project_name: String,
    pub project_root_path: String,
    pub total_files: usize,
    pub started_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanProgressPayload {
    pub session_id: String,
    pub status: ScanStatus,
    pub total_files: usize,
    pub scanned_files: usize,
    pub in_progress_files: usize,
    pub remaining_files: usize,
    pub successful_files: usize,
    pub failed_files: usize,
    pub skipped_files: usize,
    pub percentage: f64,
    pub elapsed_ms: u64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanFileStartedPayload {
    pub session_id: String,
    pub name: String,
    pub relative_path: String,
    pub language: Option<String>,
    pub category: LanguageCategory,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanFilesBatchPayload {
    pub session_id: String,
    pub files: Vec<FileScanResult>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanStatisticsUpdatedPayload {
    pub session_id: String,
    pub statistics: ScanStatistics,
    pub languages: Vec<LanguageStats>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanStateChangedPayload {
    pub session_id: String,
    pub status: ScanStatus,
    pub elapsed_ms: u64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanFinishedPayload {
    pub session_id: String,
    pub report: ScanReport,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanErrorPayload {
    pub session_id: String,
    pub message: String,
}
