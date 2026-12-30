# Tasks

Bead `morphir-qme3` (label `repo:morphir-extensions`).

## 1. Setup

- [x] 1.1 Create a bead with the label `repo:morphir-extensions` and add its id to
  proposal.md and to this file; verify with `bd show <id>`.
- [x] 1.2 Add `.config/mise/config.blood.toml` (Blood 0.0.27, finos/morphir CLI
  0.4.0-beta.12) and the tasks `blood:check`, `blood:test`, `blood:wasm` and
  `blood:mck`; verify that `MISE_ENV=blood mise install` works and that
  `mise install` without it does not install Blood.
- [x] 1.3 Create `bindings/blood/` with `workspace.blood`, the package `morphir_ir` and
  its README (PKG-1); verify with `MISE_ENV=blood mise run blood:check`.
- [x] 1.4 Add the `bindings/` exception, the Blood section and the commands to
  AGENTS.md, and the binding to README.md; verify that each documented command runs.
- [ ] 1.5 Plan the CI job through the build-master skill, then add the `blood` output,
  the job and the `ci-ok` dependency (CI-1); verify with `actionlint`, one pull request
  that changes `bindings/blood/` and one selection check for a change outside it.

## 2. Versions, names and the first complete path

- [x] 2.1 Add the refusal and warning types with code, JSON Pointer and message; verify
  with tests for pointer escapes.
- [x] 2.2 Add format version parsing, the support table and the canonical spelling;
  verify with a copy of `format-version-conformance.json` from finos/morphir.
- [x] 2.3 Add names, paths and fully qualified names for both families; verify with tests
  for `SDK`, `sdk` and `["s","d","k"]`.
- [x] 2.4 Read and write an empty version 3 Library through the version check (JSON-1);
  verify the round trip and the refusals for a missing version, a later minor version, a
  duplicate member, invalid JSON and invalid UTF-8.

## 3. Classic family

- [x] 3.1 Add the classic model and the version 3.0 and 3.1 records (IR-2, IR-4); verify
  with construction tests for each node kind.
- [x] 3.2 Read and write types, literals, patterns and values in version 3; verify with
  the version 3 cases that have JSON and with numbers longer than 64 bits.
- [x] 3.3 Read and write specifications, definitions, modules, Library and Specs; verify
  with the four documents in `spec/ir/mck/documents/v3/` and a refusal for Specs in
  version 3.0.
- [x] 3.4 Add the version 1 and 2 records with the accepted schema spellings (JSON-2);
  verify with the two rentals files, copied with their origin and license note.
- [x] 3.5 Add handwritten version 1 and 2 files for each node kind that rentals does not
  contain, compared with the codecs of morphir-elm at `02aa36af`; verify the round trip,
  and the version 1 opaque type that looks like a documentation pair.

## 4. Version 4 family

- [x] 4.1 Add the version 4 model from the semantic model in finos/morphir; verify with
  construction tests for each node kind.
- [x] 4.2 Read and write types, literals, patterns and values, with the short forms and
  the accepted older spellings; verify with the JSON cases of the kit for these nodes.
- [x] 4.3 Read and write specifications, definitions, annotations, access, holes, native
  and external bodies; verify with the JSON cases of the kit.
- [x] 4.4 Read and write Library, Specs and Application; verify with the
  `complete-example` file and the distribution cases.

## 5. Conformance and limits

- [x] 5.1 Add `morphir_mck_adapter` with `capabilities`, `decode` and `exit`, and a clear
  refusal for tree requests (MCK-1); verify with the protocol example of the kit.
- [x] 5.2 Run the kit in `blood:mck` with an empty `allowed-failing.json`; verify that no
  claimed case fails, and record the passed and skipped counts in the README.
- [x] 5.3 Add the depth limit and `blood:wasm`: build a module that contains only the
  library and one exported self-test, confirm that it has no imports, and run it in Node
  at 1,000 levels with an 8 MiB stack (IR-3); verify that 1,001 levels give a refusal.
- [x] 5.4 Build a separate package that uses the library as a Git dependency without
  `allow_ffi`; verify that it builds and reads the rentals file.

## 6. Conversion

- [x] 6.1 Convert between the classic versions (CONV-1); verify the version 1 and 2
  rentals files against each other and the round trip 3 to 1 to 3.
- [x] 6.2 Upgrade classic to version 4; verify with the version 3 documents, and that
  `input_attributes_dropped` appears only for different types.
- [x] 6.3 Downgrade version 4 to classic; verify the round trip 3 to 4 to 3 and one test
  for each refusal and warning code in the specification.
- [x] 6.4 Add conversion examples to the README; verify that they compile as tests.

## 7. Integration check

- [x] 7.1 Add the CHANGELOG entry and run `blood:check`, `blood:test`, `blood:wasm`,
  `blood:mck`, `mise run openspec:verify` and `actionlint`; verify that all pass.

## Workflow follow-up

- Use a `feature/<topic>` branch for the pull request and watch it with the pr-monitor
  skill.
- Archive this change after the maintainer review and close the bead.
- Write the design of the Blood extension, then the design of the CLI, as separate
  changes.
