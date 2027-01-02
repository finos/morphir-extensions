# Morphir Blood CLI

`morphir-blood` is a command line program for [Morphir](https://morphir.finos.org) models. It is
written in [Blood](https://github.com/anomalyco/blood) and uses the library
[`morphir_ir`](../morphir_ir/README.md). It checks a model, migrates it to another IR version, and
generates Blood code from it. With a Morphir extension, it also generates other code, such as Avro schemas.

This is the program, not the extension [`morphir-blood`](../morphir_blood_extension/README.md). The
extension is a WebAssembly module that generates the same Blood code in another Morphir CLI.

There is no release. Build the program from this repository:

```sh
cd bindings/blood
mise exec "github:anomalyco/blood@0.0.30" -- blood build morphir_cli.main -o morphir-blood
```

The build needs Linux x86-64, macOS arm64 or Windows x86-64, and a C compiler. The first build downloads
[Wasmtime](../morphir_extension_host/README.md#build).

A model is one JSON or YAML file (IR versions 1, 2, 3.0, 3.1 and 4.0), or the directory of a document
tree (3.1 and 4.0). The path of a model must be UTF-8 text. Nobody tested the program on Windows.

## Check a model

```console
$ morphir-blood validate morphir-ir.json
morphir-ir.json: the structure is correct (Library, version 3.0.0). Types and references are not checked.
```

`validate` shows that a Morphir tool can read the model. It does not find a wrong type, or a reference
to something that does not exist. It never changes a file.

A problem has the file, a code, and the location in the file as a JSON Pointer:

```console
$ morphir-blood validate wrong.json
wrong.json: error[missing_member] at /distribution/Library: missing member "packageName"
1 problem in 1 file
```

For a document tree, one run reports the first problem of each file:

```console
$ morphir-blood validate orders.morphir-dist
orders.morphir-dist/pkg/acme/orders/domain/order.type.json: error[missing_member]: missing member "name"
orders.morphir-dist/deps/morphir/_sdk/@/basics/int.type.json: error[missing_member]: missing member "name"
2 problems in 2 files
```

## Formats

Each command reads JSON and YAML. For one file, the first of these that gives an answer decides:

1. The option `--input-format`, with `json` or `yaml`
2. The extension: `.json`, `.yaml` or `.yml`
3. The content: a text that starts with `{` or `[` is JSON, and each other text is YAML

A document tree has one format, and its manifest decides: `manifest.json`, `manifest.yaml` or `manifest.yml`. A tree does not use
`--input-format`. The program does not read Ion.

The YAML is the [YAML profile](https://github.com/finos/morphir/blob/main/docs/spec/ir/schemas/v4/yaml-profile.md) of the IR, which is a
small part of YAML. For example, it has no anchors. A problem in the YAML has its line and column:

```console
$ morphir-blood validate anchor.yaml
anchor.yaml:4:18: error[unsupported_yaml_feature] at /distribution/Library/packageName: anchors and aliases are not part of the profile
1 problem in 1 file
```

## Migrate a model

`migrate` converts a model to another IR version, and writes it as one file or as a document tree:

```console
$ morphir-blood migrate morphir-ir.json --output model.json
Migration complete: morphir-ir.json (3.0.0) to model.json (4.0.0)
```

```console
$ morphir-blood migrate morphir-ir.json --output model.morphir-dist
Migration complete: morphir-ir.json (3.0.0) to model.morphir-dist (4.0.0)
```

Without `--output`, the model goes to the standard output as one file.

The extension of the output file selects the format. **Without an extension or an option, the format is YAML**, also for a
document tree and for the standard output:

| Command line | Format of the output |
| --- | --- |
| `migrate a.json --output b.json` | JSON |
| `migrate a.json --output b.yaml`, or `b.yml` | YAML |
| `migrate a.json --output b` | YAML |
| `migrate a.json --output b.morphir-dist` | YAML |
| `migrate a.json` | YAML |
| `migrate a.json --json` | JSON |
| Each of these with `--output-format json` | JSON. With `b.yaml`, it is an error |

For a program that reads only JSON, such as `morphir-elm`, give a name that ends with `.json`. Use JSON also for a very large version 3 model:
the .NET CLI refuses a YAML file with too many parts.

| Option | Meaning |
| --- | --- |
| `-o`, `--output <PATH>` | The file or directory to write. An existing file is replaced |
| `--output-layout <LAYOUT>` | `single-file`, or `vfs` for a document tree. `document-tree` is another name for `vfs`. Without the option, the output is a tree when the path is an existing directory, or ends with `/` or `.morphir-dist` |
| `--replace` | Replaces the document tree in the output directory. Without the option, the directory must be empty |
| `--path-budget <LENGTH>` | The longest path in a tree, at least 64. A longer name gets a short file name. The default is the value of the input tree, or 4000. Use 200 for a tree that must also work on Windows |
| `--target-version <VERSION>` | `latest` (the default, version 4), `v4`, `classic` (version 3), `v3`, `v2` or `v1`, or only the number |
| `--drop <CONTENT>` | Permits the loss of `source-locations` or `package-version`. You can give it two times |
| `--no-indent` | Writes each JSON document on one line. With YAML, it is an error |
| `--input-format <FORMAT>` | The [format](#formats) of the input file: `json` or `yaml` |
| `--output-format <FORMAT>` | `json` or `yaml`. It must agree with the extension of the output file |
| `--json` | With `--output`, writes the [result](#json-results) as JSON. Without `--output`, writes the model as JSON |

- A model that already has the major version keeps its exact version, for example 3.1.0 with `v3`.
  A version 3 tree always has version 3.1.0, and versions 1 and 2 have no trees.
- Only a version 4 tree has a place for the version of the package. For all other outputs, `--drop package-version` is necessary.
- If the output version cannot hold the model, the program writes nothing and gives the location in
  the model. The location starts with `/modules`, because the JSON of each version is different:

```console
$ morphir-blood migrate located.json --target-version v3 --output model.json
located.json: error[unsupported_attributes_downgrade] at /modules/m/types/t/tpe: a version 3 model cannot hold a source location; use --drop source-locations to write the model without them
```

- Documentation is optional. A type or value without it gets an empty text in versions 1 to 3.
- A classic model has the type of a function input two times. If the two are different, version 4
  keeps the declared type, and the program gives the warning `input_attributes_dropped`.
- After an error, the output has its old content, or the message says where the old tree is. A
  symbolic link as output is refused.

`--replace` removes only the files of a document tree, in JSON or in YAML. When the directory has another file, the
program changes nothing:

```console
$ morphir-blood migrate morphir-ir.json --output shared.morphir-dist --replace
shared.morphir-dist/README.md: error[cannot_write]: this is not a part of a document tree
```

## Generate Blood code

`generate` writes a Blood workspace with the types and the functions of a Library:

```console
$ morphir-blood generate pricing.json
Generated Blood code: pricing.json (4.0.0) to .morphir/out/generate/blood.dest (23 files)
```

The model can have each version, layout and format that `validate` accepts.
[The extension](../morphir_blood_extension/README.md) describes the code and what it supports.

| Option | Meaning |
| --- | --- |
| `-o`, `--output <DIRECTORY>` | Also installs the code in this directory |
| `--replace` | With `--output`, replaces different files that the program did not install |
| `--target blood` | What to generate. `blood` is the default, and the only target without an extension |
| `--config <FILE>` | The [configuration file](#configuration) of the project. Without the option, the program searches for it |
| `--out-dir <DIRECTORY>` | The out directory. Without the option, it is the value of the environment variable `MORPHIR_OUT_DIR`, or of `workspace.out_dir` in the configuration, or `.morphir/out`. The last two start at the directory of the project or workspace |
| `--input-format <FORMAT>` | The [format](#formats) of the input file: `json` or `yaml` |
| `--json` | Writes the result as JSON |

The files are in the
[out directory of Morphir](https://github.com/finos/morphir/blob/main/docs/design/out-directory.md):

| Path | Content |
| --- | --- |
| `generate/blood.dest/` | The code. Each run removes the old content, so do not put your own files there |
| `generate/blood.json` | The record of the last run: its files and its time |
| `generate/blood.log` | The time and the messages of the last run, also when it failed |
| `generate/blood.lock` | Two runs at the same time use it: the second run waits for the first |

### Use the code from the out directory

Do not put `.morphir/out` into Git. To call the code from your own package, for example `shop`, name the
generated packages in the `workspace.blood` of your project:

```blood
Workspace {
    members: [
        "shop"
        ".morphir/out/generate/blood.dest/pricing"
        ".morphir/out/generate/blood.dest/morphir_sdk"
    ]
    toolchain: "0.0.30"
}
```

### Install the code in your project

With `--output`, the program also puts the code into a directory of your project, for example because you want
to have it in Git:

```console
$ morphir-blood generate pricing.json --output generated
Generated Blood code: pricing.json (4.0.0) to .morphir/out/generate/blood.dest (23 files)
Installed in generated: 23 written, 0 unchanged, 0 removed
```

The next run writes only the files that are different:

```console
$ morphir-blood generate pricing.json --output generated
Generated Blood code: pricing.json (4.0.0) to .morphir/out/generate/blood.dest (23 files)
Installed in generated: 0 written, 23 unchanged, 0 removed
```

To use all installed packages, write `members: ["shop", "generated/*"]` in the `workspace.blood` of your project.

The record `generate/blood.json` has the list of the installed files. The program changes and removes only these
files, so you can have your own files in the directory, such as `generated/pricing/my_tests.blood`:

| File in the directory | Result of a run |
| --- | --- |
| In the list, and different from the generated file | Replaced. A change that you made by hand is lost |
| In the list, and not generated any more | Removed, and its directory if that is empty then |
| Not in the list, and equal to the generated file | Stays, and goes into the list |
| Not in the list, and different from the generated file | The program changes nothing in the directory. With `--replace`, it replaces the file |
| Your own file at another place | Stays |

```console
$ morphir-blood generate pricing.json --output mine
mine/workspace.blood: error[cannot_write]: this file is different from the generated file, and the program did not install it; use --replace to replace it
1 problem; nothing changed in mine; the generated code is in .morphir/out/generate/blood.dest
```

- In a new clone, the list does not exist, because `.morphir/out` is not in Git. If the model did not change, run
  the command as always. If it changed, use `--replace` one time. Then remove by hand the files of
  modules that are not in the model any more.
- If a run stops before its end, the directory can have old and new files. Run the same command again.
- The directory can be a symbolic link. A link in the directory at the place of a generated file is refused.
- Two projects can install in one directory. They take turns with a lock in `MORPHIR_HOME`, or `~/.morphir`.

### Problems in the model

If a part of the model cannot become code, the run names each problem that it finds and writes no code:

```console
$ morphir-blood generate wrong-types.json
wrong-types.json: error[unsupported_type]: p:a#t has a problem in its target: `morphir/SDK:list#list` has 0 type arguments and needs 1
wrong-types.json: error[unsupported_type]: p:c#t has a problem in its target: `morphir/SDK:list#list` has 0 type arguments and needs 1
2 problems; no code was generated
```

- After such a run, the code of the earlier run is not there any more, because it does not agree with the
  model. Installed files stay as they are. A model with a wrong structure changes only the log, and a file that cannot be read changes nothing.

## Generate other code with an extension

A Morphir extension is a WebAssembly module that generates code from a model, for example
[`morphir-avro`](https://github.com/finos/morphir-extensions/releases). Give its file and one of its targets:

```console
$ morphir-blood generate pricing.json --target avro --extension morphir-avro-0.4.0.wasm
Generated avro with morphir-avro 0.4.0: pricing.json (4.0.0) to .morphir/out/generate/avro.dest (2 files)
```

The files, the record and the log are in `generate/<target>`, so the code of each target stays. All options and rules of the section
before are the same, also for `--output`. There are three more options:

| Option | Meaning |
| --- | --- |
| `--extension <EXTENSION>` | The name of a table `[extensions.<name>]` in the [configuration](#configuration), or else a file. For a file with the same name as a table, write `./name`. The file must be an Extism module that has version 0.1 of the Morphir Extension Protocol |
| `--option <KEY=VALUE>` | An option for the extension. A value that is JSON goes as JSON, and each other value as a text. So `decimal_scale=4` is a number, and `representation=idl` is a text. You can give it more than one time |
| `--timeout <SECONDS>` | The limit for each call, from 1 to 3600. The default is 60 |

Without `--target`, the target is `blood`, also with an extension:

```console
$ morphir-blood generate pricing.json --extension morphir-avro-0.4.0.wasm
error: morphir-avro 0.4.0 has no target `blood`; it has `avro`. Select it with --target
```

- The extension gets the model as JSON, also when your file is YAML. It gets the model in its own version, or in the newest version that it accepts. The program gives a
  warning for each thing that goes away in this conversion.
- The extension [cannot use](../morphir_extension_host/README.md#what-an-extension-can-do) your files, the network or the
  environment. Use only extensions of authors that you trust.
- The program checks all paths of the files before it writes the first one.
- If the extension refuses the model or an option, the exit code is 1. If the extension itself fails, the exit code is 2. If it
  had the model then, the code of the earlier run is not there any more.
- The log has the SHA-256 of the extension. Compare it with the value on the release page.

## Configuration

`generate` reads the [configuration of Morphir](https://github.com/finos/morphir/blob/main/docs/spec/morphir-toml/morphir-toml-specification.md),
so each person and each CI run uses the same extension and the same options. For example, this is `morphir.toml`:

```toml
[extensions.avro]
path = "morphir-avro-0.4.0.wasm"

[codegen.avro]
representation = "idl"
decimal_scale = 4
```

```console
$ morphir-blood generate pricing.json --target avro
Generated avro with morphir-avro 0.4.0: pricing.json (4.0.0) to .morphir/out/generate/avro.dest (2 files)
```

`validate` and `migrate` do not read the configuration.

### Files

The project file is `morphir.toml`, `.morphir/morphir.toml` or `.config/morphir/config.toml` in the current directory, or in the nearest
directory above it. [`morphir_config`](../morphir_config/README.md#the-search) describes the search and the personal files. A later source in this list wins:

1. The file of the computer, such as `/etc/morphir/morphir.toml`, and then your personal file, such as `~/.config/morphir/morphir.toml`
2. The file of the workspace, and then the file of the member
3. `morphir.user.toml` next to these two, for the settings of one person in one project
4. Variables: `MORPHIR_CODEGEN__AVRO__DECIMAL_SCALE=4` is `decimal_scale` in `[codegen.avro]`
5. The command line

Each file can also be YAML, such as `morphir.yaml`. Two files at one place, such as `morphir.toml` and `morphir.yaml`, are an error. The log of a run has the names
of the files that it used.

### Extensions

| Key of `[extensions.<name>]` | Meaning |
| --- | --- |
| `path` | The Extism module. A relative path starts at the directory of this configuration file |
| `sha256` | The SHA-256 of the module. When it is different, the module does not run |
| `abi` | Only `extism-kernel-v1`, which is also the default |
| `enabled` | With `false`, the program does not use the extension |

For `--target avro`, the program uses the extension `avro`. An extension with more than one target needs its name there:

```toml
[extensions.openapi]
path = "tools/morphir-openapi-0.5.0.wasm"

[codegen.json-schema]
extension = "openapi"
```

`command` and `url` do not work: the program runs only modules from a file.

### Options

Each other key of `[codegen.<target>]` is an option for the extension, with the same name and the same value, also if it is a list or a table. An `--option` with the
same name replaces the complete value. A TOML date and a secret reference, such as `{ env = "TOKEN" }`, are errors.

### Workspaces

`workspace.members` in the file of the workspace selects the members, for example `members = ["packages/*"]`. A member gets the extensions and the
options of its workspace, and its output is in the out directory of the workspace: `.morphir/out/packages/orders/generate/avro.dest`.

`workspace.out_dir` selects another out directory in the workspace. It cannot lead out of the workspace. For such a place, use `--out-dir`.

### Problems in the configuration

```console
$ morphir-blood generate pricing.json --config wrong.toml
wrong.toml: error[configuration_invalid]: workspace.out_dir must be a path in the workspace; for another place, use --out-dir
error: the configuration is not correct; no code was generated
```

- The exit code is 2, and the code of the earlier run stays. Only a value that the run uses can stop it.
- A setting without an effect gives the warning `configuration_not_used`, for example `workspace.out_dir` in the file of a member. A key that the program does not know gives no warning.
- The configuration of a project from another person can select a module, and the program does not ask before it runs the module. The module
  cannot use your files, the network or the environment, but its code goes into your project.

## Exit codes

| Exit code | Meaning |
| --- | --- |
| 0 | Success |
| 1 | The model is the problem |
| 2 | The command line or the configuration is wrong, an extension failed, or the program cannot read an input or write an output |

The standard output has only data: a model, a JSON result, the help or the version. All other text goes to the
standard error output.

## JSON results

With `--json`, the program writes one line of JSON to the standard output, and nothing else:

```console
$ morphir-blood validate wrong.json --json
{"profile":"morphir/command-result","contractVersion":"0.1.0","command":"validate","state":"failed","exitCode":1,"error":{"code":"invalid_model","message":"1 problem in 1 file"},"diagnostics":[{"severity":"error","code":"missing_member","message":"missing member \"packageName\"","file":"wrong.json","path":"/distribution/Library"}]}
```

The document has the profile `morphir/command-result` of the
[MoonBit CLI](https://github.com/finos/morphir-moonbit/blob/main/docs/COMMAND_JSON.md):

| Member | Content |
| --- | --- |
| `command` | `validate`, `migrate`, `generate`, or `morphir-blood` for the help, the version and a wrong command line |
| `state`, `exitCode` | `succeeded` with 0, or `failed` with 1 or 2 |
| `result` | Only after success. For `validate`: `input`, `layout` (`single-file` or `vfs`), `format` (`json` or `yaml`), `version`, `distribution` (`Library`, `Specs` or `Application`) and `checks`, which is always `["structure"]`. For `migrate`: `input`, `output`, `inputVersion`, `outputVersion`, `inputLayout`, `outputLayout`, `inputFormat`, `outputFormat` and `fileCount`. For `generate`: `input`, `inputLayout`, `inputFormat`, `inputVersion`, `target`, `output` (the directory of the code) and `paths` (its files). With `--output`, also `installed`, with `directory`, `writtenPaths`, `unchangedPaths` and `removedPaths`. With an extension, also `extension`, with `id`, `version`, `path` and `sha256`. With configuration files, also `configuration` with their names |
| `error` | Only after a failure: a `message` and a `code`, which is `syntax`, `cannot_read`, `invalid_model`, `cannot_convert`, `cannot_generate`, `cannot_write`, `configuration_invalid` or `extension_failed`. If the extension told its name, also `extension` |
| `diagnostics` | The problems and warnings. Each has `severity`, `code`, `message`, `file` and `path`, and also `line` and `column` when the text is not correct JSON or YAML, or `definition` when the problem is in a definition, such as `p:a#t` |

The `severity` is `error` or `warning`, and for a message of an extension also `info` or `hint`. The codes of problems in a model are the codes of
[`morphir_ir`](../morphir_ir/README.md). An extension has its own codes. Its message without a code gets `extension_message`.
