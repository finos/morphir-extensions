# Proposal

## Why

Morphir has no binding for [Blood](https://github.com/anomalyco/blood), a new
systems language that takes the place of Rust in some projects. A Blood program
that receives a Morphir IR file today can only treat it as untyped JSON. It must
know by itself that `["variable", …]` in a version 2 file and `["Variable", …]` in
a version 3 file are the same node.

The maintainer wants to use Blood for a Morphir extension and, later, for a full
Morphir CLI. Both need one library that models the IR in every published version:
1, 2, 3.0, 3.1 and 4.0.

## What Changes

- Add a Blood library, `morphir_ir`, under `bindings/blood/`. It models the IR in
  two families: classic (versions 1, 2, 3.0 and 3.1) and version 4.
- The library reads and writes JSON for all five versions. A file that it reads can
  go back out in the version that the file declares.
- The library changes the version of a file only when the caller asks for it. It
  refuses a change that would lose content, and names the content.
- The library has no file access, no network access and no C code, so it also
  compiles to WebAssembly.
- Add a conformance adapter, `morphir_mck_adapter`, that runs the Morphir
  Compatibility Kit (MCK) against the library for versions 3 and 4. The kit has no
  cases for versions 1 and 2, so fixtures that morphir-elm wrote cover those.
- Add a mise environment for the Blood tools, and one CI job that runs only when the
  binding changes.
- State in AGENTS.md that `bindings/` can hold a language binding. The rule today is
  that an extension of one language lives in the repository of that language.

Not in this change, each with its own design later:

- YAML, Ion and document trees.
- The Blood extension. It will use the plug-in kit in
  [Eleven19/extism-blood-pdk](https://github.com/Eleven19/extism-blood-pdk).
- The Blood CLI.
- A release tag for the library.

## Capabilities

### New Capabilities

- `blood-ir-binding`: the IR model, the JSON reader and writer for each version, the
  refusals, and the conformance evidence.
- `blood-ir-conversion`: the explicit change of a file from one IR version to
  another, and what is refused or reported.

### Modified Capabilities

None.

## Tracking

Tracked by bead `morphir-qme3` (label `repo:morphir-extensions`). The maintainer
approved this change on 2026-12-30, with YAML and document trees left for a later
change.

## Impact

- New code: `bindings/blood/` (one Blood workspace with two packages).
- Tools: `.config/mise/config.blood.toml` and tasks under `.config/mise/tasks/blood/`.
- CI: `.github/workflows/ci.yml` gets one path-scoped job.
- Documents: AGENTS.md, README.md, CHANGELOG.md and a README in `bindings/blood/`.
- Rust crates, released extensions and their bundles do not change.
- Blood is at version 0.0.27 and makes no compatibility promise before 1.0. The
  binding pins one version.
