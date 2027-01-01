# Tasks

Bead `morphir-qlfe` (label `repo:morphir-extensions`). The four groups can be one pull request.

## 1. The program and `validate`

- [x] 1.1 Add the package `bindings/blood/morphir_cli` with the entry `morphir-blood`, the service `ModelInput`,
  the exit codes and the texts for people (CLI-1, CLI-2, CLI-4, CLI-5); verify that `blood:check` has no findings and
  that a program with a file operation in `validate` does not compile.
- [x] 1.2 Add `validate` for a file and a tree (CLI-3); verify each scenario of "The structure of a model can be validated" and
  "Exit codes separate the model from the command" with tests on the file system in memory.
- [x] 1.3 Add `--json` to `validate`, also for a wrong command line (CLI-5); verify the complete text of one success, one
  failure and one syntax error.
- [x] 1.4 Add the README of the package with the commands, the exit codes, the JSON members and the
  difference from the extension `morphir-blood`, and `CHANGELOG.md`; verify
  that a test runs the commands of the README.

## 2. `migrate` to one file

- [x] 2.1 Add `migrate` with `--target-version`, the rule for the exact version, and the standard output (CLI-3, CLI-6); verify with
  the fixtures of each version, a version 3.1 Specs tree, and a refused downgrade.
- [x] 2.2 Add the service `ModelOutput` (CLI-2). Write one file with line breaks, or with `--no-indent`, and replace it as one step (CLI-7, CLI-8); verify with
  tests for input equal to output, a symbolic link, a disk error at each step, and a 30-digit number.
- [x] 2.3 Add `--drop` and the messages that name it (CLI-6); verify with a tree that has a version, and with source locations.
- [x] 2.4 Add `--json` to `migrate` and extend the README; verify the complete text of one success and one failure.
- [x] 2.5 Accept a version 4 entry without documentation in the conversion of `morphir_ir` to a classic version (CLI-6); verify for
  types and values, in definitions and specifications, that the text is empty and there is no warning.

## 3. `migrate` to a tree

- [x] 3.1 Add `replace_directory` to `morphir_ir_fs` (CLI-8); verify on the file system in memory that a file that is not a part of a tree
  is refused, and with a disk error at each step that the old tree stays or the message names its place.
- [x] 3.2 Add the choice of the layout, `--path-budget` and `--replace` (CLI-3, CLI-8); verify each scenario of "The layout of the output
  is predictable" and "A failed command leaves the output as it was".
- [x] 3.3 Extend the READMEs of `morphir_cli` and `morphir_ir_fs`; verify that a test runs their commands and examples.

## 4. Integration

- [x] 4.1 Add the task `blood:cli`, which builds the program and runs both commands on all samples, and make it a step of the
  job "Blood binding" (CLI-9); verify that the step takes less than 30 seconds in CI.
- [x] 4.2 Extend `blood:lcr` with `migrate` to version 4, to a tree and back, and `validate`; verify that the last file equals the
  first migrated file, except for the order of the modules.
- [x] 4.3 Compare the results for all samples and LCR with the .NET CLI by hand (`model verify`, `model convert`), and measure time and memory; verify that the
  results are in the design and the pull request, with the CLI version.
- [x] 4.4 Run `blood:check`, `blood:test`, `blood:cli`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and
  `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- Next change: the command `generate` (`add-blood-cli-generate`), then a throwaway test of Wasmtime for extensions.
- Then YAML for one file and for trees, and after that the plan for the release.
