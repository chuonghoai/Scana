use crate::models::scan::{
    DirectoryStats, FileScanResult, FileScanStatus, LanguageCategory, LanguageStats,
    LargestFileEntry, ScanErrorEntry, ScanReport, ScanStatistics, ScanStatus,
};
use crate::models::tree::SelectionRulesPayload;
use std::cmp::Reverse;
use std::collections::HashMap;

const MAX_LARGEST_FILES: usize = 50;

#[derive(Debug, Default)]
pub struct StatisticsAggregator {
    pub statistics: ScanStatistics,
    language_map: HashMap<(String, LanguageCategory), LanguageStats>,
    directory_map: HashMap<String, DirectoryStats>,
    pub files: Vec<FileScanResult>,
    pub errors: Vec<ScanErrorEntry>,
}

impl StatisticsAggregator {
    pub fn new(total_files: usize, initial_errors: Vec<ScanErrorEntry>) -> Self {
        let mut agg = Self {
            statistics: ScanStatistics {
                total_files,
                ..Default::default()
            },
            errors: initial_errors,
            ..Default::default()
        };
        agg.statistics.failed_files = agg.errors.len();
        agg
    }

    pub fn ingest(&mut self, result: FileScanResult) {
        self.statistics.scanned_files += 1;

        match result.status {
            FileScanStatus::Completed => {
                self.statistics.successful_files += 1;
                self.statistics.total_lines += result.total_lines;
                self.statistics.total_comment_lines += result.comment_lines;
                self.statistics.total_blank_lines += result.blank_lines;

                if result.category == LanguageCategory::Documentation {
                    self.statistics.total_documentation_lines += result.total_lines;
                } else {
                    // Only SourceCode and Configuration contribute to executable/code line totals;
                    // Documentation (e.g. Markdown) is tracked separately.
                    self.statistics.total_code_lines += result.code_lines;
                }

                if result.category == LanguageCategory::Unsupported {
                    self.statistics.total_unsupported_files += 1;
                } else {
                    self.statistics.total_recognized_source_files += 1;
                }

                if let Some(ref lang_name) = result.language {
                    let key = (lang_name.clone(), result.category);
                    let entry = self
                        .language_map
                        .entry(key)
                        .or_insert_with(|| LanguageStats {
                            language: lang_name.clone(),
                            category: result.category,
                            files: 0,
                            code_lines: 0,
                            comment_lines: 0,
                            blank_lines: 0,
                            total_lines: 0,
                        });
                    entry.files += 1;
                    entry.code_lines += result.code_lines;
                    entry.comment_lines += result.comment_lines;
                    entry.blank_lines += result.blank_lines;
                    entry.total_lines += result.total_lines;
                }

                // Aggregate directory statistics bottom-up across all ancestor folders without re-scanning
                self.add_to_ancestors(&result);
            }
            FileScanStatus::Skipped => {
                self.statistics.skipped_files += 1;
                if result.category == LanguageCategory::Unsupported {
                    self.statistics.total_unsupported_files += 1;
                }
            }
            FileScanStatus::Failed => {
                self.statistics.failed_files += 1;
                self.errors.push(ScanErrorEntry {
                    relative_path: result.relative_path.clone(),
                    error_type: result
                        .error_type
                        .clone()
                        .unwrap_or_else(|| "ScanError".to_string()),
                    reason: result
                        .error_message
                        .clone()
                        .unwrap_or_else(|| "Unknown error".to_string()),
                });
            }
        }

        self.files.push(result);
    }

    fn add_to_ancestors(&mut self, result: &FileScanResult) {
        let mut current = result.parent_dir.as_str();
        loop {
            let entry = self
                .directory_map
                .entry(current.to_string())
                .or_insert_with(|| DirectoryStats {
                    folder_path: if current.is_empty() {
                        ".".to_string()
                    } else {
                        current.to_string()
                    },
                    files: 0,
                    code_lines: 0,
                    comment_lines: 0,
                    blank_lines: 0,
                    total_lines: 0,
                });
            entry.files += 1;
            entry.code_lines += result.code_lines;
            entry.comment_lines += result.comment_lines;
            entry.blank_lines += result.blank_lines;
            entry.total_lines += result.total_lines;

            if current.is_empty() {
                break;
            }
            current = match current.rfind('/') {
                Some(idx) => &current[..idx],
                None => "",
            };
        }
    }

    pub fn sorted_languages(&self) -> Vec<LanguageStats> {
        let mut list: Vec<LanguageStats> = self.language_map.values().cloned().collect();
        list.sort_by_key(|item| {
            (
                Reverse(item.code_lines),
                Reverse(item.total_lines),
                item.language.to_ascii_lowercase(),
            )
        });
        list
    }

    pub fn sorted_directories(&self) -> Vec<DirectoryStats> {
        let mut list: Vec<DirectoryStats> = self.directory_map.values().cloned().collect();
        list.sort_by(|a, b| {
            if a.folder_path == "." {
                return std::cmp::Ordering::Less;
            }
            if b.folder_path == "." {
                return std::cmp::Ordering::Greater;
            }
            a.folder_path.cmp(&b.folder_path)
        });
        list
    }

    pub fn largest_files(&self) -> Vec<LargestFileEntry> {
        let mut list: Vec<LargestFileEntry> = self
            .files
            .iter()
            .filter(|f| {
                f.status == FileScanStatus::Completed
                    && f.language.is_some()
                    && f.category != LanguageCategory::Unsupported
            })
            .map(|f| LargestFileEntry {
                name: f.name.clone(),
                relative_path: f.relative_path.clone(),
                language: f.language.clone().unwrap_or_default(),
                category: f.category,
                code_lines: f.code_lines,
                total_lines: f.total_lines,
                size_bytes: f.size_bytes,
            })
            .collect();

        list.sort_by_key(|f| {
            (
                Reverse(f.code_lines),
                Reverse(f.total_lines),
                f.relative_path.clone(),
            )
        });
        list.truncate(MAX_LARGEST_FILES);
        list
    }

    #[allow(clippy::too_many_arguments)]
    pub fn into_report(
        mut self,
        session_id: String,
        project_name: String,
        project_root_path: String,
        status: ScanStatus,
        started_at: String,
        completed_at: Option<String>,
        duration_ms: u64,
        selection_rules: SelectionRulesPayload,
    ) -> ScanReport {
        let languages = self.sorted_languages();
        let directories = self.sorted_directories();
        let largest_files = self.largest_files();
        self.files
            .sort_by(|a, b| a.relative_path.cmp(&b.relative_path));

        ScanReport {
            session_id,
            project_name,
            project_root_path,
            status,
            started_at,
            completed_at,
            duration_ms,
            selection_rules,
            statistics: self.statistics,
            languages,
            directories,
            largest_files,
            files: self.files,
            errors: self.errors,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn aggregates_languages_ancestors_and_excludes_docs_from_code_lines() {
        let mut agg = StatisticsAggregator::new(2, Vec::new());

        agg.ingest(FileScanResult {
            name: "main.rs".into(),
            relative_path: "src/core/main.rs".into(),
            parent_dir: "src/core".into(),
            language: Some("Rust".into()),
            category: LanguageCategory::SourceCode,
            status: FileScanStatus::Completed,
            size_bytes: 200,
            code_lines: 30,
            comment_lines: 5,
            blank_lines: 5,
            total_lines: 40,
            error_type: None,
            error_message: None,
        });

        agg.ingest(FileScanResult {
            name: "README.md".into(),
            relative_path: "README.md".into(),
            parent_dir: "".into(),
            language: Some("Markdown".into()),
            category: LanguageCategory::Documentation,
            status: FileScanStatus::Completed,
            size_bytes: 100,
            code_lines: 0,
            comment_lines: 10,
            blank_lines: 2,
            total_lines: 12,
            error_type: None,
            error_message: None,
        });

        assert_eq!(agg.statistics.total_code_lines, 30);
        assert_eq!(agg.statistics.total_documentation_lines, 12);
        assert_eq!(agg.statistics.total_lines, 52);

        let dirs = agg.sorted_directories();
        let root = dirs.iter().find(|d| d.folder_path == ".").unwrap();
        assert_eq!(root.files, 2);
        assert_eq!(root.code_lines, 30);
        assert_eq!(root.total_lines, 52);

        let src = dirs.iter().find(|d| d.folder_path == "src").unwrap();
        assert_eq!(src.files, 1);
        assert_eq!(src.code_lines, 30);
    }
}
