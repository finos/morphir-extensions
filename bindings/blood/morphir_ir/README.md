# morphir_ir

Reads, builds, converts and writes Morphir IR files in Blood.

| IR version | Read | Write | Model |
| --- | --- | --- | --- |
| 1, 2, 3.0, 3.1 | yes | yes | `morphir_ir.classic` |
| 4.0 | yes | yes | `morphir_ir.v4` |

The library reads JSON files with one distribution. YAML, Ion and document trees are not
supported.

## Install

Blood has no package registry, so use a Git dependency with a full commit. There is no release
yet.

```blood
Dep {
    name: "morphir_ir"
    source: .Git {
        url: "https://github.com/finos/morphir-extensions.git"
        rev: "<full commit>"
        path: "bindings/blood/morphir_ir"
    }
}
```

## Read and write

```blood
let result = morphir_ir.read(text)?
for w in result.warnings { report(w.path, w.message) }

match result.file.distribution() {
    .Classic { body } => { /* morphir_ir.classic.Distribution: versions 1 to 3.1 */ }
    .V4 { body } => { /* morphir_ir.v4.Distribution */ }
}

let again = morphir_ir.write(result.file)?
```

A read never changes the version, and a write gives the version that the file declares. The
output is canonical, compact JSON.

A function that cannot continue fails with a `Refusal`. It has a stable `code`, a `path` and a
`message`. The path is a JSON Pointer to the value with the problem. The codes are those of the
other Morphir tools, for example `invalid_type`. A `Warning` has the same three members and
comes back with the result.

Children of a node are in a `Box`. Read them with `.view()`: `.get()` copies the whole subtree.

## Convert

```blood
let v4 = morphir_ir.convert_to(file, morphir_ir.FormatVersion { major: 4 })?
for w in v4.warnings { report(w.path, w.message) }

let options = morphir_ir.ConvertOptions { drop_source_locations: true }
let v3 = morphir_ir.convert_with(v4.file, morphir_ir.FormatVersion { major: 3 }, options)?
```

- Versions 1 to 3.1 convert into each other without a loss. A `Specs` distribution needs version
  3.1 or later.
- Version 4 can hold all classic content, with one exception. A classic function input has a
  declared type and a second type as its attribute. When they are different, the second one is
  dropped with the warning `input_attributes_dropped`.
- A conversion from version 4 refuses content that a classic version cannot hold, for example a
  hole, a native body, an annotation or a value without a type. It drops the package version, and
  on request the source locations, with one warning for each.

The `path` of a conversion problem is a location in the model, for example
`/modules/domain/values/is-active/body/function`, because the JSON position is different for each
version.

## Limits

The reader refuses a file with more than 1,000 nested objects and arrays, with the code
`nesting_too_deep`. Set `ReadOptions.max_depth` for a different limit.

| Program | Stack for 1,000 levels |
| --- | --- |
| Native, development build | 6 MiB |
| Native, release build | 3.5 MiB |
| WebAssembly | 3 MiB |

These values are rounded up from measurements on macOS arm64. The usual 8 MiB stack of a main thread is sufficient. **A WebAssembly module has only 1 MiB by
default**, and a stack overflow there stops the module. Build it with
`--wasm-stack-size 8388608`. For a thread with a small stack, set a lower limit. As a comparison,
a real 3.5 MB file has 68 levels.

The version 4 text of a file has more levels than the version 3 text. A very deep version 3 file
can therefore need a higher limit after a conversion.

## Conformance

The library passes each case of the
[Morphir Compatibility Kit](https://github.com/finos/morphir/tree/main/spec/ir/mck) that it
claims: IR versions 3.0, 3.1 and 4.0, JSON, one file.

| Kit in finos/morphir CLI 0.4.0-beta.12 (`d3154e9b`) | Checks |
| --- | --- |
| Pass | 688 |
| Fail | 0 |
| Skipped: YAML | 286 |
| Skipped: Ion | 78 |
| Skipped: document trees and their files | 94 |
| Skipped: pending in the kit | 4 |

The kit has no cases for versions 1 and 2. For these versions the library follows the source of
morphir-elm, and the tests use files that morphir-elm wrote. No tool writes these versions today,
so this evidence is thinner than for versions 3 and 4. The published JSON Schemas of versions 1
and 2 give other names for some literals. The reader accepts both spellings and writes the one of
morphir-elm.
