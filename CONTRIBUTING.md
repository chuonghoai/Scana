# Contributing to Scana

Thank you for your interest in contributing to **Scana**!

## Development Prerequisites (Windows 11 x64)

- **Node.js** v20+ and `npm`
- **Rust** toolchain (`rustup`, `rustc`, `cargo`)
- **Visual Studio C++ Build Tools** (Desktop development with C++)
- **Microsoft Edge WebView2 Runtime** (pre-installed on Windows 11)

## Getting Started

1. Fork and clone the repository:
   ```powershell
   git clone https://github.com/chuonghoai/Scana.git
   cd Scana
   ```
2. Install frontend dependencies:
   ```powershell
   npm install
   ```
3. Run Scana in desktop development mode:
   ```powershell
   npm run tauri dev
   ```

## Coding Standards & Architecture Rules

- **Strict separation of concerns:** Filesystem traversal, language detection, line counting, statistics aggregation, and report exports belong exclusively in the Rust Core (`src-tauri/src/`). The React frontend (`src/`) handles UI rendering, state management, virtualized tree interactions, and Tauri IPC calls/events.
- **Read-only guarantee:** Never introduce operations that create, modify, rename, copy, or delete files inside a user's scanned project folder.
- **Zero mock data in production:** All metrics, progress bars, timers, and reports must derive from real filesystem scans.
- **Preserve Drive C: guard:** Project root validation must remain enforced in both the frontend and Rust Core (`src-tauri/src/utils/path_guard.rs`).

## Verification Before Opening a Pull Request

Run all checks locally and verify they pass with exit code `0`:

```powershell
# Rust formatting, linter, and tests
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml

# Frontend TypeScript check, Vitest unit/UI tests, and production bundle
npm run typecheck
npm test
npm run build
```

## Pull Request Process

1. Open an issue or reference an existing issue for substantial changes.
2. Keep pull requests focused, small, and accompanied by unit or integration tests where applicable.
3. Fill out `.github/PULL_REQUEST_TEMPLATE.md` accurately without committing personal scan histories (`history/*.json`), `.env` files, or build binaries.
4. All contributions are licensed under the project's [MIT License](./LICENSE).
