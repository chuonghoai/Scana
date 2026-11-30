<div align="center">
  <img src="public/scana-icon.svg" alt="Scana Logo" width="84" height="84" />
  <h1>Scana</h1>
  <p><strong>Local-First Windows Desktop Project Structure &amp; Source Code Analyzer</strong></p>

  <p>
    <a href="https://github.com/chuonghoai/Scana/releases/tag/v0.1.0"><img src="https://img.shields.io/badge/version-0.1.0-3b82f6.svg" alt="Version 0.1.0" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-10b981.svg" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%2011%20x64-0078d4.svg" alt="Windows 11 x64" />
    <img src="https://img.shields.io/badge/rust-core-dea584.svg" alt="Rust Core" />
    <img src="https://img.shields.io/badge/tauri-v2-24c8db.svg" alt="Tauri 2" />
  </p>
</div>

---

## Introduction

**Scana** is a local-first Windows 11 desktop application for inspecting software project structures and generating accurate, language-aware code statistics.

Built with **Tauri 2**, a **Rust** analysis core powered by **Tokei** and **Rayon**, and a **React + TypeScript** interface, Scana runs entirely on your local machine:

- **100% Local & Offline:** No backend server, no user account, and no outbound network requests.
- **Rust-Powered Scanning:** Parallel file analysis with true `Pause / Resume`, safe `Cancel`, and real-time progress events.
- **Read-Only Exploration:** Inspects directories and files without ever modifying, renaming, copying, or deleting your source code.
- **Multiple Export Formats:** Export structured reports directly from the active scan session to **JSON**, **Excel (`.xlsx`)**, or **Markdown (`.md`)**.

*(Note: In Scana v0.1.0, the desktop UI and exported Excel/Markdown labels are localized in Vietnamese.)*

---

## Features

- **Project Folder Selection:** Native Windows folder picker and drag-and-drop folder selection, with automatic Drive `C:` root protection (validated on both frontend and canonicalized Rust paths).
- **Interactive Read-Only Directory Tree:** Virtualized VS Code-style explorer with lazy subfolder loading, live search/filter, always-visible file sizes, a **Collapse All** (`Thu gọn`) action, and full keyboard navigation (`↑`, `↓`, `←`, `→`, `Space`, `Enter`, `Home`, `End`, `Ctrl+A`, `Ctrl+Shift+A`, `Ctrl+Enter`).
- **Tri-State Checkbox Selection Engine:** Supports `checked`, `unchecked`, and `indeterminate` states across arbitrarily nested trees while allowing manual opt-in to default-excluded folders.
- **Customizable Include / Exclude Rules:** Configurable default include/exclude directory lists, extension filters, max file size threshold, hidden file filtering, binary file filtering, and optional symlink traversal (disabled by default for loop safety).
- **Real-Time Scanning Progress:** Live `HH:MM:SS` timer, per-file and per-folder status synchronization on the tree, virtualized scanned-files feed with click-to-inspect detail modal, and an expandable live report panel.
- **Detailed Language & Directory Statistics:** Categorized breakdown (`Source Code`, `Configuration`, `Documentation`), normalized 100.0% language share percentages, expandable directory tree metrics, largest files list, and explicit scan error reporting.
- **Local Scan History:** Persistent session history with one-click report reopening and read-only progress replay.
- **JSON, Excel & Markdown Exports:** Export full session metadata, language statistics, directory statistics, file details, and scan errors.
- **Dark & Light Themes:** Defaults to Dark Mode with a low-glare Light Mode and System Theme option.

---

## Supported Languages

Language recognition and line classification are performed by **Tokei** (`v15.0.0`), covering 150+ languages and formats by file extension, special filenames (`Dockerfile`, `Makefile`, `CMakeLists.txt`), and shebangs. Common examples include:

- **Programming Languages:** Rust, TypeScript, TSX, JavaScript, JSX, Python, Java, Kotlin, Dart, C, C++, C#, Go, PHP, Ruby, Swift, Shell, PowerShell, SQL.
- **Markup Languages:** HTML, XML, Vue, Svelte.
- **Stylesheet Languages:** CSS, Sass/SCSS.
- **Configuration Files:** JSON, YAML, TOML, INI, HCL, Nix, CMake, Dockerfile, Makefile.
- **Documentation Files:** Markdown, reStructuredText, AsciiDoc, Org, TeX, Plain Text.

> **Important Note on Documentation:** Markdown and other documentation formats are categorized separately under **Documentation** and are **never** counted toward executable `Code Lines`. Non-source binary/media files (such as `.doc`, `.docx`, `.pdf`, images, videos, archives, executables, and files containing NUL bytes) are skipped and never counted as source code.

---

## Statistics Definitions

| Metric | Definition |
|---|---|
| **Code Lines** | Executable/source lines in recognized `Source Code` and `Configuration` files (excluding comments, blank lines, and documentation files). |
| **Comment Lines** | Single-line and multi-line comments recognized by the language's syntax rules (plus documentation text lines for `Documentation` files). |
| **Blank Lines** | Empty or whitespace-only lines. |
| **Total Lines** | Sum of `Code Lines + Comment Lines + Blank Lines`. |
| **Recognized Files** | Selected files matched to a supported language and analyzed successfully. |
| **Unsupported Files** | Non-source, binary, media, or unrecognized file types skipped during analysis. |
| **Failed Files** | Files that could not be read due to filesystem errors (e.g., `PermissionDenied`, `NotFound`, `FileLocked`, `InvalidEncoding`) — reported explicitly in **Scan Errors**. |
| **Skipped Files** | Files excluded by extension filters, max file size threshold, binary detection, or unrecognized format rules. |

*Line-counting behavior follows **Tokei**'s state-machine parser. Different code-counting tools (such as `cloc` or `scc`) handle edge cases like docstrings, nested comments, or embedded scripts differently, so exact counts may vary slightly across tools.*

---

## Screenshots

### 1. Project Preparation
![Project Preparation](docs/screenshots/01-preparation.png)

### 2. Scanning Progress & Realtime Report
![Scanning Progress and Realtime Report](docs/screenshots/02-scanning.png)

### 3. Report Overview & Language Distribution
![Report Overview and Language Chart](docs/screenshots/03-report-overview.png)

### 4. Scan History
![Scan History](docs/screenshots/04-history-settings.png)

---

## System Requirements

- **Operating System:** Windows 11 (x64)
- **Runtime:** Microsoft Edge **WebView2 Runtime** (pre-installed on Windows 11)
- **Disk Space:** ~15 MB for the installed application (plus local storage for scan history and user-exported reports)

---

## Download & Installation

1. Download **`Scana_0.1.0_x64-setup.exe`** from the official GitHub Release:
   - <https://github.com/chuonghoai/Scana/releases/tag/v0.1.0>
2. Run `Scana_0.1.0_x64-setup.exe` and follow the Windows setup wizard.
3. Launch **Scana** from the Start Menu or Desktop shortcut.

*(Note: The v0.1.0 installer is not signed with a commercial Authenticode code-signing certificate; see Troubleshooting if Windows SmartScreen prompts on first launch.)*

---

## How to Use

1. **Launch Scana.**
2. **Select Project Folder:** Click **Chọn Thư Mục Dự Án** (or drag and drop a folder) on a non-`C:` drive (such as `D:\` or `E:\`).
3. **Customize Selection:** Review the read-only file tree, expand/collapse folders, search by name/path, and check or uncheck folders/files.
4. **Start Scanning:** Click **Bắt đầu quét** (or press `Ctrl + Enter`).
5. **Monitor Progress:** Watch real-time file progress, elapsed time (`HH:MM:SS`), and the expandable live report panel; use **Tạm dừng** / **Tiếp tục** / **Hủy quét** as needed.
6. **Review Report:** Inspect **Tổng quan** (Overview), **Ngôn ngữ** (Languages with normalized `%` share), **Thư mục** (Directories), **Tệp lớn nhất** (Largest Files), and **Lỗi quét** (Scan Errors), or click any file in the left sidebar tree to view its detailed metrics.
7. **Export Report:** Click **Xuất JSON**, **Xuất Excel**, or **Xuất Markdown** and choose where to save the output file.
8. **Revisit History:** Open **Lịch sử quét** from the top navigation bar and click any past session row to reopen its report or replay its scan view.

---

## Local Data, Privacy & User Control

Scana is designed with strict local-only data handling:

1. **Local Storage Only:** Scana stores configuration and scan history exclusively on your local Windows machine and **does not use any backend server** to perform scanning or store results.
2. **Storage Locations:**
   - **Configuration:** `%APPDATA%\com.mangg.scana\config.json`
   - **Scan History:** `%APPDATA%\com.mangg.scana\history\index.json` and `%APPDATA%\com.mangg.scana\history\<session_id>.json`
   - Scana **never** writes configuration or history files inside the project repository you analyze.
3. **What Scan History & Exports Contain:**
   - Saved history files (`history/*.json`) and exported reports (`JSON`, `.xlsx`, `.md`) contain: project name, absolute project root path, file names, relative paths, line/language statistics, scan timestamps, and any scan error messages.
4. **Local Path Exposure Warning:**
   - Because local history files (`history/*.json`) and exported reports (`JSON`/`Excel`/`Markdown`) store absolute computer directory paths, they **may expose your Windows account username** if the scanned project is located inside a personal user directory.
   - All data is stored strictly locally and is **never uploaded to the Internet automatically**.
   - Users manage and delete saved scan records directly inside the **Lịch sử quét** (Scan History) tab (deleting an entry permanently removes both its summary from `index.json` and its `<session_id>.json` file from disk).
5. **External Exported Files:**
   - Deleting a record in **Lịch sử quét** removes only Scana's internal history data—it **does not automatically delete** `.json`, `.xlsx`, or `.md` report files that you previously exported to other folders.
   - Manage your exported report files manually and **review their contents before sharing them publicly** (for example, check the root path field if you want to redact machine-specific paths).

---

## Permissions & Application Behavior

- **Project Folder Access (Read-Only):** Scana reads directory metadata and selected file contents solely to classify languages and count lines. It never modifies, renames, moves, copies, or deletes files in the analyzed project.
- **Application Data Writes:** Scana writes only to its own Tauri app data/config directories (`%APPDATA%\com.mangg.scana\`).
- **Report Export Writes:** Scana writes exported `.json`, `.xlsx`, or `.md` files only to the exact destination path you select via the native Save dialog.
- **Privilege Level:** The NSIS per-user installer and runtime do **not** require Windows Administrator privileges during normal installation or scanning.
- **Network Behavior:** Scana makes **zero** outbound network requests and performs no telemetry, analytics, crash reporting, or automatic update checks.

---

## Common Issues & Troubleshooting

| # | Issue | Possible Cause | Resolution |
|---|---|---|---|
| 1 | **Application fails to launch** | Corrupted installation or missing local runtime dependency. | Reinstall using `Scana_0.1.0_x64-setup.exe` and check Windows Event Viewer Application logs for details. |
| 2 | **WebView2 Runtime missing or unavailable** | Microsoft Edge WebView2 Runtime is missing or damaged on the system. | Download and install the official Evergreen WebView2 Runtime from Microsoft, then relaunch Scana. |
| 3 | **Folder cannot be selected** | Folder is located on drive `C:` (including via symlink/junction), does not exist, or lacks read permission. | Scana intentionally blocks drive `C:` project roots. Move or copy the project to another drive (e.g., `D:\` or `E:\`) and verify folder read permissions. |
| 4 | **Access denied while scanning** | Windows ACL restrictions or a file locked exclusively by another running process (e.g., an active IDE build or database lock). | Close the process holding the lock or verify your Windows user account has read access. Check the **Lỗi quét** tab for exact file paths. |
| 5 | **Some files are skipped** | Files match default exclude rules, extension filters, binary detection, or exceed the configured **Dung lượng tệp tối đa (MB)** limit. | Review your selection checkboxes and adjust **Cài đặt** (max file size, extension rules, hidden/binary toggles) if needed. |
| 6 | **Unsupported file extensions** | Custom or rare extensions not mapped by Tokei. | Unrecognized extensions are listed as unsupported rather than guessed; verify whether the file is plain text or binary. |
| 7 | **Binary files are not analyzed** | Files contain known binary/media extensions (`.pdf`, `.docx`, `.png`, `.exe`, `.zip`) or NUL (`0x00`) bytes. | Expected behavior—binary files are excluded from source line metrics. |
| 8 | **Scanning takes longer than expected** | Very large repository, slow external/network drive, or `Quét song song` disabled in Settings. | Ensure `Quét song song` is enabled in **Cài đặt**, exclude build/dependency folders (`node_modules`, `target`, `dist`), or scan from a local SSD. |
| 9 | **Report export fails** | Target folder is read-only, target file is currently open in Excel/another editor, or the destination path is invalid. | Close the destination file if open, choose a writable folder with a valid `.json`/`.xlsx`/`.md` filename, and retry. |
| 10 | **Excel file cannot be opened** | Workbook is locked by another process, partially written before cancellation, or opened in an incompatible viewer. | Re-export the `.xlsx` file to a fresh filename and open with Microsoft Excel or LibreOffice Calc. |
| 11 | **Local scan history is missing or corrupted** | Files in `%APPDATA%\com.mangg.scana\history\` or `config.json` were modified or deleted externally. | If `config.json` becomes invalid JSON, Scana automatically backs it up to `config.json.corrupted.bak` and restores defaults. Deleted history files cannot be recovered unless backed up. |
| 12 | **Blocked by Windows Security / SmartScreen** | The v0.1.0 installer is unsigned (no paid Authenticode code-signing certificate). | Verify the file came from the official GitHub Release and match its SHA-256 checksum listed in the release notes. On the SmartScreen prompt, click **More info** and review publisher details before choosing **Run anyway** only if the checksum matches. |

---

## Development Setup

### Prerequisites

- **Node.js** v20+ and `npm`
- **Rust** stable toolchain (`rustup`, `rustc`, `cargo`)
- **Visual Studio C++ Build Tools** (Desktop development with C++)
- **Microsoft Edge WebView2 Runtime**

### Commands

```powershell
# 1. Clone the repository
git clone https://github.com/chuonghoai/Scana.git
cd Scana

# 2. Install frontend dependencies
npm install

# 3. Run in desktop development mode
npm run tauri dev

# 4. Run quality checks & tests
npm run typecheck
npm test
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml

# 5. Build frontend production bundle or Windows NSIS release installer
npm run build
npx tauri build --bundles nsis
```

---

## Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before submitting issues or pull requests.

---

## Security

To report a security vulnerability privately, please follow the instructions in [`SECURITY.md`](./SECURITY.md).

---

## License & Third-Party Attributions

- **Scana Source Code:** Licensed under the **MIT License** — see [`LICENSE`](./LICENSE).
- **Third-Party Components:** Dependencies, frameworks, and UI icons retain their own respective licenses (including `MIT`, `Apache-2.0`, `BSD-*`, `ISC`, `Zlib`, `Unicode-3.0`, and unmodified `MPL-2.0` components). Complete license and attribution details are documented in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## Acknowledgements

Scana is made possible by these open-source projects:

- [Tauri](https://tauri.app/) — Desktop application framework
- [Tokei](https://github.com/XAMPPRocky/tokei) — Fast, state-machine source code line counter
- [Rayon](https://github.com/rayon-rs/rayon) — Data-parallelism library for Rust
- [rust_xlsxwriter](https://github.com/jmcnamara/rust_xlsxwriter) — Excel `.xlsx` generation in Rust
- [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Recharts](https://recharts.org/), [Framer Motion](https://www.framer.com/motion/), [Zustand](https://zustand-demo.pmnd.rs/), [TanStack Virtual](https://tanstack.com/virtual), and [Lucide](https://lucide.dev/).

---

## Disclaimer

Scana is provided **"AS IS"**, without warranty of any kind, express or implied, as set forth in the [MIT License](./LICENSE). Code counts and language classifications depend on the underlying Tokei parser rules and user-selected filters; always verify metrics when using reports for contractual, billing, or compliance purposes.
