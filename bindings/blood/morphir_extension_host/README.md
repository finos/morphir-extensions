# morphir_extension_host

Runs Morphir extensions that generate code. An extension is an [Extism](https://extism.org) module that
answers the messages of the Morphir Extension Protocol (MEP) 0.1, for example `morphir-avro`. Only this package uses
[extism-blood-sdk](https://github.com/Eleven19/extism-blood-sdk), which contains C code and Wasmtime.

```blood
fn schemas(move module: Vec<u8>, move model: morphir_ir.File) -> Vec<morphir_extension_host.OutputFile>
    needs { morphir_extension_host.Extensions } fails { morphir_extension_host.ExtensionError }
{
    let extension = morphir_extension_host.ExtensionFile { path: "morphir-avro.wasm", module }
    let answer = morphir_extension_host.Extensions.generate(extension, morphir_extension_host.Request { model, target: "avro", host_version: "0.1.0" })?
    answer.files ?? []
}
```

A program gives the service to the code that needs it:

```blood
provide { std.Log.Null, extism.Live, morphir_extension_host.Wasm } { schemas(move module, move model)? }
```

Code without `needs { Extensions }` cannot run an extension. A test can give its own layer with a fixed answer, and then needs no
WebAssembly.

## What an extension can do

An extension gets the model, the target and the options, and returns files and diagnostics as values. It cannot do more:

| | |
| --- | --- |
| Files, environment, other programs | None. A module that imports WASI does not load |
| Network | None. An HTTP request stops the extension, and the error has the address |
| Time | 60 seconds for each call, or `timeout_seconds`. Loading the module has no limit |
| Memory | 1 GiB for the module, and 1 GiB for the messages |

Use only extensions of authors that you trust. A defect in Wasmtime or in the C code of the SDK could let a module leave its memory,
and nobody has audited the SDK. Also, this package cannot know if the generated code is harmful.

## The model

The extension gets the model in its own major version if it accepts this version. Otherwise, it gets the newest version that it accepts,
with the conversion of `morphir_ir`. `Answer.model_warnings` has what the model lost. A model that does not fit is not sent.

## The files

`Answer.files` has a value only when the extension reported no error. All paths are relative, have `/` between their names, and are
correct on Linux, macOS and Windows. One wrong path refuses the complete answer. For example, these paths are wrong:

- `/etc/passwd`, `../x`, `a/./b`, `a//b`
- `C:/x`, `a\b`, `nul.avsc`, and a name that ends with a period or a space
- `Quote.avsc` together with `quote.avsc`, and `a` together with `a/b`

`name_problem` has the same rules for one name.

## Errors

`ExtensionError.problem` says what happened, and `message` makes one sentence from it. `has_model` is true if the extension had the model
before the problem. Texts from an extension can have control characters, so replace them before you show them in a terminal.

## Build

Your package needs the capability `.Fs` and permission for C code, because the SDK needs both:

```blood
Dep { name: "morphir_extension_host", caps: [.Fs], allow_ffi: true }
```

Your `main` provides `extism.Live`, so it also needs `extism` with the same commit as in [package.blood](package.blood).

The first build downloads Wasmtime 48.0.12 and compares it with a SHA-256 in the SDK:

| Platform | Source | Size |
| --- | --- | --- |
| Linux x86-64 | The release `wasmtime-48.0.12-1` of extism-blood-sdk | 13.9 MB |
| macOS arm64 | The same release | 11.8 MB |
| Windows x86-64 | The release of Wasmtime | 28.4 MB |

Blood compiles the C file of the SDK, so the computer needs a C compiler. Other platforms do not work. Nobody tested Morphir extensions
on Windows.
