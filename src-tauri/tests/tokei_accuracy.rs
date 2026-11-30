use scana_lib::core::analyzer::line_counter::analyze_file;
use scana_lib::core::scanner::selection_resolver::collect_selected_files;
use scana_lib::core::statistics::aggregator::StatisticsAggregator;
use scana_lib::models::config::AppConfig;
use scana_lib::models::scan::{LanguageCategory, ScanStatus};
use scana_lib::models::tree::SelectionRulesPayload;
use std::collections::HashMap;
use std::fs::{self, File};
use std::io::Write;
use tokei::{Config as TokeiConfig, LanguageType, Languages};

#[test]
fn integration_matches_tokei_statistics_on_real_multilang_project() {
    let dir = tempfile::Builder::new()
        .prefix("scana_integ_")
        .tempdir_in("D:\\")
        .or_else(|_| tempfile::tempdir())
        .unwrap();
    let root = dir.path();

    fs::create_dir_all(root.join("src/api")).unwrap();
    fs::create_dir_all(root.join("node_modules/ignored_pkg")).unwrap();
    fs::create_dir_all(root.join("docs")).unwrap();

    // Rust file
    {
        let mut f = File::create(root.join("src/main.rs")).unwrap();
        writeln!(
            f,
            "// Entry point\nfn main() {{\n    println!(\"hello\");\n}}\n"
        )
        .unwrap();
    }

    // TypeScript file
    {
        let mut f = File::create(root.join("src/api/client.ts")).unwrap();
        writeln!(
            f,
            "/* API client */\nexport function ping(): string {{\n  return 'pong';\n}}\n"
        )
        .unwrap();
    }

    // Python file
    {
        let mut f = File::create(root.join("src/worker.py")).unwrap();
        writeln!(f, "# Worker\ndef run():\n    return 42\n").unwrap();
    }

    // JSON config
    {
        let mut f = File::create(root.join("package.json")).unwrap();
        writeln!(
            f,
            "{{\n  \"name\": \"sample\",\n  \"version\": \"1.0.0\"\n}}"
        )
        .unwrap();
    }

    // Markdown documentation (must NOT inflate executable code lines)
    {
        let mut f = File::create(root.join("docs/README.md")).unwrap();
        writeln!(f, "# Sample\n\nDocumentation text.\n").unwrap();
    }

    // Binary / non-source (must be skipped)
    {
        let mut f = File::create(root.join("src/logo.png")).unwrap();
        f.write_all(&[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])
            .unwrap();
    }

    // Excluded by default
    {
        let mut f = File::create(root.join("node_modules/ignored_pkg/index.js")).unwrap();
        writeln!(f, "module.exports = {{}};").unwrap();
    }

    let cfg = AppConfig::default();
    let rules = SelectionRulesPayload {
        root_selected: true,
        overrides: HashMap::new(),
        default_exclude_directories: cfg.exclude_directories.clone(),
        default_include_directories: cfg.include_directories.clone(),
    };

    let collected = collect_selected_files(root, &rules, &cfg);
    let mut agg = StatisticsAggregator::new(collected.files.len(), collected.errors);
    for entry in &collected.files {
        agg.ingest(analyze_file(entry, &cfg));
    }

    let report = agg.into_report(
        "integ-1".into(),
        "sample".into(),
        root.to_string_lossy().to_string(),
        ScanStatus::Completed,
        "2026-11-30T00:00:00Z".into(),
        Some("2026-11-30T00:00:01Z".into()),
        100,
        rules,
    );

    // Run Tokei directly on `src` and `package.json` to compare exact language counts
    let mut tokei_langs = Languages::new();
    let paths = [root.join("src"), root.join("package.json")];
    tokei_langs.get_statistics(&paths, &[], &TokeiConfig::default());

    for (tokei_type, expected_name) in [
        (LanguageType::Rust, "Rust"),
        (LanguageType::TypeScript, "TypeScript"),
        (LanguageType::Python, "Python"),
        (LanguageType::Json, "JSON"),
    ] {
        let tk = &tokei_langs[&tokei_type];
        let tk_sum = tk.summarise();
        let scana_lang = report
            .languages
            .iter()
            .find(|l| l.language == expected_name)
            .unwrap_or_else(|| panic!("Missing {expected_name} in Scana report"));

        assert_eq!(
            scana_lang.code_lines, tk_sum.code,
            "{expected_name} code mismatch"
        );
        assert_eq!(
            scana_lang.comment_lines, tk_sum.comments,
            "{expected_name} comments mismatch"
        );
        assert_eq!(
            scana_lang.blank_lines, tk_sum.blanks,
            "{expected_name} blanks mismatch"
        );
    }

    // Verify Markdown was categorized as Documentation and excluded from executable code lines
    let md_lang = report
        .languages
        .iter()
        .find(|l| l.language == "Markdown")
        .unwrap();
    assert_eq!(md_lang.category, LanguageCategory::Documentation);
    assert_eq!(md_lang.code_lines, 0);

    // Verify PNG was skipped & node_modules was excluded
    assert_eq!(report.statistics.skipped_files, 1);
    assert!(report.languages.iter().all(|l| l.language != "JavaScript"));
}
