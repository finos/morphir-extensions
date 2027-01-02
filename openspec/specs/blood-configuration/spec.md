# blood-configuration Specification

## Purpose

Lets a project keep the settings of the Morphir Blood CLI in the Morphir configuration, so that a command line is short and each
person and each CI run uses the same extension and the same options.

The configuration has the form that finos/morphir specifies for `morphir.toml` and `morphir.yaml`. For example, `[extensions.avro]` has the file and
the SHA-256 of an extension, `[codegen.avro]` has the options for the target `avro`, and `[workspace]` has the out directory.

## Requirements

### Requirement: The project file is found
The command `generate` SHALL use the configuration file in the current directory, or else in the nearest directory above it. The file is
`morphir`, `.morphir/morphir` or `.config/morphir/config`, with the extension `.toml` or `.yaml`. With `--config FILE`, it SHALL use this file as
the project file. Without a project file, the command works with the other sources.

#### Scenario: Directory below the project
- **WHEN** a user runs `generate` in `shop/src`, and `shop/morphir.toml` exists
- **THEN** the command uses `shop/morphir.toml`

#### Scenario: Selected file
- **WHEN** a user gives `--config settings/build.yaml`
- **THEN** the command uses this file, and does not search for another project file

#### Scenario: Selected file that does not exist
- **WHEN** a user gives `--config none.toml` and there is no such file
- **THEN** the command writes nothing, names the file, and gives exit code 2

#### Scenario: Home directory
- **WHEN** the nearest file is `.morphir/morphir.toml` in the home directory of the user
- **THEN** it is the personal file of the user, and not a project file

### Requirement: One file for each place
At one place, such as a project directory, the program SHALL accept one configuration file. When there are two or more, it MUST name all of them, write
nothing and give exit code 2.

#### Scenario: TOML and YAML
- **WHEN** a project has `morphir.toml` and `morphir.yaml`
- **THEN** the message names both files, and the exit code is 2

#### Scenario: Two directories
- **WHEN** a project has `morphir.toml` and `.config/morphir/config.toml`
- **THEN** the message names both files, and the exit code is 2

#### Scenario: Two personal files
- **WHEN** the configuration directory of the user and `MORPHIR_HOME` both have a configuration file
- **THEN** the message names both files, and the exit code is 2

### Requirement: Sources have a fixed order
The program SHALL merge these sources, and a later source wins: the system file, the personal file, the file of the project or
workspace, the file of the workspace member, the files `*.user.*` next to these two, the variables `MORPHIR_…`, and the
command line. Tables merge key by key. Each other value, also a list, replaces the earlier value completely.

#### Scenario: Table in two files
- **WHEN** the personal file has `extensions.avro.path`, and the project file has `codegen.avro.representation`
- **THEN** the command uses both

#### Scenario: File of one person
- **WHEN** `morphir.toml` and `morphir.user.toml` both have `codegen.avro.representation`
- **THEN** the value of `morphir.user.toml` is used

#### Scenario: Variable
- **WHEN** the environment has `MORPHIR_CODEGEN__AVRO__DECIMAL_SCALE=4`, and the project file has `decimal_scale = 2` in `[codegen.avro]`
- **THEN** the extension gets the number `4`

#### Scenario: List
- **WHEN** two files have a list for the same key
- **THEN** the result has only the entries of the later file

### Requirement: Two formats have one meaning
A TOML file and a YAML file with the same content SHALL give the same settings. The program MUST refuse what the YAML specification of finos/morphir does not
permit: null, an anchor, an alias, a tag, the key `<<`, a key that is not a text, a key that occurs two times, and more than one document. In both
formats, it MUST refuse an infinite number and an integer that does not fit in 64 bits.

#### Scenario: Same settings
- **WHEN** the tests write one configuration as TOML and as YAML
- **THEN** `generate` gives the same files with both

#### Scenario: Alias in YAML
- **WHEN** `morphir.yaml` has `a: &x 1` and `b: *x`
- **THEN** the message names the file, the line and the anchor, and the exit code is 2

#### Scenario: Words in YAML
- **WHEN** an option in YAML is `yes`
- **THEN** the extension gets the text `"yes"`

### Requirement: A member belongs to its workspace
The program SHALL find the workspace of a project: the nearest directory above it with a configuration file whose `workspace.members` selects the
project and whose `workspace.exclude` does not. The member gets all settings of the workspace file except `project` and `workspace`. A project that no
workspace selects is a project of its own. In the directory of a workspace, `workspace.default_member` selects the member.

#### Scenario: Extension of the workspace
- **WHEN** the workspace file has `members = ["packages/*"]` and `[extensions.avro]`, and a user runs `generate` in `packages/orders`, which has a project file
- **THEN** the command uses the extension of the workspace file

#### Scenario: Project that is not a member
- **WHEN** the project `tools/demo` is below the same workspace
- **THEN** the command uses nothing of the workspace file

#### Scenario: Member outside of the workspace
- **WHEN** `members` has `../other`
- **THEN** the command gives a warning that names the entry, and ignores it

#### Scenario: Wrong file above a project
- **WHEN** a directory above the project has a configuration file with a syntax error
- **THEN** the command works without this file, and gives a warning that names the file and the problem

#### Scenario: Default member without a file
- **WHEN** `workspace.default_member` names a directory that has no configuration file
- **THEN** the command uses the workspace itself, and gives a warning that names the directory

### Requirement: Personal files cannot change the project
The program SHALL ignore `project` and `workspace` in the system file and in the personal file. It SHALL ignore `workspace` in the files of a member, and MUST
give a warning that names the file when `workspace.out_dir` is there.

#### Scenario: Out directory in the personal file
- **WHEN** the personal file has `workspace.out_dir = "/tmp/out"`
- **THEN** the output goes to the out directory of the project

#### Scenario: Out directory of a member
- **WHEN** the file of the member `packages/orders` has `workspace.out_dir = "here"`
- **THEN** the command gives a warning with the name of the file, and uses the out directory of the workspace

### Requirement: An error in the configuration stops the command
When a configuration file of this project, its workspace or the user cannot be read, has a syntax error, or has a wrong value for a setting that the
command uses, `generate` SHALL write nothing and give exit code 2, and with `--json` the error code `configuration_invalid`. The message MUST have the file, and the line or the key. A wrong value that the command does not use MUST NOT stop it. The
commands `migrate` and `validate` do not read the configuration.

#### Scenario: Syntax error
- **WHEN** line 2 of `morphir.toml` is `[extensions.avro`
- **THEN** the message has `morphir.toml`, the line and the problem, the exit code is 2, and the code of an earlier run stays

#### Scenario: Wrong type
- **WHEN** `extensions.avro.path` is a number and the user selects the target `avro`
- **THEN** the message has the file and `extensions.avro.path`, and the exit code is 2

#### Scenario: Setting of another command
- **WHEN** `frontend.language` is a number
- **THEN** `generate` gives its files and exit code 0

#### Scenario: Migration with a wrong configuration
- **WHEN** `morphir.toml` has a syntax error and a user runs `migrate`
- **THEN** the command works as without the file

### Requirement: Secrets stay in the configuration
The program SHALL NOT read the value of a secret reference, such as `{ env = "TOKEN" }`, and MUST NOT give it to an extension. In a merge, a secret reference
replaces the earlier value completely, and a later value replaces it completely.

#### Scenario: Secret as an option
- **WHEN** `[codegen.avro]` has `token = { env = "TOKEN" }`
- **THEN** the message names `codegen.avro.token`, the extension gets nothing, and the exit code is 2

#### Scenario: Secret over a table
- **WHEN** the personal file has the table `codegen.avro.access` and the project file has a secret reference for the same key
- **THEN** the result has only the secret reference
