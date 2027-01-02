# AGENTS.md

AI coding assistants (Claude, Copilot, Cursor and others) follow this guidance in
the finos/morphir-projects repository.

## Project overview

**finos/morphir-projects** (until 2027-01-02: `finos/morphir-extensions`) holds
[Morphir](https://morphir.finos.org) extensions, language bindings and tools that do not
belong to one language repository, such as schema and interface backends. Each extension is
released from here as an attested bundle that a Morphir CLI can verify and install.

- The main Morphir CLI is the MoonBit CLI,
  [finos/morphir-moonbit](https://github.com/finos/morphir-moonbit). Its worker host
  runs any extension that conforms to the Morphir Extension Protocol (MEP) and to a
  supported runtime. The Rust CLI in
  [finos/morphir-rust](https://github.com/finos/morphir-rust) is being sunset.
- The protocol and IR specifications are in
  [finos/morphir](https://github.com/finos/morphir) (`spec/mep`, `spec/ir`).
- An extension that belongs to one language (for example Gleam, Elm or Python)
  lives in that language's repository, not here. Blood is the exception, because it
  has no Morphir repository of its own: its library and its extension are in
  `bindings/blood/`.

## Repository structure

```
morphir-projects/
├── openspec/            # OpenSpec changes and specs (shared html-design schema)
├── .config/mise/        # Tool pins and file-based tasks
│   ├── config.toml      # Repository tools (OpenSpec, mission-control tools CLI, bun, actionlint)
│   └── tasks/           # mise tasks
├── rust/                # Rust extensions (one Cargo workspace)
├── bindings/blood/      # Blood library and extension (one Blood workspace)
├── .github/             # Workflows, skills and agent profiles
├── .beads/              # Configuration for the shared beads tracker
├── docs/, website/      # FINOS project website
└── AGENTS.md            # This file
```

### Rust extensions

`rust/` is one Cargo workspace. Each crate under `rust/crates/` is one extension:

| Crate | Extension id | Targets |
| --- | --- | --- |
| `morphir-avro-extension` | `morphir-avro` | `avro` |
| `morphir-openapi-extension` | `morphir-openapi` | `openapi`, `json-schema` |

The crates and their history come from finos/morphir-rust (OpenSpec change
`move-avro-and-openapi-extensions`). Each builds to an Extism guest
(`wasm32-unknown-unknown`) that speaks MEP `0.2.0-draft.1` (with
`morphir.backend.generateModel` for the JSON model tuple of IR `4.0.0`) and MEP
`0.1` (OpenSpec change `add-mep-model-generation`). Rust tools are in
`.config/mise/config.rust.toml`; select them with `MISE_ENV=rust`, so jobs that do
not build Rust do not install it.

```sh
MISE_ENV=rust mise run rust:fmt     # --fix to format
MISE_ENV=rust mise run rust:lint    # clippy, host and wasm32
MISE_ENV=rust mise run rust:test
MISE_ENV=rust mise run rust:wasm    # build, validate, import check
MISE_ENV=rust mise run rust:guest-check   # Extism session: parity with native, claims
MISE_ENV=rust mise run rust:avro-idl      # Apache Avro Tools on the IDL goldens (Java)
MISE_ENV=rust mise run rust:bundle <short-id>   # local bundle in rust/target/bundle, also for Blood
```

A guest may import only `extism:host/env`. `rust:wasm` fails on any other import.

- `rust/extensions.toml` declares each extension (short id, crate, extension id,
  module, extra release checks). The release workflow and the bundle script read
  it; a new extension needs one entry there and no workflow change.
  `bindings/blood/extensions.toml` does the same for the extensions in Blood. A short
  id must be in only one of the two lists.
- Each crate has `claims/expected.json`: the claims that the module must
  describe. Update it with any change to the identity or capabilities.
- `crates/extension-guest-check` (not published) loads a built module with the
  Extism runtime, runs an MEP 0.1 session and an MEP `0.2.0-draft.1` session and
  compares every fixture with the native crate. Its binary prints the claims for
  `release.json`.
- `mise run qualify:moonbit` runs a bundle on the MoonBit worker host (native and
  Node CLI), with plain IR and, when the claims hold the JSON model tuple, with a
  model envelope. `--model <file>` replaces its fixtures: use the files in
  `bindings/blood/samples` for `morphir-blood`, which refuses one fixture. Run it before each release tag and put its record in the pull
  request or issue that prepares the tag.

### Blood binding

`bindings/blood/` is one [Blood](https://github.com/anomalyco/blood) workspace
(OpenSpec changes `add-blood-ir-binding`, `add-blood-extension`, `add-blood-document-trees`,
`add-blood-cli`, `add-blood-cli-generate`, `add-blood-cli-extensions`, `add-blood-cli-configuration` and
`add-blood-yaml`):

| Package | Purpose |
| --- | --- |
| `morphir_ir` | The library: reads, writes and converts IR versions 1 to 4, in JSON and YAML |
| `morphir_ir_fs` | Document trees in directories, for `morphir_ir` |
| `morphir_cli` | The command line program `morphir-blood`: `generate`, `migrate` and `validate`. `generate` calls `morphir_blood_gen` directly, and with `--extension` or a configuration it runs a Morphir extension |
| `morphir_config` | Finds, reads and merges `morphir.toml` and `morphir.yaml`, for `morphir_cli`. Pure: the caller gives the variables and a function that reads a file |
| `morphir_extension_host` | Runs Morphir extensions in Wasmtime, for `morphir_cli`. Only on Linux x86-64, macOS arm64 and Windows x86-64 |
| `morphir_mck_adapter` | Adapter for the Morphir Compatibility Kit |
| `morphir_wasm_check` | WebAssembly self-test at the depth limit |
| `morphir_blood_extension` | The extension `morphir-blood`, target `blood`: an Extism guest on MEP `0.2.0-draft.1` and `0.1` |
| `morphir_blood_gen` | The generator: a Morphir Library to Blood source files or diagnostics |
| `morphir_sdk` | The Morphir SDK functions that generated code calls; a part of each output |
| `morphir_sdk_check` | Tests of `morphir_sdk` that stop a program; they need a C capability |

The extension generates the types and functions of a Library. It refuses functions in data
and the SDK modules that `morphir_sdk` does not have, for example `LocalTime`. Its release
tags are `extension/blood/v*`; the other packages have no release.

Blood tools are in `.config/mise/config.blood.toml`; select them with
`MISE_ENV=blood`.

```sh
MISE_ENV=blood mise run blood:check   # types, ownership and lint
MISE_ENV=blood mise run blood:test
MISE_ENV=blood mise run blood:mck     # Morphir Compatibility Kit
MISE_ENV=blood mise run blood:wasm    # needs clang and wasm-ld of one LLVM version
MISE_ENV=blood mise run blood:module        # build only; needs the same tools
MISE_ENV=blood mise run blood:extension     # build, import check, Node session; needs the same tools
MISE_ENV=blood mise run blood:cli           # build the CLI and run it on the samples, also with the extension; needs the same tools
MISE_ENV=blood mise run blood:lcr           # the LCR example, after a generator or CLI change; uses the network
MISE_ENV=blood mise run blood:sdk-sources   # after a change in morphir_sdk
MISE_ENV=blood mise run blood:sdk-spec      # after a change of the morphir-elm commit; uses the network
```

- `morphir_ir` stays pure: no permissions, no C code and no WebAssembly imports. The
  same is true for `morphir_blood_gen` and `morphir_sdk`.
- Only `morphir_extension_host` uses the host kit `extism`, which has C code and downloads
  Wasmtime in the first build. So `morphir_cli` builds only on the three platforms of the
  table. The other packages must not depend on it.
- Only `morphir_blood_extension` uses the plug-in kit `extism_pdk`, which has C code.
  Its module may import only `extism:host/env`; `blood:extension` fails on any other
  import.
- `morphir_blood_gen/sdk_sources.blood` holds a copy of the `morphir_sdk` sources.
  `blood:sdk-sources` writes it, and a test fails when it is old.
- `morphir_blood_gen/sdk_functions.blood` holds the SDK functions of morphir-elm at one commit.
  A test compares their names and types with `morphir_sdk`. List each function that
  `morphir_sdk` does not have in its README.
- `morphir_mck_adapter/allowed-failing.json` stays empty. Fix the library instead.
- All IR rules are in the JSON reader and writer. `morphir_ir/codec/yaml_reader.blood` and `yaml_writer.blood` only change YAML
  to JSON text and back, so a new node kind needs no change there.
- Give each new node kind with children its own `@inline(never)` function in the
  readers, writers and conversion. One large function uses too much stack at the
  depth limit.
- `workspace.blood` and `config.blood.toml` pin the same Blood version. Use the latest Blood
  release: before new Blood work, move both pins, `TOOLCHAIN` in
  `morphir_blood_gen/generate.blood`, the plug-in kit and the host kit in one small pull request, and run
  `blood:lcr`.

## Development

```sh
mise install                  # repository tools
mise run openspec:check       # managed OpenSpec snapshot is unchanged
mise run openspec:validate    # schema and every change, strict
mise run openspec:verify      # check and validate together
actionlint                    # GitHub Actions workflows
```

### Dependencies

- Use the published Morphir crates from crates.io. If an extension needs an
  unpublished change, have finos/morphir-rust publish it first. Do not add a git
  or path dependency on another repository.
- Blood has a registry only for its official packages. A Blood package from another
  repository is a Git dependency with a full commit (`rev`), never a tag or a branch.
  Commit `bindings/blood/package.lock` after `blood pkg lock`.
- Pin every tool in `.config/mise/`. This repository does not pin MoonBit:
  nothing here runs it. The manual `qualify-moonbit.yml` workflow builds the
  MoonBit CLI with the toolchain pin of finos/morphir-moonbit at its pinned
  commit. The default `moonbit-ref` is
  `0af43619fad3deb8240062ad3453eb8ea1703aeb` (MoonBit 0.10.20).

## OpenSpec workflow

Use the shared `html-design` schema for new change proposals. Start with the
`openspec-propose` skill, then use `openspec-apply-change`,
`openspec-update-change`, `openspec-sync-specs` and `openspec-archive-change` as
the change progresses. `openspec-explore` supports investigation before a
proposal. The `openspec` skill answers questions about OpenSpec and sends a
request to the skill that does the work.

Design artifacts are standalone `design.html` files with inline CSS and SVG. The
generated `openspec-*` skills say `design.md`; in this repository that file is
`design.html`. Keep Morphir context and FINOS contribution policy in
`openspec/config.yaml` and this file.

OpenSpec is pinned to 2.2.0 and `mission-control-tools` to 0.1.3 in
`.config/mise/config.toml`. The schema and templates are managed snapshots from
the pinned `mission-control-tools` CLI (`moonrockz/mission-control`, `tools-v*`
releases), locked by `openspec/extensions.lock.json`. Do not edit those files
locally. Run `mise run openspec:verify` (check and validate) after OpenSpec
changes. To move the CLI to a new version, change its version in
`.config/mise/config.toml` and run
`mise exec -- mission-control-tools openspec install`. Run
`mise run openspec:setup` to regenerate the seven core skills without changing
personal OpenSpec settings.

The OpenSpec skills are checked in once, in `.agents/skills/`, which Codex,
Copilot, Cursor, Gemini and OpenCode read. `.claude/skills/` and
`.grok/skills/` hold links to them. On Windows, run
`git config --global core.symlinks true` before you clone, or each link checks
out as a small text file.

## Issue tracking with beads

Work is tracked with [beads](https://github.com/steveyegge/beads) (`bd`) in the
**shared Morphir tracker**, not in a database of this repository. The database
lives in finos/morphir and syncs over its `refs/dolt/data` ref.
`.beads/config.yaml` points `bd` at it, so you do not need a finos/morphir
checkout.

```sh
bd bootstrap          # first time on a machine: clones the shared database
bd dolt pull          # before you start work
bd dolt push          # after you change issues
```

Run `bd bootstrap` in the main checkout before you open a worktree or start an
agent session. An empty local database hides the shared one; use `bd count` to
check before you move one aside.

Issues whose work happens here carry the label `repo:morphir-projects`:

```sh
bd ready --label repo:morphir-projects        # unblocked work
bd list --label repo:morphir-projects --all   # everything, including closed
bd show <id> --long                             # description, design, notes and comments
```

## Decisions

When a decision needs the maintainer and an agent makes it under delegated
authority, record it in the change's `design.html` as "decided by agents, pending
Damian review" and as a comment on the bead, then continue.

## CI and releases

- Send every change to workflows, checks, matrices, caching or release steps
  through the build-master skill (`.github/skills/build-master/`).
- `.github/workflows/ci.yml` selects jobs from the changed paths. Its `ci-ok` job
  always runs and is the check to require.
- Each extension releases from a tag `extension/<short-id>/v<version>` on `main`
  through `.github/workflows/extension-release.yml` (see README.md, Releases).
  Create a tag only with maintainer approval. Never replace an existing release
  or tag. The stage and publish steps are to become
  `morphir extension publish --stage` and `--release` of the MoonBit CLI.
- After you open or push to a pull request, watch it with the pr-monitor skill
  until it merges or closes.

## Git workflow

### Commit messages

Use conventional commits:

```
feat(avro): add logical type for decimal
fix(openapi): keep nullable references in 3.0 output
ci: verify release attestations
docs: describe the release bundle
```

Branches: `feature/<topic>`, `fix/<topic>`, `docs/<topic>`, `ci/<topic>`.

### CHANGELOG

Follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Add each change
under `[Unreleased]` in `CHANGELOG.md` with one of `Added`, `Changed`,
`Deprecated`, `Removed`, `Fixed` or `Security`.

## Critical compliance requirement

> **Do not add AI assistants (Claude, Copilot and others) as co-authors of commits,
> and do not add AI attribution to commits, pull requests or issues.**

FINOS EasyCLA checks every commit and blocks a pull request with such a line. Only
human developers are commit authors.

Incorrect:

```
Co-authored-by: Claude <claude@anthropic.com>
```

## Session completion checklist

- [ ] The checks for the files you changed pass (see Development).
- [ ] `CHANGELOG.md` is updated.
- [ ] Changes are committed with a descriptive message and pushed.
- [ ] The bead is updated and `bd dolt push` succeeded.

Work is not complete until `git push` succeeds.
