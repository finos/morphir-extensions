# Tasks

Bead `morphir-xrxu` (label `repo:morphir-extensions`). The four groups can be one pull request.

## 1. Read and merge

- [x] 1.1 Add the package `morphir_config` with the value type and the two readers (CFG-1); verify each scenario of "Two formats have one meaning", with one table of texts that has each
  example in TOML and in YAML.
- [x] 1.2 Merge sources, with the variables as one source (CFG-2); verify each rule of the merge rules in finos/morphir, the scenarios of `configuration.feature` in `moon-lander-suite` that apply to these rules, each scenario of "Sources have a fixed order" and "Secrets stay in the configuration", and
  that each value keeps its file and key.
- [x] 1.3 Select members with `members`, `exclude` and `default_member` (CFG-4); verify the patterns `*`, `?` and `**`, and entries that leave the workspace.
- [x] 1.4 Write the README of the package; verify that it has the table of sources and the differences from the specification.

## 2. Find the files

- [ ] 2.1 Add the search with a reader from the caller, and the service `Configuration` with its layer in `morphir_cli` (CFG-1, CFG-3, CFG-4); verify each scenario of "The project file is found", "One file for each place", "A member belongs to its
  workspace" and "Personal files cannot change the project", and each row of the table in CFG-4, with a file system in memory.
- [ ] 2.2 Find the system and personal files of the three platforms (CFG-2); verify each cell of the table in the design with paths of that platform.

## 3. `generate` with a configuration

- [ ] 3.1 Use the configuration for the out directory and the path of the member (CFG-5); verify each row of the table in the design, the member `module` of the record, and the scenarios of "The out
  directory can be selected".
- [ ] 3.2 Select and check the extension (CFG-6); verify each scenario of "The configuration can select the extension" and "An extension must agree with its configuration", and that a refused file never runs.
- [ ] 3.3 Give the options to the extension (CFG-7); verify each scenario of "The configuration can have options of an extension" with a layer that returns what it gets.
- [ ] 3.4 Report errors, warnings and the used files as text, in the log and as JSON (CFG-8); verify each row of the table in the design, and that `migrate` and `validate` work with a wrong configuration.
- [ ] 3.5 Add the configuration to the README of `morphir_cli` and to `CHANGELOG.md`; verify the commands with the test that runs the README commands.

## 4. Integration

- [ ] 4.1 Extend `blood:cli` with the workspace of the design and the module `morphir-blood` of the same source; verify the same files as without a configuration, a wrong SHA-256, and that the
  personal files of the developer have no effect. There is no new CI job.
- [ ] 4.2 Compare with the .NET CLI by hand: one `morphir.toml` with Avro and OpenAPI for the sample "pricing"; verify that the result and the CLI version are in the design.
- [ ] 4.3 Update the Purpose of the main spec `blood-cli`, `AGENTS.md` and the READMEs of the repository and of `bindings/blood`; verify that they name the new package.
- [ ] 4.4 Run `blood:check`, `blood:test`, `blood:cli`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- Next: YAML models and trees, and then the plan for the first release of the CLI.
