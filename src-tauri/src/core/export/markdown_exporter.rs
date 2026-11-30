use crate::core::export::compute_normalized_percentages;
use crate::models::scan::{LanguageCategory, ScanReport, ScanStatus};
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
        LanguageCategory::SourceCode => "Mã nguồn",
        LanguageCategory::Configuration => "Cấu hình",
        LanguageCategory::Documentation => "Tài liệu",
        LanguageCategory::Unsupported => "Không hỗ trợ",
    }
}

fn status_label(status: ScanStatus) -> &'static str {
    match status {
        ScanStatus::Running => "Đang quét",
        ScanStatus::Paused => "Tạm dừng",
        ScanStatus::Completed => "Hoàn tất",
        ScanStatus::Cancelled => "Đã hủy",
        ScanStatus::Failed => "Thất bại",
    }
}

fn escape_md_cell(input: &str) -> String {
    input.replace('|', "\\|").replace(['\r', '\n'], " ")
}

pub fn render_markdown(report: &ScanReport) -> String {
    let mut md = String::new();
    let _ = writeln!(
        md,
        "# Báo cáo Phân tích Dự án Scana: {}\n",
        report.project_name
    );

    let _ = writeln!(md, "## Thông tin chung\n");
    let _ = writeln!(md, "| Trường thông tin | Giá trị |");
    let _ = writeln!(md, "|---|---|");
    let _ = writeln!(
        md,
        "| Tên dự án | {} |",
        escape_md_cell(&report.project_name)
    );
    let _ = writeln!(
        md,
        "| Đường dẫn gốc | `{}` |",
        escape_md_cell(&report.project_root_path)
    );
    let _ = writeln!(md, "| Mã phiên quét | `{}` |", report.session_id);
    let _ = writeln!(md, "| Trạng thái | {} |", status_label(report.status));
    let _ = writeln!(md, "| Bắt đầu lúc | {} |", report.started_at);
    let _ = writeln!(
        md,
        "| Kết thúc lúc | {} |",
        report.completed_at.as_deref().unwrap_or("-")
    );
    let _ = writeln!(
        md,
        "| Thời gian quét | {} |",
        format_duration(report.duration_ms)
    );
    let _ = writeln!(md, "| Tổng số tệp | {} |", report.statistics.total_files);
    let _ = writeln!(
        md,
        "| Số tệp đã quét | {} |",
        report.statistics.scanned_files
    );
    let _ = writeln!(
        md,
        "| Số tệp thành công | {} |",
        report.statistics.successful_files
    );
    let _ = writeln!(md, "| Số tệp lỗi | {} |", report.statistics.failed_files);
    let _ = writeln!(
        md,
        "| Số tệp bỏ qua | {} |\n",
        report.statistics.skipped_files
    );

    let _ = writeln!(md, "## Thống kê mã nguồn tổng quan\n");
    let _ = writeln!(md, "| Chỉ số | Số lượng |");
    let _ = writeln!(md, "|---|---:|");
    let _ = writeln!(md, "| Tổng số dòng | {} |", report.statistics.total_lines);
    let _ = writeln!(
        md,
        "| Tổng dòng mã nguồn (Code) | {} |",
        report.statistics.total_code_lines
    );
    let _ = writeln!(
        md,
        "| Tổng dòng chú thích (Comment) | {} |",
        report.statistics.total_comment_lines
    );
    let _ = writeln!(
        md,
        "| Tổng dòng trống (Blank) | {} |",
        report.statistics.total_blank_lines
    );
    let _ = writeln!(
        md,
        "| Tổng dòng tài liệu (Documentation) | {} |",
        report.statistics.total_documentation_lines
    );
    let _ = writeln!(
        md,
        "| Tệp nguồn được nhận diện | {} |",
        report.statistics.total_recognized_source_files
    );
    let _ = writeln!(
        md,
        "| Tệp không hỗ trợ | {} |\n",
        report.statistics.total_unsupported_files
    );

    let _ = writeln!(md, "## Thống kê theo ngôn ngữ\n");
    let _ = writeln!(
        md,
        "| Ngôn ngữ | Phân loại | Số tệp | Code | Chú thích | Dòng trống | Tổng dòng | Tỷ lệ (%) |"
    );
    let _ = writeln!(md, "|---|---|---:|---:|---:|---:|---:|---:|");

    let line_values: Vec<usize> = report.languages.iter().map(|l| l.total_lines).collect();
    let total_line_sum: usize = line_values.iter().sum();
    let pct_source: Vec<usize> = if total_line_sum > 0 {
        line_values
    } else {
        report.languages.iter().map(|l| l.files).collect()
    };
    let percentages = compute_normalized_percentages(&pct_source);

    for (idx, lang) in report.languages.iter().enumerate() {
        let pct = percentages.get(idx).copied().unwrap_or(0.0);
        let _ = writeln!(
            md,
            "| {} | {} | {} | {} | {} | {} | {} | {:.1}% |",
            escape_md_cell(&lang.language),
            category_label(lang.category),
            lang.files,
            lang.code_lines,
            lang.comment_lines,
            lang.blank_lines,
            lang.total_lines,
            pct
        );
    }
    let _ = writeln!(md);

    let _ = writeln!(md, "## Thống kê theo thư mục\n");
    let _ = writeln!(
        md,
        "| Đường dẫn thư mục | Số tệp | Code | Chú thích | Dòng trống | Tổng dòng |"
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
        let _ = writeln!(md, "## Các tệp lớn nhất\n");
        let _ = writeln!(
            md,
            "| Tên tệp | Đường dẫn tương đối | Ngôn ngữ | Dòng Code | Tổng dòng |"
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
        let _ = writeln!(md, "## Lỗi trong quá trình quét\n");
        let _ = writeln!(md, "| Đường dẫn tương đối | Loại lỗi | Nguyên nhân |");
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
    fs::write(output_path, md).map_err(|e| {
        format!(
            "Không thể ghi tệp Markdown '{}': {e}",
            output_path.display()
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{DirectoryStats, LanguageStats, ScanErrorEntry, ScanStatistics};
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
                reason: "Từ chối quyền truy cập".into(),
            }],
        };

        export_markdown(&report, &out).unwrap();
        let md = fs::read_to_string(&out).unwrap();
        assert!(md.contains("# Báo cáo Phân tích Dự án Scana: ScanaTest"));
        assert!(md.contains("| TypeScript | Mã nguồn | 1 | 100 | 10 | 10 | 120 | 100.0% |"));
        assert!(md.contains("| `src` | 1 | 100 | 10 | 10 | 120 |"));
        assert!(md.contains("| `src/locked.ts` | PermissionDenied | Từ chối quyền truy cập |"));
    }
}
