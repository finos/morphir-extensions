# Proposal

## Why

The generator of Blood code runs today only as a WASM module in another Morphir CLI. A Blood developer thus needs the
MoonBit CLI, an installed extension and its pin to get code from a model. The generator is a Blood library, so the Morphir
Blood CLI can call it directly, and one program is then sufficient.

A developer also generates more than one time. Each change of the model needs new code in a directory that can have a
lock file, tests and other files of the developer.

## What Changes

- A new command of `morphir-blood`:

  ```console
  morphir-blood generate morphir-ir.json                      # to .morphir/out/generate/blood.dest
  morphir-blood generate morphir-ir.json --output generated   # and install it in generated
  ```

- It reads each model that `validate` and `migrate` read: IR versions 1 to 4, as a file or a JSON document tree.
- It writes the same files as the extension `morphir-blood`.
- It uses the out directory of the Morphir ecosystem (finos/morphir, `docs/design/out-directory.md`): the code is in
  `.morphir/out/generate/blood.dest`, and the record of the run is in `.morphir/out/generate/blood.json`.
- With `--output`, it also installs the files in a directory of the developer. It can run again: it writes the changed
  files, removes its old files, and does not touch files of the developer. The record has the list of its files.
- `--json` gives a result for programs, with the paths that changed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blood-cli`: the new command `generate`, its out directory and record, its rules for
  an installation, and its result for programs.

## Tracking

Bead `morphir-mhhw` (label `repo:morphir-extensions`).

## Impact

- Package `bindings/blood/morphir_cli`, which gets a dependency on `morphir_blood_gen`. The generator, the extension and its
  released module do not change.
- The program becomes about 0.5 MB larger (2.0 MB to 2.5 MB).
- The task `blood:cli` and its CI step also run `generate` on the samples. There is no new job.
- Not in this change: other target languages, extensions as backends, options of the generator, a selection of
  modules, the IR of an earlier `compile` as input, `morphir.toml` (also its `out_dir` and workspace members), YAML and Ion, a release, and Windows.
