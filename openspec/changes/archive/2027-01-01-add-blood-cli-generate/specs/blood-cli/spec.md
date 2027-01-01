# Spec Delta

## ADDED Requirements

### Requirement: Blood code can be generated
The command `generate` SHALL read a JSON file or a JSON document tree of each IR version that the program reads, and write the
Blood workspace of its Library. The files MUST be equal to the files that the extension `morphir-blood` of the same source gives.
The only target is `blood`, which is also the default of `--target`.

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
- **THEN** the command writes nothing, names the targets that it has, and gives exit code 2

### Requirement: The output is a task in the out directory
The command `generate` SHALL write its files to `generate/blood.dest` and its record to `generate/blood.json` in the out directory, as
the out directory design of finos/morphir defines them. Before a run writes, it MUST remove the old content of `blood.dest`.

#### Scenario: Record of a run
- **WHEN** a run succeeds
- **THEN** `blood.json` has `schema` 1, the task `generate/blood`, an empty `module`, an empty `inputs`, the sorted paths of all files in `value`, and the time of the run

#### Scenario: Removed module
- **WHEN** the model does not have the module `quotes` any more
- **THEN** `blood.dest` has no `quotes.blood` after the run

#### Scenario: Two runs at the same time
- **WHEN** a run starts while another run of the same task writes
- **THEN** the second run says that it waits, and writes after the first is complete

### Requirement: Each run has a log
The command `generate` SHALL write the time, its version, the input and all messages of the run to `generate/blood.log` in the out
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
The out directory SHALL be the value of `--out-dir`, or else of `MORPHIR_OUT_DIR`, or else `.morphir/out` in the current directory. The
program does not read a Morphir configuration file, and MUST give a warning when such a file could select another out directory.

#### Scenario: Option and environment
- **WHEN** a user gives `--out-dir build` and the environment has `MORPHIR_OUT_DIR`
- **THEN** the output is in `build/generate/blood.dest`

#### Scenario: Configuration file
- **WHEN** the current directory or a directory above it has a `morphir.toml`, and the user gives no out directory
- **THEN** the command names the file and `--out-dir` in a warning, and uses `.morphir/out` in the current directory

### Requirement: A model that cannot become code is reported
When the generator refuses a part of the model, the command `generate` SHALL report each problem with its code and the name of the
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

## MODIFIED Requirements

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
