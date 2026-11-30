## Summary

Describe the changes in this pull request and link any related issue.

## Checklist

- [ ] Code respects strict Rust Core / React Frontend responsibility boundaries
- [ ] Read-only explorer guarantee is preserved (no file mutation on scanned projects)
- [ ] Drive `C:` project root restriction remains enforced in both frontend and Rust Core
- [ ] No mock data, secrets, personal paths, or `history/*.json` files are committed
- [ ] `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` passes
- [ ] `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings` passes
- [ ] `cargo test --manifest-path src-tauri/Cargo.toml` passes
- [ ] `npm run typecheck`, `npm test`, and `npm run build` pass
