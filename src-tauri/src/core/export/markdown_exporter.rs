use crate::models::scan::{LanguageCategory, ScanReport};
use std::fmt::Write;
use std::fs;
use std::path::Path;

fn format_duration(ms: u64) -> String {
    let total_sec = ms / 1000;
    let h = total_sec / 3600;
    let m = (total_sec % 3600) / 60;
    let s = total_sec % 60;
    format!("{h:02}:{m:02}:{s:02}")
}

fn category_label(cat: LanguageCategory) -> &'static str {
    match cat {
        LanguageCategory::SourceCode => "Source Code",
        LanguageCategory::Configuration => "Configuration",
        LanguageCategory::Documentation => "Documentation",
        LanguageCategory::Unsupported => "Unsupported",
    }
}

fn escape_md_cell(input: &str) -> String {
    input.replace('|', "\\|").replace(['\r', '\n'], " ")
}

pub fn render_markdown(report: &ScanReport) -> String {
    let mut md = String::new();
    let _ = writeln!(md, "# Scana Project Analysis Report: {}\n", report.project_name);

    let _ = writeln!(md, "## General Information\n");
    let _ = writeln!(md, "| Field | Value |");
    let _ = writeln!(md, "|---|---|");
    let _ = writeln!(md, "| Project Name | {} |", escape_md_cell(&report.project_name));
    let _ = writeln!(md, "| Project Root Path | `{}` |", escape_md_cell(&report.project_root_path));
    let _ = writeln!(md, "| Session ID | `{}` |", report.session_id);
    let _ = writeln!(md, "| Status | {:?} |", report.status);
    let _ = writeln!(md, "| Scan Started At | {} |", report.started_at);
    let _ = writeln!(
        md,
        "| Scan Completed At | {} |",
        report.completed_at.as_deref().unwrap_or("-")
    );
    let _ = writeln!(md, "| Duration | {} |", format_duration(report.duration_ms));
    let _ = writeln!(md, "| Total Files | {} |", report.statistics.total_files);
    let _ = writeln!(md, "| Scanned Files | {} |", report.statistics.scanned_files);
    let _ = writeln!(md, "| Successful Files | {} |", report.statistics.successful_files);
    let _ = writeln!(md, "| Failed Files | {} |", report.statistics.failed_files);
    let _ = writeln!(md, "| Skipped Files | {} |\n", report.statistics.skipped_files);

    let _ = writeln!(md, "## Overall Code Statistics\n");
    let _ = writeln!(md, "| Metric | Count |");
    let _ = writeln!(md, "|---|---:|");
    let _ = writeln!(md, "| Total Lines | {} |", report.statistics.total_lines);
    let _ = writeln!(md, "| Total Code Lines | {} |", report.statistics.total_code_lines);
    let _ = writeln!(md, "| Total Comment Lines | {} |", report.statistics.total_comment_lines);
    let _ = writeln!(md, "| Total Blank Lines | {} |", report.statistics.total_blank_lines);
    let _ = writeln!(
        md,
        "| Total Documentation Lines | {} |",
        report.statistics.total_documentation_lines
    );
    let _ = writeln!(
        md,
        "| Recognized Source Files | {} |",
        report.statistics.total_recognized_source_files
    );
    let _ = writeln!(
        md,
        "| Unsupported Files | {} |\n",
        report.statistics.total_unsupported_files
    );

    let _ = writeln!(md, "## Language Statistics\n");
    let _ = writeln!(
        md,
        "| Language | Category | Files | Code | Comments | Blank | Total Lines |"
    );
    let _ = writeln!(md, "|---|---|---:|---:|---:|---:|---:|");
    for lang in &report.languages {
        let _ = writeln!(
            md,
            "| {} | {} | {} | {} | {} | {} | {} |",
            escape_md_cell(&lang.language),
            category_label(lang.category),
            lang.files,
            lang.code_lines,
            lang.comment_lines,
            lang.blank_lines,
            lang.total_lines
        );
    }
    let _ = writeln!(md);

    let _ = writeln!(md, "## Directory Statistics\n");
    let _ = writeln!(
        md,
        "| Folder Path | Files | Code | Comments | Blank | Total Lines |"
    );
    let _ = writeln!(md, "|---|---:|---:|---:|---:|---:|");
    for dir in &report.directories {
        let _ = writeln!(
            md,
            "| `{}` | {} | {} | {} | {} | {} |",
            escape_md_cell(&dir.folder_path),
            dir.files,
            dir.code_lines,
            dir.comment_lines,
            dir.blank_lines,
            dir.total_lines
        );
    }
    let _ = writeln!(md);

    if !report.largest_files.is_empty() {
        let _ = writeln!(md, "## Largest Files\n");
        let _ = writeln!(
            md,
            "| File Name | Relative Path | Language | Code Lines | Total Lines |"
        );
        let _ = writeln!(md, "|---|---|---|---:|---:|");
        for f in &report.largest_files {
            let _ = writeln!(
                md,
                "| {} | `{}` | {} | {} | {} |",
                escape_md_cell(&f.name),
                escape_md_cell(&f.relative_path),
                escape_md_cell(&f.language),
                f.code_lines,
                f.total_lines
            );
        }
        let _ = writeln!(md);
    }

    if !report.errors.is_empty() {
        let _ = writeln!(md, "## Scan Errors\n");
        let _ = writeln!(md, "| Relative Path | Error Type | Reason |");
        let _ = writeln!(md, "|---|---|---|");
        for err in &report.errors {
            let _ = writeln!(
                md,
                "| `{}` | {} | {} |",
                escape_md_cell(&err.relative_path),
                escape_md_cell(&err.error_type),
                escape_md_cell(&err.reason)
            );
        }
        let _ = writeln!(md);
    }

    md
}

pub fn export_markdown(report: &ScanReport, output_path: &Path) -> Result<(), String> {
    let md = render_markdown(report);
    fs::write(output_path, md)
        .map_err(|e| format!("Failed to write Markdown report to '{}': {e}", output_path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{DirectoryStats, LanguageStats, ScanErrorEntry, ScanStatistics, ScanStatus};
    use crate::models::tree::SelectionRulesPayload;
    use std::collections::HashMap;

    #[test]
    fn renders_complete_markdown_tables() {
        let dir = tempfile::tempdir().unwrap();
        let out = dir.path().join("report.md");
        let report = ScanReport {
            session_id: "sess-md".into(),
            project_name: "ScanaTest".into(),
            project_root_path: r"D:\ScanaTest".into(),
            status: ScanStatus::Completed,
            started_at: "2026-11-30T10:00:00Z".into(),
            completed_at: Some("2026-11-30T10:00:02Z".into()),
            duration_ms: 2000,
            selection_rules: SelectionRulesPayload {
                root_selected: true,
                overrides: HashMap::new(),
                default_exclude_directories: vec![],
                default_include_directories: vec![],
            },
            statistics: ScanStatistics {
                total_files: 2,
                scanned_files: 2,
                successful_files: 1,
                failed_files: 1,
                total_code_lines: 100,
                total_lines: 120,
                ..Default::default()
            },
            languages: vec![LanguageStats {
                language: "TypeScript".into(),
                category: LanguageCategory::SourceCode,
                files: 1,
                code_lines: 100,
                comment_lines: 10,
                blank_lines: 10,
                total_lines: 120,
            }],
            directories: vec![DirectoryStats {
                folder_path: "src".into(),
                files: 1,
                code_lines: 100,
                comment_lines: 10,
                blank_lines: 10,
                total_lines: 120,
            }],
            largest_files: vec![],
            files: vec![],
            errors: vec![ScanErrorEntry {
                relative_path: "src/locked.ts".into(),
                error_type: "PermissionDenied".into(),
                reason: "Access denied".into(),
            }],
        };

        export_markdown(&report, &out).unwrap();
        let md = fs::read_to_string(&out).unwrap();
        assert!(md.contains("# Scana Project Analysis Report: ScanaTest"));
        assert!(md.contains("| TypeScript | Source Code | 1 | 100 | 10 | 10 | 120 |"));
        assert!(md.contains("| `src` | 1 | 100 | 10 | 10 | 120 |"));
        assert!(md.contains("| `src/locked.ts` | PermissionDenied | Access denied |"));
    }
}
