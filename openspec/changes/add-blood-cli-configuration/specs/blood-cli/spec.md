# Spec Delta

## MODIFIED Requirements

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

### Requirement: Blood code can be generated
The command `generate` SHALL read a JSON file or a JSON document tree of each IR version that the program reads, and write the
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

## ADDED Requirements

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
