# Spec Delta

## ADDED Requirements

### Requirement: The format of the input is found
The commands `validate`, `migrate` and `generate` SHALL read JSON and YAML. For one file, `--input-format` decides, then the
extension `.json`, `.yaml` or `.yml`, and then the content: a text that starts with `{` or `[` is JSON, and each other text is YAML. For a
directory, the manifest decides. A file with the extension `.ion` MUST be refused with exit code 2, except with `--input-format`.

#### Scenario: YAML file
- **WHEN** a user runs `validate orders.yaml` for a correct model
- **THEN** the command gives the version and the kind of the distribution, and the exit code is 0

#### Scenario: Name without a known extension
- **WHEN** a user migrates the YAML file `model.data`
- **THEN** the command reads it as YAML

#### Scenario: Wrong YAML
- **WHEN** a YAML file has an anchor
- **THEN** the message has the file, the line, the column and the code `unsupported_yaml_feature`, and the exit code is 1

#### Scenario: YAML tree
- **WHEN** a user generates code from a JSON file and from a YAML tree of the same model
- **THEN** both outputs are equal

### Requirement: The format of the output is predictable
The command `migrate` SHALL write the format of `--output-format`, or else the format of the extension of the output file, or else YAML. Without
`--output`, `--json` MUST select JSON. Two of these that do not agree MUST stop the command with exit code 2
before it writes. A document tree MUST have one format in all its files.

#### Scenario: Extension
- **WHEN** a user migrates to `model.json`, and then to `model.yaml` or `model.yml`
- **THEN** the first file is JSON, and the others are YAML

#### Scenario: No format
- **WHEN** a user gives no format and no `--output`, or an output such as `model.morphir-dist`
- **THEN** the command writes YAML

#### Scenario: Different answers
- **WHEN** a user gives `--output model.json --output-format yaml`
- **THEN** the command writes nothing, names both, and gives exit code 2

#### Scenario: Option for JSON
- **WHEN** a user gives `--no-indent` and the output is YAML
- **THEN** the command writes nothing, names the option, and gives exit code 2

## MODIFIED Requirements

### Requirement: A model can be migrated
The command `migrate` SHALL read one file or a document tree, convert it to the target version, and write it as one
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

#### Scenario: Same version, other format
- **WHEN** a user migrates a version 4 JSON file to YAML, and the result back to JSON
- **THEN** both JSON files have the same model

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
- **WHEN** the output is one file with the extension `.ion`
- **THEN** the command writes nothing, names the formats that it can write, and gives exit code 2

#### Scenario: Path budget
- **WHEN** a user migrates a tree with a path budget of 200 to another tree and gives no `--path-budget`
- **THEN** the new tree has the path budget 200

### Requirement: The output is easy to compare
The command `migrate` SHALL write JSON with line breaks and an indentation of two spaces, and with a line break at the end. With `--no-indent`
it SHALL write each JSON document on one line. YAML MUST have the canonical form of the IR specification. The form of the text MUST NOT change the model.

#### Scenario: One changed function
- **WHEN** two versions of a model differ in one function and both are written as trees
- **THEN** a line comparison shows only lines in the file of this function

#### Scenario: Numbers
- **WHEN** a model has an integer literal with 30 digits
- **THEN** the output has the same 30 digits in YAML, and in JSON with and without `--no-indent`

#### Scenario: Deep model
- **WHEN** a model has the nesting depth that the reader accepts
- **THEN** the command writes it with line breaks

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
- **THEN** the directory has exactly the files of the new tree, also when the old tree had the other format

#### Scenario: Replace a directory that has other files
- **WHEN** the output directory has a file that is not a part of a document tree, such as `pkg/acme/README.md`, and the user gives `--replace`
- **THEN** the command changes nothing, names the file, and gives exit code 2

#### Scenario: Permissions
- **WHEN** a user replaces a file that only its owner can read
- **THEN** the new file has the same permissions

#### Scenario: Symbolic link
- **WHEN** the output path is a symbolic link
- **THEN** the command changes neither the link nor its target, and gives exit code 2

### Requirement: The structure of a model can be validated
The command `validate` SHALL read one file or a document tree and report if its structure is correct for the version that it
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
- **WHEN** a user validates a file with the extension `.ion`
- **THEN** the command names the formats that it reads and does not say that the model is wrong, and the exit code is 2

#### Scenario: Reference to a type that does not exist
- **WHEN** a model has the correct structure and a reference to a type that no package has
- **THEN** the exit code is 0

### Requirement: Results for programs
With `--json`, `validate`, `generate`, and `migrate` with `--output`, SHALL write exactly one JSON document of the profile
`morphir/command-result`, contract version `0.1.0`, on one line. The document MUST have the exit code, and `result` after success or
`error` after a failure. Each problem and warning MUST be in `diagnostics` with its severity, code, message and location.

#### Scenario: Validation result
- **WHEN** a program runs `validate model.json --json` for a wrong model
- **THEN** the document has the state `failed`, the exit code 1, an error code, and one diagnostic for each problem

#### Scenario: Migration result
- **WHEN** a program runs `migrate a.json --output b.json --json`
- **THEN** the document has the state `succeeded`, and the paths, versions, layouts and formats of the input and the output

#### Scenario: Generation result
- **WHEN** a program runs `generate a.json --output out --json`
- **THEN** the document has the input, its version, the target, the output and its paths, and the written, unchanged and removed paths of the installation

#### Scenario: Problem in a definition
- **WHEN** a program runs `generate` with `--json` and a function cannot become Blood code
- **THEN** the diagnostic has the member `definition` with the full Morphir name of the function

#### Scenario: Migration to the standard output
- **WHEN** a program runs `migrate a.json --json` without `--output`
- **THEN** the standard output has the model as JSON, as the documented `morphir migrate` does

#### Scenario: Wrong command line
- **WHEN** a program runs `validate --json` without an input
- **THEN** the document has the state `failed`, the exit code 2 and the error code `syntax`

#### Scenario: Generation with an extension
- **WHEN** a program runs `generate a.json --target avro --extension avro.wasm --json`
- **THEN** `result` also has the member `extension` with the `id`, `version`, `path` and `sha256` of the extension

#### Scenario: Failure of an extension
- **WHEN** an extension reaches its time limit and the command line has `--json`
- **THEN** the document has the state `failed`, the exit code 2 and the error code `extension_failed`

### Requirement: Blood code can be generated
The command `generate` SHALL read one file or a document tree of each IR version that the program reads, and write the
Blood workspace of its Library. The files MUST be equal to the files that the extension `morphir-blood` of the same source gives.
Without an extension, the only target is `blood`. It is also the default of `--target`.

#### Scenario: First run
- **WHEN** a user runs `generate morphir-ir.json`
- **THEN** `.morphir/out/generate/blood.dest` has the workspace, the exit code is 0, and `blood pkg lock` and `blood check` succeed in it

#### Scenario: Same files as the extension
- **WHEN** the tests generate each sample model and the Liquidity Coverage Ratio example
- **THEN** the output has the same paths and the same bytes as the output of the extension

#### Scenario: Old version or tree
- **WHEN** a user generates from a version 1 file and from a version 4 tree of the same Library
- **THEN** both outputs are equal

#### Scenario: Unknown target
- **WHEN** a user gives `--target scala`, and the configuration has no extension for it
- **THEN** the command writes nothing, names the targets that it has, `--extension` and `[extensions.scala]`, and gives exit code 2
