# Proposal

## Why

The Morphir Blood CLI generates only Blood code. This repository also releases the extensions `morphir-avro` and
`morphir-openapi`, and other repositories release backends for Python and Rust. A user of `morphir-blood` needs a second Morphir CLI
to use them.

An extension is a WebAssembly module for [Extism](https://extism.org). There is now a library that runs such modules in a Blood program:
[extism-blood-sdk](https://github.com/Eleven19/extism-blood-sdk). A test with it gave correct results for all five released backends
that are Extism modules.

## What Changes

- The command `generate` gets the option `--extension`, with the file of an extension:

  ```console
  morphir-blood generate pricing.json --target avro --extension morphir-avro-0.4.0.wasm
  morphir-blood generate pricing.json --target avro --extension morphir-avro-0.4.0.wasm --output schemas
  ```

- `--target` accepts each target that the extension has. Without `--extension`, the only target is `blood`, as now.
- `--option KEY=VALUE` gives an option to the extension, for example `--option representation=idl`. `--timeout SECONDS` changes the time limit.
- Each target has its own task in the out directory, such as `.morphir/out/generate/avro.dest`, with a record and a log. `--output` installs
  the files with the rules that it has now.
- An extension gets only the model and the options. It cannot read files, write files or use the network. The program checks each path that
  an extension returns before it writes the first file.
- The program contains Wasmtime, so it becomes larger: 13 MB in place of 2.6 MB.

## Capabilities

### New Capabilities

- `blood-extension-host`: how the Morphir Blood CLI runs an extension: the protocol, the version of the model, the limits, and the checks of
  the result.

### Modified Capabilities

- `blood-cli`: `generate` with an extension, one task for each target, and the exit code and JSON result for an extension.

## Tracking

Bead `morphir-t2x9` (label `repo:morphir-extensions`).

## Impact

- A new package `bindings/blood/morphir_extension_host`, which is the only one that depends on `extism` (extism-blood-sdk 0.7.0 at a full commit).
  `morphir_cli` uses it. The library, the generator and the extension `morphir-blood` do not change.
- The first build downloads Wasmtime 48.0.12 (12 to 14 MB). Blood checks its SHA-256.
- The CLI builds only on Linux x86-64, macOS arm64 and Windows x86-64, the platforms of the SDK. Until now it also built on Linux ARM64.
- The CI step `blood:cli` also runs an extension. There is no new job.
- Not in this change: an installed or configured extension (`morphir.toml`), a download of extensions, frontends (`compile`), process
  extensions, modules of the kind `core-wasm` such as `morphir-gleam` 0.4.0, MEP 0.2 drafts, a cache for compiled modules, YAML, and a release.
