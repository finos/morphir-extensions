# blood-ir-conversion Specification

## Purpose

Lets a Blood program change a Morphir IR file from one IR version to another on
purpose, and tells the program exactly what cannot move to the new version.

## Requirements

### Requirement: Conversion is an explicit step
The binding SHALL change the IR version of a file only when the caller names a target
version. A read or a plain write MUST NOT convert.

#### Scenario: Read does not upgrade
- **WHEN** a program reads a version 1 file
- **THEN** the result is a classic distribution with the declared version 1

#### Scenario: Requested upgrade
- **WHEN** the program converts that file to version 4
- **THEN** the result is a version 4 distribution with the declared version 4, and the
  original file value does not change

### Requirement: Classic versions convert without loss
The binding SHALL convert a Library between versions 1, 2, 3.0 and 3.1 in each
direction without a change to its content.

#### Scenario: Version 1 to version 3
- **WHEN** a program converts the version 1 rentals file to version 3
- **THEN** the content equals the content of the version 2 rentals file converted to
  version 3

#### Scenario: Round trip
- **WHEN** a program converts a version 3 Library to version 1 and back
- **THEN** the result equals the original

#### Scenario: Specs in an old version
- **WHEN** a program converts a version 3.1 Specs distribution to version 3.0, 2 or 1
- **THEN** the binding refuses with `specs_before_3_1`

### Requirement: Upgrade to version 4 follows the migration rules
The binding SHALL convert a classic distribution to version 4 by the finos/morphir
migration rules. The type on a classic value MUST become the inferred type of the
version 4 value.

#### Scenario: Typed value
- **WHEN** a classic value has the type `Int` as its attribute
- **THEN** the version 4 value has `Int` as its inferred type

#### Scenario: Whole number
- **WHEN** a classic file contains the whole number literal 5
- **THEN** the version 4 file contains the integer literal 5

#### Scenario: Input with two equal types
- **WHEN** the attribute of a classic function input equals the declared type of that
  input
- **THEN** the version 4 input has the declared type, and there is no warning

#### Scenario: Input with two different types
- **WHEN** the attribute of a classic function input differs from its declared type
- **THEN** the version 4 input has the declared type, and the binding reports
  `input_attributes_dropped` with the location of the input

### Requirement: Downgrade from version 4 refuses lost content
The binding SHALL convert version 4 to a classic version only when the classic version
can hold the content. It MUST refuse all other content with a stable code and the
location of the first node that does not fit.

#### Scenario: Content that fits
- **WHEN** a program upgrades a version 3 Library to version 4 and converts it back
- **THEN** the result equals the original Library

#### Scenario: Hole
- **WHEN** a version 4 value contains a hole
- **THEN** the binding refuses with `unsupported_v4_downgrade`

#### Scenario: Value without a type
- **WHEN** a version 4 value in a distribution has no inferred type
- **THEN** the binding refuses with `missing_inferred_type`

#### Scenario: Entry without documentation
- **WHEN** a version 4 type or value entry has no documentation
- **THEN** the conversion succeeds, the classic entry has an empty documentation text, and there is no warning

#### Scenario: Application
- **WHEN** a program converts a version 4 Application to a classic version
- **THEN** the binding refuses with `unsupported_v4_downgrade`

### Requirement: Dropped data is reported
The binding SHALL return a warning for each piece of data that a conversion drops. It
MUST NOT drop data without a warning. It MUST drop source locations only when the caller
permits it.

#### Scenario: Package version
- **WHEN** a version 4 distribution with a package version converts to version 3
- **THEN** the conversion succeeds with the warning `package_version_dropped`

#### Scenario: Source location without permission
- **WHEN** a version 4 node with a source location converts to version 3
- **THEN** the binding refuses with `unsupported_attributes_downgrade`

#### Scenario: Source location with permission
- **WHEN** the caller permits the loss of source locations for the same conversion
- **THEN** the conversion succeeds with the warning `source_location_dropped`

#### Scenario: Nothing dropped
- **WHEN** a conversion keeps all data
- **THEN** the list of warnings is empty
