# Spec Delta

## MODIFIED Requirements

### Requirement: Release tag selects one extension
A release SHALL start from a tag `extension/<short-id>/v<version>` on a commit that
is reachable from `main`. The short id SHALL name an extension that this
repository declares, and the version SHALL equal the version of that extension's
package: a Rust crate or a Blood package. The workflow SHALL refuse the release before
it builds anything otherwise.

#### Scenario: Tag version differs from the crate version
- **WHEN** the tag is `extension/avro/v0.3.1` and the Avro crate version is `0.3.0`
- **THEN** the check job fails and no build, attestation or release occurs

#### Scenario: Tag version differs from the Blood package version
- **WHEN** the tag is `extension/blood/v0.2.0` and the version of the Blood extension
  package is `0.1.0`
- **THEN** the check job fails and no build, attestation or release occurs

#### Scenario: Tag commit is not on main
- **WHEN** the tag points to a commit that is not reachable from `main`
- **THEN** the check job fails and no release occurs

#### Scenario: Unknown short id
- **WHEN** the tag is `extension/protobuf/v0.1.0` and no extension has the short id `protobuf`
- **THEN** the check job fails and names the short id
