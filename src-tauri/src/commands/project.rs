use crate::commands::AppState;
use crate::core::scanner::tree_builder::{build_project_tree, load_directory_children};
use crate::models::tree::{FileTreeNode, ProjectTreePayload, ProjectValidationResult};
use crate::utils::path_guard::validate_project_root;
use tauri::State;

#[tauri::command]
pub fn validate_project_path(path: String) -> ProjectValidationResult {
    match validate_project_root(&path) {
        Ok(validated) => ProjectValidationResult {
            valid: true,
            normalized_path: validated.display_path,
            canonical_path: validated.canonical.to_string_lossy().to_string(),
            project_name: validated.project_name,
            error_message: None,
        },
        Err(err) => ProjectValidationResult {
            valid: false,
            normalized_path: path,
            canonical_path: String::new(),
            project_name: String::new(),
            error_message: Some(err.to_string()),
        },
    }
}

#[tauri::command]
pub fn load_project_tree(
    path: String,
    state: State<'_, AppState>,
) -> Result<ProjectTreePayload, String> {
    let validated = validate_project_root(&path).map_err(|e| e.to_string())?;
    let config = state.config_store.get();
    let (root, initial_node_count) =
        build_project_tree(&validated.canonical, &validated.project_name, &config)?;

    Ok(ProjectTreePayload {
        validation: ProjectValidationResult {
            valid: true,
            normalized_path: validated.display_path,
            canonical_path: validated.canonical.to_string_lossy().to_string(),
            project_name: validated.project_name,
            error_message: None,
        },
        root,
        initial_node_count,
    })
}

#[tauri::command]
pub fn load_directory_children_cmd(
    root_path: String,
    relative_path: String,
    state: State<'_, AppState>,
) -> Result<Vec<FileTreeNode>, String> {
    let validated = validate_project_root(&root_path).map_err(|e| e.to_string())?;
    let config = state.config_store.get();
    load_directory_children(&validated.canonical, &relative_path, &config)
}
