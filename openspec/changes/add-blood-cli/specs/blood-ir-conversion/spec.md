# Spec Delta

## MODIFIED Requirements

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
