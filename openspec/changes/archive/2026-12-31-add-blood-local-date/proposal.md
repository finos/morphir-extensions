# Proposal

## Why

Financial models use dates: a trade has a settlement date, and a bond has a maturity. The
extension `morphir-blood` 0.1.0 has no `LocalDate`, so it refuses such a model and writes no
files. For example, this function gives a diagnostic today:

```elm
settlement : LocalDate -> LocalDate
settlement tradeDate =
    LocalDate.addDays 2 tradeDate
```

Tracked by bead `morphir-fi9k` (label `repo:morphir-extensions`).

## What Changes

- `morphir_sdk` gets the module `local_date`, with all functions of the Morphir SDK module
  `LocalDate` and with `intToMonth`. It uses the date type of the Blood standard library.
- The generator supports the types `LocalDate`, `Month` and `DayOfWeek`, also in matches.
- The rules for the end of a month, for the difference between two dates and for the texts that
  `fromISO` accepts are a part of the specification, because the Morphir runtimes do not agree on
  them.
- A new sample model with dates has tests that call its generated code.
- The version of the extension becomes 0.2.0. No output of 0.1.0 changes, except the version and the
  additional file in the copy of `morphir_sdk`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blood-code-generation`: "SDK coverage" includes `LocalDate`, and new requirements define what
  the date functions compute.

## Impact

- Code: `bindings/blood/morphir_sdk`, `bindings/blood/morphir_blood_gen`, the list of SDK functions
  (`blood:sdk-spec`), `bindings/blood/samples`, and the version in
  `bindings/blood/morphir_blood_extension`.
- No new dependency, permission or import of the module. No change to the protocol, the release
  workflow or the CI jobs.
- Not in this change: `LocalTime` and `Instant`, business-day calendars, and the date of today,
  which the Morphir SDK does not have.
