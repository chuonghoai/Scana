use std::fs::{self, Metadata};
use std::path::{Component, Path, PathBuf, Prefix};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum PathValidationError {
    #[error("Đường dẫn dự án không được để trống.")]
    EmptyPath,
    #[error("Thư mục dự án không tồn tại: {0}")]
    NotFound(String),
    #[error("Đường dẫn đã chọn không phải là thư mục: {0}")]
    NotADirectory(String),
    #[error("Không cho phép chọn thư mục nằm trên ổ đĩa C: làm thư mục gốc ({0}).")]
    DriveCNotAllowed(String),
    #[error("Không thể truy cập thư mục '{0}': {1}")]
    Unreadable(String, String),
}

#[derive(Debug, Clone)]
pub struct ValidatedProjectRoot {
    pub raw_normalized: PathBuf,
    pub canonical: PathBuf,
    pub display_path: String,
    pub project_name: String,
}

/// Checks whether a path (raw, verbatim `\\?\C:\...`, `C:/...`, `\??\C:\...`, or canonicalized)
/// targets Windows drive C:.
pub fn is_c_drive_path(path: &Path) -> bool {
    let raw = path.to_string_lossy();
    let trimmed = raw.trim();
    let stripped = trimmed
        .strip_prefix(r"\\?\")
        .or_else(|| trimmed.strip_prefix(r"\??\"))
        .or_else(|| trimmed.strip_prefix("//?/"))
        .unwrap_or(trimmed);

    let bytes = stripped.as_bytes();
    if bytes.len() >= 2 && bytes[1] == b':' && bytes[0].eq_ignore_ascii_case(&b'c') {
        return true;
    }

    if let Some(Component::Prefix(prefix_comp)) = path.components().next() {
        match prefix_comp.kind() {
            Prefix::Disk(letter) | Prefix::VerbatimDisk(letter) => {
                if letter.eq_ignore_ascii_case(&b'c') {
                    return true;
                }
            }
            _ => {}
        }
    }

    false
}

/// Strips Windows `\\?\` verbatim prefix for cleaner display paths when possible.
pub fn clean_display_path(path: &Path) -> String {
    let s = path.to_string_lossy().to_string();
    if let Some(rest) = s.strip_prefix(r"\\?\UNC\") {
        format!(r"\\{}", rest)
    } else if let Some(rest) = s.strip_prefix(r"\\?\") {
        rest.to_string()
    } else {
        s
    }
}

pub fn is_symlink_or_reparse(metadata: &Metadata) -> bool {
    if metadata.file_type().is_symlink() {
        return true;
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x0400;
        if (metadata.file_attributes() & FILE_ATTRIBUTE_REPARSE_POINT) != 0 {
            return true;
        }
    }
    false
}

pub fn is_hidden_entry(name: &str, metadata: &Metadata) -> bool {
    if name.starts_with('.') {
        return true;
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        const FILE_ATTRIBUTE_HIDDEN: u32 = 0x0002;
        if (metadata.file_attributes() & FILE_ATTRIBUTE_HIDDEN) != 0 {
            return true;
        }
    }
    false
}

/// Validates a project root path:
/// 1. Rejects empty paths and any raw reference to drive C:.
/// 2. Confirms existence and directory type via metadata.
/// 3. Canonicalizes the path (resolving symlinks/junctions) and rejects drive C: again.
/// 4. Verifies directory readability via `read_dir`.
pub fn validate_project_root(raw_path: &str) -> Result<ValidatedProjectRoot, PathValidationError> {
    let trimmed = raw_path.trim();
    if trimmed.is_empty() {
        return Err(PathValidationError::EmptyPath);
    }

    let raw = PathBuf::from(trimmed);
    if is_c_drive_path(&raw) {
        return Err(PathValidationError::DriveCNotAllowed(trimmed.to_string()));
    }

    let meta = fs::metadata(&raw).map_err(|e| {
        if e.kind() == std::io::ErrorKind::NotFound {
            PathValidationError::NotFound(trimmed.to_string())
        } else {
            PathValidationError::Unreadable(trimmed.to_string(), e.to_string())
        }
    })?;

    if !meta.is_dir() {
        return Err(PathValidationError::NotADirectory(trimmed.to_string()));
    }

    let canonical = fs::canonicalize(&raw)
        .map_err(|e| PathValidationError::Unreadable(trimmed.to_string(), e.to_string()))?;

    if is_c_drive_path(&canonical) {
        return Err(PathValidationError::DriveCNotAllowed(clean_display_path(
            &canonical,
        )));
    }

    // Confirm we can actually enumerate the directory
    fs::read_dir(&canonical)
        .map_err(|e| PathValidationError::Unreadable(clean_display_path(&canonical), e.to_string()))?;

    let display_path = clean_display_path(&canonical);
    let project_name = canonical
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .filter(|n| !n.is_empty())
        .unwrap_or_else(|| display_path.clone());

    Ok(ValidatedProjectRoot {
        raw_normalized: raw,
        canonical,
        display_path,
        project_name,
    })
}

pub fn normalize_relative_path(path: &str) -> String {
    path.replace('\\', "/").trim_matches('/').to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_c_drive_variants() {
        assert!(is_c_drive_path(Path::new(r"C:\Projects")));
        assert!(is_c_drive_path(Path::new(r"c:/Users/test/repo")));
        assert!(is_c_drive_path(Path::new(r"C:")));
        assert!(is_c_drive_path(Path::new(r"\\?\C:\Projects")));
        assert!(is_c_drive_path(Path::new(r"\??\c:\Projects")));
        assert!(!is_c_drive_path(Path::new(r"D:\Projects\Scana")));
        assert!(!is_c_drive_path(Path::new(r"E:\work\code")));
    }

    #[test]
    fn validate_project_root_rejects_c_drive_even_if_missing() {
        let err = validate_project_root(r"C:\Projects\Demo").unwrap_err();
        assert!(matches!(err, PathValidationError::DriveCNotAllowed(_)));
    }

    #[test]
    fn validate_project_root_accepts_existing_non_c_dir() {
        let dir = tempfile::Builder::new()
            .prefix("scana_guard_")
            .tempdir_in("D:\\")
            .or_else(|_| tempfile::tempdir())
            .unwrap();
        let path_str = dir.path().to_string_lossy().to_string();
        if !is_c_drive_path(dir.path()) {
            let res = validate_project_root(&path_str).expect("non-C dir should validate");
            assert!(!res.project_name.is_empty());
        }
    }
}
