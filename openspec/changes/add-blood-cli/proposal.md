# Proposal

## Why

No released Morphir CLI that is still maintained can change the IR version of a model. The Rust CLI had
`morphir migrate`, but its source was removed from finos/morphir in November 2026. The .NET CLI converts between a file and
a document tree, but it keeps the version. The Blood library `morphir_ir` converts between all versions, but
only a program can call it.

A small CLI in Blood closes this gap. It is also the first test of the idea that Blood can carry the complete Morphir
command line. Tracked by bead `morphir-qlfe` (label `repo:morphir-extensions`).

## What Changes

- A new program `morphir-blood` with two commands:

  ```console
  morphir-blood migrate morphir-ir.json --target-version v4 --output model.json
  morphir-blood validate model.json
  ```

- `migrate` converts a JSON file or a JSON document tree to another IR version, another layout, or both. Its options
  have the names of the documented `morphir migrate`.
- `validate` reads a model and reports each problem with its file and location. It checks the structure, not
  types or references.
- Both commands have `--json` for programs, and the same three exit codes.
- `morphir_ir_fs` can replace a document tree in a directory, when the program asks for it.

## Capabilities

### New Capabilities

- `blood-cli`: the command line program for Morphir models that is written in Blood, its commands, output and exit codes.

### Modified Capabilities

- `blood-ir-conversion`: a version 4 type or value without documentation can go to a classic version. Today it is refused.
- `blood-ir-binding`: a program can ask to replace a document tree in a directory. Today it can only write a new one.

## Impact

- New package `bindings/blood/morphir_cli`, and one new function in `bindings/blood/morphir_ir_fs`. In `morphir_ir`,
  only the rule for missing documentation changes.
- New task `blood:cli`. It becomes a step of the existing CI job "Blood binding"; there is no new job.
- No new external dependency. The package `cli` is a part of Blood.
- Not in this change: `generate`, YAML and Ion, models from the network, `morphir.toml`, a release, and Windows.
