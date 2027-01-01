# blood-extension Specification

## Purpose

Defines the Blood extension module that a Morphir host loads to generate Blood source
code from a Morphir Library.

## Requirements

### Requirement: Blood extension identity
The module SHALL describe itself with id `morphir-blood`, name `Morphir Blood`, the
version of its package, the single type `backend`, the single target `blood`, license
`Apache-2.0` and homepage `https://github.com/finos/morphir-extensions`.

#### Scenario: Describe the module
- **WHEN** a host sends `morphir.extension.describe` to the module of version 0.1.0
- **THEN** the answer has id `morphir-blood`, version `0.1.0`, types `["backend"]` and
  targets `["blood"]`

### Requirement: Blood guest ABI
The module SHALL be an Extism guest (`extism-kernel-v1`) that exports `handle` and
imports only functions of `extism:host/env`.

#### Scenario: Import surface
- **WHEN** the build checks the imports of the module
- **THEN** each import is from `extism:host/env`, and any other import fails the build

### Requirement: Blood protocol and input versions
The module SHALL claim MEP `0.2.0-draft.1` and `0.1`, IR versions `3` and `4`, and a
`morphir.backend.generateModel` tuple in `morphir-json` for each of IR `3.0.0` and
`4.0.0`. It SHALL answer `morphir.backend.generate` with plain Morphir IR JSON on both
protocol versions. It SHALL accept a host that does not offer `modelTransport`, and it
SHALL then grant no model operation and prefer MEP `0.1`.

#### Scenario: Host that offers only MEP 0.1
- **WHEN** a host initializes the session with `["0.1"]` and sends a plain IR version 3
  file
- **THEN** the session runs on `0.1` and the result holds the generated files

#### Scenario: Host that offers MEP 0.2.0-draft.1 without model envelopes
- **WHEN** a host initializes the session with `["0.2.0-draft.2", "0.2.0-draft.1"]` and
  without `modelTransport`
- **THEN** the session runs on `0.2.0-draft.1`, its capabilities have no
  `modelTransport`, generate with plain IR works, and `morphir.backend.generateModel`
  fails with the error code `-32013`

#### Scenario: Model envelope of IR version 3
- **WHEN** a host agrees on the `3.0.0` tuple and sends a model envelope
- **THEN** the result has the same files as generate with the plain IR file

#### Scenario: Damaged model envelope
- **WHEN** the digest in the envelope does not match the payload
- **THEN** the request fails with an error and no files

### Requirement: Same result for each input version
The module SHALL give the same files for a Library in IR version 3 and for the same
Library converted to IR version 4.

#### Scenario: One model in two versions
- **WHEN** the module generates from a version 3 file and from its version 4 conversion
- **THEN** the paths and the contents of all files are equal

### Requirement: Problems are diagnostics
When the module cannot generate the full Library, it SHALL answer with `success: false`,
no artifacts, and one error diagnostic for each problem that it found. A diagnostic SHALL
have a stable code, a message and the location in the model. The module SHALL NOT stop
the session because of the content of a model.

#### Scenario: Two unsupported definitions
- **WHEN** a Library has two functions that cannot become Blood code
- **THEN** the result has two diagnostics, each with the name of its function, and no
  artifact

#### Scenario: Next request after a failure
- **WHEN** a host sends a valid Library after a Library with a problem in one session
- **THEN** the second result is successful

#### Scenario: Unknown target or option
- **WHEN** a request has a target other than `blood`, or an option that the extension does
  not know
- **THEN** the result has an error diagnostic that names it

### Requirement: Module parity
The module SHALL give the same files and diagnostics as the native build of the generator
for each sample model of the tests.

#### Scenario: Sample models
- **WHEN** the tests run each sample model through the module
- **THEN** the files are equal to the committed files that the native build also gives

### Requirement: Blood extension runs on the MoonBit worker host
The module SHALL run on the MoonBit worker host as a WASM worker with a pin that names
the module and its `release.json`.

#### Scenario: Generate with the MoonBit CLI
- **WHEN** a user runs `morphir extension generate model.json --target blood --output out`
  with such a pin
- **THEN** the command exits 0 and `out` holds the generated workspace
