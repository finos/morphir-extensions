# Tasks

Bead `morphir-mcis` (label `repo:morphir-extensions`). The four groups can be one pull request.

## 1. The layout

- [x] 1.1 Add the file names of the specification to `morphir_ir`: the escape of a name, the paths of the
  manifest, modules, types and values, and the way back from a path (TREE-2); verify with unit tests for
  initialisms, reserved device names, a package `a` beside a package `a/b`, and the naming fixture.
- [x] 1.2 Add the shortened file names (TREE-6); verify with unit tests for the example of the
  specification, the limits 63 and 64, a directory that is too long, and two equal short names.
- [x] 1.3 Make functions for one classic type or value entry from the code for lists (TREE-2); verify that
  `blood:test`, `blood:mck` and `blood:lcr` give the same results as before.

## 2. Read a tree

- [x] 2.1 Read the manifest, module and entry files of both versions, with `version_mismatch` and
  `manifest_member_dropped` (TREE-3, TREE-4); verify with unit tests for each member and each refusal, and for
  the location of each problem.
- [x] 2.2 Add the service `TreeSource`, `read_tree` and `read_tree_files` (TREE-1, TREE-5, TREE-9); verify with the JSON tree fixtures from
  finos/morphir (`acme-orders`, versions 3.1 and 4), compared with their single files, and with a test for
  each scenario of the specification and each row of the table in TREE-5.

## 3. Write a tree

- [x] 3.1 Add `write_tree` (TREE-1, TREE-3, TREE-6); verify that the fixtures come back with the same paths and
  content, that a second write is byte-identical, and that versions 1 and 2 and module annotations are refused.
- [x] 3.2 Add a tree at the nesting limit and a shortened name to `morphir_wasm_check`; verify with `blood:wasm` that
  the module has no imports and the self-test passes.
- [x] 3.3 Add the package `morphir_ir_fs` with the layer `Directory` and `write_directory` (TREE-8); verify with tests on
  the file system in memory for a symbolic link, a target with files and a write that fails, and with one test on a real
  temporary directory.

## 4. Evidence and documentation

- [x] 4.1 Add `readTree`, `writeTree` and the two manifest nodes to the kit adapter and claim the layout
  `tree` (TREE-7); verify with `blood:mck` that nothing fails and only YAML, Ion and pending cases are skipped.
- [x] 4.2 Write the YAML tree cases of the kit as JSON fixtures (TREE-7) and add their source and license to the fixture
  README. Read each fixture from memory and from a directory and compare the results; verify with `blood:test`.
- [x] 4.3 Compare with the .NET CLI by hand, in both directions, for all samples and LCR, and measure time and
  memory for LCR; verify that the results are recorded in the design (TREE-7) and the pull request with the CLI version.
- [x] 4.4 Update the README of `morphir_ir` (functions, order of modules, kit table), add one for `morphir_ir_fs`, and update `CHANGELOG.md`; verify that the
  README examples run as tests.
- [x] 4.5 Correct the row about `diffInMonths` in the README of `morphir_sdk`, and write `inputTypes` as objects in
  the sample `pricing`; verify with `blood:test` and `blood:extension` that the generated code does not change.
- [x] 4.6 Run `blood:check`, `blood:test`, `blood:wasm`, `blood:mck`, `blood:extension`, `blood:lcr` and
  `mise run openspec:verify`; verify that all pass.

## Workflow follow-up

- Archive this change in the same pull request, after the tasks are complete, and close the bead after the merge.
- Next change: the plan for the Morphir CLI in Blood (`add-blood-cli`).
