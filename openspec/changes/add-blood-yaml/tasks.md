# Tasks

Bead `morphir-r4wk` (label `repo:morphir-extensions`). The four groups can be one pull request.

## 1. YAML text in the library

- [x] 1.1 Add the step from YAML to JSON text with the rules and limits of the profile (YML-1, YML-3); verify each row of the two tables of the profile, each row of the table in YML-3 with its line and column, and the files in
  `tests/fixtures/ir-yaml-profile` of finos/morphir.
- [x] 1.2 Add the canonical writer (YML-4); verify each rule of the profile, each row of the table in YML-4, and that random texts as keys, values and list items come back exactly.
- [x] 1.3 Add `read_yaml` and `write_yaml` (YML-2); verify that each JSON fixture of versions 1 to 4 gives the same model through YAML, the YAML cases of `format-version-conformance.json`, and a depth of 1,000 levels.
- [x] 1.4 Read and write the nodes and files of the profile `yaml` in the adapter of the kit; verify with a local build that claims the profile that each YAML case of one file passes, and that the extension module does not
  contain the YAML parser. The kit has no claim for one file only, so the adapter claims `yaml` in task 2.3.

## 2. YAML trees

- [x] 2.1 Read a tree in the format of its manifest (YML-5); verify each scenario of "A document tree can be read" and "Each file of a tree is accounted for" in both formats, and each row of the table in YML-5.
- [x] 2.2 Write a YAML tree, and replace a tree of either format in a directory (YML-5); verify the same model and stable bytes, and the scenarios of "A tree is written to a directory completely or not at all".
- [x] 2.3 Claim the profile `yaml` in the adapter, for one file and for trees; verify that the kit has no failure and no skipped YAML case. Remove the JSON copies of the kit cases in `fixtures/trees/kit-cases.json` when the kit covers their rules.
- [x] 2.4 Update the READMEs of `morphir_ir` and `morphir_ir_fs`; verify the numbers of the kit and the limits.

## 3. YAML in the CLI

- [ ] 3.1 Find the format of the input in `validate`, `migrate` and `generate` (YML-6); verify each scenario of "The format of the input is found".
- [ ] 3.2 Select the format of the output of `migrate` (YML-6); verify each scenario of "The format of the output is predictable", and each row of the table in the design.
- [ ] 3.3 Add the formats to the JSON results; verify them with a test for each command.
- [ ] 3.4 Update the README of `morphir_cli` and `CHANGELOG.md`; verify the commands with the test that runs the README commands.

## 4. Integration

- [ ] 4.1 Extend `blood:cli`: each sample goes to YAML, to a YAML tree and back to JSON, and the generated code is the same from each of them. Extend `blood:lcr` with the same round trip; verify that both pass. There is no new CI job.
- [ ] 4.2 Compare with the .NET CLI by hand: it reads the YAML files and trees of the samples and generates the same files as from JSON, and this program reads the YAML that `morphir compile` of the .NET CLI writes; verify that the
  result and the CLI version are in the design.
- [ ] 4.3 Update the Purpose of the main specs `blood-cli` and `blood-ir-binding`, `AGENTS.md` and the READMEs of the repository and of `bindings/blood`; verify that none of them says that only JSON is supported.
- [ ] 4.4 Run `blood:check`, `blood:test`, `blood:cli`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- Report the cases that the profile does not describe (YML-4) in finos/morphir, after Damian agrees with the draft.
- Next: the plan for the first release of the CLI.
