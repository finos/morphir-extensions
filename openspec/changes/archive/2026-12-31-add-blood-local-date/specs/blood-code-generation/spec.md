# Spec Delta

## ADDED Requirements

### Requirement: Dates are calendar dates
A Morphir `LocalDate` SHALL become a date of the Blood standard library, in the Gregorian
calendar for all years. Dates SHALL have an order and SHALL be possible as keys of a `Dict`.
`Month` and `DayOfWeek` SHALL become enums. A date that Blood cannot have SHALL stop the
program or give `Nothing`, and SHALL NOT give another date.

#### Scenario: Record with a date
- **WHEN** a record has the field `maturity` of type `LocalDate`
- **THEN** the field in Blood has the type `std.time.Date`

#### Scenario: Match on a month
- **WHEN** a function has a `case` on `LocalDate.month date` with the cases `December` and `_`
- **THEN** `blood check` accepts the generated match

### Requirement: Months are added to the end of the month
`addMonths` and `addYears` SHALL keep the day of the month, and SHALL use the last day of the
new month when that month is shorter. `fromCalendarDate` and `fromOrdinalDate` SHALL use the
nearest valid day when the day does not exist. `fromParts` SHALL give `Nothing` for it.

#### Scenario: End of January
- **WHEN** a generated function adds 1 month to `2024-01-31`
- **THEN** the result is `2024-02-29`

#### Scenario: Leap day
- **WHEN** a generated function adds 1 year to `2024-02-29`
- **THEN** the result is `2025-02-28`

#### Scenario: Day that does not exist
- **WHEN** a generated function calls `fromCalendarDate 2023 February 30` and `fromParts 2023 2 30`
- **THEN** the results are `2023-02-28` and `Nothing`

### Requirement: Date differences count full units
`diffInDays`, `diffInWeeks`, `diffInMonths` and `diffInYears` SHALL give the number of full
units from the first date to the second date, and a negative number when the second date is
earlier. A month SHALL be full when the day of the month is reached.

#### Scenario: One day across the end of a month
- **WHEN** a generated function calls `diffInMonths` with `2024-01-31` and `2024-02-01`
- **THEN** the result is `0`

#### Scenario: Full month
- **WHEN** a generated function calls `diffInMonths` with `2024-01-15` and `2024-02-15`
- **THEN** the result is `1`

#### Scenario: Second date is earlier
- **WHEN** a generated function calls `diffInWeeks` with `2024-01-20` and `2024-01-07`
- **THEN** the result is `-1`

### Requirement: Dates are read from ISO 8601 texts
`fromISO` SHALL accept a full ISO 8601 date: a calendar date, a week date or an ordinal date,
with or without the hyphens. It SHALL give `Nothing` for all other texts, for a date that does
not exist, and for a text that names only a year, a month or a week. `toISOString` SHALL
write `YYYY-MM-DD`.

#### Scenario: Three forms of one date
- **WHEN** a generated function reads `2018-09-26`, `2018-W39-3` and `2018-269`
- **THEN** each result is the date `2018-09-26`

#### Scenario: Only a month
- **WHEN** a generated function reads `2018-09`
- **THEN** the result is `Nothing`

#### Scenario: Date with a time
- **WHEN** a generated function reads `2018-09-26T10:00:00`
- **THEN** the result is `Nothing`

## MODIFIED Requirements

### Requirement: SDK coverage
`morphir_sdk` SHALL have the types and functions of the SDK modules Basics, Char, String,
List, Maybe, Result, Tuple, Dict, Set, Int, Decimal, LocalDate, Key and Aggregate. The
documentation SHALL list each function of these modules that is not available.

#### Scenario: Coverage list
- **WHEN** the tests compare `morphir_sdk` with the list of SDK functions
- **THEN** each function is available or is in the documented list of exceptions
