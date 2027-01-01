# blood-cli Specification

## Purpose

Gives people and scripts a command line program, written in Blood, that changes the IR version or the layout of a
Morphir model, tells them if a model has the correct structure, and generates Blood code from a model.

A model is one JSON file or the directory of a JSON document tree. `migrate` writes a model, `validate` only reads
one, and `generate` writes code to the out directory of Morphir and, if the user wants it, to a directory of the project.

## Requirements

### Requirement: A model can be migrated
The command `migrate` SHALL read a JSON file or a JSON document tree, convert it to the target version, and write it as one
file, as a document tree, or to the standard output. The target version is `latest` when the user gives none, and
`latest` means version 4. A model that already has the major version of the target MUST keep its exact version, except that a version 3
document tree always declares `"3.1.0"`.

#### Scenario: Version 3 file to version 4 file
- **WHEN** a user runs `migrate morphir-ir.json --output model.json` with a version 3 file
- **THEN** `model.json` has the version 4 form of the model, and the exit code is 0

#### Scenario: Version 4 to version 3
- **WHEN** a user migrates a version 4 Library that fits in version 3 with `--target-version v3`
- **THEN** the output is a version 3 file

#### Scenario: Old versions
- **WHEN** a user migrates a version 1 or 2 file to `v4`, or a Library to `v1` or `v2`
- **THEN** the output has the target version

#### Scenario: Same version, other layout
- **WHEN** a user migrates the tree of a version 3.1 Specs distribution to one file with `--target-version v3`
- **THEN** the file declares `"3.1.0"` and has the same model

#### Scenario: Specs distribution from version 4
- **WHEN** a user migrates a version 4 Specs distribution to `v3`
- **THEN** the output declares `"3.1.0"`, the first classic version with this kind of distribution

#### Scenario: Content that does not fit
- **WHEN** a version 4 model has content that version 3 cannot hold
- **THEN** the command writes no model, names the first location that does not fit, and gives exit code 1

### Requirement: The layout of the output is predictable
The command `migrate` SHALL write a document tree when the user selects `--output-layout vfs`, or when the user gives no layout
and the output is an existing directory, ends with `/`, or has a name that ends with `.morphir-dist`. In all other cases it
SHALL write one file. `document-tree` MUST be accepted as another name for `vfs`.

#### Scenario: Tree by name
- **WHEN** a user runs `migrate model.json --output model.morphir-dist`
- **THEN** `model.morphir-dist` is a directory with a document tree

#### Scenario: Tree without a target
- **WHEN** a user selects `--output-layout vfs` without `--output`
- **THEN** the command writes nothing and gives exit code 2

#### Scenario: Version without trees
- **WHEN** a user selects a tree and `--target-version v1` or `v2`
- **THEN** the command writes nothing and gives exit code 2

#### Scenario: Option for a tree
- **WHEN** a user gives `--replace` or `--path-budget` and the output is one file
- **THEN** the command writes nothing, names the option, and gives exit code 2

#### Scenario: Other format
- **WHEN** the output is one file with the extension `.yaml`, `.yml` or `.ion`
- **THEN** the command writes nothing, says that it writes only JSON, and gives exit code 2

#### Scenario: Path budget
- **WHEN** a user migrates a tree with a path budget of 200 to another tree and gives no `--path-budget`
- **THEN** the new tree has the path budget 200

### Requirement: The output is easy to compare
The command `migrate` SHALL write JSON with line breaks and an indentation of two spaces, and with a line break at the end. With `--no-indent`
it SHALL write each document on one line. The form of the text MUST NOT change the model.

#### Scenario: One changed function
- **WHEN** two versions of a model differ in one function and both are written as trees
- **THEN** a line comparison shows only lines in the file of this function

#### Scenario: Numbers
- **WHEN** a model has an integer literal with 30 digits
- **THEN** the output has the same 30 digits with and without `--no-indent`

#### Scenario: Deep model
- **WHEN** a model has the nesting depth that the reader accepts
- **THEN** the command writes it with line breaks

### Requirement: Nothing is dropped without a request
The command `migrate` SHALL refuse a model that the target cannot hold completely, except when the user names the content with
`--drop`. The values of `--drop` are `source-locations` and `package-version`. A refusal that `--drop` can solve MUST name the option.
Data that the migration rules of the IR drop, such as the second type of a function input, MUST give a warning with its location.

#### Scenario: Input with two different types
- **WHEN** a user migrates a version 3 file where the two types of a function input are different
- **THEN** the output has the declared type, the command gives the warning `input_attributes_dropped` for this input, and the exit code is 0

#### Scenario: Package version
- **WHEN** a user migrates a tree whose manifest has a `version` to one file
- **THEN** the command writes no model, its message names `--drop package-version`, and the exit code is 1

#### Scenario: Package version in a tree
- **WHEN** a user migrates the same tree to a version 4 tree
- **THEN** the new manifest has the same `version`, and there is no warning

#### Scenario: Package version with the option
- **WHEN** the user runs the same command with `--drop package-version`
- **THEN** the command writes the file, gives a warning for the version, and the exit code is 0

### Requirement: A failed command leaves the output as it was
The command `migrate` SHALL write the output only after the complete conversion succeeded. A program MUST never see a part of a model at the
output path. One file replaces an existing file. A tree goes only to a directory that does not exist or is empty, except with
`--replace`.

#### Scenario: Refused model
- **WHEN** the output file exists and the conversion fails
- **THEN** the file has its old content

#### Scenario: Output is the input
- **WHEN** a user gives the same file as input and output
- **THEN** the file has the migrated model

#### Scenario: Directory with files
- **WHEN** the output of a tree is a directory with files and the user does not give `--replace`
- **THEN** the command changes nothing, names the option `--replace`, and gives exit code 2

#### Scenario: Replace a tree
- **WHEN** the output is the directory of a document tree and the user gives `--replace`
- **THEN** the directory has exactly the files of the new tree

#### Scenario: Replace a directory that has other files
- **WHEN** the output directory has a file that is not a part of a JSON document tree, such as `pkg/acme/README.md`, and the user gives `--replace`
- **THEN** the command changes nothing, names the file, and gives exit code 2

#### Scenario: Permissions
- **WHEN** a user replaces a file that only its owner can read
- **THEN** the new file has the same permissions

#### Scenario: Symbolic link
- **WHEN** the output path is a symbolic link
- **THEN** the command changes neither the link nor its target, and gives exit code 2

### Requirement: The structure of a model can be validated
The command `validate` SHALL read a JSON file or a JSON document tree and report if its structure is correct for the version that it
declares. For a tree it SHALL report the problems of all files. It MUST say that types and references are not checked. It MUST NOT change
files.

#### Scenario: Correct model
- **WHEN** a user validates a correct model
- **THEN** the command gives the version and the kind of the distribution, and the exit code is 0

#### Scenario: Wrong model
- **WHEN** a version 4 file has no `packageName`
- **THEN** the command gives the file, the code `missing_member` and the location `/distribution/Library`, and the exit code is 1

#### Scenario: Tree with two wrong files
- **WHEN** two type files of a tree are wrong
- **THEN** one run reports both files

#### Scenario: Model in another format
- **WHEN** a user validates a file with the extension `.yaml`, `.yml` or `.ion`
- **THEN** the command says that it reads only JSON and does not say that the model is wrong, and the exit code is 2

#### Scenario: Reference to a type that does not exist
- **WHEN** a model has the correct structure and a reference to a type that no package has
- **THEN** the exit code is 0

### Requirement: Exit codes separate the model from the command
The program SHALL give exit code 0 for success, 1 when the model is the problem, and 2 when the command line is wrong, or
when an input cannot be read or an output cannot be written.

#### Scenario: File that does not exist
- **WHEN** a user validates a path that does not exist
- **THEN** the exit code is 2

#### Scenario: Unknown option
- **WHEN** a user gives an option that the command does not have
- **THEN** the exit code is 2 and the message shows a similar option if there is one

### Requirement: The standard output has only data
The program SHALL write to the standard output only the migrated model, a JSON result, the help or the version. All other text MUST go to the standard error output.

#### Scenario: Model to the standard output
- **WHEN** a user runs `migrate` without `--output` and the conversion gives a warning
- **THEN** the standard output has only the model, and the warning is in the standard error output

#### Scenario: Control character in a model
- **WHEN** a name in a wrong model has a control character of the terminal
- **THEN** the text for people has a replacement character in its place

#### Scenario: Failed migration to the standard output
- **WHEN** the conversion fails and the user gave no `--output`
- **THEN** the standard output is empty

### Requirement: Results for programs
With `--json`, `validate`, and `migrate` with `--output`, SHALL write exactly one JSON document of the profile
`morphir/command-result`, contract version `0.1.0`, on one line. The document MUST have the exit code, and `result` after success or
`error` after a failure. Each problem and warning MUST be in `diagnostics` with its severity, code, message and location.

#### Scenario: Validation result
- **WHEN** a program runs `validate model.json --json` for a wrong model
- **THEN** the document has the state `failed`, the exit code 1, an error code, and one diagnostic for each problem

#### Scenario: Migration result
- **WHEN** a program runs `migrate a.json --output b.json --json`
- **THEN** the document has the state `succeeded`, and the paths, versions and layouts of the input and the output

#### Scenario: Migration to the standard output
- **WHEN** a program runs `migrate a.json --json` without `--output`
- **THEN** the standard output has the model as JSON, as the documented `morphir migrate` does

#### Scenario: Wrong command line
- **WHEN** a program runs `validate --json` without an input
- **THEN** the document has the state `failed`, the exit code 2 and the error code `syntax`
