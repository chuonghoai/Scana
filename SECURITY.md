# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| 0.1.x | Yes |

## Security Model & Scope

Scana is an offline-first Windows desktop application built with Tauri 2 and Rust:

- **Read-only project access:** Scana reads directory metadata and selected file contents only to count lines and detect languages. It does not edit, delete, rename, copy, or move files inside analyzed project directories.
- **Drive C: protection:** Selecting a project root on drive `C:` (including canonicalized symlinks/junctions resolving to `C:`) is blocked in both the frontend and Rust Core.
- **No outbound network traffic:** Scana makes zero network requests during normal operation and never uploads source code, directory trees, file paths, or scan reports.
- **Least-privilege capabilities:** Tauri permissions in `src-tauri/capabilities/default.json` are restricted to `core:default`, `dialog:allow-open`, and `dialog:allow-save`, paired with a strict local Content Security Policy (`default-src 'self'`).
- **Local data sensitivity:** Scan history (`%APPDATA%\com.mangg.scana\history\*.json`) and user-exported reports (`JSON`, `.xlsx`, `.md`) contain filesystem paths from the local machine, which can include the Windows username if projects reside under a user profile directory.

## Reporting a Vulnerability

If you discover a security vulnerability in Scana (such as path traversal, unsafe symlink handling, privilege escalation, or unintended file access), please **do not** open a public GitHub issue with exploit details.

Instead, report it privately via GitHub Security Advisories:

- **GitHub Security Advisories:** <https://github.com/chuonghoai/Scana/security/advisories/new>

Please include:
- A clear description of the vulnerability and potential impact.
- Step-by-step reproduction instructions or a minimal proof of concept.
- The Scana version (`0.1.0`) and Windows environment details.

We will acknowledge reports as promptly as possible, investigate the issue, and coordinate a fix before public disclosure.
