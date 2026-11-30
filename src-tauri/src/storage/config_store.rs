use crate::models::config::{
    default_exclude_directories, default_include_directories, AppConfig, CURRENT_CONFIG_VERSION,
};
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub struct ConfigStore {
    config_path: PathBuf,
    cached: Mutex<AppConfig>,
}

impl ConfigStore {
    pub fn new(config_dir: PathBuf) -> Result<Self, String> {
        fs::create_dir_all(&config_dir)
            .map_err(|e| format!("Không thể tạo thư mục cấu hình '{}': {e}", config_dir.display()))?;
        let config_path = config_dir.join("config.json");
        let loaded = Self::load_or_init(&config_path)?;
        Ok(Self {
            config_path,
            cached: Mutex::new(loaded),
        })
    }

    pub fn get(&self) -> AppConfig {
        self.cached.lock().map(|g| g.clone()).unwrap_or_default()
    }

    pub fn update(&self, mut next: AppConfig) -> Result<AppConfig, String> {
        validate_and_normalize_config(&mut next);
        write_atomic(&self.config_path, &next)?;
        if let Ok(mut guard) = self.cached.lock() {
            *guard = next.clone();
        }
        Ok(next)
    }

    pub fn reset(&self) -> Result<AppConfig, String> {
        let def = AppConfig::default();
        self.update(def)
    }

    fn load_or_init(path: &Path) -> Result<AppConfig, String> {
        if !path.exists() {
            let def = AppConfig::default();
            write_atomic(path, &def)?;
            return Ok(def);
        }

        let raw = match fs::read_to_string(path) {
            Ok(s) => s,
            Err(_) => {
                let def = AppConfig::default();
                let _ = write_atomic(path, &def);
                return Ok(def);
            }
        };

        match serde_json::from_str::<Value>(&raw) {
            Ok(val) => {
                let (mut cfg, migrated) = migrate_config_value(val);
                validate_and_normalize_config(&mut cfg);
                if migrated {
                    let _ = write_atomic(path, &cfg);
                }
                Ok(cfg)
            }
            Err(_) => {
                // Backup corrupted JSON before restoring defaults
                let backup = path.with_extension("json.corrupted.bak");
                let _ = fs::copy(path, backup);
                let def = AppConfig::default();
                write_atomic(path, &def)?;
                Ok(def)
            }
        }
    }
}

pub fn migrate_config_value(mut value: Value) -> (AppConfig, bool) {
    let mut migrated = false;
    let version = value.get("version").and_then(|v| v.as_u64()).unwrap_or(0) as u32;

    if version < CURRENT_CONFIG_VERSION {
        migrated = true;
        if let Some(obj) = value.as_object_mut() {
            obj.insert(
                "version".to_string(),
                Value::Number(serde_json::Number::from(CURRENT_CONFIG_VERSION)),
            );

            // Migrate legacy snake_case keys if any existed in version 0
            if let Some(legacy_inc) = obj.remove("include_directories") {
                obj.entry("includeDirectories").or_insert(legacy_inc);
            }
            if let Some(legacy_exc) = obj.remove("exclude_directories") {
                obj.entry("excludeDirectories").or_insert(legacy_exc);
            }
        }
    }

    // Merge missing fields from default config so partial JSON files still deserialize cleanly
    let default_val = serde_json::to_value(AppConfig::default()).unwrap_or(Value::Null);
    if let (Some(target), Some(defaults)) = (value.as_object_mut(), default_val.as_object()) {
        for (k, v) in defaults {
            if !target.contains_key(k) {
                target.insert(k.clone(), v.clone());
                migrated = true;
            }
        }
        if let (Some(Value::Object(scan_opts)), Some(Value::Object(def_opts))) =
            (target.get_mut("scanOptions"), defaults.get("scanOptions"))
        {
            for (k, v) in def_opts {
                if !scan_opts.contains_key(k) {
                    scan_opts.insert(k.clone(), v.clone());
                    migrated = true;
                }
            }
        }
        if let (Some(Value::Object(app)), Some(Value::Object(def_app))) =
            (target.get_mut("appearance"), defaults.get("appearance"))
        {
            for (k, v) in def_app {
                if !app.contains_key(k) {
                    app.insert(k.clone(), v.clone());
                    migrated = true;
                }
            }
        }
    }

    match serde_json::from_value::<AppConfig>(value) {
        Ok(cfg) => (cfg, migrated),
        Err(_) => (AppConfig::default(), true),
    }
}

pub fn validate_and_normalize_config(cfg: &mut AppConfig) {
    cfg.version = CURRENT_CONFIG_VERSION;
    if cfg.scan_options.max_file_size_mb == 0 {
        cfg.scan_options.max_file_size_mb = 1;
    }
    if cfg.scan_options.max_file_size_mb > 500 {
        cfg.scan_options.max_file_size_mb = 500;
    }
    cfg.include_directories = clean_string_list(&cfg.include_directories);
    cfg.exclude_directories = clean_string_list(&cfg.exclude_directories);
    if cfg.exclude_directories.is_empty() && cfg.include_directories.is_empty() {
        // Keep user's explicit empty exclude list if they intentionally cleared it;
        // do not re-inject unless completely uninitialized.
    }
    cfg.include_extensions = clean_extension_list(&cfg.include_extensions);
    cfg.exclude_extensions = clean_extension_list(&cfg.exclude_extensions);
}

fn clean_string_list(items: &[String]) -> Vec<String> {
    let mut out = Vec::new();
    for item in items {
        let trimmed = item.trim().to_string();
        if !trimmed.is_empty() && !out.iter().any(|x: &String| x.eq_ignore_ascii_case(&trimmed)) {
            out.push(trimmed);
        }
    }
    out
}

fn clean_extension_list(items: &[String]) -> Vec<String> {
    let mut out = Vec::new();
    for item in items {
        let cleaned = item.trim().trim_start_matches('.').to_ascii_lowercase();
        if !cleaned.is_empty() && !out.contains(&cleaned) {
            out.push(cleaned);
        }
    }
    out
}

fn write_atomic(path: &Path, cfg: &AppConfig) -> Result<(), String> {
    let json = serde_json::to_string_pretty(cfg)
        .map_err(|e| format!("Không thể tuần tự hóa cấu hình JSON: {e}"))?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, json)
        .map_err(|e| format!("Không thể ghi tệp cấu hình tạm '{}': {e}", tmp.display()))?;
    if path.exists() {
        let _ = fs::remove_file(path);
    }
    fs::rename(&tmp, path)
        .map_err(|e| format!("Không thể lưu tệp cấu hình '{}': {e}", path.display()))
}

#[allow(dead_code)]
pub fn default_rules_snapshot() -> (Vec<String>, Vec<String>) {
    (default_include_directories(), default_exclude_directories())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn creates_recovers_corrupted_and_migrates_config() {
        let dir = tempfile::tempdir().unwrap();
        let store = ConfigStore::new(dir.path().to_path_buf()).unwrap();
        let cfg = store.get();
        assert_eq!(cfg.version, CURRENT_CONFIG_VERSION);
        assert!(cfg.exclude_directories.iter().any(|d| d == "node_modules"));
        assert!(!cfg.scan_options.follow_symlinks);

        // Write corrupted JSON and reload
        let path = dir.path().join("config.json");
        fs::write(&path, "{ invalid json !!!").unwrap();
        let recovered = ConfigStore::new(dir.path().to_path_buf()).unwrap();
        assert_eq!(recovered.get().version, CURRENT_CONFIG_VERSION);
        assert!(dir.path().join("config.json.corrupted.bak").exists());

        // Migrate v0 partial JSON
        let legacy = serde_json::json!({
            "include_directories": ["src"],
            "exclude_directories": ["dist"],
            "scanOptions": { "followSymlinks": true }
        });
        let (migrated_cfg, did_migrate) = migrate_config_value(legacy);
        assert!(did_migrate);
        assert_eq!(migrated_cfg.version, CURRENT_CONFIG_VERSION);
        assert_eq!(migrated_cfg.include_directories, vec!["src"]);
        assert_eq!(migrated_cfg.exclude_directories, vec!["dist"]);
        assert!(migrated_cfg.scan_options.follow_symlinks);
    }
}
