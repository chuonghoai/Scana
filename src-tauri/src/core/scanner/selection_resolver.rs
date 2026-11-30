use crate::models::config::AppConfig;
use crate::models::scan::ScanErrorEntry;
use crate::models::tree::SelectionRulesPayload;
use crate::utils::path_guard::{
    is_c_drive_path, is_hidden_entry, is_symlink_or_reparse, normalize_relative_path,
};
use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone)]
pub struct SelectedFileEntry {
    pub name: String,
    pub relative_path: String,
    pub parent_dir: String,
    pub absolute_path: PathBuf,
    pub size_bytes: u64,
}

#[derive(Debug, Default)]
pub struct CollectedFiles {
    pub files: Vec<SelectedFileEntry>,
    pub errors: Vec<ScanErrorEntry>,
}

/// Evaluates whether a folder name matches the configured exclude list (case-insensitive on Windows),
/// unless explicitly listed in `include_directories`.
pub fn is_excluded_by_default(
    segment_name: &str,
    exclude_dirs: &[String],
    include_dirs: &[String],
) -> bool {
    let lower = segment_name.to_ascii_lowercase();
    if include_dirs
        .iter()
        .any(|inc| inc.trim().eq_ignore_ascii_case(&lower))
    {
        return false;
    }
    exclude_dirs
        .iter()
        .any(|exc| exc.trim().eq_ignore_ascii_case(&lower))
}

/// Computes the effective selection state for a node at `relative_path`,
/// matching the frontend SelectionEngine rules deterministically:
/// 1. Walk ancestors from root ("") down to `relative_path`.
/// 2. The deepest explicit override in `rules.overrides` determines the base inherited state.
/// 3. If no override applies to a path segment, an excluded directory defaults to `false`.
pub fn is_path_selected(relative_path: &str, rules: &SelectionRulesPayload) -> bool {
    let norm = normalize_relative_path(relative_path);
    if norm.is_empty() {
        return rules
            .overrides
            .get("")
            .copied()
            .unwrap_or(rules.root_selected);
    }

    // Build normalized lookup map once per check? Caller can also pass normalized keys,
    // and frontend always sends forward-slash normalized keys.
    let mut state = rules
        .overrides
        .get("")
        .copied()
        .unwrap_or(rules.root_selected);
    let mut current = String::new();
    let mut overridden_at_or_above = rules.overrides.contains_key("");

    for segment in norm.split('/') {
        if !current.is_empty() {
            current.push('/');
        }
        current.push_str(segment);

        if let Some(&explicit) = rules.overrides.get(&current) {
            state = explicit;
            overridden_at_or_above = true;
        } else if !overridden_at_or_above
            && is_excluded_by_default(
                segment,
                &rules.default_exclude_directories,
                &rules.default_include_directories,
            )
        {
            state = false;
        } else if overridden_at_or_above {
            // Inherit parent's explicit override
        } else {
            // No override above and not excluded -> inherit `state` unless a parent was excluded
        }
    }

    state
}

/// Checks if a directory *could* contain any explicitly selected descendant even when
/// the directory itself currently evaluates to `false`.
fn directory_has_selected_descendant_override(
    dir_rel_path: &str,
    overrides: &HashMap<String, bool>,
) -> bool {
    let prefix = if dir_rel_path.is_empty() {
        String::new()
    } else {
        format!("{dir_rel_path}/")
    };
    overrides.iter().any(|(path, &selected)| {
        selected && (prefix.is_empty() || path == dir_rel_path || path.starts_with(&prefix))
    })
}

pub fn collect_selected_files(
    canonical_root: &Path,
    rules: &SelectionRulesPayload,
    config: &AppConfig,
) -> CollectedFiles {
    let mut result = CollectedFiles::default();
    let mut visited_dirs: HashSet<PathBuf> = HashSet::new();
    visited_dirs.insert(canonical_root.to_path_buf());

    walk_dir_recursive(
        canonical_root,
        "",
        rules,
        config,
        &mut visited_dirs,
        &mut result,
    );

    result
        .files
        .sort_by(|a, b| a.relative_path.cmp(&b.relative_path));
    result
}

fn walk_dir_recursive(
    dir_abs: &Path,
    dir_rel: &str,
    rules: &SelectionRulesPayload,
    config: &AppConfig,
    visited_dirs: &mut HashSet<PathBuf>,
    out: &mut CollectedFiles,
) {
    let read_dir = match fs::read_dir(dir_abs) {
        Ok(rd) => rd,
        Err(err) => {
            out.errors.push(ScanErrorEntry {
                relative_path: if dir_rel.is_empty() {
                    ".".to_string()
                } else {
                    dir_rel.to_string()
                },
                error_type: classify_io_error(&err),
                reason: err.to_string(),
            });
            return;
        }
    };

    for entry_res in read_dir {
        let entry = match entry_res {
            Ok(e) => e,
            Err(err) => {
                out.errors.push(ScanErrorEntry {
                    relative_path: if dir_rel.is_empty() {
                        ".".to_string()
                    } else {
                        dir_rel.to_string()
                    },
                    error_type: classify_io_error(&err),
                    reason: err.to_string(),
                });
                continue;
            }
        };

        let name = entry.file_name().to_string_lossy().to_string();
        let entry_path = entry.path();
        let rel_path = if dir_rel.is_empty() {
            name.clone()
        } else {
            format!("{dir_rel}/{name}")
        };

        let sym_meta = match fs::symlink_metadata(&entry_path) {
            Ok(m) => m,
            Err(err) => {
                out.errors.push(ScanErrorEntry {
                    relative_path: rel_path,
                    error_type: classify_io_error(&err),
                    reason: err.to_string(),
                });
                continue;
            }
        };

        if config.scan_options.ignore_hidden_files && is_hidden_entry(&name, &sym_meta) {
            continue;
        }

        let is_symlink = is_symlink_or_reparse(&sym_meta);
        if is_symlink && !config.scan_options.follow_symlinks {
            continue;
        }

        let effective_meta = if is_symlink {
            match fs::metadata(&entry_path) {
                Ok(m) => m,
                Err(err) => {
                    out.errors.push(ScanErrorEntry {
                        relative_path: rel_path,
                        error_type: classify_io_error(&err),
                        reason: format!(
                            "Liên kết tượng trưng bị hỏng hoặc không thể truy cập: {err}"
                        ),
                    });
                    continue;
                }
            }
        } else {
            sym_meta
        };

        if effective_meta.is_dir() {
            let dir_selected = is_path_selected(&rel_path, rules);
            let has_override_inside =
                directory_has_selected_descendant_override(&rel_path, &rules.overrides);
            if !dir_selected && !has_override_inside {
                continue;
            }

            if is_symlink {
                match fs::canonicalize(&entry_path) {
                    Ok(canon) => {
                        if is_c_drive_path(&canon) {
                            out.errors.push(ScanErrorEntry {
                                relative_path: rel_path,
                                error_type: "DriveCRestricted".to_string(),
                                reason:
                                    "Đã bỏ qua liên kết tượng trưng trỏ tới ổ đĩa C: bị hạn chế."
                                        .to_string(),
                            });
                            continue;
                        }
                        if !visited_dirs.insert(canon) {
                            // Loop detected: safely skip without infinite recursion
                            continue;
                        }
                    }
                    Err(err) => {
                        out.errors.push(ScanErrorEntry {
                            relative_path: rel_path,
                            error_type: classify_io_error(&err),
                            reason: err.to_string(),
                        });
                        continue;
                    }
                }
            }

            walk_dir_recursive(&entry_path, &rel_path, rules, config, visited_dirs, out);
        } else if effective_meta.is_file() {
            if is_symlink
                && let Ok(canon) = fs::canonicalize(&entry_path)
                && is_c_drive_path(&canon)
            {
                out.errors.push(ScanErrorEntry {
                    relative_path: rel_path,
                    error_type: "DriveCRestricted".to_string(),
                    reason: "Đã bỏ qua tệp liên kết tượng trưng trỏ tới ổ đĩa C: bị hạn chế."
                        .to_string(),
                });
                continue;
            }

            if !is_path_selected(&rel_path, rules) {
                continue;
            }

            out.files.push(SelectedFileEntry {
                name,
                relative_path: rel_path,
                parent_dir: dir_rel.to_string(),
                absolute_path: entry_path,
                size_bytes: effective_meta.len(),
            });
        }
    }
}

pub fn classify_io_error(err: &std::io::Error) -> String {
    use std::io::ErrorKind;
    match err.kind() {
        ErrorKind::PermissionDenied => "PermissionDenied".to_string(),
        ErrorKind::NotFound => "NotFound".to_string(),
        ErrorKind::InvalidData => "InvalidEncoding".to_string(),
        _ => {
            #[cfg(windows)]
            if matches!(err.raw_os_error(), Some(32) | Some(33)) {
                return "FileLocked".to_string();
            }
            "IoError".to_string()
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::config::{default_exclude_directories, default_include_directories};
    use std::fs::File;

    fn default_rules() -> SelectionRulesPayload {
        SelectionRulesPayload {
            root_selected: true,
            overrides: HashMap::new(),
            default_exclude_directories: default_exclude_directories(),
            default_include_directories: default_include_directories(),
        }
    }

    #[test]
    fn default_rules_exclude_node_modules_unless_overridden() {
        let mut rules = default_rules();
        assert!(is_path_selected("src/main.rs", &rules));
        assert!(!is_path_selected("node_modules/pkg/index.js", &rules));

        // Explicit user opt-in on node_modules/pkg
        rules.overrides.insert("node_modules/pkg".to_string(), true);
        assert!(is_path_selected("node_modules/pkg/index.js", &rules));
        assert!(!is_path_selected("node_modules/other/index.js", &rules));
    }

    #[test]
    fn unchecking_child_keeps_siblings_selected() {
        let mut rules = default_rules();
        rules.overrides.insert("src/secret.ts".to_string(), false);
        assert!(!is_path_selected("src/secret.ts", &rules));
        assert!(is_path_selected("src/app.ts", &rules));
    }

    #[test]
    fn collect_selected_files_respects_overrides_and_excludes() {
        let dir = tempfile::tempdir().unwrap();
        fs::create_dir_all(dir.path().join("src")).unwrap();
        fs::create_dir_all(dir.path().join("node_modules/dep")).unwrap();
        File::create(dir.path().join("src/a.rs")).unwrap();
        File::create(dir.path().join("src/b.rs")).unwrap();
        File::create(dir.path().join("node_modules/dep/x.js")).unwrap();

        let mut rules = default_rules();
        rules.overrides.insert("src/b.rs".to_string(), false);
        let config = AppConfig::default();

        let collected = collect_selected_files(dir.path(), &rules, &config);
        let paths: Vec<_> = collected
            .files
            .iter()
            .map(|f| f.relative_path.as_str())
            .collect();
        assert_eq!(paths, vec!["src/a.rs"]);
    }
}
