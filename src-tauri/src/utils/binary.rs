use std::fs::File;
use std::io::{self, Read};
use std::path::Path;

const BINARY_PROBE_BYTES: usize = 8192;

pub fn is_known_non_source_extension(ext_lower: &str) -> bool {
    matches!(
        ext_lower,
        // Documents
        "doc" | "docx" | "dot" | "dotx" | "odt" | "rtf" | "pdf"
        // Spreadsheets & Presentations
        | "xls" | "xlsx" | "xlsm" | "ods" | "ppt" | "pptx" | "odp"
        // Images (raster & binary design)
        | "png" | "jpg" | "jpeg" | "gif" | "bmp" | "webp" | "ico" | "icns" | "tiff" | "tif"
        | "psd" | "ai" | "heic" | "avif"
        // Audio & Video
        | "mp4" | "mov" | "avi" | "mkv" | "wmv" | "flv" | "webm" | "m4v"
        | "mp3" | "wav" | "flac" | "aac" | "ogg" | "wma" | "m4a"
        // Archives & Packages
        | "zip" | "rar" | "7z" | "tar" | "gz" | "bz2" | "xz" | "zst" | "tgz"
        | "nupkg" | "vsix" | "whl" | "apk" | "ipa" | "deb" | "rpm" | "dmg"
        // Executables, Libraries & Compiled Artifacts
        | "exe" | "dll" | "so" | "dylib" | "sys" | "drv" | "msi" | "msix"
        | "pdb" | "obj" | "o" | "a" | "lib" | "exp" | "ilk"
        | "class" | "jar" | "war" | "ear" | "pyc" | "pyo" | "pyd"
        | "wasm" | "node" | "beam" | "elc"
        // Disk images & Binary Data
        | "bin" | "dat" | "iso" | "img" | "vmdk"
        | "db" | "sqlite" | "sqlite3" | "mdb" | "accdb" | "ldb" | "parquet"
        // Fonts
        | "ttf" | "otf" | "woff" | "woff2" | "eot"
    )
}

/// Checks if a file appears to be binary by reading at most the first 8 KB.
/// Allows UTF-16 BOM files (`FF FE` or `FE FF`) while flagging files containing NUL bytes.
pub fn is_binary_content(path: &Path) -> io::Result<bool> {
    let mut file = File::open(path)?;
    let mut buffer = [0u8; BINARY_PROBE_BYTES];
    let bytes_read = file.read(&mut buffer)?;
    if bytes_read == 0 {
        return Ok(false);
    }

    let slice = &buffer[..bytes_read];
    if bytes_read >= 2
        && ((slice[0] == 0xFF && slice[1] == 0xFE) || (slice[0] == 0xFE && slice[1] == 0xFF))
    {
        return Ok(false);
    }

    Ok(slice.contains(&0))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    #[test]
    fn detects_known_non_source_extensions() {
        assert!(is_known_non_source_extension("docx"));
        assert!(is_known_non_source_extension("pdf"));
        assert!(is_known_non_source_extension("png"));
        assert!(is_known_non_source_extension("exe"));
        assert!(is_known_non_source_extension("zip"));
        assert!(!is_known_non_source_extension("rs"));
        assert!(!is_known_non_source_extension("tsx"));
        assert!(!is_known_non_source_extension("md"));
    }

    #[test]
    fn detects_nul_bytes_in_binary_files_and_allows_text() {
        let dir = tempfile::tempdir().unwrap();
        let bin_path = dir.path().join("blob.dat");
        let txt_path = dir.path().join("hello.txt");

        let mut f = File::create(&bin_path).unwrap();
        f.write_all(b"ELF\x00\x01\x02\x03binary").unwrap();

        let mut tf = File::create(&txt_path).unwrap();
        tf.write_all("Xin chào Scana — UTF-8 text\n".as_bytes())
            .unwrap();

        assert!(is_binary_content(&bin_path).unwrap());
        assert!(!is_binary_content(&txt_path).unwrap());
    }
}
