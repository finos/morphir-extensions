# Spec Delta

## MODIFIED Requirements

### Requirement: Exit codes separate the model from the command
The program SHALL give exit code 0 for success, 1 when the model is the problem, and 2 when the command line is wrong, when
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

### Requirement: Results for programs
With `--json`, `validate`, `generate`, and `migrate` with `--output`, SHALL write exactly one JSON document of the profile
`morphir/command-result`, contract version `0.1.0`, on one line. The document MUST have the exit code, and `result` after success or
`error` after a failure. Each problem and warning MUST be in `diagnostics` with its severity, code, message and location.

#### Scenario: Validation result
- **WHEN** a program runs `validate model.json --json` for a wrong model
- **THEN** the document has the state `failed`, the exit code 1, an error code, and one diagnostic for each problem

#### Scenario: Migration result
- **WHEN** a program runs `migrate a.json --output b.json --json`
- **THEN** the document has the state `succeeded`, and the paths, versions and layouts of the input and the output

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
The command `generate` SHALL read a JSON file or a JSON document tree of each IR version that the program reads, and write the
Blood workspace of its Library. The files MUST be equal to the files that the extension `morphir-blood` of the same source gives.
Without `--extension`, the only target is `blood`. It is also the default of `--target`.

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
- **WHEN** a user gives `--target scala`
- **THEN** the command writes nothing, names the targets that it has and `--extension`, and gives exit code 2

### Requirement: The output is a task in the out directory
The command `generate` SHALL write its files to `generate/<target>.dest` and its record to `generate/<target>.json` in the out
directory, as the out directory design of finos/morphir defines them. Before a run writes, it MUST remove the old content of its `.dest` directory.

#### Scenario: Record of a run
- **WHEN** a run succeeds
- **THEN** `blood.json` has `schema` 1, the task `generate/blood`, an empty `module`, an empty `inputs`, the sorted paths of all files in `value`, and the time of the run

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

## ADDED Requirements

### Requirement: An extension can generate code
With `--extension`, the command `generate` SHALL use the extension in this file, and not its own generator, for each target. The out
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
other value as a text. For two values with one key, the last one SHALL count. `--option` and `--timeout` without `--extension` are a wrong
command line.

#### Scenario: Text and number
- **WHEN** a user gives `--option representation=idl --option decimal_scale=4`
- **THEN** the extension gets the text `"idl"` and the number `4`

#### Scenario: Unknown option of the extension
- **WHEN** a user gives `--option foo=1` to `morphir-avro` 0.4.0
- **THEN** the program reports the diagnostic `AVRO004` of the extension, and the exit code is 1

#### Scenario: Option without an extension
- **WHEN** a user gives `--option a=1` without `--extension`
- **THEN** the command writes nothing, names `--extension`, and gives exit code 2
