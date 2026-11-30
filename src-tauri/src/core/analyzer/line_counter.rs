use crate::core::analyzer::language::detect_language;
use crate::core::scanner::selection_resolver::{classify_io_error, SelectedFileEntry};
use crate::models::config::AppConfig;
use crate::models::scan::{FileScanResult, FileScanStatus, LanguageCategory};
use crate::utils::binary::{is_binary_content, is_known_non_source_extension};
use std::fs;
use tokei::Config as TokeiConfig;

pub fn analyze_file(entry: &SelectedFileEntry, config: &AppConfig) -> FileScanResult {
    let ext_lower = entry
        .absolute_path
        .extension()
        .map(|e| e.to_string_lossy().to_ascii_lowercase());

    // 1. Check current file accessibility & size via metadata
    let meta = match fs::metadata(&entry.absolute_path) {
        Ok(m) => m,
        Err(err) => {
            return FileScanResult {
                name: entry.name.clone(),
                relative_path: entry.relative_path.clone(),
                parent_dir: entry.parent_dir.clone(),
                language: None,
                category: LanguageCategory::Unsupported,
                status: FileScanStatus::Failed,
                size_bytes: entry.size_bytes,
                code_lines: 0,
                comment_lines: 0,
                blank_lines: 0,
                total_lines: 0,
                error_type: Some(classify_io_error(&err)),
                error_message: Some(err.to_string()),
            };
        }
    };

    let size_bytes = meta.len();
    let max_bytes = config
        .scan_options
        .max_file_size_mb
        .saturating_mul(1024 * 1024);
    if max_bytes > 0 && size_bytes > max_bytes {
        return FileScanResult {
            name: entry.name.clone(),
            relative_path: entry.relative_path.clone(),
            parent_dir: entry.parent_dir.clone(),
            language: None,
            category: LanguageCategory::Unsupported,
            status: FileScanStatus::Skipped,
            size_bytes,
            code_lines: 0,
            comment_lines: 0,
            blank_lines: 0,
            total_lines: 0,
            error_type: Some("FileTooLarge".to_string()),
            error_message: Some(format!(
                "Đã bỏ qua: dung lượng tệp ({:.2} MB) vượt quá giới hạn ({} MB).",
                size_bytes as f64 / (1024.0 * 1024.0),
                config.scan_options.max_file_size_mb
            )),
        };
    }

    // 2. Apply extension include/exclude rules
    if let Some(ref ext) = ext_lower {
        if config
            .exclude_extensions
            .iter()
            .any(|e| e.trim().trim_start_matches('.').eq_ignore_ascii_case(ext))
        {
            return skipped_result(
                entry,
                size_bytes,
                "ExcludedExtension",
                format!("Đã bỏ qua: phần mở rộng '.{ext}' nằm trong danh sách loại trừ."),
            );
        }
        if !config.include_extensions.is_empty()
            && !config
                .include_extensions
                .iter()
                .any(|e| e.trim().trim_start_matches('.').eq_ignore_ascii_case(ext))
        {
            return skipped_result(
                entry,
                size_bytes,
                "NotInIncludedExtensions",
                format!("Đã bỏ qua: phần mở rộng '.{ext}' không nằm trong danh sách cho phép."),
            );
        }
    } else if !config.include_extensions.is_empty() {
        return skipped_result(
            entry,
            size_bytes,
            "NotInIncludedExtensions",
            "Đã bỏ qua: tệp không có phần mở rộng trong khi bộ lọc phần mở rộng đang bật.".to_string(),
        );
    }

    // 3. Reject known non-source formats (Word, PDF, images, video, archives, binaries)
    if let Some(ref ext) = ext_lower {
        if is_known_non_source_extension(ext) {
            return skipped_result(
                entry,
                size_bytes,
                "UnsupportedBinaryOrMedia",
                format!("Định dạng tệp không phải mã nguồn (.{ext})."),
            );
        }
    }

    if config.scan_options.ignore_binary_files {
        match is_binary_content(&entry.absolute_path) {
            Ok(true) => {
                return skipped_result(
                    entry,
                    size_bytes,
                    "BinaryFile",
                    "Phát hiện tệp nhị phân (chứa byte NUL trong nội dung).".to_string(),
                );
            }
            Ok(false) => {}
            Err(err) => {
                return FileScanResult {
                    name: entry.name.clone(),
                    relative_path: entry.relative_path.clone(),
                    parent_dir: entry.parent_dir.clone(),
                    language: None,
                    category: LanguageCategory::Unsupported,
                    status: FileScanStatus::Failed,
                    size_bytes,
                    code_lines: 0,
                    comment_lines: 0,
                    blank_lines: 0,
                    total_lines: 0,
                    error_type: Some(classify_io_error(&err)),
                    error_message: Some(err.to_string()),
                };
            }
        }
    }

    // 4. Detect language via Tokei
    let Some(detected) = detect_language(&entry.absolute_path) else {
        return skipped_result(
            entry,
            size_bytes,
            "UnrecognizedLanguage",
            "Không nhận diện được ngôn ngữ; không tính vào thống kê mã nguồn.".to_string(),
        );
    };

    // 5. Parse using Tokei's state machine (never keeps source text after parse returns)
    let tokei_cfg = TokeiConfig::default();
    match detected
        .language_type
        .parse(entry.absolute_path.clone(), &tokei_cfg)
    {
        Ok(report) => {
            // For Documentation (e.g., Markdown), do NOT merge fenced code blocks into executable code lines.
            // For SourceCode & Configuration (e.g., HTML/Vue/Svelte), summarise embedded script/style blobs.
            let (code_lines, comment_lines, blank_lines, total_lines) =
                if detected.category == LanguageCategory::Documentation {
                    let s = &report.stats;
                    // Include any embedded fenced lines into comment/doc lines rather than executable code
                    let mut doc_comments = s.comments;
                    let mut doc_blanks = s.blanks;
                    let mut doc_other = s.code;
                    for blob in s.blobs.values() {
                        let b = blob.summarise();
                        doc_other += b.code + b.comments;
                        doc_blanks += b.blanks;
                    }
                    let total = doc_comments + doc_blanks + doc_other;
                    // Keep `code_lines = 0` for Documentation so Markdown never inflates executable code metrics.
                    doc_comments += doc_other;
                    (0, doc_comments, doc_blanks, total)
                } else {
                    let summarised = report.stats.summarise();
                    (
                        summarised.code,
                        summarised.comments,
                        summarised.blanks,
                        summarised.lines(),
                    )
                };

            FileScanResult {
                name: entry.name.clone(),
                relative_path: entry.relative_path.clone(),
                parent_dir: entry.parent_dir.clone(),
                language: Some(detected.display_name),
                category: detected.category,
                status: FileScanStatus::Completed,
                size_bytes,
                code_lines,
                comment_lines,
                blank_lines,
                total_lines,
                error_type: None,
                error_message: None,
            }
        }
        Err((err, _)) => FileScanResult {
            name: entry.name.clone(),
            relative_path: entry.relative_path.clone(),
            parent_dir: entry.parent_dir.clone(),
            language: Some(detected.display_name),
            category: detected.category,
            status: FileScanStatus::Failed,
            size_bytes,
            code_lines: 0,
            comment_lines: 0,
            blank_lines: 0,
            total_lines: 0,
            error_type: Some(classify_io_error(&err)),
            error_message: Some(err.to_string()),
        },
    }
}

fn skipped_result(
    entry: &SelectedFileEntry,
    size_bytes: u64,
    error_type: &str,
    message: String,
) -> FileScanResult {
    FileScanResult {
        name: entry.name.clone(),
        relative_path: entry.relative_path.clone(),
        parent_dir: entry.parent_dir.clone(),
        language: None,
        category: LanguageCategory::Unsupported,
        status: FileScanStatus::Skipped,
        size_bytes,
        code_lines: 0,
        comment_lines: 0,
        blank_lines: 0,
        total_lines: 0,
        error_type: Some(error_type.to_string()),
        error_message: Some(message),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::File;
    use std::io::Write;

    fn entry_for(root: &std::path::Path, rel: &str) -> SelectedFileEntry {
        let abs = root.join(rel);
        let name = abs.file_name().unwrap().to_string_lossy().to_string();
        let parent_dir = std::path::Path::new(rel)
            .parent()
            .map(|p| p.to_string_lossy().replace('\\', "/"))
            .unwrap_or_default();
        let size_bytes = fs::metadata(&abs).map(|m| m.len()).unwrap_or(0);
        SelectedFileEntry {
            name,
            relative_path: rel.replace('\\', "/"),
            parent_dir,
            absolute_path: abs,
            size_bytes,
        }
    }

    #[test]
    fn counts_rust_with_comments_blanks_unicode_and_no_trailing_newline() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("sample.rs");
        let mut f = File::create(&path).unwrap();
        // 2 comments, 1 blank, 3 code (no trailing newline)
        write!(
            f,
            "// Xin chào Rust\n/* multi\n   line */\n\nfn main() {{\n    let s = \"// not comment\"; // inline\n}}"
        )
        .unwrap();

        let res = analyze_file(&entry_for(dir.path(), "sample.rs"), &AppConfig::default());
        assert_eq!(res.status, FileScanStatus::Completed);
        assert_eq!(res.language.as_deref(), Some("Rust"));
        assert_eq!(res.code_lines, 3);
        assert_eq!(res.comment_lines, 3);
        assert_eq!(res.blank_lines, 1);
        assert_eq!(res.total_lines, 7);
    }

    #[test]
    fn handles_empty_file_and_markdown_documentation() {
        let dir = tempfile::tempdir().unwrap();
        File::create(dir.path().join("empty.ts")).unwrap();
        let mut md = File::create(dir.path().join("README.md")).unwrap();
        writeln!(md, "# Title\n\nSome docs\n```ts\nconst x = 1;\n```").unwrap();

        let cfg = AppConfig::default();
        let empty_res = analyze_file(&entry_for(dir.path(), "empty.ts"), &cfg);
        assert_eq!(empty_res.status, FileScanStatus::Completed);
        assert_eq!(empty_res.total_lines, 0);

        let md_res = analyze_file(&entry_for(dir.path(), "README.md"), &cfg);
        assert_eq!(md_res.status, FileScanStatus::Completed);
        assert_eq!(md_res.category, LanguageCategory::Documentation);
        assert_eq!(md_res.code_lines, 0);
        assert!(md_res.total_lines >= 5);
    }

    #[test]
    fn skips_pdf_docx_images_and_binary_files_and_reports_missing_file() {
        let dir = tempfile::tempdir().unwrap();
        File::create(dir.path().join("doc.pdf")).unwrap();
        File::create(dir.path().join("spec.docx")).unwrap();
        File::create(dir.path().join("logo.png")).unwrap();
        let mut bin = File::create(dir.path().join("weird.unknown")).unwrap();
        bin.write_all(b"\x00\x01\x02\x03").unwrap();

        let cfg = AppConfig::default();
        assert_eq!(
            analyze_file(&entry_for(dir.path(), "doc.pdf"), &cfg).status,
            FileScanStatus::Skipped
        );
        assert_eq!(
            analyze_file(&entry_for(dir.path(), "spec.docx"), &cfg).status,
            FileScanStatus::Skipped
        );
        assert_eq!(
            analyze_file(&entry_for(dir.path(), "logo.png"), &cfg).status,
            FileScanStatus::Skipped
        );
        assert_eq!(
            analyze_file(&entry_for(dir.path(), "weird.unknown"), &cfg).status,
            FileScanStatus::Skipped
        );

        let missing = analyze_file(&entry_for(dir.path(), "ghost.rs"), &cfg);
        assert_eq!(missing.status, FileScanStatus::Failed);
        assert_eq!(missing.error_type.as_deref(), Some("NotFound"));
    }
}
