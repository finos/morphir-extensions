# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Each extension has its own version and release tag `extension/<short-id>/v<version>`.

## [Unreleased]

### Added

- `bindings/blood/morphir_ir`, a Blood library that reads, builds, writes and converts
  Morphir IR versions 1, 2, 3.0, 3.1 and 4.0 as single JSON files. It passes each case
  that it claims in the Morphir Compatibility Kit of finos/morphir CLI 0.4.0-beta.12 (IR
  3.0, 3.1 and 4.0). There is no
  release; use a Git dependency with a full commit (OpenSpec change
  `add-blood-ir-binding`).
- `morphir_ir` reads and writes JSON document trees of IR versions 3.1 and 4.0
  (`read_tree`, `read_tree_files`, `write_tree`), and the new Blood library
  `bindings/blood/morphir_ir_fs` reads and writes them in directories (OpenSpec changes
  `add-blood-document-trees` and `add-blood-cli`).
- `bindings/blood/morphir_cli`, the Morphir Blood CLI, with the command
  `morphir-blood`. `validate` checks the structure of a JSON file or a JSON document tree,
  and `migrate` writes a model in another IR version, as one JSON file or as a document tree. With `--json`, the
  result is a `morphir/command-result`. There is no release (OpenSpec change `add-blood-cli`).
- The Morphir Blood CLI has the command `generate`, which writes the same Blood code as the extension
  `morphir-blood` to `generate/blood.dest` in the out directory (`.morphir/out`, `MORPHIR_OUT_DIR` or
  `--out-dir`), with the record `generate/blood.json` and the log `generate/blood.log`. With
  `--output`, it also installs the code in a directory and keeps the files of the user there (OpenSpec change `add-blood-cli-generate`).
- The Morphir Blood CLI can generate code with a Morphir extension: `generate --target avro --extension
  morphir-avro-0.4.0.wasm`. `--option` gives options to the extension, and `--timeout` changes the limit of 60
  seconds for each call. An extension has no access to files, the network or the environment. The new Blood
  library `bindings/blood/morphir_extension_host` runs the extensions with
  [extism-blood-sdk](https://github.com/Eleven19/extism-blood-sdk) 0.13.0. The CLI now builds only on Linux x86-64, macOS arm64
  and Windows x86-64 (OpenSpec change `add-blood-cli-extensions`).
- The command `generate` of the Morphir Blood CLI reads `morphir.toml` or `morphir.yaml`: the extension of a target with its `path`
  and `sha256`, its options in `[codegen.<target>]`, `workspace.out_dir`, and the members of a workspace. `--config`
  selects the file. The new Blood library `bindings/blood/morphir_config` finds, reads and merges the files with the rules of
  finos/morphir. In a project with a configuration file, the output is now in `.morphir/out` of the project, and not of the
  current directory (OpenSpec change `add-blood-cli-configuration`).
- YAML for the Blood binding and its CLI. `morphir_ir` reads and writes the YAML profile of the IR (`read_yaml`, `write_yaml`) and
  YAML document trees, and it passes the YAML cases of the Morphir Compatibility Kit. In the Morphir Blood CLI, `validate`, `migrate` and
  `generate` read YAML files and trees, and `--input-format` selects the format. **`migrate` now writes YAML when neither
  the name of the output nor `--output-format` selects JSON**, also for a document tree and for the standard output. The JSON results have the format of the
  input and the output (OpenSpec change `add-blood-yaml`).
- The release workflow and `rust:bundle` can also release an extension that is written in
  Blood: `bindings/blood/extensions.toml` declares it. `qualify:moonbit` accepts
  `--model <file>` to replace its fixtures.

- `morphir-blood` 0.2.0, not released yet: the SDK module `LocalDate`, with `Month` and
  `DayOfWeek` (OpenSpec change `add-blood-local-date`). A `LocalDate` is a date of the Blood
  standard library. `fromISO` refuses a text without a day, such as `2018-09`, and the
  differences count full months and years.

### Fixed

- `morphir-blood` 0.2.0, not released yet: the extension accepts a host that offers MEP `0.2.0-draft.1`
  without `modelTransport`. Before, it answered with the error `-32011`, so the .NET CLI 0.5.0-alpha.7
  could not generate Blood code from a document tree.

### Changed

- The repository has the new name `finos/morphir-projects`, because it also has language bindings and tools. GitHub redirects the old
  name `finos/morphir-extensions`. The homepage of each extension is the new URL from its next release. To verify an earlier release, use
  the old name in `gh attestation verify`.
- The Blood binding uses Blood 0.0.30 and extism-blood-pdk 0.4.0. On an ARM computer, this Blood version
  needs Apple Clang 17 or Clang 18, or newer. The generated workspace is for Blood 0.0.30.
- The notes of a new release no longer say that an extension is for MEP 0.1 only; they
  refer to the protocol versions in `release.json`.
- CI jobs no longer download tools that they do not use, so the OpenSpec job does not
  fail on the anonymous GitHub API rate limit.
- OpenSpec moves from 1.14.3 to 2.2.0, and `mission-control-tools` from 0.1.0 to
  0.1.3, which accepts OpenSpec 2.2 in `openspec:setup`. The managed `html-design`
  bundle takes the narrative authoring guidance of `mission-control-tools` 0.1.2.
  The agent skills now use the OpenSpec 2 layout: one copy in `.agents/skills/`,
  links in `.claude/skills/` and `.grok/skills/`, and the new `openspec` skill,
  which answers OpenSpec questions and routes requests. The copies in `.cursor/`,
  `.gemini/`, `.github/skills/` and `.opencode/` are removed; those agents read
  `.agents/skills/`. On Windows, clone with `core.symlinks` set to `true` to get
  the links. mise resolves tool releases through the GitHub API
  (`use_versions_host = false`).
- Archive the OpenSpec change `add-blood-local-date`; its rules for dates are now in
  `openspec/specs/blood-code-generation`.
- Archive the OpenSpec change `add-blood-extension`; its specs `blood-extension` and
  `blood-code-generation`, and its rule for the release tag of a Blood extension, are now in
  `openspec/specs/`.
- Archive the OpenSpec change `add-blood-ir-binding`; its specs `blood-ir-binding` and
  `blood-ir-conversion` are now in `openspec/specs/`.
- Archive the OpenSpec change `add-mep-model-generation`; its requirements are now
  in `openspec/specs/avro-extension` and `openspec/specs/openapi-extension`.
- Archive the OpenSpec change `add-openapi-decimal-projection`; its `Decimal`
  requirements are now in `openspec/specs/openapi-extension`.
- Archive the OpenSpec change `move-avro-and-openapi-extensions`; its specs
  `extension-bundle-release`, `avro-extension` and `openapi-extension` are now in
  `openspec/specs/`.

## morphir-blood 0.1.0 - 2026-12-31

Release `extension/blood/v0.1.0`, the first release of an extension that is written in Blood:
an attested bundle built from `308c954` (finos/morphir-extensions#44). Qualified on the MoonBit
worker host, native and Node, before the tag; the released files are equal to the qualified
files. Its README is `bindings/blood/morphir_blood_extension/README.md`.

| File | SHA-256 |
| --- | --- |
| `morphir-blood-0.1.0.wasm` | `4c89a818b4bedbe89d76072d37e2190baae9f6ac9649ae022a3659b6cf6bd2c6` |
| `morphir-blood-0.1.0.release.json` | `7f1648ed44e4f171e0a8817b09de99f843a955a9a2c3cd6e4d88924a9b605814` |

### Added

- The extension `morphir-blood`, target `blood`, which generates Blood code from a Morphir
  Library of IR version 3 or 4 (OpenSpec change `add-blood-extension`). The output is a
  complete workspace for Blood 0.0.28: one package for the Library, and `morphir_sdk`.
- It generates records, custom types, aliases and functions with literals, operators, calls,
  records, `let`, `if` and matches. Lambdas, partial applications and local functions work
  as arguments of a call. Content that it cannot generate, such as a function in data, gives
  a diagnostic, and then it writes no files.
- `morphir_sdk` has the SDK modules Basics, Char, String, List, Maybe, Result, Tuple, Dict,
  Set, Int, Decimal, Key and Aggregate.
- The module speaks MEP `0.2.0-draft.1`, with model envelopes for IR `3.0.0` and `4.0.0`, and
  MEP `0.1`. It is an Extism guest that is built with `extism-blood-pdk` 0.3.1.
- `bindings/blood/samples` has models with their generated code. `mise run blood:lcr`
  generates and checks the full Liquidity Coverage Ratio example of finos/morphir.

## morphir-avro 0.4.0 and morphir-openapi 0.5.0 - 2026-11-01

Releases `extension/avro/v0.4.0` and `extension/openapi/v0.5.0`, attested bundles built
from `a73cda0` (finos/morphir-extensions#25). Qualified on the MoonBit worker host,
native and npm entry, before and after the tags.

| File | SHA-256 |
| --- | --- |
| `morphir-avro-0.4.0.wasm` | `7f86a1983028d1e7d6b03de4d553417b05f8fc8eb47e20ab922830b0daecdd5f` |
| `morphir-avro-0.4.0.release.json` | `926647e8ca0df3d76206fe8d1744c377cf9e1dbdea5c8494d5fadc2dcb991447` |
| `morphir-openapi-0.5.0.wasm` | `691bb4892c1eaba11b5dbddb06a3217b7430e5c31c0239e8440ad4081c78da4d` |
| `morphir-openapi-0.5.0.release.json` | `5385f37f1de928f3c48b19ee561a8ac39840cfcef1cf6fe6b49a7571ec3d4bff` |

### Added

- MEP `0.2.0-draft.1` for both extensions (finos/morphir-extensions#18, OpenSpec
  change `add-mep-model-generation`). The guests claim `0.2.0-draft.1` and `0.1`
  and answer `morphir.backend.generateModel` for the one model transport tuple
  `morphir-ir` / `morphir-json` / envelope `0.1.0-draft.1` / IR `4.0.0`, with the
  artifacts and diagnostics of `morphir.backend.generate` for the envelope's IR.
  They offer no Ion tuple: the SDK has no Ion reader for a WASM guest. An
  unagreed tuple, an envelope that does not match its tuple or digest, and a
  required guarantee are refused with a JSON-RPC error. A host that offers only
  `0.1` gets the `0.1` session, unchanged. The Extism ABI, the projections and
  their options do not change.
- The guest check runs an MEP `0.2.0-draft.1` session on the built modules, and
  `qualify:moonbit` also generates from a model envelope of each IR v4 fixture.

## morphir-openapi 0.4.0 - 2026-10-31

Release `extension/openapi/v0.4.0`, an attested bundle built from `166ffce`
(finos/morphir-extensions#22). Qualified on the MoonBit worker host, native and npm
entry, before the tag.

### Added

- A schema for the Morphir SDK `Decimal`
  (`morphir/SDK:decimal#decimal`) in both targets, `openapi` (3.1 and 3.0) and
  `json-schema` (finos/morphir-extensions#20). 0.3.0 refused such IR with `JSC003`.
  By default a `Decimal` is a string that keeps the exact value:
  `{"type": "string", "format": "decimal", "pattern": "^-?(0|[1-9][0-9]*)(\\.[0-9]+)?$"}`.
  The pattern accepts plain decimal notation, as Morphir data writers emit it, and
  rejects exponents, a `+` sign, `.5`, `1.` and leading zeros.
- Options `decimal_encoding` (`"string"`, the default, or
  `"number"` for `{"type": "number", "format": "decimal"}`), and `decimal_precision`
  with `decimal_scale` (set both; the Avro extension's meaning, no default; they
  bound the integer and fraction digits of the string pattern). Invalid
  combinations are `JSC002`.

### Changed

- The guest check and `qualify:moonbit` also run `typed-pricing-v4.json`, the IR v4
  model from finos/morphir-moonbit that uses `Decimal`.

## morphir-avro 0.3.0 and morphir-openapi 0.3.0 - 2026-10-31

First releases from this repository: `extension/avro/v0.3.0` and
`extension/openapi/v0.3.0`, attested bundles built from `96d57db`.

### Added

- Repository setup: the shared OpenSpec `html-design` schema, pinned mise tools and
  tasks, agent instructions, the shared beads tracker configuration, the
  pr-monitor and build-master skills, and CI.
- OpenSpec change `move-avro-and-openapi-extensions`: move the Avro and the OpenAPI
  and JSON Schema extensions here from finos/morphir-rust and release them as
  attested bundles.
- `rust/`: the Avro extension (`morphir-avro-extension`) and the OpenAPI and JSON
  Schema extension (`morphir-openapi-extension`), imported with their history from
  finos/morphir-rust at `945486e`. They build against the published Morphir crates
  from crates.io. Rust CI jobs run when `rust/` or its tooling changes.
- `extension-guest-check`: a test-only Extism host that runs each built module in an
  MEP 0.1 session, compares it with the native crate and reads its claims.
- `.github/workflows/extension-release.yml`: one release workflow for every
  extension, with `release.json`, `.sha256` files and verified build provenance
  attestations; `rust/extensions.toml` declares the extensions.
- `rust:avro-idl` (Apache Avro Tools 1.12.2), `qualify:moonbit` (MoonBit worker
  host, native and Node CLI) and the manual workflow `qualify-moonbit.yml` (the
  same check on Linux, with the Python 0.4.2 bundle as a control).

### Changed

- `morphir-avro` and `morphir-openapi` 0.3.0: the homepage is
  finos/morphir-extensions, and the release files are named after the extension
  id (`morphir-avro-0.3.0.wasm`, `morphir-openapi-0.3.0.wasm`).
