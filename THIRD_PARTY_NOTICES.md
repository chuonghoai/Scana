# Third-Party Notices & Attributions

Scana itself is licensed under the **MIT License** (see [`LICENSE`](./LICENSE)).
Third-party libraries, frameworks, icons, and transitive dependencies included in or used to build Scana retain their own respective licenses and copyrights. Nothing in the MIT License for Scana overrides or replaces the license terms of any third-party component.

## License Audit Summary (v0.1.0 — Windows x64)

- **Rust / Cargo Crates (Windows `x86_64-pc-windows-msvc` target, direct + transitive):** `334` crates
  - **Permissive (`MIT`, `Apache-2.0`, `BSD-*`, `ISC`, `Zlib`, `Unlicense`, `0BSD`, `CC0-1.0`, `MIT-0`, `Unicode-3.0`):** `328`
  - **Weak Copyleft (`MPL-2.0`):** `6` (unmodified transitive crates listed below)
  - **Strong Copyleft (`GPL`/`AGPL`), Proprietary, or Unknown:** `0`
- **Frontend / npm Packages (direct + transitive, runtime + dev/build):** `269` packages
  - **Permissive (`MIT`, `MIT-0`, `0BSD`, `Apache-2.0`, `ISC`, `BSD-*`, `BlueOak-1.0.0`, `CC0-1.0`):** `257`
  - **Weak Copyleft (`MPL-2.0`):** `12` (build-time `lightningcss` CSS compiler via `@tailwindcss/vite`, not bundled as runtime JavaScript)
  - **Strong Copyleft (`GPL`/`AGPL`), Proprietary, or Unknown:** `0`
- **Bundled Assets:** The Scana application icon (`public/scana-icon.svg` and generated `.ico`/`.png` variants) is original artwork created for Scana (MIT License). UI icons are provided by `lucide-react` (ISC License).

---

## Weak Copyleft (MPL-2.0) Disclosure

Under the **Mozilla Public License 2.0 (MPL-2.0)**, unmodified MPL-2.0 files may be combined in a larger work under the MIT License, while any modifications to MPL-2.0-covered files themselves must remain available under MPL-2.0. Scana uses the following MPL-2.0 components **without modification**:

| Ecosystem | Package | Version | Role | Source Repository | License |
|---|---|---|---|---|---|
| Rust | `colored` | `2.2.0` | Transitive crate | https://github.com/mackwic/colored | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| Rust | `cssparser` | `0.37.0` | Transitive crate | https://github.com/servo/rust-cssparser | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| Rust | `cssparser-macros` | `0.7.1` | Transitive crate | https://github.com/servo/rust-cssparser | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| Rust | `dtoa-short` | `0.3.5` | Transitive crate | https://github.com/upsuper/dtoa-short | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| Rust | `option-ext` | `0.2.0` | Transitive crate | https://github.com/soc/option-ext.git | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| Rust | `selectors` | `0.38.0` | Transitive crate | https://github.com/servo/stylo | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss` | `1.33.0` | Build-time CSS tooling | https://github.com/parcel-bundler/lightningcss | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-android-arm64` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-android-arm64 | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-darwin-arm64` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-darwin-arm64 | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-darwin-x64` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-darwin-x64 | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-freebsd-x64` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-freebsd-x64 | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-linux-arm-gnueabihf` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-linux-arm-gnueabihf | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-linux-arm64-gnu` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-linux-arm64-gnu | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-linux-arm64-musl` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-linux-arm64-musl | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-linux-x64-gnu` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-linux-x64-gnu | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-linux-x64-musl` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-linux-x64-musl | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-win32-arm64-msvc` | `1.33.0` | Build-time CSS tooling | https://www.npmjs.com/package/lightningcss-win32-arm64-msvc | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |
| npm | `lightningcss-win32-x64-msvc` | `1.33.0` | Build-time CSS tooling | https://github.com/parcel-bundler/lightningcss | [MPL-2.0](https://opensource.org/licenses/MPL-2.0) |

---

## Direct Rust Dependencies (`src-tauri/Cargo.toml`)

| Crate | Version | License | Source Repository | License URL |
|---|---|---|---|---|
| `chrono` | `0.4.45` | `MIT OR Apache-2.0` | https://github.com/chronotope/chrono | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `rayon` | `1.12.0` | `MIT OR Apache-2.0` | https://github.com/rayon-rs/rayon | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `rust_xlsxwriter` | `0.105.0` | `MIT OR Apache-2.0` | https://github.com/jmcnamara/rust_xlsxwriter | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `serde` | `1.0.229` | `MIT OR Apache-2.0` | https://github.com/serde-rs/serde | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `serde_json` | `1.0.154` | `MIT OR Apache-2.0` | https://github.com/serde-rs/json | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `tauri` | `2.12.7` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `tauri-build` | `2.7.6` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `tauri-plugin-dialog` | `2.8.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/plugins-workspace | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `tempfile` | `3.27.0` | `MIT OR Apache-2.0` | https://github.com/Stebalien/tempfile | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `thiserror` | `1.0.69` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `thiserror` | `2.0.21` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `tokei` | `15.0.0` | `MIT OR Apache-2.0` | https://github.com/XAMPPRocky/tokei.git | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `uuid` | `1.29.3` | `Apache-2.0 OR MIT` | https://github.com/uuid-rs/uuid | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |

## Direct Frontend & Build Dependencies (`package.json`)

| Package | Version | Scope | License | Source Repository | License URL |
|---|---|---|---|---|---|
| `@radix-ui/react-dialog` | `1.3.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-select` | `2.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-separator` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-slot` | `1.5.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-switch` | `1.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-tabs` | `1.2.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@radix-ui/react-tooltip` | `1.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives | https://opensource.org/licenses/MIT |
| `@tailwindcss/vite` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss | https://opensource.org/licenses/MIT |
| `@tanstack/react-virtual` | `3.14.30` | Runtime | `MIT` | https://github.com/TanStack/virtual | https://opensource.org/licenses/MIT |
| `@tauri-apps/api` | `2.12.5` | Runtime | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `@tauri-apps/cli` | `2.13.0` | Dev/Build | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `@tauri-apps/plugin-dialog` | `2.8.4` | Runtime | `MIT OR Apache-2.0` | https://github.com/tauri-apps/plugins-workspace | https://opensource.org/licenses/MIT / https://www.apache.org/licenses/LICENSE-2.0 |
| `@testing-library/jest-dom` | `8.0.0` | Dev/Build | `MIT` | https://github.com/testing-library/jest-dom | https://opensource.org/licenses/MIT |
| `@testing-library/react` | `16.3.3` | Dev/Build | `MIT` | https://github.com/testing-library/react-testing-library | https://opensource.org/licenses/MIT |
| `@testing-library/user-event` | `14.6.13` | Dev/Build | `MIT` | https://github.com/testing-library/user-event | https://opensource.org/licenses/MIT |
| `@types/node` | `26.6.11` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped | https://opensource.org/licenses/MIT |
| `@types/react` | `19.3.3` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped | https://opensource.org/licenses/MIT |
| `@types/react-dom` | `19.3.0` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped | https://opensource.org/licenses/MIT |
| `@vitejs/plugin-react` | `6.3.0` | Dev/Build | `MIT` | https://github.com/vitejs/vite-plugin-react | https://opensource.org/licenses/MIT |
| `class-variance-authority` | `0.7.1` | Runtime | `Apache-2.0` | https://github.com/joe-bell/cva.git | https://www.apache.org/licenses/LICENSE-2.0 |
| `clsx` | `2.1.1` | Runtime | `MIT` | lukeed/clsx | https://opensource.org/licenses/MIT |
| `framer-motion` | `14.14.0` | Runtime | `MIT` | https://github.com/motiondivision/motion/ | https://opensource.org/licenses/MIT |
| `jsdom` | `29.1.1` | Dev/Build | `MIT` | https://github.com/jsdom/jsdom | https://opensource.org/licenses/MIT |
| `lucide-react` | `1.84.0` | Runtime | `ISC` | https://github.com/lucide-icons/lucide | https://opensource.org/licenses/ISC |
| `react` | `19.3.1` | Runtime | `MIT` | https://github.com/react/react | https://opensource.org/licenses/MIT |
| `react-dom` | `19.3.1` | Runtime | `MIT` | https://github.com/react/react | https://opensource.org/licenses/MIT |
| `recharts` | `3.11.3` | Runtime | `MIT` | https://github.com/recharts/recharts | https://opensource.org/licenses/MIT |
| `tailwind-merge` | `3.7.1` | Runtime | `MIT` | https://github.com/dcastil/tailwind-merge | https://opensource.org/licenses/MIT |
| `tailwindcss` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss | https://opensource.org/licenses/MIT |
| `typescript` | `6.0.3` | Dev/Build | `Apache-2.0` | https://github.com/microsoft/TypeScript | https://www.apache.org/licenses/LICENSE-2.0 |
| `vite` | `8.4.0` | Runtime | `MIT` | https://github.com/vitejs/vite | https://opensource.org/licenses/MIT |
| `vitest` | `5.1.2` | Dev/Build | `MIT` | https://github.com/vitest-dev/vitest | https://opensource.org/licenses/MIT |
| `zustand` | `5.1.0` | Runtime | `MIT` | https://github.com/pmndrs/zustand | https://opensource.org/licenses/MIT |

---

## All Rust Crates (Direct & Transitive — Windows x64)

| Crate | Version | License | Repository |
|---|---|---|---|
| `adler2` | `2.0.1` | `0BSD OR MIT OR Apache-2.0` | https://github.com/oyvindln/adler2 |
| `aho-corasick` | `1.1.5` | `Unlicense OR MIT` | https://github.com/BurntSushi/aho-corasick |
| `alloc-no-stdlib` | `3.0.0` | `BSD-3-Clause` | https://github.com/dropbox/rust-alloc-no-stdlib |
| `alloc-stdlib` | `0.3.0` | `BSD-3-Clause` | https://github.com/dropbox/rust-alloc-no-stdlib |
| `anstyle` | `1.0.14` | `MIT OR Apache-2.0` | https://github.com/rust-cli/anstyle.git |
| `anyhow` | `1.0.105` | `MIT OR Apache-2.0` | https://github.com/dtolnay/anyhow |
| `ar_archive_writer` | `0.5.5` | `Apache-2.0 WITH LLVM-exception` | https://github.com/rust-lang/ar_archive_writer |
| `arbitrary` | `1.5.0` | `MIT OR Apache-2.0` | https://github.com/rust-fuzz/arbitrary/ |
| `autocfg` | `1.5.1` | `Apache-2.0 OR MIT` | https://github.com/cuviper/autocfg |
| `base64` | `0.23.1` | `MIT OR Apache-2.0` | https://github.com/marshallpierce/rust-base64 |
| `bit-set` | `0.8.0` | `Apache-2.0 OR MIT` | https://github.com/contain-rs/bit-set |
| `bit-vec` | `0.8.0` | `Apache-2.0 OR MIT` | https://github.com/contain-rs/bit-vec |
| `bitflags` | `2.13.2` | `MIT OR Apache-2.0` | https://github.com/bitflags/bitflags |
| `block-buffer` | `0.12.1` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/utils |
| `brotli` | `9.1.3` | `BSD-3-Clause AND MIT` | https://github.com/dropbox/rust-brotli |
| `brotli-decompressor` | `6.4.1` | `BSD-3-Clause/MIT` | https://github.com/dropbox/rust-brotli-decompressor |
| `bs58` | `0.5.1` | `MIT/Apache-2.0` | https://github.com/Nullus157/bs58-rs |
| `bstr` | `1.14.0` | `MIT OR Apache-2.0` | https://github.com/BurntSushi/bstr |
| `bumpalo` | `3.20.4` | `MIT OR Apache-2.0` | https://github.com/fitzgen/bumpalo |
| `byteorder` | `1.5.0` | `Unlicense OR MIT` | https://github.com/BurntSushi/byteorder |
| `bytes` | `1.12.2` | `MIT` | https://github.com/tokio-rs/bytes |
| `camino` | `1.2.6` | `MIT OR Apache-2.0` | https://github.com/camino-rs/camino |
| `cargo_metadata` | `0.19.2` | `MIT` | https://github.com/oli-obk/cargo_metadata |
| `cargo_toml` | `1.0.1` | `Apache-2.0 OR MIT` | https://gitlab.com/lib.rs/cargo_toml |
| `cargo-platform` | `0.1.9` | `MIT OR Apache-2.0` | https://github.com/rust-lang/cargo |
| `cc` | `1.12.0` | `MIT OR Apache-2.0` | https://github.com/rust-lang/cc-rs |
| `cfb` | `0.14.0` | `MIT` | https://github.com/mdsteele/rust-cfb |
| `cfg-if` | `1.0.5` | `MIT OR Apache-2.0` | https://github.com/rust-lang/cfg-if |
| `chrono` | `0.4.45` | `MIT OR Apache-2.0` | https://github.com/chronotope/chrono |
| `chrono-tz` | `0.9.0` | `MIT OR Apache-2.0` | https://github.com/chronotope/chrono-tz |
| `chrono-tz-build` | `0.3.0` | `MIT OR Apache-2.0` | https://github.com/chronotope/chrono-tz |
| `clap` | `4.6.10` | `MIT OR Apache-2.0` | https://github.com/clap-rs/clap |
| `clap_builder` | `4.6.10` | `MIT OR Apache-2.0` | https://github.com/clap-rs/clap |
| `clap_derive` | `4.6.9` | `MIT OR Apache-2.0` | https://github.com/clap-rs/clap |
| `clap_lex` | `1.1.2` | `MIT OR Apache-2.0` | https://github.com/clap-rs/clap |
| `clap-cargo` | `0.18.3` | `MIT OR Apache-2.0` | https://github.com/crate-ci/clap-cargo |
| `colored` | `2.2.0` | `MPL-2.0` | https://github.com/mackwic/colored |
| `const-oid` | `0.10.3` | `Apache-2.0 OR MIT` | https://github.com/RustCrypto/formats |
| `constant_time_eq` | `0.6.2` | `CC0-1.0 OR MIT-0 OR Apache-2.0` | https://codeberg.org/cesarb/constant_time_eq |
| `cookie` | `0.18.3` | `MIT OR Apache-2.0` | https://github.com/SergioBenitez/cookie-rs |
| `core_detect` | `1.0.0` | `MIT/Apache-2.0` | https://github.com/thomcc/core_detect |
| `cpufeatures` | `0.3.1` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/utils |
| `crc32fast` | `1.5.6` | `MIT OR Apache-2.0` | https://github.com/srijs/rust-crc32fast |
| `crossbeam-channel` | `0.5.17` | `MIT OR Apache-2.0` | https://github.com/crossbeam-rs/crossbeam |
| `crossbeam-deque` | `0.8.8` | `MIT OR Apache-2.0` | https://github.com/crossbeam-rs/crossbeam |
| `crossbeam-epoch` | `0.9.21` | `MIT OR Apache-2.0` | https://github.com/crossbeam-rs/crossbeam |
| `crossbeam-utils` | `0.8.23` | `MIT OR Apache-2.0` | https://github.com/crossbeam-rs/crossbeam |
| `crypto-common` | `0.2.2` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/traits |
| `cssparser` | `0.37.0` | `MPL-2.0` | https://github.com/servo/rust-cssparser |
| `cssparser-macros` | `0.7.1` | `MPL-2.0` | https://github.com/servo/rust-cssparser |
| `ctor` | `1.0.14` | `Apache-2.0 OR MIT` | https://github.com/mmastrac/linktime |
| `darling` | `0.24.1` | `MIT` | https://github.com/TedDriggs/darling |
| `darling_core` | `0.24.1` | `MIT` | https://github.com/TedDriggs/darling |
| `darling_macro` | `0.24.1` | `MIT` | https://github.com/TedDriggs/darling |
| `dashmap` | `6.2.1` | `MIT` | https://github.com/xacrimon/dashmap |
| `deranged` | `0.5.9` | `MIT OR Apache-2.0` | https://github.com/jhpratt/deranged |
| `derive_arbitrary` | `1.5.0` | `MIT OR Apache-2.0` | https://github.com/rust-fuzz/arbitrary |
| `derive_more` | `2.1.1` | `MIT` | https://github.com/JelteF/derive_more |
| `derive_more-impl` | `2.1.1` | `MIT` | https://github.com/JelteF/derive_more |
| `deunicode` | `1.6.2` | `BSD-3-Clause` | https://github.com/kornelski/deunicode/ |
| `digest` | `0.11.3` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/traits |
| `dirs` | `7.0.0` | `MIT OR Apache-2.0` | https://codeberg.org/dirs/dirs-rs |
| `dirs-sys` | `0.5.0` | `MIT OR Apache-2.0` | https://github.com/dirs-dev/dirs-sys-rs |
| `displaydoc` | `0.2.7` | `MIT OR Apache-2.0` | https://github.com/yaahc/displaydoc |
| `dom_query` | `0.28.0` | `MIT` | https://github.com/niklak/dom_query |
| `dpi` | `0.1.2` | `Apache-2.0 AND MIT` | https://github.com/rust-windowing/winit |
| `dtoa` | `1.0.11` | `MIT OR Apache-2.0` | https://github.com/dtolnay/dtoa |
| `dtoa-short` | `0.3.5` | `MPL-2.0` | https://github.com/upsuper/dtoa-short |
| `dunce` | `1.0.5` | `CC0-1.0 OR MIT-0 OR Apache-2.0` | https://gitlab.com/kornelski/dunce |
| `dyn-clone` | `1.0.20` | `MIT OR Apache-2.0` | https://github.com/dtolnay/dyn-clone |
| `either` | `1.19.0` | `MIT OR Apache-2.0` | https://github.com/rayon-rs/either |
| `embed-resource` | `3.0.12` | `MIT` | https://github.com/nabijaczleweli/rust-embed-resource |
| `encoding_rs` | `0.8.44` | `(Apache-2.0 OR MIT) AND BSD-3-Clause` | https://github.com/hsivonen/encoding_rs |
| `encoding_rs_io` | `0.1.8` | `MIT OR Apache-2.0` | https://github.com/BurntSushi/encoding_rs_io |
| `equivalent` | `1.0.3` | `Apache-2.0 OR MIT` | https://github.com/indexmap-rs/equivalent |
| `erased-serde` | `0.4.11` | `MIT OR Apache-2.0` | https://github.com/dtolnay/erased-serde |
| `etcetera` | `0.8.0` | `MIT OR Apache-2.0` | https://github.com/lunacookies/etcetera |
| `fastrand` | `2.5.0` | `Apache-2.0 OR MIT` | https://github.com/smol-rs/fastrand |
| `fdeflate` | `0.3.7` | `MIT OR Apache-2.0` | https://github.com/image-rs/fdeflate |
| `find-msvc-tools` | `0.1.16` | `MIT OR Apache-2.0` | https://github.com/rust-lang/cc-rs |
| `flate2` | `1.1.11` | `MIT OR Apache-2.0` | https://github.com/rust-lang/flate2-rs |
| `fnv` | `1.0.7` | `Apache-2.0 / MIT` | https://github.com/servo/rust-fnv |
| `foldhash` | `0.2.0` | `Zlib` | https://github.com/orlp/foldhash |
| `form_urlencoded` | `1.2.3` | `MIT OR Apache-2.0` | https://github.com/servo/rust-url |
| `getrandom` | `0.2.17` | `MIT OR Apache-2.0` | https://github.com/rust-random/getrandom |
| `getrandom` | `0.3.4` | `MIT OR Apache-2.0` | https://github.com/rust-random/getrandom |
| `getrandom` | `0.4.3` | `MIT OR Apache-2.0` | https://github.com/rust-random/getrandom |
| `glob` | `0.3.4` | `MIT OR Apache-2.0` | https://github.com/rust-lang/glob |
| `globset` | `0.4.22` | `Unlicense OR MIT` | https://github.com/BurntSushi/ripgrep/tree/master/crates/globset |
| `globwalk` | `0.9.1` | `MIT` | https://github.com/gilnaa/globwalk |
| `grep-matcher` | `0.1.10` | `Unlicense OR MIT` | https://github.com/BurntSushi/ripgrep/tree/master/crates/matcher |
| `grep-searcher` | `0.1.18` | `Unlicense OR MIT` | https://github.com/BurntSushi/ripgrep/tree/master/crates/searcher |
| `hashbrown` | `0.12.3` | `MIT OR Apache-2.0` | https://github.com/rust-lang/hashbrown |
| `hashbrown` | `0.14.5` | `MIT OR Apache-2.0` | https://github.com/rust-lang/hashbrown |
| `hashbrown` | `0.17.2` | `MIT OR Apache-2.0` | https://github.com/rust-lang/hashbrown |
| `heck` | `0.5.0` | `MIT OR Apache-2.0` | https://github.com/withoutboats/heck |
| `hex` | `0.4.3` | `MIT OR Apache-2.0` | https://github.com/KokaKiwi/rust-hex |
| `home` | `0.5.12` | `MIT OR Apache-2.0` | https://github.com/rust-lang/cargo |
| `html5ever` | `0.39.0` | `MIT OR Apache-2.0` | https://github.com/servo/html5ever |
| `http` | `1.5.0` | `MIT OR Apache-2.0` | https://github.com/hyperium/http |
| `humansize` | `2.1.3` | `MIT/Apache-2.0` | https://github.com/LeopoldArkham/humansize |
| `hybrid-array` | `0.4.15` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/hybrid-array |
| `ico` | `0.6.0` | `MIT` | https://github.com/mdsteele/rust-ico |
| `icu_collections` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_locale_core` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_normalizer` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_normalizer_data` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_properties` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_properties_data` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `icu_provider` | `2.4.0` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `ident_case` | `1.0.1` | `MIT/Apache-2.0` | https://github.com/TedDriggs/ident_case |
| `idna` | `1.1.0` | `MIT OR Apache-2.0` | https://github.com/servo/rust-url/ |
| `idna_adapter` | `1.2.2` | `Apache-2.0 OR MIT` | https://github.com/hsivonen/idna_adapter |
| `ignore` | `0.4.35` | `Unlicense OR MIT` | https://github.com/BurntSushi/ripgrep/tree/master/crates/ignore |
| `indexmap` | `1.9.3` | `Apache-2.0 OR MIT` | https://github.com/bluss/indexmap |
| `indexmap` | `2.14.2` | `Apache-2.0 OR MIT` | https://github.com/indexmap-rs/indexmap |
| `infer` | `0.22.0` | `MIT` | https://github.com/bojand/infer |
| `itertools` | `0.11.0` | `MIT OR Apache-2.0` | https://github.com/rust-itertools/itertools |
| `itoa` | `1.0.19` | `MIT OR Apache-2.0` | https://github.com/dtolnay/itoa |
| `jiff` | `0.2.46` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff` | `1.0.3` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-core` | `0.1.8` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-core` | `1.0.2` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-tzdb` | `0.1.10` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-tzdb` | `1.0.0` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-tzdb-platform` | `0.1.3` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `jiff-tzdb-platform` | `1.0.0` | `Unlicense OR MIT` | https://github.com/BurntSushi/jiff |
| `json-patch` | `4.2.0` | `MIT/Apache-2.0` | https://github.com/idubrov/json-patch |
| `json5` | `0.4.1` | `ISC` | https://github.com/callum-oakley/json5-rs |
| `jsonptr` | `0.7.1` | `MIT OR Apache-2.0` | https://github.com/chanced/jsonptr |
| `keyboard-types` | `0.8.3` | `MIT OR Apache-2.0` | https://github.com/rust-windowing/keyboard-types |
| `lazy_static` | `1.5.1` | `MIT OR Apache-2.0` | https://github.com/rust-lang-nursery/lazy-static.rs |
| `libc` | `0.2.191` | `MIT OR Apache-2.0` | https://github.com/rust-lang/libc |
| `libm` | `0.2.16` | `MIT` | https://github.com/rust-lang/compiler-builtins |
| `litemap` | `0.8.3` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `lock_api` | `0.4.14` | `MIT OR Apache-2.0` | https://github.com/Amanieu/parking_lot |
| `log` | `0.4.35` | `MIT OR Apache-2.0` | https://github.com/rust-lang/log |
| `markup5ever` | `0.39.0` | `MIT OR Apache-2.0` | https://github.com/servo/html5ever |
| `memchr` | `2.8.3` | `Unlicense OR MIT` | https://github.com/BurntSushi/memchr |
| `memmap2` | `0.9.12` | `MIT OR Apache-2.0` | https://github.com/RazrFalcon/memmap2-rs |
| `mime` | `0.3.18` | `MIT OR Apache-2.0` | https://github.com/hyperium/mime |
| `miniz_oxide` | `0.8.9` | `MIT OR Zlib OR Apache-2.0` | https://github.com/Frommi/miniz_oxide/tree/master/miniz_oxide |
| `miniz_oxide` | `0.9.1` | `MIT OR Zlib OR Apache-2.0` | https://github.com/Frommi/miniz_oxide/tree/master/miniz_oxide |
| `mio` | `1.2.5` | `MIT` | https://github.com/tokio-rs/mio |
| `muda` | `0.20.0` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/muda |
| `multiversion_no_op` | `1.0.0` | `Apache-2.0 OR MIT` | https://github.com/hsivonen/multiversion_no_op |
| `new_debug_unreachable` | `1.0.6` | `MIT` | https://github.com/mbrubeck/rust-debug-unreachable |
| `num-conv` | `0.2.2` | `MIT OR Apache-2.0` | https://github.com/jhpratt/num-conv |
| `num-traits` | `0.2.19` | `MIT OR Apache-2.0` | https://github.com/rust-num/num-traits |
| `object` | `0.39.1` | `Apache-2.0 OR MIT` | https://github.com/gimli-rs/object |
| `once_cell` | `1.21.4` | `MIT OR Apache-2.0` | https://github.com/matklad/once_cell |
| `option-ext` | `0.2.0` | `MPL-2.0` | https://github.com/soc/option-ext.git |
| `parking_lot` | `0.12.5` | `MIT OR Apache-2.0` | https://github.com/Amanieu/parking_lot |
| `parking_lot_core` | `0.9.12` | `MIT OR Apache-2.0` | https://github.com/Amanieu/parking_lot |
| `parse-zoneinfo` | `0.3.1` | `MIT` | https://github.com/chronotope/chrono-tz |
| `percent-encoding` | `2.3.2` | `MIT OR Apache-2.0` | https://github.com/servo/rust-url/ |
| `pest` | `2.9.7` | `MIT OR Apache-2.0` | https://github.com/pest-parser/pest |
| `pest_derive` | `2.9.7` | `MIT OR Apache-2.0` | https://github.com/pest-parser/pest |
| `pest_generator` | `2.9.7` | `MIT OR Apache-2.0` | https://github.com/pest-parser/pest |
| `pest_meta` | `2.9.7` | `MIT OR Apache-2.0` | https://github.com/pest-parser/pest |
| `pest_stack_guard` | `1.0.1` | `MIT OR Apache-2.0` | https://github.com/pest-parser/pest_stack_guard |
| `phf` | `0.11.3` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf` | `0.13.1` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_codegen` | `0.11.3` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_codegen` | `0.13.1` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_generator` | `0.11.3` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_generator` | `0.13.1` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_macros` | `0.13.1` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_shared` | `0.11.3` | `MIT` | https://github.com/rust-phf/rust-phf |
| `phf_shared` | `0.13.1` | `MIT` | https://github.com/rust-phf/rust-phf |
| `pin-project-lite` | `0.2.18` | `Apache-2.0 OR MIT` | https://github.com/taiki-e/pin-project-lite |
| `plist` | `1.10.5` | `MIT` | https://github.com/ebarnard/rust-plist/ |
| `png` | `0.18.1` | `MIT OR Apache-2.0` | https://github.com/image-rs/image-png |
| `potential_utf` | `0.1.6` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `powerfmt` | `0.2.1` | `MIT OR Apache-2.0` | https://github.com/jhpratt/powerfmt |
| `ppv-lite86` | `0.2.21` | `MIT OR Apache-2.0` | https://github.com/cryptocorrosion/cryptocorrosion |
| `precomputed-hash` | `0.1.1` | `MIT` | https://github.com/emilio/precomputed-hash |
| `proc-macro2` | `1.0.107` | `MIT OR Apache-2.0` | https://github.com/dtolnay/proc-macro2 |
| `psm` | `0.1.32` | `MIT OR Apache-2.0` | https://github.com/rust-lang/stacker/ |
| `quick-xml` | `0.42.0` | `MIT` | https://github.com/tafia/quick-xml |
| `quote` | `1.0.47` | `MIT OR Apache-2.0` | https://github.com/dtolnay/quote |
| `rand` | `0.8.8` | `MIT OR Apache-2.0` | https://github.com/rust-random/rand |
| `rand_chacha` | `0.3.1` | `MIT OR Apache-2.0` | https://github.com/rust-random/rand |
| `rand_core` | `0.6.4` | `MIT OR Apache-2.0` | https://github.com/rust-random/rand |
| `raw-window-handle` | `0.6.2` | `MIT OR Apache-2.0 OR Zlib` | https://github.com/rust-windowing/raw-window-handle |
| `rayon` | `1.12.0` | `MIT OR Apache-2.0` | https://github.com/rayon-rs/rayon |
| `rayon-core` | `1.13.0` | `MIT OR Apache-2.0` | https://github.com/rayon-rs/rayon |
| `ref-cast` | `1.0.27` | `MIT OR Apache-2.0` | https://github.com/dtolnay/ref-cast |
| `ref-cast-impl` | `1.0.27` | `MIT OR Apache-2.0` | https://github.com/dtolnay/ref-cast |
| `regex` | `1.13.2` | `MIT OR Apache-2.0` | https://github.com/rust-lang/regex |
| `regex-automata` | `0.4.19` | `MIT OR Apache-2.0` | https://github.com/rust-lang/regex |
| `regex-syntax` | `0.8.12` | `MIT OR Apache-2.0` | https://github.com/rust-lang/regex |
| `rfd` | `0.17.2` | `MIT` | https://github.com/PolyMeilex/rfd |
| `rust_xlsxwriter` | `0.105.0` | `MIT OR Apache-2.0` | https://github.com/jmcnamara/rust_xlsxwriter |
| `rustc_version` | `0.4.1` | `MIT OR Apache-2.0` | https://github.com/djc/rustc-version-rs |
| `rustc-hash` | `2.1.3` | `Apache-2.0 OR MIT` | https://github.com/rust-lang/rustc-hash |
| `rustversion` | `1.0.23` | `MIT OR Apache-2.0` | https://github.com/dtolnay/rustversion |
| `same-file` | `1.0.6` | `Unlicense/MIT` | https://github.com/BurntSushi/same-file |
| `schemars` | `0.8.22` | `MIT` | https://github.com/GREsau/schemars |
| `schemars` | `0.9.0` | `MIT` | https://github.com/GREsau/schemars |
| `schemars` | `1.2.3` | `MIT` | https://github.com/GREsau/schemars |
| `schemars_derive` | `0.8.22` | `MIT` | https://github.com/GREsau/schemars |
| `scopeguard` | `1.2.0` | `MIT OR Apache-2.0` | https://github.com/bluss/scopeguard |
| `selectors` | `0.38.0` | `MPL-2.0` | https://github.com/servo/stylo |
| `semver` | `1.0.28` | `MIT OR Apache-2.0` | https://github.com/dtolnay/semver |
| `serde` | `1.0.229` | `MIT OR Apache-2.0` | https://github.com/serde-rs/serde |
| `serde_core` | `1.0.229` | `MIT OR Apache-2.0` | https://github.com/serde-rs/serde |
| `serde_derive` | `1.0.229` | `MIT OR Apache-2.0` | https://github.com/serde-rs/serde |
| `serde_derive_internals` | `0.29.1` | `MIT OR Apache-2.0` | https://github.com/serde-rs/serde |
| `serde_json` | `1.0.154` | `MIT OR Apache-2.0` | https://github.com/serde-rs/json |
| `serde_repr` | `0.1.21` | `MIT OR Apache-2.0` | https://github.com/dtolnay/serde-repr |
| `serde_spanned` | `1.1.3` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `serde_with` | `3.25.0` | `MIT OR Apache-2.0` | https://github.com/jonasbb/serde_with/ |
| `serde_with_macros` | `3.25.0` | `MIT OR Apache-2.0` | https://github.com/jonasbb/serde_with/ |
| `serde-untagged` | `0.1.9` | `MIT OR Apache-2.0` | https://github.com/dtolnay/serde-untagged |
| `serialize-to-javascript` | `0.1.2` | `MIT OR Apache-2.0` | https://github.com/chippers/serialize-to-javascript |
| `serialize-to-javascript-impl` | `0.1.2` | `MIT OR Apache-2.0` | https://github.com/chippers/serialize-to-javascript |
| `servo_arc` | `0.4.3` | `MIT OR Apache-2.0` | https://github.com/servo/stylo |
| `sha2` | `0.11.2` | `MIT OR Apache-2.0` | https://github.com/RustCrypto/hashes |
| `shlex` | `2.0.1` | `MIT OR Apache-2.0` | https://github.com/comex/rust-shlex |
| `simd-adler32` | `0.3.10` | `MIT` | https://github.com/mcountryman/simd-adler32 |
| `simdutf8` | `0.1.5` | `MIT OR Apache-2.0` | https://github.com/rusticstuff/simdutf8 |
| `siphasher` | `1.0.4` | `MIT OR Apache-2.0` | https://github.com/jedisct1/rust-siphash |
| `slug` | `0.1.6` | `MIT/Apache-2.0` | https://github.com/Stebalien/slug-rs |
| `smallvec` | `1.16.6` | `MIT OR Apache-2.0` | https://github.com/smallvec/smallvec |
| `socket2` | `0.6.5` | `MIT OR Apache-2.0` | https://github.com/rust-lang/socket2 |
| `softbuffer` | `0.4.8` | `MIT OR Apache-2.0` | https://github.com/rust-windowing/softbuffer |
| `stable_deref_trait` | `1.2.1` | `MIT OR Apache-2.0` | https://github.com/storyyeller/stable_deref_trait |
| `stacker` | `0.1.25` | `MIT OR Apache-2.0` | https://github.com/rust-lang/stacker |
| `static_vcruntime` | `3.0.0` | `MIT OR Apache-2.0 OR Zlib` | https://github.com/ChrisDenton/static_vcruntime |
| `string_cache` | `0.9.0` | `MIT OR Apache-2.0` | https://github.com/servo/string-cache |
| `string_cache_codegen` | `0.6.1` | `MIT OR Apache-2.0` | https://github.com/servo/string-cache |
| `strsim` | `0.11.1` | `MIT` | https://github.com/rapidfuzz/strsim-rs |
| `syn` | `2.0.119` | `MIT OR Apache-2.0` | https://github.com/dtolnay/syn |
| `syn` | `3.0.10` | `MIT OR Apache-2.0` | https://github.com/dtolnay/syn |
| `synstructure` | `0.14.0` | `MIT` | https://github.com/mystor/synstructure |
| `table_formatter` | `0.6.1` | `MIT OR Apache-2.0` | https://github.com/Embers-of-the-Fire/rust-table-formatter.git |
| `tao` | `0.37.3` | `Apache-2.0` | https://github.com/tauri-apps/tao |
| `tauri` | `2.12.7` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-build` | `2.7.6` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-codegen` | `2.7.6` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-macros` | `2.7.6` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-plugin` | `2.7.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-plugin-dialog` | `2.8.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/plugins-workspace |
| `tauri-plugin-fs` | `2.7.1` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/plugins-workspace |
| `tauri-runtime` | `2.12.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-runtime-wry` | `2.12.5` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-utils` | `2.10.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `tauri-winres` | `0.3.7` | `MIT` | https://github.com/tauri-apps/winres |
| `tempfile` | `3.27.0` | `MIT OR Apache-2.0` | https://github.com/Stebalien/tempfile |
| `tendril` | `0.5.1` | `MIT OR Apache-2.0` | https://github.com/servo/html5ever |
| `tera` | `1.20.1` | `MIT` | https://github.com/Keats/tera |
| `term_size` | `0.3.2` | `MIT/Apache-2.0` | https://github.com/kbknapp/term_size-rs.git |
| `thiserror` | `1.0.69` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror |
| `thiserror` | `2.0.21` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror |
| `thiserror-impl` | `1.0.69` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror |
| `thiserror-impl` | `2.0.21` | `MIT OR Apache-2.0` | https://github.com/dtolnay/thiserror |
| `time` | `0.3.55` | `MIT OR Apache-2.0` | https://github.com/time-rs/time |
| `time-core` | `0.1.9` | `MIT OR Apache-2.0` | https://github.com/time-rs/time |
| `time-macros` | `0.2.32` | `MIT OR Apache-2.0` | https://github.com/time-rs/time |
| `tinystr` | `0.8.5` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `tinyvec` | `1.13.3` | `Zlib OR Apache-2.0 OR MIT` | https://github.com/Lokathor/tinyvec |
| `tokei` | `15.0.0` | `MIT OR Apache-2.0` | https://github.com/XAMPPRocky/tokei.git |
| `tokio` | `1.54.1` | `MIT` | https://github.com/tokio-rs/tokio |
| `toml` | `0.9.12+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `toml` | `1.2.3+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `toml_datetime` | `0.7.5+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `toml_datetime` | `1.1.3+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `toml_parser` | `1.1.7+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `toml_writer` | `1.2.0+spec-1.1.0` | `MIT OR Apache-2.0` | https://github.com/toml-rs/toml |
| `tracing` | `0.1.44` | `MIT` | https://github.com/tokio-rs/tracing |
| `tracing-core` | `0.1.36` | `MIT` | https://github.com/tokio-rs/tracing |
| `tray-icon` | `0.25.1` | `MIT OR Apache-2.0` | https://github.com/tauri-apps/tray-icon |
| `typed-path` | `0.13.0` | `MIT OR Apache-2.0` | https://github.com/chipsenkbeil/typed-path |
| `typeid` | `1.0.3` | `MIT OR Apache-2.0` | https://github.com/dtolnay/typeid |
| `typenum` | `1.20.1` | `MIT OR Apache-2.0` | https://github.com/paholg/typenum |
| `ucd-trie` | `0.1.8` | `MIT OR Apache-2.0` | https://github.com/BurntSushi/ucd-generate |
| `unicode-ident` | `1.0.27` | `(MIT OR Apache-2.0) AND Unicode-3.0` | https://github.com/dtolnay/unicode-ident |
| `unicode-segmentation` | `1.13.3` | `MIT OR Apache-2.0` | https://github.com/unicode-rs/unicode-segmentation |
| `url` | `2.5.9` | `MIT OR Apache-2.0` | https://github.com/servo/rust-url |
| `urlpattern` | `0.6.0` | `MIT` | https://github.com/denoland/rust-urlpattern |
| `utf_types` | `1.0.0` | `Apache-2.0 OR MIT` | https://github.com/hsivonen/utf_types |
| `utf8_iter` | `1.1.0` | `Apache-2.0 OR MIT` | https://github.com/hsivonen/utf8_iter |
| `uuid` | `1.29.3` | `Apache-2.0 OR MIT` | https://github.com/uuid-rs/uuid |
| `version_check` | `0.9.5` | `MIT/Apache-2.0` | https://github.com/SergioBenitez/version_check |
| `vswhom` | `0.1.0` | `MIT` | https://github.com/nabijaczleweli/vswhom.rs |
| `vswhom-sys` | `0.1.3` | `MIT` | https://github.com/nabijaczleweli/vswhom-sys.rs |
| `walkdir` | `2.5.1` | `Unlicense/MIT` | https://github.com/BurntSushi/walkdir |
| `web_atoms` | `0.2.6` | `MIT OR Apache-2.0` | https://github.com/servo/html5ever |
| `web-time` | `1.1.0` | `MIT OR Apache-2.0` | https://github.com/daxpedda/web-time |
| `webview2-com` | `0.39.1` | `MIT` | https://github.com/wravery/webview2-rs |
| `webview2-com-macros` | `0.8.1` | `MIT` | https://github.com/wravery/webview2-rs |
| `webview2-com-sys` | `0.39.1` | `MIT` | https://github.com/wravery/webview2-rs |
| `winapi` | `0.3.9` | `MIT/Apache-2.0` | https://github.com/retep998/winapi-rs |
| `winapi-util` | `0.1.11` | `Unlicense OR MIT` | https://github.com/BurntSushi/winapi-util |
| `window-vibrancy` | `0.8.1` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri-plugin-vibrancy |
| `windows` | `0.62.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows_x86_64_msvc` | `0.48.5` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows_x86_64_msvc` | `0.52.6` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-collections` | `0.3.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-core` | `0.62.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-future` | `0.3.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-implement` | `0.60.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-interface` | `0.59.3` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-link` | `0.2.1` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-numerics` | `0.3.1` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-result` | `0.4.1` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-strings` | `0.5.1` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-sys` | `0.48.0` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-sys` | `0.59.0` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-sys` | `0.61.2` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-targets` | `0.48.5` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-targets` | `0.52.6` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-threading` | `0.2.1` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `windows-version` | `0.1.7` | `MIT OR Apache-2.0` | https://github.com/microsoft/windows-rs |
| `winnow` | `0.7.15` | `MIT` | https://github.com/winnow-rs/winnow |
| `winnow` | `1.0.5` | `MIT` | https://github.com/winnow-rs/winnow |
| `winreg` | `0.56.0` | `MIT` | https://github.com/gentoo90/winreg-rs |
| `writeable` | `0.6.4` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `wry` | `0.57.4` | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/wry |
| `yoke` | `0.8.4` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `yoke-derive` | `0.8.4` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zerocopy` | `0.8.66` | `BSD-2-Clause OR Apache-2.0 OR MIT` | https://github.com/google/zerocopy |
| `zerofrom` | `0.1.8` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zerofrom-derive` | `0.1.8` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zeroize` | `1.9.2` | `Apache-2.0 OR MIT` | https://github.com/RustCrypto/utils |
| `zeroize_derive` | `1.5.0` | `Apache-2.0 OR MIT` | https://github.com/RustCrypto/utils |
| `zerotrie` | `0.2.5` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zerovec` | `0.11.9` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zerovec-derive` | `0.11.7` | `Unicode-3.0` | https://github.com/unicode-org/icu4x |
| `zip` | `9.9.0` | `MIT` | https://github.com/zip-rs/zip2 |
| `zlib-rs` | `0.6.9` | `Zlib` | https://github.com/trifectatechfoundation/zlib-rs |
| `zmij` | `1.0.23` | `MIT` | https://github.com/dtolnay/zmij |
| `zopfli` | `0.8.4` | `Apache-2.0` | https://github.com/zopfli-rs/zopfli |

## All npm Packages (Direct & Transitive)

| Package | Version | Scope | License | Repository |
|---|---|---|---|---|
| `@adobe/css-tools` | `4.5.0` | Dev | `MIT` | https://github.com/adobe/css-tools |
| `@asamuzakjp/css-color` | `5.1.11` | Dev | `MIT` | https://github.com/asamuzaK/cssColor |
| `@asamuzakjp/dom-selector` | `7.1.1` | Dev | `MIT` | https://github.com/asamuzaK/domSelector |
| `@asamuzakjp/generational-cache` | `1.0.1` | Dev | `MIT` | https://github.com/asamuzaK/generationalCache |
| `@asamuzakjp/nwsapi` | `2.3.9` | Dev | `MIT` | git://github.com/dperini/nwsapi |
| `@babel/code-frame` | `7.29.7` | Dev | `MIT` | https://github.com/babel/babel |
| `@babel/helper-validator-identifier` | `7.29.7` | Dev | `MIT` | https://github.com/babel/babel |
| `@babel/runtime` | `7.29.16` | Dev | `MIT` | https://github.com/babel/babel |
| `@bramus/specificity` | `2.4.5` | Dev | `MIT` | https://github.com/bramus/specificity |
| `@csstools/color-helpers` | `6.1.3` | Dev | `MIT-0` | https://github.com/csstools/postcss-plugins |
| `@csstools/css-calc` | `3.4.4` | Dev | `MIT` | https://github.com/csstools/postcss-plugins |
| `@csstools/css-color-parser` | `4.2.8` | Dev | `MIT` | https://github.com/csstools/postcss-plugins |
| `@csstools/css-parser-algorithms` | `4.0.3` | Dev | `MIT` | https://github.com/csstools/postcss-plugins |
| `@csstools/css-syntax-patches-for-csstree` | `1.1.17` | Dev | `MIT-0` | https://github.com/csstools/postcss-plugins |
| `@csstools/css-tokenizer` | `4.0.3` | Dev | `MIT` | https://github.com/csstools/postcss-plugins |
| `@emnapi/core` | `1.11.3` | Runtime | `MIT` | https://github.com/toyobayashi/emnapi |
| `@emnapi/runtime` | `1.11.3` | Runtime | `MIT` | https://github.com/toyobayashi/emnapi |
| `@emnapi/wasi-threads` | `1.2.3` | Runtime | `MIT` | https://github.com/toyobayashi/emnapi |
| `@exodus/bytes` | `1.16.0` | Dev | `MIT` | https://github.com/ExodusOSS/bytes |
| `@floating-ui/core` | `1.8.0` | Runtime | `MIT` | https://github.com/floating-ui/floating-ui |
| `@floating-ui/dom` | `1.8.0` | Runtime | `MIT` | https://github.com/floating-ui/floating-ui |
| `@floating-ui/react-dom` | `2.1.9` | Runtime | `MIT` | https://github.com/floating-ui/floating-ui |
| `@floating-ui/utils` | `0.2.12` | Runtime | `MIT` | https://github.com/floating-ui/floating-ui |
| `@jridgewell/gen-mapping` | `0.3.13` | Runtime | `MIT` | https://github.com/jridgewell/sourcemaps |
| `@jridgewell/remapping` | `2.3.5` | Runtime | `MIT` | https://github.com/jridgewell/sourcemaps |
| `@jridgewell/resolve-uri` | `3.1.3` | Runtime | `MIT` | https://github.com/jridgewell/resolve-uri |
| `@jridgewell/sourcemap-codec` | `1.6.0` | Runtime | `MIT` | https://github.com/jridgewell/sourcemaps |
| `@jridgewell/trace-mapping` | `0.3.31` | Runtime | `MIT` | https://github.com/jridgewell/sourcemaps |
| `@napi-rs/wasm-runtime` | `1.2.2` | Runtime | `MIT` | https://github.com/napi-rs/napi-rs |
| `@oxc-project/types` | `0.160.0` | Runtime | `MIT` | https://github.com/oxc-project/oxc |
| `@radix-ui/number` | `1.1.3` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/primitive` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-arrow` | `1.1.17` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-collection` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-compose-refs` | `1.1.5` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-context` | `1.3.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-dialog` | `1.3.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-direction` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-dismissable-layer` | `1.2.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-focus-guards` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-focus-scope` | `1.3.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-id` | `1.1.4` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-popper` | `1.4.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-portal` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-presence` | `1.1.11` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-primitive` | `2.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-roving-focus` | `1.2.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-select` | `2.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-separator` | `1.2.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-slot` | `1.5.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-switch` | `1.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-tabs` | `1.2.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-tooltip` | `1.4.1` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-callback-ref` | `1.1.5` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-controllable-state` | `1.3.0` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-effect-event` | `0.0.5` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-is-hydrated` | `0.1.3` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-layout-effect` | `1.1.4` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-rect` | `1.1.4` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-use-size` | `1.1.5` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/react-visually-hidden` | `1.2.13` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@radix-ui/rect` | `1.1.3` | Runtime | `MIT` | https://github.com/radix-ui/primitives |
| `@reduxjs/toolkit` | `2.16.0` | Runtime | `MIT` | https://github.com/reduxjs/redux-toolkit |
| `@rolldown/binding-android-arm-eabi` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-android-arm-eabi |
| `@rolldown/binding-android-arm64` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-android-arm64 |
| `@rolldown/binding-darwin-arm64` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-darwin-arm64 |
| `@rolldown/binding-darwin-x64` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-darwin-x64 |
| `@rolldown/binding-freebsd-x64` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-freebsd-x64 |
| `@rolldown/binding-linux-arm-gnueabihf` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-arm-gnueabihf |
| `@rolldown/binding-linux-arm64-gnu` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-arm64-gnu |
| `@rolldown/binding-linux-arm64-musl` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-arm64-musl |
| `@rolldown/binding-linux-ppc64-gnu` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-ppc64-gnu |
| `@rolldown/binding-linux-s390x-gnu` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-s390x-gnu |
| `@rolldown/binding-linux-x64-gnu` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-x64-gnu |
| `@rolldown/binding-linux-x64-musl` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-linux-x64-musl |
| `@rolldown/binding-openharmony-arm64` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-openharmony-arm64 |
| `@rolldown/binding-wasm32-wasi` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-wasm32-wasi |
| `@rolldown/binding-win32-arm64-msvc` | `1.3.4` | Runtime | `MIT` | https://www.npmjs.com/package/@rolldown/binding-win32-arm64-msvc |
| `@rolldown/binding-win32-x64-msvc` | `1.3.4` | Runtime | `MIT` | https://github.com/rolldown/rolldown |
| `@rolldown/pluginutils` | `1.1.1` | Runtime | `MIT` | https://github.com/rolldown/plugins |
| `@standard-schema/spec` | `1.1.0` | Runtime | `MIT` | https://github.com/standard-schema/standard-schema |
| `@standard-schema/utils` | `0.3.0` | Runtime | `MIT` | https://github.com/standard-schema/standard-schema |
| `@tailwindcss/node` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `@tailwindcss/oxide` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `@tailwindcss/oxide-android-arm64` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-android-arm64 |
| `@tailwindcss/oxide-darwin-arm64` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-darwin-arm64 |
| `@tailwindcss/oxide-darwin-x64` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-darwin-x64 |
| `@tailwindcss/oxide-freebsd-x64` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-freebsd-x64 |
| `@tailwindcss/oxide-linux-arm-gnueabihf` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-linux-arm-gnueabihf |
| `@tailwindcss/oxide-linux-arm64-gnu` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-linux-arm64-gnu |
| `@tailwindcss/oxide-linux-arm64-musl` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-linux-arm64-musl |
| `@tailwindcss/oxide-linux-x64-gnu` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-linux-x64-gnu |
| `@tailwindcss/oxide-linux-x64-musl` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-linux-x64-musl |
| `@tailwindcss/oxide-wasm32-wasi` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `@tailwindcss/oxide-win32-arm64-msvc` | `4.3.5` | Runtime | `MIT` | https://www.npmjs.com/package/@tailwindcss/oxide-win32-arm64-msvc |
| `@tailwindcss/oxide-win32-x64-msvc` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `@tailwindcss/vite` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `@tanstack/react-virtual` | `3.14.30` | Runtime | `MIT` | https://github.com/TanStack/virtual |
| `@tanstack/virtual-core` | `3.19.15` | Runtime | `MIT` | https://github.com/TanStack/virtual |
| `@tauri-apps/api` | `2.12.5` | Runtime | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `@tauri-apps/cli` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `@tauri-apps/cli-darwin-arm64` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-darwin-arm64 |
| `@tauri-apps/cli-darwin-x64` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-darwin-x64 |
| `@tauri-apps/cli-linux-arm-gnueabihf` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-arm-gnueabihf |
| `@tauri-apps/cli-linux-arm64-gnu` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-arm64-gnu |
| `@tauri-apps/cli-linux-arm64-musl` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-arm64-musl |
| `@tauri-apps/cli-linux-riscv64-gnu` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-riscv64-gnu |
| `@tauri-apps/cli-linux-x64-gnu` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-x64-gnu |
| `@tauri-apps/cli-linux-x64-musl` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-linux-x64-musl |
| `@tauri-apps/cli-win32-arm64-msvc` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-win32-arm64-msvc |
| `@tauri-apps/cli-win32-ia32-msvc` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://www.npmjs.com/package/@tauri-apps/cli-win32-ia32-msvc |
| `@tauri-apps/cli-win32-x64-msvc` | `2.13.0` | Dev | `Apache-2.0 OR MIT` | https://github.com/tauri-apps/tauri |
| `@tauri-apps/plugin-dialog` | `2.8.4` | Runtime | `MIT OR Apache-2.0` | https://github.com/tauri-apps/plugins-workspace |
| `@testing-library/dom` | `10.4.2` | Dev | `MIT` | https://github.com/testing-library/dom-testing-library |
| `@testing-library/jest-dom` | `8.0.0` | Dev | `MIT` | https://github.com/testing-library/jest-dom |
| `@testing-library/react` | `16.3.3` | Dev | `MIT` | https://github.com/testing-library/react-testing-library |
| `@testing-library/user-event` | `14.6.13` | Dev | `MIT` | https://github.com/testing-library/user-event |
| `@tybys/wasm-util` | `0.10.3` | Runtime | `MIT` | https://github.com/toyobayashi/wasm-util |
| `@types/aria-query` | `5.0.4` | Dev | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/chai` | `5.2.3` | Dev | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-array` | `3.2.2` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-color` | `3.1.3` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-ease` | `3.0.2` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-interpolate` | `3.0.4` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-path` | `3.1.1` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-scale` | `4.0.9` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-shape` | `3.2.0` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-time` | `3.0.4` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/d3-timer` | `3.0.2` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/deep-eql` | `4.0.2` | Dev | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/estree` | `1.0.11` | Dev | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/node` | `26.6.11` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/react` | `19.3.3` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/react-dom` | `19.3.0` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/use-sync-external-store` | `0.0.6` | Runtime | `MIT` | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@vitejs/plugin-react` | `6.3.0` | Dev | `MIT` | https://github.com/vitejs/vite-plugin-react |
| `@vitest/mocker` | `5.1.2` | Dev | `MIT` | https://github.com/vitest-dev/vitest |
| `@vitest/spy` | `5.1.2` | Dev | `MIT` | https://github.com/vitest-dev/vitest |
| `ansi-regex` | `5.0.1` | Dev | `MIT` | chalk/ansi-regex |
| `ansi-styles` | `5.2.0` | Dev | `MIT` | chalk/ansi-styles |
| `aria-hidden` | `1.2.6` | Runtime | `MIT` | https://github.com/theKashey/aria-hidden |
| `aria-query` | `5.3.0` | Dev | `Apache-2.0` | https://github.com/A11yance/aria-query |
| `assertion-error` | `2.0.1` | Dev | `MIT` | git@github.com:chaijs/assertion-error |
| `bidi-js` | `1.1.0` | Dev | `MIT` | https://github.com/lojjic/bidi-js |
| `chai` | `6.3.0` | Dev | `MIT` | https://github.com/chaijs/chai |
| `class-variance-authority` | `0.7.1` | Runtime | `Apache-2.0` | https://github.com/joe-bell/cva.git |
| `clsx` | `2.1.1` | Runtime | `MIT` | lukeed/clsx |
| `css-tree` | `3.2.1` | Dev | `MIT` | csstree/csstree |
| `css.escape` | `1.5.1` | Dev | `MIT` | https://github.com/mathiasbynens/CSS.escape |
| `csstype` | `3.2.4` | Runtime | `MIT` | https://github.com/frenic/csstype |
| `d3-array` | `3.2.5` | Runtime | `ISC` | https://github.com/d3/d3-array |
| `d3-color` | `3.1.1` | Runtime | `ISC` | https://github.com/d3/d3-color |
| `d3-ease` | `3.0.2` | Runtime | `BSD-3-Clause` | https://github.com/d3/d3-ease |
| `d3-format` | `3.1.3` | Runtime | `ISC` | https://github.com/d3/d3-format |
| `d3-interpolate` | `3.0.2` | Runtime | `ISC` | https://github.com/d3/d3-interpolate |
| `d3-path` | `3.1.1` | Runtime | `ISC` | https://github.com/d3/d3-path |
| `d3-scale` | `4.0.3` | Runtime | `ISC` | https://github.com/d3/d3-scale |
| `d3-shape` | `3.2.1` | Runtime | `ISC` | https://github.com/d3/d3-shape |
| `d3-time` | `3.1.1` | Runtime | `ISC` | https://github.com/d3/d3-time |
| `d3-time-format` | `4.1.1` | Runtime | `ISC` | https://github.com/d3/d3-time-format |
| `d3-timer` | `3.0.2` | Runtime | `ISC` | https://github.com/d3/d3-timer |
| `data-urls` | `7.0.0` | Dev | `MIT` | https://github.com/jsdom/data-urls |
| `decimal.js` | `10.6.0` | Dev | `MIT` | https://github.com/MikeMcl/decimal.js |
| `decimal.js-light` | `2.5.1` | Runtime | `MIT` | https://github.com/MikeMcl/decimal.js-light |
| `dequal` | `2.0.3` | Dev | `MIT` | lukeed/dequal |
| `detect-libc` | `2.1.2` | Runtime | `Apache-2.0` | git://github.com/lovell/detect-libc |
| `detect-node-es` | `1.1.0` | Runtime | `MIT` | https://github.com/thekashey/detect-node |
| `dom-accessibility-api` | `0.5.16` | Dev | `MIT` | https://github.com/eps1lon/dom-accessibility-api |
| `dom-accessibility-api` | `0.6.3` | Dev | `MIT` | https://github.com/eps1lon/dom-accessibility-api |
| `enhanced-resolve` | `5.27.0` | Runtime | `MIT` | https://github.com/webpack/enhanced-resolve |
| `entities` | `9.0.0` | Dev | `BSD-2-Clause` | https://github.com/fb55/entities |
| `es-module-lexer` | `2.3.2` | Dev | `MIT` | https://github.com/guybedford/es-module-lexer |
| `es-toolkit` | `1.53.2` | Runtime | `MIT` | https://github.com/toss/es-toolkit |
| `estree-walker` | `3.0.3` | Dev | `MIT` | https://github.com/Rich-Harris/estree-walker |
| `eventemitter3` | `5.0.4` | Runtime | `MIT` | git://github.com/primus/eventemitter3 |
| `expect-type` | `1.4.0` | Dev | `Apache-2.0` | https://github.com/mmkal/expect-type |
| `fdir` | `6.5.0` | Runtime | `MIT` | https://github.com/thecodrr/fdir |
| `framer-motion` | `14.14.0` | Runtime | `MIT` | https://github.com/motiondivision/motion/ |
| `fsevents` | `2.3.3` | Runtime | `MIT` | https://www.npmjs.com/package/fsevents |
| `get-nonce` | `1.0.1` | Runtime | `MIT` | git@github.com:theKashey/get-nonce.git |
| `graceful-fs` | `4.2.12` | Runtime | `BlueOak-1.0.0` | https://github.com/isaacs/node-graceful-fs |
| `html-encoding-sniffer` | `6.0.0` | Dev | `MIT` | https://github.com/jsdom/html-encoding-sniffer |
| `immer` | `11.2.14` | Runtime | `MIT` | https://github.com/immerjs/immer |
| `indent-string` | `4.0.0` | Dev | `MIT` | sindresorhus/indent-string |
| `internmap` | `2.0.3` | Runtime | `ISC` | https://github.com/mbostock/internmap |
| `is-potential-custom-element-name` | `1.0.1` | Dev | `MIT` | https://github.com/mathiasbynens/is-potential-custom-element-name |
| `jiti` | `2.7.0` | Runtime | `MIT` | unjs/jiti |
| `js-tokens` | `4.0.0` | Dev | `MIT` | lydell/js-tokens |
| `jsdom` | `29.1.1` | Dev | `MIT` | https://github.com/jsdom/jsdom |
| `lightningcss` | `1.33.0` | Runtime | `MPL-2.0` | https://github.com/parcel-bundler/lightningcss |
| `lightningcss-android-arm64` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-android-arm64 |
| `lightningcss-darwin-arm64` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-darwin-arm64 |
| `lightningcss-darwin-x64` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-darwin-x64 |
| `lightningcss-freebsd-x64` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-freebsd-x64 |
| `lightningcss-linux-arm-gnueabihf` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-linux-arm-gnueabihf |
| `lightningcss-linux-arm64-gnu` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-linux-arm64-gnu |
| `lightningcss-linux-arm64-musl` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-linux-arm64-musl |
| `lightningcss-linux-x64-gnu` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-linux-x64-gnu |
| `lightningcss-linux-x64-musl` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-linux-x64-musl |
| `lightningcss-win32-arm64-msvc` | `1.33.0` | Runtime | `MPL-2.0` | https://www.npmjs.com/package/lightningcss-win32-arm64-msvc |
| `lightningcss-win32-x64-msvc` | `1.33.0` | Runtime | `MPL-2.0` | https://github.com/parcel-bundler/lightningcss |
| `lru-cache` | `11.5.4` | Dev | `BlueOak-1.0.0` | ssh://git@github.com/isaacs/node-lru-cache |
| `lucide-react` | `1.84.0` | Runtime | `ISC` | https://github.com/lucide-icons/lucide |
| `lz-string` | `1.5.0` | Dev | `MIT` | https://github.com/pieroxy/lz-string |
| `magic-string` | `1.4.5` | Runtime | `MIT` | https://github.com/Rich-Harris/magic-string |
| `mdn-data` | `2.27.1` | Dev | `CC0-1.0` | https://github.com/mdn/data |
| `min-indent` | `1.0.1` | Dev | `MIT` | https://github.com/thejameskyle/min-indent |
| `motion-dom` | `14.14.0` | Runtime | `MIT` | https://github.com/motiondivision/motion |
| `motion-utils` | `14.7.0` | Runtime | `MIT` | https://github.com/motiondivision/motion |
| `nanoid` | `3.3.20` | Runtime | `MIT` | ai/nanoid |
| `napi-windows-process-start-time` | `0.1.0` | Runtime | `MIT` | https://github.com/sapphi-red/napi-windows-process-start-time |
| `obug` | `3.0.0` | Dev | `MIT` | https://github.com/sxzz/obug |
| `parse5` | `8.1.1` | Dev | `MIT` | git://github.com/inikulin/parse5 |
| `picocolors` | `1.1.1` | Runtime | `ISC` | alexeyraspopov/picocolors |
| `picomatch` | `4.0.7` | Runtime | `MIT` | micromatch/picomatch |
| `postcss` | `8.5.34` | Runtime | `MIT` | postcss/postcss |
| `pretty-format` | `27.5.1` | Dev | `MIT` | https://github.com/facebook/jest |
| `punycode` | `2.3.1` | Dev | `MIT` | https://github.com/mathiasbynens/punycode.js |
| `react` | `19.3.1` | Runtime | `MIT` | https://github.com/react/react |
| `react-dom` | `19.3.1` | Runtime | `MIT` | https://github.com/react/react |
| `react-is` | `17.0.2` | Dev | `MIT` | https://github.com/facebook/react |
| `react-is` | `19.3.1` | Runtime | `MIT` | https://github.com/react/react |
| `react-redux` | `9.3.1` | Runtime | `MIT` | github:reduxjs/react-redux |
| `react-remove-scroll` | `2.7.2` | Runtime | `MIT` | https://github.com/theKashey/react-remove-scroll |
| `react-remove-scroll-bar` | `2.3.8` | Runtime | `MIT` | https://github.com/theKashey/react-remove-scroll-bar |
| `react-style-singleton` | `2.2.3` | Runtime | `MIT` | https://github.com/theKashey/react-style-singleton |
| `recharts` | `3.11.3` | Runtime | `MIT` | https://github.com/recharts/recharts |
| `redent` | `3.0.0` | Dev | `MIT` | sindresorhus/redent |
| `redux` | `5.0.1` | Runtime | `MIT` | github:reduxjs/redux |
| `redux-thunk` | `3.1.0` | Runtime | `MIT` | github:reduxjs/redux-thunk |
| `require-from-string` | `2.0.2` | Dev | `MIT` | floatdrop/require-from-string |
| `reselect` | `5.2.0` | Runtime | `MIT` | https://github.com/reduxjs/reselect |
| `rolldown` | `1.3.4` | Runtime | `MIT` | https://github.com/rolldown/rolldown |
| `saxes` | `6.0.0` | Dev | `ISC` | https://github.com/lddubeau/saxes.git |
| `scheduler` | `0.28.0` | Runtime | `MIT` | https://github.com/react/react |
| `source-map-js` | `1.3.0` | Runtime | `BSD-3-Clause` | 7rulnik/source-map-js |
| `std-env` | `4.3.0` | Dev | `MIT` | unjs/std-env |
| `strip-indent` | `3.0.0` | Dev | `MIT` | sindresorhus/strip-indent |
| `symbol-tree` | `3.2.4` | Dev | `MIT` | https://github.com/jsdom/js-symbol-tree |
| `tailwind-merge` | `3.7.1` | Runtime | `MIT` | https://github.com/dcastil/tailwind-merge |
| `tailwindcss` | `4.3.5` | Runtime | `MIT` | https://github.com/tailwindlabs/tailwindcss |
| `tapable` | `2.3.4` | Runtime | `MIT` | http://github.com/webpack/tapable |
| `tiny-invariant` | `1.3.3` | Runtime | `MIT` | https://github.com/alexreardon/tiny-invariant |
| `tinybench` | `6.2.5` | Dev | `MIT` | tinylibs/tinybench |
| `tinyexec` | `1.4.0` | Dev | `MIT` | https://github.com/tinylibs/tinyexec |
| `tinyglobby` | `0.2.17` | Runtime | `MIT` | https://github.com/SuperchupuDev/tinyglobby |
| `tldts` | `7.6.3` | Dev | `MIT` | ssh://git@github.com/remusao/tldts |
| `tldts-core` | `7.6.3` | Dev | `MIT` | ssh://git@github.com/remusao/tldts |
| `tough-cookie` | `6.1.0` | Dev | `BSD-3-Clause` | git://github.com/salesforce/tough-cookie |
| `tr46` | `6.0.0` | Dev | `MIT` | https://github.com/jsdom/tr46 |
| `tslib` | `2.8.1` | Runtime | `0BSD` | https://github.com/Microsoft/tslib |
| `tslib` | `2.9.1` | Runtime | `0BSD` | https://github.com/Microsoft/tslib |
| `typescript` | `6.0.3` | Dev | `Apache-2.0` | https://github.com/microsoft/TypeScript |
| `undici` | `7.30.2` | Dev | `MIT` | https://github.com/nodejs/undici |
| `undici-types` | `8.9.0` | Runtime | `MIT` | https://github.com/nodejs/undici |
| `use-callback-ref` | `1.3.3` | Runtime | `MIT` | https://github.com/theKashey/use-callback-ref/ |
| `use-sidecar` | `1.1.3` | Runtime | `MIT` | https://github.com/theKashey/use-sidecar |
| `use-sync-external-store` | `1.7.0` | Runtime | `MIT` | https://github.com/react/react |
| `victory-vendor` | `38.1.1` | Runtime | `MIT AND ISC AND BSD-3-Clause` | https://github.com/FormidableLabs/victory |
| `vite` | `8.4.0` | Runtime | `MIT` | https://github.com/vitejs/vite |
| `vitest` | `5.1.2` | Dev | `MIT` | https://github.com/vitest-dev/vitest |
| `w3c-xmlserializer` | `5.0.0` | Dev | `MIT` | jsdom/w3c-xmlserializer |
| `webidl-conversions` | `8.0.1` | Dev | `BSD-2-Clause` | https://github.com/jsdom/webidl-conversions |
| `whatwg-mimetype` | `5.0.0` | Dev | `MIT` | jsdom/whatwg-mimetype |
| `whatwg-url` | `16.0.1` | Dev | `MIT` | https://github.com/jsdom/whatwg-url |
| `why-is-node-running` | `3.2.1` | Dev | `MIT` | https://github.com/mafintosh/why-is-node-running |
| `xml-name-validator` | `5.0.0` | Dev | `Apache-2.0` | jsdom/xml-name-validator |
| `xmlchars` | `2.2.0` | Dev | `MIT` | https://github.com/lddubeau/xmlchars.git |
| `zustand` | `5.1.0` | Runtime | `MIT` | https://github.com/pmndrs/zustand |

---

## Required License Texts & Attribution Notices

### Apache License 2.0 Notice
Components licensed under Apache-2.0 (including `tokei`, `rayon`, `tauri`, `tauri-plugin-dialog`, `serde`, `serde_json`, `chrono`, `uuid`, `thiserror`, and Rust ecosystem crates) are distributed in accordance with the Apache License, Version 2.0: https://www.apache.org/licenses/LICENSE-2.0

### ISC License (used by `lucide-react`, `picomatch`, `lru-cache`, etc.)
```text
Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

### BSD 2-Clause & BSD 3-Clause Notices
Redistribution and use in source and binary forms, with or without modification, are permitted provided that the conditions of the respective BSD-2-Clause (https://opensource.org/licenses/BSD-2-Clause) and BSD-3-Clause (https://opensource.org/licenses/BSD-3-Clause) licenses are met, retaining the original copyright notices and disclaimers.

### Unicode License v3 (used by `icu_*` crates)
Unicode-3.0 components are licensed under the Unicode License v3: https://www.unicode.org/license.txt

### Zlib License (used by `flate2`, `zlib-rs`, `adler2`, etc.)
Zlib-licensed components are provided as-is without warranty; origin is not misrepresented (https://opensource.org/licenses/Zlib).

### Mozilla Public License 2.0 (MPL-2.0)
Unmodified MPL-2.0 components listed above are governed by the Mozilla Public License, v. 2.0: https://opensource.org/licenses/MPL-2.0
