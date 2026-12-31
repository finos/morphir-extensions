# Tasks

Bead `morphir-k4gf` (label `repo:morphir-extensions`).

## 1. Smallest complete path

- [x] 1.1 Add the packages `morphir_sdk`, `morphir_blood_gen` and
  `morphir_blood_extension` to the workspace (PKG-1), with the plug-in kit at its full
  commit; verify with `blood:check` and that `morphir_ir` has no new dependency.
- [x] 1.2 Generate the workspace, the package files and one record type from an IR version
  3 and a version 4 file (FLOW-1, OUT-1); verify that both give equal files and that
  `blood pkg lock` and `blood check` accept them.
- [x] 1.3 Add the task that writes the SDK sources into a Blood source file, and a test
  that fails when the file is old; verify by changing one SDK line.
- [x] 1.4 Answer describe, initialize and generate on MEP `0.1` in the guest, with an
  import check in the build (MEP-1); verify with a Node test that has a small Extism
  kernel.
- [x] 1.5 Update AGENTS.md: the packages, the commands, the location rule and the Git
  dependency rule for Blood; verify that each documented command runs.
- [x] 1.6 Plan the CI step through the build-master skill and add it to the `Blood binding`
  job (CI-1); verify with `actionlint` and the job time on the pull request.

## 2. Names and types

- [x] 2.1 Map names, keywords and visibility, and refuse collisions (NAME-1), also with the
  files of the output: a package that becomes `morphir_sdk`, and a module that becomes
  `package.blood` or a test file (`*_tests.blood`); verify with unit tests for each rule and
  the code `name_collision`.
- [x] 2.2 Generate structs, enums, type parameters and recursive types, and replace aliases
  (TYP-1); verify with a sample that has each form and passes `blood check`.
- [x] 2.3 Use one struct for aliases with the same fields; verify with the `Point` and
  `Position` scenario.
- [x] 2.4 Collect all problems and return no files when there is one (ERR-1); verify with one
  small model for each type refusal, and one model with two problems.

## 3. SDK for simple rules

- [x] 3.1 Add the list of SDK names and types from morphir-elm at a fixed commit, with a
  coverage test and a documented list of exceptions (SDK-1); verify that the test fails
  for a missing function.
- [x] 3.2 Add Basics, Int, Maybe, Result, Tuple and List with the closure as the last
  argument; verify with unit tests, including division by zero and overflow (NUM-1).
- [x] 3.3 Add Char and String; verify with unit tests that include text that is not ASCII.

## 4. Values

- [x] 4.1 Find the type of each value from declared types and attributes (TYP-2); verify with
  a version 4 model without type attributes, and the code `type_unknown`.
- [x] 4.2 Generate literals, operators, calls, records, fields, tuples, lists, `let`, `if` and
  constructors, with the copies that ownership needs (OWN-1); verify with a sample whose
  functions the tests call, also the function of the `Point` and `Position` scenario and the
  constructors with a `Box`. A literal list or number as an argument of a generic function needs
  its type in Blood (`0i64`, or a `let` with a type).
- [x] 4.3 Generate matches without list patterns, then list patterns as guards (PAT-1); verify
  with tests for each pattern kind, nested patterns and an empty list.
- [x] 4.4 Refuse native and external bodies, holes, integer literals out of range and content
  of other packages; verify with one small model for each code.

## 5. Functions as arguments

- [x] 5.1 Generate lambdas, function names, field functions and partial applications as
  arguments (FUN-1); verify with nested closures that use parameters.
- [x] 5.2 Add parameters to a definition that returns a function; verify with the `applyTo`
  scenario.
- [x] 5.3 Move local functions out, also recursive ones, with the local values as parameters;
  verify with tests that call them.
- [x] 5.4 Refuse functions in data; verify with a record field and a list.
- [x] 5.5 Add Dict, Set, Key and Aggregate, and the rule for `Aggregate.aggregate`; verify with
  unit tests for the order of keys and the examples in the Aggregate documentation.
- [x] 5.6 Generate the LCR example with a manual task, `blood:lcr`, from finos/morphir at a fixed
  commit; verify that there is no diagnostic and that `blood check` succeeds. Stop and
  change the design if a rule fails here.

## 6. Decimal and samples

- [ ] 6.1 Add Decimal on the official `decimal` package; verify with unit tests for rounding,
  28 digits and overflow, and with the pricing sample.
- [ ] 6.2 Commit the samples for the customer, schema and pricing files and for the model with
  each form (TEST-1); verify that a new run gives equal files, that `blood check` accepts
  each sample and that tests call their functions.
- [ ] 6.3 Write the README for the extension and the SDK: how to use the output, the type table,
  the exceptions, the number differences and the stack note; verify that the documented
  commands run.

## 7. Protocol, claims and release path

- [ ] 7.1 Add MEP `0.2.0-draft.1` with the tuples for IR `3.0.0` and `4.0.0`, the digest check and
  errors that do not stop the session (MEP-1); verify with the Node test on both protocol
  versions and a damaged envelope.
- [ ] 7.2 Add the expected claims and run `extension-guest-check` on the module by hand; verify that
  the live claims are equal, and record the time and the instructions for each sample.
- [ ] 7.3 Add `bindings/blood/extensions.toml` and let the release scripts read both lists
  (REL-1), planned through the build-master skill; verify with the script tests, a wrong
  version, a short id in both lists, and no change for the Rust extensions.
- [ ] 7.4 Let the release workflow build and test a Blood extension; verify with `actionlint` and,
  after the merge, a dry run of `extension/blood/v0.1.0`.
- [ ] 7.5 Build a local bundle and run `qualify:moonbit` on it by hand; verify that describe and
  generate pass, and put the record in the pull request.

## 8. Integration check

- [ ] 8.1 Add the CHANGELOG entry and run `blood:check`, `blood:test`, `blood:wasm`, `blood:mck`,
  `blood:lcr`, the release script tests, `mise run openspec:verify` and `actionlint`; verify
  that all pass.

## Workflow follow-up

- Use `feature/<topic>` branches, one pull request for one or more task groups, and watch each
  one with the pr-monitor skill.
- Ask the maintainer to review the decisions in design.html and to approve the first tag.
- Archive this change after the review and close the bead.
