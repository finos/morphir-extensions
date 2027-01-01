# Morphir Blood CLI

`morphir-blood` is a command line program for [Morphir](https://morphir.finos.org) models. It is
written in [Blood](https://github.com/anomalyco/blood) and uses the library
[`morphir_ir`](../morphir_ir/README.md).

This is the program, not the extension [`morphir-blood`](../morphir_blood_extension/README.md). The
extension is a WebAssembly module that generates Blood code in another Morphir CLI.

There is no release. Build the program from this repository:

```sh
cd bindings/blood
mise exec "github:anomalyco/blood@0.0.28" -- blood build morphir_cli.main -o morphir-blood
```

A model is one JSON file (IR versions 1, 2, 3.0, 3.1 and 4.0), or the directory of a JSON document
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

## Migrate a model

`migrate` converts a model to another IR version, and writes it as one JSON file or as a document tree:

```console
$ morphir-blood migrate morphir-ir.json --output model.json
Migration complete: morphir-ir.json (3.0.0) to model.json (4.0.0)
```

```console
$ morphir-blood migrate morphir-ir.json --output model.morphir-dist
Migration complete: morphir-ir.json (3.0.0) to model.morphir-dist (4.0.0)
```

Without `--output`, the model goes to the standard output as one file.

| Option | Meaning |
| --- | --- |
| `-o`, `--output <PATH>` | The file or directory to write. An existing file is replaced |
| `--output-layout <LAYOUT>` | `single-file`, or `vfs` for a document tree. `document-tree` is another name for `vfs`. Without the option, the output is a tree when the path is an existing directory, or ends with `/` or `.morphir-dist` |
| `--replace` | Replaces the document tree in the output directory. Without the option, the directory must be empty |
| `--path-budget <LENGTH>` | The longest path in a tree, at least 64. A longer name gets a short file name. The default is the value of the input tree, or 4000. Use 200 for a tree that must also work on Windows |
| `--target-version <VERSION>` | `latest` (the default, version 4), `v4`, `classic` (version 3), `v3`, `v2` or `v1`, or only the number |
| `--drop <CONTENT>` | Permits the loss of `source-locations` or `package-version`. You can give it two times |
| `--no-indent` | Writes each JSON document on one line |
| `--input-format json` | Reads a file with another extension, such as `model.yaml`, as JSON |
| `--output-format json` | The only format now. Give it, or a name that ends with `.json`: the default can change when the program can write YAML |
| `--json` | With `--output`, writes the result as JSON. Without `--output`, it changes nothing |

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

`--replace` removes only the files of a JSON document tree. When the directory has another file, the
program changes nothing:

```console
$ morphir-blood migrate morphir-ir.json --output shared.morphir-dist --replace
shared.morphir-dist/README.md: error[cannot_write]: this is not a part of a JSON document tree
```

## Exit codes

| Exit code | Meaning |
| --- | --- |
| 0 | Success |
| 1 | The model is the problem |
| 2 | The command line is wrong, or the program cannot read an input or write an output |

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
| `command` | `validate`, `migrate`, or `morphir-blood` for the help, the version and a wrong command line |
| `state`, `exitCode` | `succeeded` with 0, or `failed` with 1 or 2 |
| `result` | Only after success. For `validate`: `input`, `layout` (`single-file` or `vfs`), `version`, `distribution` (`Library`, `Specs` or `Application`) and `checks`, which is always `["structure"]`. For `migrate`: `input`, `output`, `inputVersion`, `outputVersion`, `inputLayout`, `outputLayout` and `fileCount` |
| `error` | Only after a failure: a `message` and a `code`, which is `syntax`, `cannot_read`, `invalid_model`, `cannot_convert` or `cannot_write` |
| `diagnostics` | The problems and warnings. Each has `severity`, `code`, `message`, `file` and `path`, and also `line` and `column` when the file is not JSON |

The codes of problems in a model are the codes of [`morphir_ir`](../morphir_ir/README.md).
