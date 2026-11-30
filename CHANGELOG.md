# Changelog

All notable changes to **Scana** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-11-30

### Added
- **Project Preparation:** Native Windows folder picker, drag-and-drop project selection, Drive `C:` root restriction (including canonicalized symlink/junction checks), read-only virtualized VS Code-style explorer with lazy loading, search filtering, tri-state `SelectionEngine`, "Collapse All" (`Thu gọn`), always-visible file sizes, and keyboard shortcuts.
- **Realtime Scanning Engine:** Rust Core powered by `tokei` v15 and `rayon` with true `Condvar` Pause/Resume, atomic Cancellation, live `HH:MM:SS` active-time timer, per-file and per-folder runtime status synchronization, virtualized scanned files list, and expandable realtime report panel.
- **Comprehensive Reports & Exports:** Multi-tab analysis view (Overview, Languages with 100.0%-normalized percentages, expandable Directory tree statistics, Largest Files, Scan Errors), Recharts visualizations, **JSON**, 5-sheet **Excel (`.xlsx`)**, and **Markdown (`.md`)** exports, plus **Scan Again** and read-only **History Replay**.
- **Local Persistence & Settings:** Versioned JSON configuration (`config.json`) with schema migration and corrupted-file backup recovery, local scan history (`history/*.json`), Dark Mode (default), soft low-glare Light Mode, and System Theme.
- **Security & Open Source Readiness:** Minimal least-privilege Tauri 2 capabilities, strict local CSP, export path traversal validation, MIT License, and complete third-party attribution notices.
