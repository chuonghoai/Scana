use crate::models::tree::SelectionRulesPayload;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum ScanStatus {
    Running,
    Paused,
    Completed,
    Cancelled,
    Failed,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Hash)]
#[serde(rename_all = "camelCase")]
pub enum LanguageCategory {
    SourceCode,
    Configuration,
    Documentation,
    Unsupported,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum FileScanStatus {
    Completed,
    Failed,
    Skipped,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileScanResult {
    pub name: String,
    pub relative_path: String,
    pub parent_dir: String,
    pub language: Option<String>,
    pub category: LanguageCategory,
    pub status: FileScanStatus,
    pub size_bytes: u64,
    pub code_lines: usize,
    pub comment_lines: usize,
    pub blank_lines: usize,
    pub total_lines: usize,
    pub error_type: Option<String>,
    pub error_message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LanguageStats {
    pub language: String,
    pub category: LanguageCategory,
    pub files: usize,
    pub code_lines: usize,
    pub comment_lines: usize,
    pub blank_lines: usize,
    pub total_lines: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectoryStats {
    pub folder_path: String,
    pub files: usize,
    pub code_lines: usize,
    pub comment_lines: usize,
    pub blank_lines: usize,
    pub total_lines: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LargestFileEntry {
    pub name: String,
    pub relative_path: String,
    pub language: String,
    pub category: LanguageCategory,
    pub code_lines: usize,
    pub total_lines: usize,
    pub size_bytes: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanErrorEntry {
    pub relative_path: String,
    pub error_type: String,
    pub reason: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanStatistics {
    pub total_files: usize,
    pub scanned_files: usize,
    pub successful_files: usize,
    pub failed_files: usize,
    pub skipped_files: usize,
    pub total_lines: usize,
    pub total_code_lines: usize,
    pub total_comment_lines: usize,
    pub total_blank_lines: usize,
    pub total_recognized_source_files: usize,
    pub total_unsupported_files: usize,
    pub total_documentation_lines: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanReport {
    pub session_id: String,
    pub project_name: String,
    pub project_root_path: String,
    pub status: ScanStatus,
    pub started_at: String,
    pub completed_at: Option<String>,
    pub duration_ms: u64,
    pub selection_rules: SelectionRulesPayload,
    pub statistics: ScanStatistics,
    pub languages: Vec<LanguageStats>,
    pub directories: Vec<DirectoryStats>,
    pub largest_files: Vec<LargestFileEntry>,
    pub files: Vec<FileScanResult>,
    pub errors: Vec<ScanErrorEntry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanHistorySummary {
    pub session_id: String,
    pub project_name: String,
    pub project_root_path: String,
    pub started_at: String,
    pub completed_at: Option<String>,
    pub duration_ms: u64,
    pub total_files: usize,
    pub total_code_lines: usize,
    pub status: ScanStatus,
}
