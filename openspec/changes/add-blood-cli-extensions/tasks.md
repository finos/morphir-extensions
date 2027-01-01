# Tasks

Bead `morphir-t2x9` (label `repo:morphir-extensions`). The three groups can be one pull request.

## 1. Run an extension

- [x] 1.1 Add the package `morphir_extension_host` with the pure session of MEP 0.1 (EXT-3) and its error type; verify each scenario of "The protocol is MEP 0.1" and "A refusal
  of the model is different from a failure of the extension", and wrong answers, with tests that give the answers as text.
- [x] 1.2 Select the version of the model and convert it (EXT-4); verify each cell of the table in the design with a test, and each scenario of "The extension gets a version that it
  accepts".
- [x] 1.3 Check the files of an answer (EXT-6); verify each row of the table in the design, and that the answers for all samples pass.
- [x] 1.4 Add the layer `Wasm` with extism-blood-sdk 0.7.0 (EXT-2, EXT-5); verify with small test modules that a loop, too much memory, an HTTP request, a WASI import, a text file and a module
  without `handle` each give the error of the design.
- [x] 1.5 Write the README of the package; verify that it says what an extension can do, and which files the first build downloads.

## 2. `generate --extension`

- [x] 2.1 Give the service `CodeOutput` a target and bytes (EXT-6, EXT-7); verify that all existing tests of `generate` pass with no change of their expected files, and the
  scenarios "Two targets", "Target that is not a file name" and "Binary file".
- [x] 2.2 Add `--extension`, `--option` and `--timeout`, and call the service (EXT-1); verify each scenario of "An extension can generate code" and "An extension can have
  options" with a layer that returns fixed answers.
- [x] 2.3 Report failures, diagnostics and the extension as text, in the log and as JSON (EXT-8); verify each row of the table in the design, and the complete text of one success and two failures.
- [x] 2.4 Add extensions to the README of `morphir_cli` and to `CHANGELOG.md`; verify the commands with the test that runs the README commands.

## 3. Integration

- [ ] 3.1 Extend `blood:cli`: generate one sample with the module `morphir-blood` of the same source and compare it with the output of the program; verify that the CI job
  takes at most one minute more than before.
- [ ] 3.2 Extend `blood:lcr`, which runs outside pull requests: generate the example with the module `morphir-blood`, and with the released `morphir-avro` 0.4.0 and `morphir-openapi` 0.5.0 at a fixed SHA-256;
  verify 101 equal files, 103 Avro files and the diagnostic `JSC004`.
- [ ] 3.3 Compare with the .NET CLI by hand: the same Avro and OpenAPI files for the model "pricing", with and without an option; verify that the result and the CLI version are in the design.
- [ ] 3.4 Update the Purpose of the main spec `blood-cli`, `AGENTS.md` and the READMEs of the repository and of `bindings/blood`; verify that they name the new package and the platforms of the CLI.
- [ ] 3.5 Run `blood:check`, `blood:test`, `blood:cli`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- In extism-blood-sdk: an issue for a cache directory without a settings file.
- Next: the configuration `morphir.toml` and `morphir.yaml` for all commands: extensions with their SHA-256, `[codegen.<target>]`, and the out directory. Blood has the
  packages `toml` and `yaml`.
- Then YAML for one file and for trees, and after that the plan for the release (Linux x86-64, macOS arm64 and Windows x86-64).
- Later: the cache, and a newer version of MEP.
