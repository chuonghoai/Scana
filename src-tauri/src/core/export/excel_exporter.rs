use crate::core::export::compute_normalized_percentages;
use crate::models::scan::{FileScanStatus, LanguageCategory, ScanReport, ScanStatus};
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
    let pct_fmt = Format::new()
        .set_num_format("0.0\"%\"")
        .set_border(FormatBorder::Thin)
        .set_align(FormatAlign::Right);

    // 1. Tổng quan
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Tổng quan").map_err(|e| e.to_string())?;
        ws.set_column_width(0, 34).map_err(|e| e.to_string())?;
        ws.set_column_width(1, 56).map_err(|e| e.to_string())?;

        ws.write_string_with_format(0, 0, "Báo cáo phân tích Scana", &header_fmt)
            .map_err(|e| e.to_string())?;
        ws.write_string_with_format(0, 1, &report.project_name, &header_fmt)
            .map_err(|e| e.to_string())?;

        let general_rows: [(&str, String); 10] = [
            ("Mã phiên quét", report.session_id.clone()),
            ("Tên dự án", report.project_name.clone()),
            ("Thư mục gốc", report.project_root_path.clone()),
            ("Trạng thái", status_label(report.status).to_string()),
            ("Bắt đầu lúc", report.started_at.clone()),
            (
                "Kết thúc lúc",
                report
                    .completed_at
                    .clone()
                    .unwrap_or_else(|| "-".to_string()),
            ),
            ("Thời gian quét", format_duration(report.duration_ms)),
            ("Tổng số tệp", report.statistics.total_files.to_string()),
            (
                "Số tệp đã quét",
                report.statistics.scanned_files.to_string(),
            ),
            (
                "Thành công / Lỗi / Bỏ qua",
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
        ws.write_string_with_format(sec_row, 0, "Thống kê mã nguồn tổng hợp", &section_fmt)
            .map_err(|e| e.to_string())?;
        ws.write_string_with_format(sec_row, 1, "Giá trị", &section_fmt)
            .map_err(|e| e.to_string())?;

        let stat_rows: [(&str, usize); 7] = [
            ("Tổng số dòng", report.statistics.total_lines),
            (
                "Tổng dòng mã nguồn (Code)",
                report.statistics.total_code_lines,
            ),
            (
                "Tổng dòng chú thích (Comment)",
                report.statistics.total_comment_lines,
            ),
            (
                "Tổng dòng trống (Blank)",
                report.statistics.total_blank_lines,
            ),
            (
                "Tổng dòng tài liệu (Documentation)",
                report.statistics.total_documentation_lines,
            ),
            (
                "Tệp nguồn được nhận diện",
                report.statistics.total_recognized_source_files,
            ),
            (
                "Tệp không hỗ trợ / Bỏ qua",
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

    // 2. Thống kê ngôn ngữ
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Ngôn ngữ").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Ngôn ngữ", false, 24.0),
            ("Phân loại", false, 16.0),
            ("Số tệp", true, 12.0),
            ("Code", true, 14.0),
            ("Chú thích", true, 14.0),
            ("Dòng trống", true, 14.0),
            ("Tổng dòng", true, 16.0),
            ("Tỷ lệ (%)", true, 12.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num {
                &header_num_fmt
            } else {
                &header_fmt
            };
            ws.write_string_with_format(0, col as u16, *title, fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        let line_values: Vec<usize> = report.languages.iter().map(|l| l.total_lines).collect();
        let total_line_sum: usize = line_values.iter().sum();
        let pct_source: Vec<usize> = if total_line_sum > 0 {
            line_values
        } else {
            report.languages.iter().map(|l| l.files).collect()
        };
        let percentages = compute_normalized_percentages(&pct_source);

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
            ws.write_number_with_format(
                row,
                7,
                percentages.get(idx).copied().unwrap_or(0.0),
                &pct_fmt,
            )
            .map_err(|e| e.to_string())?;
        }
    }

    // 3. Thống kê thư mục
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Thư mục").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Đường dẫn thư mục", false, 48.0),
            ("Số tệp", true, 12.0),
            ("Dòng Code", true, 14.0),
            ("Dòng chú thích", true, 14.0),
            ("Dòng trống", true, 14.0),
            ("Tổng dòng", true, 16.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num {
                &header_num_fmt
            } else {
                &header_fmt
            };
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

    // 4. Chi tiết từng tệp
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Chi tiết tệp").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Tên tệp", false, 28.0),
            ("Đường dẫn tương đối", false, 52.0),
            ("Ngôn ngữ", false, 18.0),
            ("Phân loại", false, 16.0),
            ("Trạng thái", false, 14.0),
            ("Dòng Code", true, 12.0),
            ("Dòng chú thích", true, 14.0),
            ("Dòng trống", true, 12.0),
            ("Tổng dòng", true, 12.0),
            ("Dung lượng (Byte)", true, 16.0),
        ];

        for (col, (title, is_num, width)) in headers.iter().enumerate() {
            let fmt = if *is_num {
                &header_num_fmt
            } else {
                &header_fmt
            };
            ws.write_string_with_format(0, col as u16, *title, fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        for (idx, file) in report.files.iter().enumerate() {
            let row = (idx + 1) as u32;
            let status_str = match file.status {
                FileScanStatus::Completed => "Hoàn tất",
                FileScanStatus::Failed => "Thất bại",
                FileScanStatus::Skipped => "Bỏ qua",
            };
            ws.write_string_with_format(row, 0, &file.name, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(row, 1, &file.relative_path, &text_fmt)
                .map_err(|e| e.to_string())?;
            ws.write_string_with_format(
                row,
                2,
                file.language.as_deref().unwrap_or("Không hỗ trợ"),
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

    // 5. Lỗi quét
    {
        let ws = workbook.add_worksheet();
        ws.set_name("Lỗi quét").map_err(|e| e.to_string())?;
        ws.set_freeze_panes(1, 0).map_err(|e| e.to_string())?;

        let headers = [
            ("Đường dẫn tương đối", 48.0),
            ("Loại lỗi", 24.0),
            ("Nguyên nhân", 64.0),
        ];

        for (col, (title, width)) in headers.iter().enumerate() {
            ws.write_string_with_format(0, col as u16, *title, &header_fmt)
                .map_err(|e| e.to_string())?;
            ws.set_column_width(col as u16, *width)
                .map_err(|e| e.to_string())?;
        }

        if report.errors.is_empty() {
            ws.write_string_with_format(
                1,
                0,
                "Không ghi nhận lỗi nào trong quá trình quét.",
                &text_fmt,
            )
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
        .map_err(|e| format!("Không thể lưu tệp Excel '{}': {e}", output_path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::scan::{LanguageStats, ScanStatistics};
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
        assert_eq!(&header, b"PK");
    }
}
