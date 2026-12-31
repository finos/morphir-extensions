# Tasks

Bead `morphir-fi9k` (label `repo:morphir-extensions`). The two groups can be one pull request.

## 1. The SDK module

- [ ] 1.1 Add `morphir_sdk/local_date.blood` with `Month`, `DayOfWeek` and the functions that make,
  read and take apart a date (DATE-1, DATE-2); verify with unit tests for the dates of the Elm tests,
  the scenarios of the specification, and years below 0 and above 9999.
- [ ] 1.2 Add the functions that add and subtract (DATE-3); verify with unit tests for the scenarios
  and for the largest and smallest dates, and with a comparison of 10,000 pairs of dates with
  `justinmimbs/date` 3.2.1, run by hand and recorded in the pull request.
- [ ] 1.3 Add `fromISO` and `toISOString` (DATE-4); verify with a table of accepted and refused texts.
- [ ] 1.4 Add the differences from morphir-elm to the README of `morphir_sdk`; verify that the test
  of the README tables passes.

## 2. The generator

- [ ] 2.1 Add `LocalDate` to the list of SDK functions, with `intToMonth` (DATE-5), and map its types;
  verify with `blood:sdk-spec`, `blood:sdk-sources` and generator tests for a record, a match on
  `Month` and a `Dict` with dates as keys.
- [ ] 2.2 Add the sample `dates` with its Elm source and tests that call the generated code; verify
  with `blood:extension` on IR versions 3 and 4.
- [ ] 2.3 Set the version to 0.2.0 in the package, the identity and `claims/expected.json`, and update
  the README of the extension and `CHANGELOG.md`; verify with `blood:check`, `blood:test`,
  `blood:extension`, `blood:lcr` and `mise run openspec:verify`.

## Workflow follow-up

- Ask the maintainer to review the decisions in design.html.
- Ask the maintainer before an issue about `intToMonth` and the date rules goes to finos/morphir.
- Release `extension/blood/v0.2.0` only with the approval of the maintainer: dry run, MoonBit
  qualification, then the tag.
- Archive this change after the merge and close the bead.
