# blood-ir-binding Specification

## Purpose

Lets a Blood program read, inspect, build and write Morphir IR files in every
published IR version, with the version differences handled by the library.

A small example. These three spellings are the same reference to a variable `x`:

| Version | JSON |
| --- | --- |
| 1 and 2 | `["variable", {}, ["x"]]` |
| 3.0 and 3.1 | `["Variable", {}, ["x"]]` |
| 4.0 | `{ "Variable": "x" }` |

A program sees one classic variable node for the first two rows and one version 4
variable node for the last row.

## Requirements

### Requirement: Every published IR version can be modelled
The binding SHALL model Morphir IR versions 1, 2, 3.0, 3.1 and 4.0. It MUST cover
each type, value, pattern, literal, specification, definition and distribution that
the version defines.

#### Scenario: Classic file
- **WHEN** a program reads a valid file of version 1, 2, 3.0 or 3.1
- **THEN** it gets a classic distribution and the version that the file declares

#### Scenario: Version 4 file
- **WHEN** a program reads a valid version 4 Library, Specs or Application file
- **THEN** it gets a version 4 distribution and the version that the file declares

#### Scenario: Built in memory
- **WHEN** a program builds a distribution without a source file and writes it
- **THEN** the binding reads the written file back as an equal distribution

### Requirement: The format version decides before the content is read
The binding SHALL find and check `formatVersion` before it reads the distribution.
It MUST accept the integers `1` and `2`, and for later majors the integer or the
exact release string that the format-version specification permits.

#### Scenario: Supported versions
- **WHEN** the version is `1`, `2`, `3`, `"3.0.0"`, `"3.1.0"`, `4` or `"4.0.0"`
- **THEN** the binding reads the file as that version

#### Scenario: Later minor version
- **WHEN** the version is `"3.2.0"`
- **THEN** the binding refuses the file with `unsupported_format_version_minor`

#### Scenario: Unknown major version
- **WHEN** the version is `5`
- **THEN** the binding refuses the file with `unsupported_format_version_major`

#### Scenario: Missing version
- **WHEN** the file has no `formatVersion`
- **THEN** the binding refuses it with `missing_format_version` and does not guess a
  version

#### Scenario: Version is not first
- **WHEN** a valid file has `distribution` before `formatVersion`
- **THEN** the binding reads the file and reports the warning
  `format_version_not_first`

### Requirement: A file can be written in its own version
The binding SHALL write a file in the version that the file declared, in the
canonical spelling of that version. It MUST NOT change the version unless the caller
asks for a conversion.

#### Scenario: Same version out
- **WHEN** a program reads a valid file and writes it without a conversion
- **THEN** the output declares the same version and reads back as an equal file

#### Scenario: Canonical version spelling
- **WHEN** a file declares `"3.0.0"`
- **THEN** the output has the integer `3` as `formatVersion`, before `distribution`

#### Scenario: Stable output
- **WHEN** a program writes a file, reads the output and writes it again
- **THEN** the two outputs are byte-identical

### Requirement: Versions 1 and 2 use the spelling of morphir-elm
The binding SHALL write versions 1 and 2 as morphir-elm wrote them. It MUST also read
the different spellings that the published JSON Schemas of those versions permit.

#### Scenario: Version 1 whole number
- **WHEN** the binding writes the whole number 5 in version 1
- **THEN** the literal is `["int_literal", 5]`

#### Scenario: Version 2 whole number
- **WHEN** the binding writes the whole number 5 in version 2
- **THEN** the literal is `["WholeNumberLiteral", 5]`

#### Scenario: Schema spelling
- **WHEN** a version 1 or version 2 file contains `["whole_number_literal", 5]`
- **THEN** the binding reads the whole number 5

#### Scenario: Elm golden files
- **WHEN** the binding reads the rentals files that morphir-elm wrote in versions 1
  and 2
- **THEN** both files give the same distribution

### Requirement: Numbers and text keep their exact value
The binding SHALL keep every digit of an integer literal and of a decimal literal, and
every character of a string, from the input to the output.

#### Scenario: Large integer
- **WHEN** a file contains the integer literal `123456789012345678901234567890`
- **THEN** the output contains the same digits

#### Scenario: Decimal with trailing zeros
- **WHEN** a file contains a decimal literal with the text `1.4500`
- **THEN** the output contains the text `1.4500`

### Requirement: Invalid input gives a located refusal
The binding SHALL refuse input that is not valid for its declared version. The refusal
MUST hold a stable code and the location in the input. Where the IR specification
names a code, the binding MUST use that code.

#### Scenario: Unknown node
- **WHEN** a version 3 file contains a value with the tag `"Loop"`
- **THEN** the refusal has the code `invalid_type` and the JSON Pointer of that value

#### Scenario: Tag of a different version
- **WHEN** a version 3 file contains `["variable", {}, ["x"]]`
- **THEN** the binding refuses the file

#### Scenario: Library value without a type
- **WHEN** a value in a classic Library has `{}` as its attribute
- **THEN** the binding refuses the file with `invalid_type`

#### Scenario: Duplicate member
- **WHEN** an object in a file has the same member two times
- **THEN** the binding refuses the file and does not select one of the two values

#### Scenario: Duplicate name
- **WHEN** a module has two values with the same name
- **THEN** the binding refuses the file at the second value

#### Scenario: Not JSON
- **WHEN** the input is not JSON or not UTF-8
- **THEN** the binding refuses it and the program continues to run

### Requirement: Nesting depth has a limit
The binding SHALL refuse a file that is nested more deeply than a limit. The default
limit MUST be 1,000 levels, and the caller can set a different limit.

#### Scenario: Deep file inside the limit
- **WHEN** a file is nested 1,000 levels deep
- **THEN** the binding reads it and writes it, natively and in a WebAssembly module
  with the documented stack size

#### Scenario: File over the limit
- **WHEN** a file is nested 1,001 levels deep and the limit is the default
- **THEN** the binding gives a refusal, not a crash

### Requirement: The library is pure
The library SHALL NOT read files, open network connections, start processes or contain
C code. A program that uses it MUST NOT need a permission for foreign code.

#### Scenario: WebAssembly
- **WHEN** a WebAssembly module contains only the library and an exported function
- **THEN** the module has no imports

#### Scenario: Dependency from another package
- **WHEN** a Blood package depends on the library without `allow_ffi`
- **THEN** Blood resolves the dependency and builds the package

### Requirement: Conformance is shown by the Morphir Compatibility Kit
The binding SHALL have an adapter for the IR suite of the Morphir Compatibility Kit.
The adapter MUST claim versions 3 and 4, the `json` profile and the `single` layout,
and nothing that the library does not do.

#### Scenario: Claimed cases
- **WHEN** the kit runs with the adapter at the pinned kit revision
- **THEN** no case that the claims select fails

#### Scenario: Cases outside the claims
- **WHEN** the kit has a case for YAML, Ion or a document tree
- **THEN** the report shows that case as skipped, not as passed

#### Scenario: Limits of the evidence
- **WHEN** the documentation makes a compatibility claim
- **THEN** it names the kit revision, the claimed versions, the profile and the layout,
  and says that fixtures cover versions 1 and 2
