use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum NodeKind {
    File,
    Directory,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileTreeNode {
    pub id: String,
    pub name: String,
    pub relative_path: String,
    pub kind: NodeKind,
    pub size_bytes: u64,
    pub extension: Option<String>,
    pub is_hidden: bool,
    pub is_symlink: bool,
    pub default_selected: bool,
    pub has_children: bool,
    pub children_loaded: bool,
    pub children: Vec<FileTreeNode>,
    pub access_error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectValidationResult {
    pub valid: bool,
    pub normalized_path: String,
    pub canonical_path: String,
    pub project_name: String,
    pub error_message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectTreePayload {
    pub validation: ProjectValidationResult,
    pub root: FileTreeNode,
    pub initial_node_count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SelectionRulesPayload {
    pub root_selected: bool,
    pub overrides: HashMap<String, bool>,
    pub default_exclude_directories: Vec<String>,
    pub default_include_directories: Vec<String>,
}
