# Tasks

Bead `morphir-mhhw` (label `repo:morphir-extensions`). The three groups can be one pull request.

## 1. `generate` to the out directory

- [x] 1.1 Add the command `generate` with `--target`, `--input-format`, `--out-dir` and the call of the generator (GEN-1, GEN-2); verify each
  scenario of "Blood code can be generated" and "The out directory can be selected" with tests on the file system in memory.
- [x] 1.2 Add the service `CodeOutput` with the output directory, the record, the tombstone and the lock (GEN-3, GEN-4); verify each scenario of "The output is
  a task in the out directory", and with a disk error at each step that no complete record names a missing file.
- [x] 1.3 Report the problems and warnings of the generator as text and as JSON with the member `definition` (GEN-7); verify each
  scenario of "A model that cannot become code is reported", and the complete text of one success and one failure.
- [x] 1.4 Add `generate` to the README of `morphir_cli` and to `CHANGELOG.md`; verify that the test that runs the README commands also runs the new
  ones, and that a workspace with `.morphir/out/generate/blood.dest/*` as members passes `blood check`.

- [x] 1.5 Write the log `generate/blood.log` (GEN-4); verify each scenario of "Each run has a log".

## 2. `--output`

- [x] 2.1 Find what to write, keep and remove before the first change, and refuse files of the user, links and wrong lists (GEN-5); verify each
  scenario of "Files of the user stay", "Generated code without a list can be taken over" and "An installation stays in its directory".
- [x] 2.2 Write the changes in the order of GEN-6, with the lock of the directory; verify each scenario of "Generated code can be installed", and with a disk
  error at each step that the next run succeeds and gives the files of a first run.
- [x] 2.3 Add `--output`, `--replace` and generated code in Git to the README; verify the README commands with the test, and a workspace with
  `generated/*` as members with `blood check` and a program that calls a generated function.
- [x] 2.4 Compare the record with the .NET CLI by hand: its reader accepts our record, and our command keeps the installed files of a record that it
  wrote; verify that the result and the CLI version are in the design.

## 3. Integration

- [ ] 3.1 Extend `blood:cli`: generate and install each sample, compare it with the committed output, and run again without a change (GEN-8); verify that the step
  takes less than 30 seconds in CI.
- [x] 3.2 Extend `blood:lcr`: generate the example and compare it with the output of the extension; verify that all files are equal, and record the time and memory in the design.
- [x] 3.3 Update the Purpose of the main spec `blood-cli`, `AGENTS.md` and the READMEs of the repository and of `bindings/blood`; verify that they name the three commands.
- [x] 3.4 Run `blood:check`, `blood:test`, `blood:cli`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and
  `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- Later: read `morphir.toml` for the out directory and the workspace members, and the IR of an earlier `compile`.
- Next: a throwaway test of Wasmtime in Blood, which shows if the CLI can run extensions as backends.
- Then YAML for one file and for trees, and after that the plan for the release.
