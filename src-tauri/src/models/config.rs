use serde::{Deserialize, Serialize};

pub const CURRENT_CONFIG_VERSION: u32 = 1;

pub fn default_include_directories() -> Vec<String> {
    [
        "src",
        "app",
        "lib",
        "components",
        "pages",
        "services",
        "controllers",
        "models",
        "routes",
        "tests",
        "test",
        "scripts",
        "config",
        "docs",
    ]
    .into_iter()
    .map(String::from)
    .collect()
}

pub fn default_exclude_directories() -> Vec<String> {
    [
        "node_modules",
        ".git",
        ".svn",
        ".idea",
        ".vscode",
        "build",
        "dist",
        "target",
        ".dart_tool",
        ".next",
        ".nuxt",
        "coverage",
        "vendor",
        "__pycache__",
        ".venv",
        "venv",
        "bin",
        "obj",
    ]
    .into_iter()
    .map(String::from)
    .collect()
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct ScanOptions {
    pub follow_symlinks: bool,
    pub max_file_size_mb: u64,
    pub parallel_scanning: bool,
    pub ignore_hidden_files: bool,
    pub ignore_binary_files: bool,
}

impl Default for ScanOptions {
    fn default() -> Self {
        Self {
            follow_symlinks: false,
            max_file_size_mb: 10,
            parallel_scanning: true,
            ignore_hidden_files: false,
            ignore_binary_files: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum ThemeMode {
    Dark,
    Light,
    System,
}

impl Default for ThemeMode {
    fn default() -> Self {
        Self::Dark
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceConfig {
    pub theme: ThemeMode,
}

impl Default for AppearanceConfig {
    fn default() -> Self {
        Self {
            theme: ThemeMode::Dark,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AppConfig {
    pub version: u32,
    pub include_directories: Vec<String>,
    pub exclude_directories: Vec<String>,
    pub include_extensions: Vec<String>,
    pub exclude_extensions: Vec<String>,
    pub scan_options: ScanOptions,
    pub appearance: AppearanceConfig,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            version: CURRENT_CONFIG_VERSION,
            include_directories: default_include_directories(),
            exclude_directories: default_exclude_directories(),
            include_extensions: Vec::new(),
            exclude_extensions: Vec::new(),
            scan_options: ScanOptions::default(),
            appearance: AppearanceConfig::default(),
        }
    }
}
