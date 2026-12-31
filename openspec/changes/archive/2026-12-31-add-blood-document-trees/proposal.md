# Proposal

## Why

The Blood library `morphir_ir` reads and writes a distribution as one JSON file. The IR
specification has a second form, the document tree: a directory with one file for each type and
value. In a tree, a change to one function is a change to one small file, so a review shows
what changed. The LCR model is one file of 3.5 MB; as a tree it has 823 files.

The planned Morphir CLI in Blood must migrate and validate both forms, so the library needs trees
first. Tracked by bead `morphir-mcis` (label `repo:morphir-extensions`).

## What Changes

- `morphir_ir` reads a JSON document tree of IR 3.1 or 4.0 and gives the same model as for one file.
- `morphir_ir` writes a version 3.0, 3.1 or 4.0 file as a JSON document tree, with the path budget
  and the shortened file names of the specification.
- The library still does not use the file system. The type of the reader says that it needs a source of
  documents, and a program gives it memory or a directory. The writer gives paths and texts back.
- A new package `morphir_ir_fs` reads a tree from a directory and writes one to a new or empty directory.
- A problem in a tree names the file and the location in that file, for example
  `pkg/acme/orders/domain/order.type#/def`. One read reports the problems of all files.
- The adapter for the Morphir Compatibility Kit claims the `tree` layout.
- Two corrections: the README of `morphir_sdk` describes the difference of `diffInMonths` from
  morphir-elm correctly, and the sample `pricing` uses the canonical form of `inputTypes`, which the
  .NET CLI can read.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blood-ir-binding`: new requirements for reading and writing document trees. The requirements on the
  written version and on the compatibility kit change, because they describe one file only.

## Impact

- Code: `bindings/blood/morphir_ir`, `bindings/blood/morphir_mck_adapter`,
  `bindings/blood/morphir_wasm_check`, new fixtures, and the two corrections in
  `bindings/blood/morphir_sdk` and `bindings/blood/samples/pricing`.
- New package: `bindings/blood/morphir_ir_fs`, the only one of the binding that asks for the file system.
- The functions for one file do not change. No new external dependency or CI job, and no new permission for
  `morphir_ir`.
- The extension `morphir-blood` does not change. It gets its model from the CLI, not from a directory.
- Not in this change: YAML trees (they come with the YAML support for one file), the draft trees with
  short names (`context` and `document` members), Ion, and the CLI.
