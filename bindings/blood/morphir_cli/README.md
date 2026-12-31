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

## Exit codes

| Exit code | Meaning |
| --- | --- |
| 0 | Success |
| 1 | The model is the problem |
| 2 | The command line is wrong, or the program cannot read an input or write an output |

The standard output has only data: a JSON result, the help or the version. All other text goes to the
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
| `command` | `validate`, or `morphir-blood` for the help, the version and a wrong command line |
| `state`, `exitCode` | `succeeded` with 0, or `failed` with 1 or 2 |
| `result` | Only after success. For `validate`: `input`, `layout` (`single-file` or `vfs`), `version`, `distribution` (`Library`, `Specs` or `Application`) and `checks`, which is always `["structure"]` |
| `error` | Only after a failure: a `message` and a `code`, which is `syntax`, `cannot_read` or `invalid_model` |
| `diagnostics` | The problems and warnings. Each has `severity`, `code`, `message`, `file` and `path`, and also `line` and `column` when the file is not JSON |

The codes of problems in a model are the codes of [`morphir_ir`](../morphir_ir/README.md).
