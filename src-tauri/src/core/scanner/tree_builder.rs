use crate::core::scanner::selection_resolver::{classify_io_error, is_excluded_by_default};
use crate::models::config::AppConfig;
use crate::models::tree::{FileTreeNode, NodeKind};
use crate::utils::path_guard::{is_hidden_entry, is_symlink_or_reparse, normalize_relative_path};
use std::fs;
use std::path::Path;

const INITIAL_EAGER_DEPTH: usize = 2;
const MAX_EAGER_NODES: usize = 1500;

pub fn build_project_tree(
    canonical_root: &Path,
    project_name: &str,
    config: &AppConfig,
) -> Result<(FileTreeNode, usize), String> {
    let mut node_budget = MAX_EAGER_NODES;
    let mut total_loaded = 1usize;

    let children = read_directory_children_internal(
        canonical_root,
        canonical_root,
        "",
        config,
        0,
        INITIAL_EAGER_DEPTH,
        &mut node_budget,
        &mut total_loaded,
    )?;

    let root = FileTreeNode {
        id: "__root__".to_string(),
        name: project_name.to_string(),
        relative_path: String::new(),
        kind: NodeKind::Directory,
        size_bytes: 0,
        extension: None,
        is_hidden: false,
        is_symlink: false,
        default_selected: true,
        has_children: !children.is_empty(),
        children_loaded: true,
        children,
        access_error: None,
    };

    Ok((root, total_loaded))
}

pub fn load_directory_children(
    canonical_root: &Path,
    relative_path: &str,
    config: &AppConfig,
) -> Result<Vec<FileTreeNode>, String> {
    let root_canon = fs::canonicalize(canonical_root)
        .unwrap_or_else(|_| canonical_root.to_path_buf());
    let norm = normalize_relative_path(relative_path);
    let target_dir = if norm.is_empty() {
        root_canon.clone()
    } else {
        let joined = root_canon.join(&norm);
        // Prevent path traversal outside canonical_root
        let canon = fs::canonicalize(&joined)
            .map_err(|e| format!("Không thể phân giải thư mục '{norm}': {e}"))?;
        if !canon.starts_with(&root_canon) && !config.scan_options.follow_symlinks {
            return Err(format!("Thư mục '{norm}' trỏ ra ngoài thư mục gốc dự án."));
        }
        joined
    };

    let mut budget = 1000usize;
    let mut loaded = 0usize;
    // Load 1 level eagerly (depth 0 -> loads immediate children)
    read_directory_children_internal(
        &root_canon,
        &target_dir,
        &norm,
        config,
        0,
        1,
        &mut budget,
        &mut loaded,
    )
}

#[allow(clippy::too_many_arguments)]
fn read_directory_children_internal(
    canonical_root: &Path,
    dir_abs: &Path,
    dir_rel: &str,
    config: &AppConfig,
    current_depth: usize,
    max_depth: usize,
    node_budget: &mut usize,
    total_loaded: &mut usize,
) -> Result<Vec<FileTreeNode>, String> {
    let entries = fs::read_dir(dir_abs).map_err(|e| format!("Không thể đọc thư mục: {e}"))?;

    let mut nodes: Vec<FileTreeNode> = Vec::new();

    for entry_res in entries {
        let entry = match entry_res {
            Ok(e) => e,
            Err(_) => continue,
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
                nodes.push(FileTreeNode {
                    id: rel_path.clone(),
                    name,
                    relative_path: rel_path,
                    kind: NodeKind::File,
                    size_bytes: 0,
                    extension: None,
                    is_hidden: false,
                    is_symlink: false,
                    default_selected: false,
                    has_children: false,
                    children_loaded: true,
                    children: Vec::new(),
                    access_error: Some(format!("{}: {}", classify_io_error(&err), err)),
                });
                *total_loaded += 1;
                continue;
            }
        };

        let is_hidden = is_hidden_entry(&name, &sym_meta);
        if config.scan_options.ignore_hidden_files && is_hidden {
            continue;
        }

        let is_symlink = is_symlink_or_reparse(&sym_meta);
        let (is_dir, size_bytes, access_error) = if is_symlink {
            if !config.scan_options.follow_symlinks {
                (sym_meta.is_dir(), sym_meta.len(), None)
            } else {
                match fs::metadata(&entry_path) {
                    Ok(m) => (m.is_dir(), m.len(), None),
                    Err(err) => (false, 0, Some(format!("Lỗi liên kết tượng trưng: {err}"))),
                }
            }
        } else {
            (sym_meta.is_dir(), sym_meta.len(), None)
        };

        let is_excluded_dir = is_dir
            && is_excluded_by_default(
                &name,
                &config.exclude_directories,
                &config.include_directories,
            );

        if is_dir {
            let mut has_children = false;
            let children_loaded;
            let mut children = Vec::new();
            let mut dir_error = access_error;

            if is_symlink && !config.scan_options.follow_symlinks {
                // Keep visible as a read-only node without traversing symlink target
                has_children = false;
                children_loaded = true;
            } else if current_depth + 1 < max_depth && *node_budget > 0 && !is_excluded_dir {
                match read_directory_children_internal(
                    canonical_root,
                    &entry_path,
                    &rel_path,
                    config,
                    current_depth + 1,
                    max_depth,
                    node_budget,
                    total_loaded,
                ) {
                    Ok(sub) => {
                        has_children = !sub.is_empty();
                        children = sub;
                        children_loaded = true;
                    }
                    Err(err) => {
                        dir_error = Some(err);
                        children_loaded = true;
                    }
                }
            } else {
                // Peek just 1 entry to determine `has_children` lazily
                match fs::read_dir(&entry_path) {
                    Ok(mut rd) => {
                        has_children = rd.next().is_some();
                        children_loaded = !has_children;
                    }
                    Err(err) => {
                        dir_error = Some(format!("{}: {}", classify_io_error(&err), err));
                        children_loaded = true;
                    }
                }
            }

            if *node_budget > 0 {
                *node_budget -= 1;
            }
            *total_loaded += 1;

            nodes.push(FileTreeNode {
                id: rel_path.clone(),
                name,
                relative_path: rel_path,
                kind: NodeKind::Directory,
                size_bytes: 0,
                extension: None,
                is_hidden,
                is_symlink,
                default_selected: !is_excluded_dir,
                has_children,
                children_loaded,
                children,
                access_error: dir_error,
            });
        } else {
            let extension = entry_path
                .extension()
                .map(|e| e.to_string_lossy().to_ascii_lowercase());

            if *node_budget > 0 {
                *node_budget -= 1;
            }
            *total_loaded += 1;

            nodes.push(FileTreeNode {
                id: rel_path.clone(),
                name,
                relative_path: rel_path,
                kind: NodeKind::File,
                size_bytes,
                extension,
                is_hidden,
                is_symlink,
                default_selected: true,
                has_children: false,
                children_loaded: true,
                children: Vec::new(),
                access_error,
            });
        }
    }

    // Directories first, then files; case-insensitive alphabetical within each group
    nodes.sort_by(|a, b| match (a.kind, b.kind) {
        (NodeKind::Directory, NodeKind::File) => std::cmp::Ordering::Less,
        (NodeKind::File, NodeKind::Directory) => std::cmp::Ordering::Greater,
        _ => a
            .name
            .to_ascii_lowercase()
            .cmp(&b.name.to_ascii_lowercase())
            .then_with(|| a.name.cmp(&b.name)),
    });

    Ok(nodes)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::File;

    #[test]
    fn builds_nested_tree_and_lazy_loads_deep_folders() {
        let dir = tempfile::tempdir().unwrap();
        fs::create_dir_all(dir.path().join("src/features/auth")).unwrap();
        fs::create_dir_all(dir.path().join("node_modules/pkg")).unwrap();
        File::create(dir.path().join("src/main.ts")).unwrap();
        File::create(dir.path().join("src/features/auth/service.ts")).unwrap();
        File::create(dir.path().join("node_modules/pkg/index.js")).unwrap();

        let config = AppConfig::default();
        let (root, _) = build_project_tree(dir.path(), "demo", &config).unwrap();

        let node_modules = root.children.iter().find(|c| c.name == "node_modules").unwrap();
        assert!(!node_modules.default_selected);
        assert!(node_modules.has_children);
        assert!(!node_modules.children_loaded);

        let src = root.children.iter().find(|c| c.name == "src").unwrap();
        assert!(src.default_selected);
        assert!(src.children_loaded);

        let deep = load_directory_children(dir.path(), "src/features/auth", &config).unwrap();
        assert_eq!(deep.len(), 1);
        assert_eq!(deep[0].name, "service.ts");
    }
}
