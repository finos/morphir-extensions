# blood-extension-host Specification

## Purpose

Lets the Morphir Blood CLI run a Morphir extension from another author: it gives the model to the extension, limits what the
extension can do, and checks the result before something is written.

An extension is a WebAssembly module for Extism that answers the messages of the Morphir Extension Protocol (MEP). For example, the module
`morphir-avro` gets a model and the target `avro`, and returns the files `pricing/quotes/Quote.avsc` and `pricing/quotes/Status.avsc`.

## Requirements

### Requirement: An Extism module can be an extension
The program SHALL run a file that is an Extism module with the function `handle`. It SHALL refuse each other file before code of the
file runs, and the message MUST say what is wrong.

#### Scenario: Released extensions
- **WHEN** a user gives the module of `morphir-avro` 0.4.0, `morphir-openapi` 0.5.0 or `morphir-blood` 0.1.0
- **THEN** the program generates the files of its target

#### Scenario: Not a module
- **WHEN** the file is a text file
- **THEN** the message says that the file is not a WebAssembly module, and the exit code is 2

#### Scenario: Other kind of module
- **WHEN** the module needs functions that are not from Extism, such as `morphir-gleam` 0.4.0
- **THEN** the message names a function that is missing, and the exit code is 2

### Requirement: The protocol is MEP 0.1
The program SHALL start each session with `morphir.initialize` and offer the protocol version `0.1`. It SHALL then send one
`morphir.backend.generate`, and `morphir.shutdown`. It MUST NOT send a request that the answer to `morphir.initialize` does not permit.

#### Scenario: Extension without MEP 0.1
- **WHEN** an extension accepts only `0.2.0-draft.1`
- **THEN** the message names the versions of the program and of the extension, and the exit code is 2

#### Scenario: Extension that is not a backend
- **WHEN** an extension has only a frontend
- **THEN** the message says that the extension generates no code, and the exit code is 2

#### Scenario: Target that the extension does not have
- **WHEN** a user gives the target `proto` and `morphir-avro`
- **THEN** the message names the extension and its target `avro`, and the exit code is 2

### Requirement: The extension gets a version that it accepts
The program SHALL send the model in its own major version when the extension accepts this version. Else it SHALL convert the model to the newest
version that the extension accepts, with the rules of `migrate`. It MUST report each warning of this conversion, and MUST NOT send a
model that the conversion refuses.

#### Scenario: Version 3 model
- **WHEN** a user generates from a version 3 file and the extension accepts 3 and 4
- **THEN** the extension gets version 3

#### Scenario: Version 1 model
- **WHEN** the same extension gets a version 1 file
- **THEN** the extension gets the model in version 4

#### Scenario: Model that does not fit
- **WHEN** the extension accepts only 3, and the version 4 model has content that version 3 cannot hold
- **THEN** the program names the first location that does not fit, writes no files, and gives exit code 1

#### Scenario: File and tree
- **WHEN** a user generates from a file and from a document tree of the same model
- **THEN** the extension gets the same model

#### Scenario: Package version in a tree
- **WHEN** the manifest of a tree has a `version`
- **THEN** the program gives a warning that the extension does not get it

### Requirement: An extension has no access to the computer
An extension SHALL get only the model, the target and the options of the user. It MUST NOT be able to read or write files, use the network, read the
environment, or start a program.

#### Scenario: Request to a server
- **WHEN** an extension sends an HTTP request
- **THEN** the request is not sent, the program names the address, and the exit code is 2

#### Scenario: Module that needs the operating system
- **WHEN** a module imports the functions of WASI
- **THEN** the program does not run it, and the exit code is 2

### Requirement: An extension has limits
The program SHALL stop a call that takes longer than the time limit, and SHALL limit each memory of an extension to 1 GiB. The time limit is 60
seconds, or the value of `--timeout`. A limit that stops an extension MUST be in the message.

#### Scenario: Loop without end
- **WHEN** a call of the extension does not end and the user gives `--timeout 1`
- **THEN** the program stops after about one second, the message has the limit and `--timeout`, and the exit code is 2

#### Scenario: Large model
- **WHEN** a user generates Avro files from the Liquidity Coverage Ratio example
- **THEN** the command succeeds with the limits that it has without an option

### Requirement: The result is checked before it is written
The program SHALL check the complete answer before it writes a file. Each path MUST be relative, use `/`, have only usual names, and be
different from all others, also when letters have another case. A file MUST NOT be in the place of a directory of another file. An answer that breaks a rule SHALL write nothing.

#### Scenario: Path outside
- **WHEN** an extension returns a file with the path `../notes.txt`, `/etc/passwd` or `C:\notes.txt`
- **THEN** the program writes no file, names the path and the extension, and gives exit code 2

#### Scenario: Two names for one file
- **WHEN** an extension returns `a/Quote.avsc` and `a/quote.avsc`
- **THEN** the program writes no file, names both, and gives exit code 2

#### Scenario: Binary file
- **WHEN** an extension returns a file with `binary` and its bytes in base64
- **THEN** the written file has these bytes

#### Scenario: Answer that is not correct
- **WHEN** the answer is not JSON, has another `id`, or has no `success`
- **THEN** the program writes no file, says that the extension broke the protocol, and gives exit code 2

### Requirement: A refusal of the model is different from a failure of the extension
When the extension answers that it cannot generate code, the program SHALL report the diagnostics of the extension with their severity, code and
message, and give exit code 1. When the extension stops, reaches a limit or answers with a protocol error, the program SHALL name the
extension and the reason, and give exit code 2.

#### Scenario: Model that the extension refuses
- **WHEN** `morphir-openapi` 0.5.0 gets the Liquidity Coverage Ratio example
- **THEN** the program reports the diagnostic `JSC004` of the extension, and the exit code is 1

#### Scenario: Warning of an extension
- **WHEN** an extension generates files and gives a warning
- **THEN** the program writes the files, reports the warning, and the exit code is 0

#### Scenario: Success with an error
- **WHEN** an answer has `success` and also a diagnostic with the severity `error`
- **THEN** the program writes no files, and the exit code is 1

#### Scenario: Extension that stops
- **WHEN** the code of an extension stops with an error of WebAssembly
- **THEN** the message has the name of the extension and the error, and the exit code is 2

#### Scenario: Control character in a diagnostic
- **WHEN** a message of an extension has a control character of the terminal
- **THEN** the text for people has a replacement character in its place

### Requirement: The result names the extension
After an extension answered `morphir.initialize`, each result SHALL have its id, its version and the SHA-256 of its file. The log of the run and the
JSON result MUST have all three.

#### Scenario: Log
- **WHEN** a user generates with `morphir-avro` 0.4.0
- **THEN** the log has `morphir-avro 0.4.0` and the SHA-256 that the release page shows
