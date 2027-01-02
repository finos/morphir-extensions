# Morphir for Blood

`morphir_ir` is a [Blood](https://github.com/anomalyco/blood) library that reads, builds,
converts and writes [Morphir](https://morphir.finos.org) IR files of all versions: 1, 2, 3.0,
3.1 and 4.0, and the document trees of versions 3.1 and 4.0, in JSON and YAML. It is pure Blood: it needs no permissions and contains no C code, so it also runs
in WebAssembly.

| Folder | Content |
| --- | --- |
| [`morphir_ir/`](morphir_ir/README.md) | The library |
| [`morphir_ir_fs/`](morphir_ir_fs/README.md) | Document trees in directories, for the library |
| [`morphir_cli/`](morphir_cli/README.md) | The command line program `morphir-blood` with the commands `validate`, `migrate` and `generate`. It reads JSON and YAML. It generates Blood code, and other code with a Morphir extension from the command line or the Morphir configuration. It builds on Linux x86-64, macOS arm64 and Windows x86-64. There is no release |
| [`morphir_config/`](morphir_config/README.md) | Finds, reads and merges the Morphir configuration, `morphir.toml` or `morphir.yaml`. It is pure Blood without permissions |
| [`morphir_extension_host/`](morphir_extension_host/README.md) | Runs Morphir extensions, for the command line program. It contains C code and Wasmtime |
| `morphir_mck_adapter/` | The adapter for the Morphir Compatibility Kit. For tests only |
| `morphir_wasm_check/` | A WebAssembly module that tests the library at the depth limit. For tests only |
| [`morphir_blood_extension/`](morphir_blood_extension/README.md) | A Morphir extension that generates Blood code. Its release tags are `extension/blood/v*` |
| `morphir_blood_gen/` | The generator of the extension and of the command line program |
| [`morphir_sdk/`](morphir_sdk/README.md) | The Morphir SDK functions for generated code |
| `morphir_sdk_check/` | Tests of the SDK functions that stop the program. For tests only |
| `samples/` | Morphir models with their generated code in `output/`. `pricing`, `values`, `functions` and `dates` have tests that call this code, and the last three have their Elm source |

## Development

The tools have their own [mise](https://mise.jdx.dev) environment, `blood`. Run these commands
from the root of the repository:

```sh
MISE_ENV=blood mise install
MISE_ENV=blood mise run blood:check   # types, ownership and lint
MISE_ENV=blood mise run blood:test    # unit tests
MISE_ENV=blood mise run blood:mck     # Morphir Compatibility Kit
MISE_ENV=blood mise run blood:wasm    # WebAssembly build, import check and depth limit
MISE_ENV=blood mise run blood:extension   # build and run the extension, and check its output
MISE_ENV=blood mise run blood:cli     # build the CLI and run it on the samples, also with the extension
MISE_ENV=blood mise run blood:samples # write the generated code of the samples again
MISE_ENV=blood mise run blood:lcr     # the same for a large example, also with the released extensions for Avro and OpenAPI; needs the network
```

`blood:wasm`, `blood:extension`, `blood:samples`, `blood:cli` and `blood:lcr` also need `clang` and `wasm-ld` of the same LLVM version, 18 or later:
`brew install llvm@22 lld@22` on macOS, or `apt-get install clang-18 lld-18` on Ubuntu. For
another location, set `BLOOD_CC` and `BLOOD_WASM_LD`.

`workspace.blood` and `.config/mise/config.blood.toml` pin the same Blood version. Change both
together.
