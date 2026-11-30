# Scana — Local Project Code Analyzer

**Scana** is a fully offline Windows 11 desktop application built with **Tauri 2**, **Rust**, and **React + TypeScript** for inspecting repository structure, selecting folders/files, and generating accurate source code metrics using **Tokei** and **Rayon**.

## Core Capabilities

- **100% Local & Offline:** No external server, account, or Internet access required.
- **Read-Only File Explorer:** VS Code-style virtualized tree explorer with lazy folder loading, search filtering, tri-state checkboxes (`checked` / `unchecked` / `indeterminate`), and full keyboard navigation (`↑`, `↓`, `←`, `→`, `Space`, `Enter`, `Home`, `End`, `Ctrl+A`, `Ctrl+Shift+A`, `Ctrl+Enter`). Never edits, moves, renames, copies, or deletes project files.
- **Drive C: Protection:** Project roots located on drive `C:` (including symlinks/junctions resolving to `C:`) are blocked at both the frontend and Rust Core layers.
- **Realtime Parallel Scanning:** Powered by `tokei` and `rayon` with true `Condvar` Pause/Resume, atomic Cancellation, live `HH:MM:SS` timer, per-file/folder status sync, virtualized file history, and an expandable realtime report panel.
- **Comprehensive Reports & Exports:** General info, overall code/comment/blank/documentation metrics (Markdown is tracked as Documentation rather than executable code), language breakdown, expandable directory statistics, largest files, and explicit scan error reporting. Exportable to **JSON**, **Excel (`.xlsx` with 5 sheets)**, and **Markdown (`.md`)**.
- **Local History & Settings:** Scan history and versioned JSON configuration (`config.json` with schema migration and corruption recovery) are stored in Tauri's Windows App Config/Data directories — never inside analyzed repositories.
- **Dark & Light Modes:** Defaults to Dark Mode with Light Mode and System Theme support.

---

## Architecture

```text
Scana/
├── src-tauri/                  # Rust Core & Tauri 2 Backend
│   ├── src/
│   │   ├── commands/           # Tauri IPC commands (project, scan, report, history, settings)
│   │   ├── core/
│   │   │   ├── scanner/        # Lazy tree builder & selection rule resolver
│   │   │   ├── analyzer/       # Tokei language detection & line counter
│   │   │   ├── statistics/     # Incremental multi-level statistics aggregator
│   │   │   └── export/         # JSON, 5-sheet Excel (.xlsx), Markdown exporters
│   │   ├── models/             # Shared DTOs & realtime event payloads
│   │   ├── services/           # ScanManager (Rayon pool, Pause/Resume, Cancel, batched events)
│   │   ├── storage/            # Versioned ConfigStore & HistoryStore
│   │   ├── utils/              # Drive C: guard, symlink/reparse & binary detection
│   │   └── lib.rs              # Tauri builder & plugin wiring
│   └── tests/                  # Tokei accuracy integration tests
└── src/                        # React + TypeScript Frontend
    ├── app/                    # Desktop AppShell & navigation
    ├── core/
    │   ├── selection-engine/   # Pure tri-state SelectionEngine
    │   └── tree/               # Tree flattening, filtering & runtime status derivation
    ├── features/
    │   ├── preparation/        # Empty state, FileExplorerTree & shared-layout Workspace
    │   ├── scanning/           # Live progress, virtualized file history & realtime report
    │   ├── report/             # Full report tabs, Recharts & exports
    │   ├── history/            # Saved scan sessions & read-only replay
    │   └── settings/           # Include/exclude rules, scan options & theme
    ├── components/ui/          # Tailwind + Radix UI primitives
    ├── services/               # Typed Tauri IPC & event wrapper
    └── stores/                 # Zustand state stores
```

---

## Tech Stack

- **Desktop Framework:** Tauri 2 (`tauri-plugin-dialog`, `tauri-plugin-opener`)
- **Backend / Analysis:** Rust, `tokei` v15, `rayon`, `rust_xlsxwriter`, `serde` / `serde_json`, `chrono`, `uuid`, `thiserror`
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI (`shadcn/ui` primitives), Lucide Icons, Recharts, Framer Motion, Zustand, `@tanstack/react-virtual`
- **Testing:** `cargo test` (`tempfile`), Vitest, React Testing Library, `jsdom`

---

## Prerequisites (Windows 11)

- [Node.js](https://nodejs.org/) (v20+ recommended) & `npm`
- [Rust toolchain](https://rustup.rs/) (`rustc` & `cargo`)
- Microsoft Edge WebView2 Runtime (pre-installed on Windows 11)
- Visual Studio C++ Build Tools (Desktop development with C++)

---

## Installation & Development

1. Install frontend dependencies:
   ```powershell
   npm install
   ```

2. Run Scana in desktop development mode:
   ```powershell
   npm run tauri dev
   ```

3. Run frontend-only Vite dev server (UI layout checks):
   ```powershell
   npm run dev
   ```

---

## Testing & Quality Checks

Run all automated checks:

```powershell
# TypeScript typecheck
npm run typecheck

# Frontend unit & UI tests (Vitest)
npm test

# Rust unit tests & Tokei parity integration test
cargo test --manifest-path src-tauri/Cargo.toml

# Rust linter
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets
```

---

## Building the Windows Release

Build the production frontend bundle, release Rust binary, and Windows installers:

```powershell
npm run tauri build
```

Release artifacts are generated under `src-tauri/target/release/`:
- Standalone executable: `src-tauri/target/release/scana.exe`
- Installers (when NSIS/WiX bundlers are available): `src-tauri/target/release/bundle/nsis/` and `src-tauri/target/release/bundle/msi/`
