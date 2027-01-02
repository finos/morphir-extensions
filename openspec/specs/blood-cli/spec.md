# blood-cli Specification

## Purpose

Gives people and scripts a command line program, written in Blood, that changes the IR version or the layout of a
Morphir model, tells them if a model has the correct structure, and generates code from a model: Blood code with its own generator, and
other code with a Morphir extension. The Morphir configuration can select the extension, its options and the out directory. The program is for Linux x86-64, macOS arm64 and Windows x86-64.

A model is one JSON or YAML file, or the directory of a document tree in one of these formats. `migrate` writes a model, `validate` only reads
one, and `generate` writes code to the out directory of Morphir and, if the user wants it, to a directory of the project.

## Requirements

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

### Requirement: Exit codes separate the model from the command
The program SHALL give exit code 0 for success, 1 when the model is the problem, and 2 when the command line or the configuration is wrong, when
an input cannot be read, when an output cannot be written, or when an extension fails.

#### Scenario: File that does not exist
- **WHEN** a user validates a path that does not exist
- **THEN** the exit code is 2

#### Scenario: Unknown option
- **WHEN** a user gives an option that the command does not have
- **THEN** the exit code is 2 and the message shows a similar option if there is one

#### Scenario: Extension that does not exist
- **WHEN** a user generates with `--extension none.wasm` and there is no such file
- **THEN** the exit code is 2

### Requirement: The standard output has only data
The program SHALL write to the standard output only the migrated model, a JSON result, the help or the version. All other text MUST go to the standard error output.

#### Scenario: Model to the standard output
- **WHEN** a user runs `migrate` without `--output` and the conversion gives a warning
- **THEN** the standard output has only the model, and the warning is in the standard error output

#### Scenario: Generated code
- **WHEN** a user runs `generate` without `--json`
- **THEN** the standard output is empty, and the place and the number of the files are in the standard error output

#### Scenario: Control character in a model
- **WHEN** a name in a wrong model has a control character of the terminal
- **THEN** the text for people has a replacement character in its place

#### Scenario: Failed migration to the standard output
- **WHEN** the conversion fails and the user gave no `--output`
- **THEN** the standard output is empty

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

### Requirement: The output is a task in the out directory
The command `generate` SHALL write its files to `generate/<target>.dest` and its record to `generate/<target>.json` in the out
directory, as the out directory design of finos/morphir defines them. For a member of a workspace, both are below the path of the member in the out
directory. Before a run writes, it MUST remove the old content of its `.dest` directory.

#### Scenario: Record of a run
- **WHEN** a run succeeds
- **THEN** `blood.json` has `schema` 1, the task `generate/blood`, an empty `module` outside of a workspace member, an empty `inputs`, the sorted paths of all files in `value`, and the time of the run

#### Scenario: Removed module
- **WHEN** the model does not have the module `quotes` any more
- **THEN** `blood.dest` has no `quotes.blood` after the run

#### Scenario: Two runs at the same time
- **WHEN** a run starts while another run of the same task writes
- **THEN** the second run says that it waits, and writes after the first is complete

#### Scenario: Two targets
- **WHEN** a user generates Blood code and then Avro files from one model
- **THEN** `blood.dest` and `avro.dest` both have their files, and each has its own record

#### Scenario: Target that is not a file name
- **WHEN** a user gives the target `../avro`
- **THEN** the command writes nothing and gives exit code 2

#### Scenario: Member of a workspace
- **WHEN** a user runs `generate` for the target `avro` in the member `packages/orders` of the workspace `shop`
- **THEN** the files are in `shop/.morphir/out/packages/orders/generate/avro.dest`, and the record has the module `packages/orders`

#### Scenario: Two members
- **WHEN** two members generate the same target
- **THEN** each has its own files and its own record

### Requirement: Each run has a log
The command `generate` SHALL write the time, its version, the input and all messages of the run to `generate/<target>.log` in the out
directory, after a success and after a failure, and also with `--json`. The log MUST replace the log of the run before. A log that
cannot be written MUST give a warning and not change the exit code. A wrong command line, or an input that cannot be read, writes no log.

#### Scenario: First run fails
- **WHEN** the first run finds a definition that cannot become Blood code
- **THEN** `blood.log` has the time and the same problems as the standard error output, and there is no record

#### Scenario: Result for a program
- **WHEN** a program runs `generate` with `--json`
- **THEN** the standard output has the JSON result, and `blood.log` has the text for people

#### Scenario: Wrong name of the input
- **WHEN** a user gives a file that does not exist
- **THEN** the command makes no out directory

### Requirement: The out directory can be selected
The out directory SHALL be the value of `--out-dir`, or else of `MORPHIR_OUT_DIR`, both from the current directory; or else of `workspace.out_dir` in the
configuration, or else `.morphir/out`, both from the directory of the workspace or project. Without a project file, this is the current directory.

#### Scenario: Option and environment
- **WHEN** a user gives `--out-dir build` and the environment has `MORPHIR_OUT_DIR`
- **THEN** the output is in `build/generate/blood.dest`

#### Scenario: Configuration file
- **WHEN** `shop/morphir.toml` has `workspace.out_dir = "build"`, and a user runs `generate` in `shop/src` and gives no out directory
- **THEN** the output is in `shop/build/generate/blood.dest`

#### Scenario: Default in a project
- **WHEN** the same file has no `workspace.out_dir`
- **THEN** the output is in `shop/.morphir/out/generate/blood.dest`

#### Scenario: Out directory outside of the workspace
- **WHEN** `workspace.out_dir` is `../out` or an absolute path
- **THEN** the command writes nothing, names the file, the key and `--out-dir`, and gives exit code 2

### Requirement: A model that cannot become code is reported
When the generator or an extension refuses a part of the model, the command `generate` SHALL report each problem with its code and the name of the
definition or the location in the model, and give exit code 1. It SHALL remove the code of the earlier run
and change its record to a tombstone, which keeps the list of installed files. It MUST NOT create a record when there is none, and
MUST NOT change installed files. Warnings MUST be reported, and they do not stop the command.

#### Scenario: Two unsupported definitions
- **WHEN** two functions of a Library cannot become Blood code
- **THEN** one run names both functions, the installed files have their old content, and the exit code is 1

#### Scenario: Run after a failure
- **WHEN** a run fails, the user corrects the model, and the same command runs again
- **THEN** the command succeeds and updates the files that it installed before

#### Scenario: Specs distribution
- **WHEN** a user generates from a Specs distribution
- **THEN** the problem has the code `unsupported_distribution`, and the exit code is 1

#### Scenario: Model with a wrong structure
- **WHEN** a user generates from a file that `validate` refuses
- **THEN** the problems are the same as those of `validate`, the exit code is 1, and only the log in the out directory changes

#### Scenario: Extension that fails during generation
- **WHEN** an earlier run of `avro` succeeded, and now the extension stops during `morphir.backend.generate`
- **THEN** `avro.dest` is removed, the record is a tombstone, the installed files have their old content, and the exit code is 2

### Requirement: Generated code can be installed
With `--output`, the command `generate` SHALL also install the files in that directory: it writes the files that are new or
different, leaves equal files as they are, and removes the files of an earlier installation that the model does not give any more. It
SHALL keep the list of installed files in the member `installed` of the record, and not in the directory.

#### Scenario: Second run with the same model
- **WHEN** a user runs the same command two times
- **THEN** the second run changes no installed file, not even its time of change

#### Scenario: Removed module in an installation
- **WHEN** the model does not have the module `quotes` any more
- **THEN** the run removes the installed `quotes.blood`, and its directory if that is empty then

#### Scenario: Changed generated file
- **WHEN** a user changed an installed file by hand
- **THEN** the run writes the generated text again and names the file as written

#### Scenario: Stopped run
- **WHEN** an installation stops before its end because the disk is full
- **THEN** the same command succeeds after there is space, and gives the same files as a first run

### Requirement: Files of the user stay
The command `generate` SHALL NOT change or remove a file in the directory of `--output` that is not in its list. When such a file is in the
place of a generated file and has other content, the command MUST change nothing in the directory, name each such file, and give
exit code 2.

#### Scenario: Lock file and tests
- **WHEN** the directory has `package.lock`, `.blood` and the test file `pricing/my_tests.blood` of the user
- **THEN** a run leaves them as they are, with and without `--replace`

#### Scenario: File of the user in the place of a generated file
- **WHEN** the user has an own file `pricing/mine.blood` and the model gets a module `mine`
- **THEN** the command changes nothing in the directory, names `pricing/mine.blood`, and gives exit code 2

### Requirement: Generated code without a list can be taken over
The command `generate` SHALL accept a file that is not in its list and is equal to the generated file, and put it into the list. With
`--replace`, it SHALL also replace a different file in the place of a generated file. `--replace` MUST NOT permit the removal of a
file that is not in the list.

#### Scenario: New clone with the same model
- **WHEN** the generated code is in Git, the out directory is not, and a user runs the command in a new clone
- **THEN** the command changes no installed file, and the list has all of them

#### Scenario: New clone with a changed model
- **WHEN** the same user changed the model before the first run
- **THEN** the command names the different files and `--replace`, and succeeds with this option

#### Scenario: Option without an installation
- **WHEN** a user gives `--replace` without `--output`
- **THEN** the command writes nothing and gives exit code 2

### Requirement: An installation stays in its directory
The command `generate` SHALL refuse a symbolic link below the directory of `--output` in the place of a generated or listed file or of a
directory above it, and a list with a path that leaves the directory. In these cases it MUST change nothing in the directory and give
exit code 2. The directory itself can be a symbolic link.

#### Scenario: List with a path outside
- **WHEN** the record has the installed path `../notes.txt`
- **THEN** the command removes no file, names the path, and gives exit code 2

#### Scenario: Link to another directory
- **WHEN** `generated/pricing` is a symbolic link
- **THEN** the command changes nothing in the directory, names the link, and gives exit code 2

#### Scenario: Installation in the output of the task
- **WHEN** the directory of `--output` is `blood.dest` or is in it
- **THEN** the command writes nothing and gives exit code 2

### Requirement: An extension can generate code
With `--extension`, or with an extension for the target in the configuration, the command `generate` SHALL use this extension, and not its own generator, for each target. The out
directory, the record, the log and an installation with `--output` MUST follow the same rules as for Blood code.

#### Scenario: Avro files
- **WHEN** a user runs `generate pricing.json --target avro --extension morphir-avro-0.4.0.wasm`
- **THEN** `.morphir/out/generate/avro.dest` has `pricing/quotes/Quote.avsc` and `pricing/quotes/Status.avsc`, and the exit code is 0

#### Scenario: Installation
- **WHEN** the user runs the command two times with `--output schemas`
- **THEN** `schemas` has the files, and the second run changes no file

#### Scenario: Extension for Blood
- **WHEN** a user generates a sample with `--extension` and the module `morphir-blood` of the same source
- **THEN** the files are equal to those without `--extension`

#### Scenario: Forgotten target
- **WHEN** a user gives `--extension morphir-avro-0.4.0.wasm` without `--target`
- **THEN** the message says that `morphir-avro` has no target `blood` and that it has `avro`, and the exit code is 2

### Requirement: An extension can have options
Each `--option KEY=VALUE` SHALL be one option for the extension. A value that is a JSON document goes to the extension as JSON, and each
other value as a text. For two values with one key, the last one SHALL count. `--option` and `--timeout` without an extension are a wrong
command line.

#### Scenario: Text and number
- **WHEN** a user gives `--option representation=idl --option decimal_scale=4`
- **THEN** the extension gets the text `"idl"` and the number `4`

#### Scenario: Unknown option of the extension
- **WHEN** a user gives `--option foo=1` to `morphir-avro` 0.4.0
- **THEN** the program reports the diagnostic `AVRO004` of the extension, and the exit code is 1

#### Scenario: Option without an extension
- **WHEN** a user gives `--option a=1` without `--extension`, and the configuration has no extension for the target
- **THEN** the command writes nothing, names `--extension`, and gives exit code 2

### Requirement: The configuration can select the extension
The command `generate` SHALL use the first of these: the value of `--extension`; `codegen.<target>.extension`; the table `extensions.<target>`, if it does not have `enabled = false`. The
first two can be the name of a table `extensions.<name>`, and `--extension` can also be a file. A relative `path` starts at the directory of the
configuration file that has it.

#### Scenario: Name of the target
- **WHEN** the configuration has `[extensions.avro]` with a `path`, and a user gives `--target avro`
- **THEN** the command generates with this extension

#### Scenario: One extension with two targets
- **WHEN** the configuration has `[extensions.openapi]`, and `extension = "openapi"` in `[codegen.json-schema]`
- **THEN** `--target json-schema` and `--target openapi` both use this extension

#### Scenario: Option wins
- **WHEN** the same user gives `--extension other.wasm`
- **THEN** the command uses `other.wasm`

#### Scenario: File of the personal configuration
- **WHEN** the personal file `~/.config/morphir/morphir.toml` has `path = "avro.wasm"`
- **THEN** the command reads `~/.config/morphir/avro.wasm`

### Requirement: An extension must agree with its configuration
Before code of a configured extension runs, the command `generate` SHALL compare the SHA-256 of the file with `sha256`, and refuse a difference. It SHALL also refuse an
`abi` other than `extism-kernel-v1`, a table without `path`, and a table with `enabled = false` that `--extension` or `codegen` names. In these cases it MUST write no code and give exit code 2.

#### Scenario: Changed file
- **WHEN** the file of the extension does not have the configured `sha256`
- **THEN** the message has both values, no code of the file runs, and the exit code is 2

#### Scenario: Extension that is a program
- **WHEN** the table has only `command`
- **THEN** the message says that the program runs only Extism modules from `path`, and the exit code is 2

#### Scenario: Extension that is switched off
- **WHEN** `[codegen.avro]` names an extension with `enabled = false`
- **THEN** the message names the key and the file, and the exit code is 2

#### Scenario: Extension for Blood that is switched off
- **WHEN** `[extensions.blood]` has `enabled = false`, and a user generates for the target `blood`
- **THEN** the command uses its own generator

### Requirement: The configuration can have options of an extension
Each key of `codegen.<target>` except `extension` SHALL be one option for the extension of this target, with the same name and the same value, also if it is a list or a table. An
`--option` with the same key SHALL win. When the own generator makes the code, the command MUST give a warning for such a key, because it has no options.

#### Scenario: Options from both
- **WHEN** `[codegen.avro]` has `representation = "idl"` and `decimal_scale = 2`, and a user gives `--option decimal_scale=4`
- **THEN** the extension gets the text `"idl"` and the number `4`

#### Scenario: Table
- **WHEN** `[codegen.avro]` has `type_mappings = { "a:b#c" = "string" }`
- **THEN** the extension gets `type_mappings` as a JSON object

#### Scenario: Unknown option
- **WHEN** `[codegen.avro]` has `foo = 1`
- **THEN** the program reports the diagnostic `AVRO004` of the extension, and the exit code is 1

#### Scenario: Date
- **WHEN** `[codegen.avro]` has a TOML date as a value
- **THEN** the message names the key, says that a date has no JSON form, and the exit code is 2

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
