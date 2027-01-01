# Proposal

## Why

A user of `morphir-blood` must give the file of an extension, its options and the out directory on each command line. Other Morphir
programs read these values from `morphir.toml`, so a project that works with them needs a longer command here:

```console
morphir-blood generate pricing.json --target avro --extension tools/morphir-avro-0.4.0.wasm --option representation=idl --out-dir build
```

With a configuration, the same command is `morphir-blood generate pricing.json --target avro`. The configuration can also have the SHA-256 of
the extension, so the program refuses a file that somebody changed.

## What Changes

- `generate` reads `morphir.toml` or `morphir.yaml`:

  ```toml
  [workspace]
  out_dir = "build"

  [extensions.avro]
  path = "tools/morphir-avro-0.4.0.wasm"
  sha256 = "7f86a1983028d1e7d6b03de4d553417b05f8fc8eb47e20ab922830b0daecdd5f"

  [codegen.avro]
  representation = "idl"
  ```

- The program finds the file in the current directory or in a directory above it. It also reads the file of the workspace, the personal files
  and the variables `MORPHIR_…`, and merges them with the rules of finos/morphir. The command line wins.
- `--config FILE` selects a project file.
- `--extension` also accepts the name of an extension in the configuration.
- **BREAKING:** in a directory below the project file, the default out directory is now `.morphir/out` of the project and not of the current
  directory. The program gave a warning in this situation until now. In a member of a workspace, the output goes to `<out>/<member>/generate/…`.
- **BREAKING:** a configuration with an error stops `generate` with exit code 2. Until now the program did not read it. There is no release of the program yet.

## Capabilities

### New Capabilities

- `blood-configuration`: how the Morphir Blood CLI finds, reads and merges the Morphir configuration, and what it does with an error.

### Modified Capabilities

- `blood-cli`: the extension, its options and the out directory of `generate` can come from the configuration, and the output of a member of a
  workspace has its own place.

## Tracking

Bead `morphir-xrxu` (label `repo:morphir-extensions`).

## Impact

- A new package `bindings/blood/morphir_config`. It uses the packages `toml` and `yaml` of the Blood toolchain. They are a part of the toolchain, so the
  build downloads nothing more.
- `morphir_cli` uses it. The library, the generator, the extension `morphir-blood` and `morphir_extension_host` do not change.
- There is no new CI job.
- Not in this change: `morphir.json`, configuration profiles, a command that shows or changes the configuration, process extensions
  (`command`), a download of extensions (`url`), `codegen.targets`, the sections for other commands (`frontend`, `ir`, `tasks`, …), the complete check
  against the configuration schema, YAML models, and a release.
