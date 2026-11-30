use crate::models::scan::{FileScanStatus, LanguageCategory, ScanReport};
use rust_xlsxwriter::{Color, Format, FormatAlign, FormatBorder, Workbook};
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

pub fn export_excel(report: &ScanReport, output_path: &Path) -> Result<(), String> {
    let mut workbook = Workbook::new();

    let header_fmt = Format::new()
        .set_bold()
        .set_font_color(Color::White)
        .set_background_color(Color::RGB(0x1E293B))
        .set_border(FormatBorder::Thin)
        .set_align(FormatAlign::Left);

    let header_num_fmt = Format::new()
        .set_bold()
        .set_font_color(Color::White)
        .set_background_color(Color::RGB(0x1E293B))
        .set_border(FormatBorder::Thin)
        .set_align(FormatAlign::Right);

    let section_fmt = Format::new()
        .set_bold()
        .set_font_color(Color::RGB(0x0F172A))
        .set_background_color(Color::RGB(0xE2E8F0))
        .set_border(FormatBorder::Thin);

    let label_fmt = Format::new().set_bold().set_border(FormatBorder::Thin);
    let text_fmt = Format::new().set_border(FormatBorder::Thin);
    let num_fmt = Format::new()
        .set_num_format("#,##0")
        .set_border(FormatBorder::Thin)
        .set_align(FormatAlign::Right);

    // 1. Overview Sheet
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Overview").map_err(|e| e.to_string())?;
        ws.set_column_width(0, 32).map_err(|e| e.to_string())?;
        ws.set_column_width(1, 56).map_err(|e| e.to_string())?;

        ws.write_string_with_format(0, 0, "Scana Analysis Overview", &header_fmt)
            .map_err(|e| e.to_string())?;
        ws.write_string_with_format(0, 1, &report.project_name, &header_fmt)
            .map_err(|e| e.to_string())?;

        let general_rows: [(&str, String); 10] = [
            ("Session ID", report.session_id.clone()),
            ("Project Name", report.project_name.clone()),
            ("Project Root Path", report.project_root_path.clone()),
            ("Scan Status", format!("{:?}", report.status)),
            ("Scan Started At", report.started_at.clone()),
            (
                "Scan Completed At",
                report
                    .completed_at
                    .clone()
                    .unwrap_or_else(|| "-".to_string()),
            ),
            ("Duration", format_duration(report.duration_ms)),
            ("Total Files", report.statistics.total_files.to_string()),
            ("Scanned Files", report.statistics.scanned_files.to_string()),
            (
                "Successful / Failed / Skipped",
                format!(
                    "{} / {} / {}",
                    report.statistics.successful_files,
                    report.statistics.failed_files,
                    report.statistics.skipped_files
                ),
            ),
        ];

        for (idx, (k, v)) in general_rows.iter().enumerate() {
            let row = (idx + 1) as u32;
            ws.write_string_with_format(row, 0, *k, &label_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 1, v, &text_fmt)
                .map_err(|e| e.to_string())?;
        }

        let sec_row = 12u32;
        ws.write_string_with_format(sec_row, 0, "Overall Code Statistics", &section_fmt)
            .map_err(|e| e.to_string())?;
        ws.write_string_with_format(sec_row, 1, "Value", &section_fmt)
            .map_err(|e| e.to_string())?;

        let stat_rows: [(&str, usize); 7] = [
            ("Total Lines", report.statistics.total_lines),
            ("Total Code Lines", report.statistics.total_code_lines),
            ("Total Comment Lines", report.statistics.total_comment_lines),
            ("Total Blank Lines", report.statistics.total_blank_lines),
            (
                "Total Documentation Lines",
                report.statistics.total_documentation_lines,
            ),
            (
                "Recognized Source Files",
                report.statistics.total_recognized_source_files,
            ),
            (
                "Unsupported / Skipped Files",
                report.statistics.total_unsupported_files,
            ),
        ];

        for (idx, (k, v)) in stat_rows.iter().enumerate() {
            let row = sec_row + 1 + idx as u32;
            ws.write_string_with_format(row, 0, *k, &label_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 1, *v as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
        }
    }

    // 2. Language Statistics Sheet
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Language Statistics")
            .map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Language", false, 24.0),
            ("Category", false, 18.0),
            ("Files", true, 12.0),
            ("Code", true, 14.0),
            ("Comments", true, 14.0),
            ("Blank", true, 14.0),
            ("Total Lines", true, 16.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num { &header_num_fmt } else { &header_fmt };
            ws.write_string_with_format(0, col as u16, *title, fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        for (idx, lang) in report.languages.iter().enumerate() {
            let row = (idx + 1) as u32;
            ws.write_string_with_format(row, 0, &lang.language, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 1, category_label(lang.category), &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 2, lang.files as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 3, lang.code_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 4, lang.comment_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 5, lang.blank_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 6, lang.total_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
        }
    }

    // 3. Directory Statistics Sheet
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Directory Statistics")
            .map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Folder Path", false, 48.0),
            ("Files", true, 12.0),
            ("Code Lines", true, 14.0),
            ("Comment Lines", true, 14.0),
            ("Blank Lines", true, 14.0),
            ("Total Lines", true, 16.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num { &header_num_fmt } else { &header_fmt };
            ws.write_string_with_format(0, col as u16, *title, fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        for (idx, dir) in report.directories.iter().enumerate() {
            let row = (idx + 1) as u32;
            ws.write_string_with_format(row, 0, &dir.folder_path, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 1, dir.files as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 2, dir.code_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 3, dir.comment_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 4, dir.blank_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 5, dir.total_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
        }
    }

    // 4. File Details Sheet
    {
        let ws = workbook.add_worksheet();
        ws.set_name("File Details").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("File Name", false, 28.0),
            ("Relative Path", false, 52.0),
            ("Language", false, 18.0),
            ("Category", false, 16.0),
            ("Status", false, 14.0),
            ("Code Lines", true, 12.0),
            ("Comment Lines", true, 14.0),
            ("Blank Lines", true, 12.0),
            ("Total Lines", true, 12.0),
            ("Size (Bytes)", true, 14.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num { &header_num_fmt } else { &header_fmt };
            ws.write_string_with_format(0, col as u16, *title, fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        for (idx, file) in report.files.iter().enumerate() {
            let row = (idx + 1) as u32;
            let status_str = match file.status {
                FileScanStatus::Completed => "Completed",
                FileScanStatus::Failed => "Failed",
                FileScanStatus::Skipped => "Skipped",
            };
            ws.write_string_with_format(row, 0, &file.name, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 1, &file.relative_path, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(
                row,
                2,
                file.language.as_deref().unwrap_or("Unsupported"),
                &text_fmt,
            )
            .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 3, category_label(file.category), &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 4, status_str, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 5, file.code_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 6, file.comment_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 7, file.blank_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 8, file.total_lines as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_number_with_format(row, 9, file.size_bytes as f64, &num_fmt)
                .map_err(|e| e.to_string())?;
        }
    }

    // 5. Scan Errors Sheet
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Scan Errors").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Relative Path", 48.0),
            ("Error Type", 24.0),
            ("Reason", 64.0),
        ];

        for (col, (title, width)) in headers.iter().enumerate() {
            ws.write_string_with_format(0, col as u16, *title, &header_fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        if report.errors.is_empty() {
            ws.write_string_with_format(1, 0, "No scan errors recorded.", &text_fmt)
                .map_err(|e| e.to_string())?;
        } else {
            for (idx, err) in report.errors.iter().enumerate() {
                let row = (idx + 1) as u32;
                ws.write_string_with_format(row, 0, &err.relative_path, &text_fmt)
                    .map_err(|e| e.to_string())?;
                ws.write_string_with_format(row, 1, &err.error_type, &text_fmt)
                    .map_err(|e| e.to_string())?;
                ws.write_string_with_format(row, 2, &err.reason, &text_fmt)
                    .map_err(|e| e.to_string())?;
            }
        }
    }

    workbook
        .save(output_path)
        .map_err(|e| format!("Failed to save Excel workbook '{}': {e}", output_path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{LanguageStats, ScanStatistics, ScanStatus};
    use crate::models::tree::SelectionRulesPayload;
    use std::collections::HashMap;
    use std::fs::File;
    use std::io::Read;

    #[test]
    fn creates_valid_xlsx_archive() {
        let dir = tempfile::tempdir().unwrap();
        let out = dir.path().join("report.xlsx");
        let report = ScanReport {
            session_id: "sess-xlsx".into(),
            project_name: "Demo".into(),
            project_root_path: r"D:\Demo".into(),
            status: ScanStatus::Completed,
            started_at: "2026-11-30T10:00:00Z".into(),
            completed_at: Some("2026-11-30T10:00:03Z".into()),
            duration_ms: 3000,
            selection_rules: SelectionRulesPayload {
                root_selected: true,
                overrides: HashMap::new(),
                default_exclude_directories: vec![],
                default_include_directories: vec![],
            },
            statistics: ScanStatistics {
                total_files: 1,
                scanned_files: 1,
                successful_files: 1,
                total_code_lines: 42,
                total_lines: 50,
                ..Default::default()
            },
            languages: vec![LanguageStats {
                language: "Rust".into(),
                category: LanguageCategory::SourceCode,
                files: 1,
                code_lines: 42,
                comment_lines: 4,
                blank_lines: 4,
                total_lines: 50,
            }],
            directories: vec![],
            largest_files: vec![],
            files: vec![],
            errors: vec![],
        };

        export_excel(&report, &out).unwrap();
        assert!(out.exists());
        let mut f = File::open(&out).unwrap();
        let mut header = [0u8; 2];
        f.read_exact(&mut header).unwrap();
        // XLSX is a ZIP archive starting with 'PK'
        assert_eq!(&header, b"PK");
    }
}
