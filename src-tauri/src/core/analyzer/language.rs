use crate::models::scan::LanguageCategory;
use std::path::Path;
use tokei::{Config as TokeiConfig, LanguageType};

#[derive(Debug, Clone)]
pub struct DetectedLanguage {
    pub language_type: LanguageType,
    pub display_name: String,
    pub category: LanguageCategory,
}

pub fn detect_language(path: &Path) -> Option<DetectedLanguage> {
    let config = TokeiConfig::default();
    let lang = LanguageType::from_path(path, &config)?;
    Some(DetectedLanguage {
        language_type: lang,
        display_name: lang.name().to_string(),
        category: categorize_language(lang),
    })
}

pub fn categorize_language(lang: LanguageType) -> LanguageCategory {
    match lang {
        LanguageType::Markdown
        | LanguageType::ReStructuredText
        | LanguageType::AsciiDoc
        | LanguageType::Org
        | LanguageType::Tex
        | LanguageType::Text => LanguageCategory::Documentation,

        LanguageType::Json
        | LanguageType::Yaml
        | LanguageType::Toml
        | LanguageType::Xml
        | LanguageType::Ini
        | LanguageType::CMake
        | LanguageType::Dockerfile
        | LanguageType::Makefile
        | LanguageType::Autoconf
        | LanguageType::Automake
        | LanguageType::Hcl
        | LanguageType::Nix
        | LanguageType::NuGetConfig
        | LanguageType::XcodeConfig
        | LanguageType::ForgeConfig => LanguageCategory::Configuration,

        _ => LanguageCategory::SourceCode,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::File;
    use std::io::Write;

    #[test]
    fn detects_multiple_languages_and_categories() {
        let dir = tempfile::tempdir().unwrap();
        let cases = [
            ("Main.java", "Java", LanguageCategory::SourceCode),
            ("App.kt", "Kotlin", LanguageCategory::SourceCode),
            ("main.dart", "Dart", LanguageCategory::SourceCode),
            ("index.js", "JavaScript", LanguageCategory::SourceCode),
            ("service.ts", "TypeScript", LanguageCategory::SourceCode),
            ("Widget.jsx", "JSX", LanguageCategory::SourceCode),
            ("Widget.tsx", "TSX", LanguageCategory::SourceCode),
            ("script.py", "Python", LanguageCategory::SourceCode),
            ("main.c", "C", LanguageCategory::SourceCode),
            ("main.cpp", "C++", LanguageCategory::SourceCode),
            ("Program.cs", "C#", LanguageCategory::SourceCode),
            ("main.go", "Go", LanguageCategory::SourceCode),
            ("lib.rs", "Rust", LanguageCategory::SourceCode),
            ("index.php", "PHP", LanguageCategory::SourceCode),
            ("app.rb", "Ruby", LanguageCategory::SourceCode),
            ("App.swift", "Swift", LanguageCategory::SourceCode),
            ("index.html", "HTML", LanguageCategory::SourceCode),
            ("styles.css", "CSS", LanguageCategory::SourceCode),
            ("theme.scss", "Sass", LanguageCategory::SourceCode),
            ("query.sql", "SQL", LanguageCategory::SourceCode),
            ("run.sh", "Shell", LanguageCategory::SourceCode),
            ("build.ps1", "PowerShell", LanguageCategory::SourceCode),
            ("package.json", "JSON", LanguageCategory::Configuration),
            ("config.yaml", "YAML", LanguageCategory::Configuration),
            ("pom.xml", "XML", LanguageCategory::Configuration),
            ("Dockerfile", "Dockerfile", LanguageCategory::Configuration),
            ("README.md", "Markdown", LanguageCategory::Documentation),
        ];

        for (file_name, expected_name, expected_cat) in cases {
            let p = dir.path().join(file_name);
            let mut f = File::create(&p).unwrap();
            writeln!(f, "// sample").unwrap();
            let detected = detect_language(&p)
                .unwrap_or_else(|| panic!("expected language detection for {file_name}"));
            assert_eq!(detected.display_name, expected_name, "for {file_name}");
            assert_eq!(detected.category, expected_cat, "for {file_name}");
        }
    }
}
