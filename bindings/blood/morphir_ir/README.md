# morphir_ir

Reads, builds, converts and writes Morphir IR files and document trees in Blood.

| IR version | One file | Document tree | Model |
| --- | --- | --- | --- |
| 1, 2 | yes | IR has none | `morphir_ir.classic` |
| 3.0, 3.1 | yes | yes, as 3.1 | `morphir_ir.classic` |
| 4.0 | yes | yes | `morphir_ir.v4` |

Each of these has JSON and YAML. Ion is not supported.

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

### YAML

```blood
let result = morphir_ir.read_yaml(bytes, morphir_ir.ReadOptions {})?
let text = morphir_ir.write_yaml(result.file)?
```

The result is the same as for the JSON file with the same content: the same model, warnings and locations.
The library has the
[YAML profile](https://github.com/finos/morphir/blob/main/docs/spec/ir/schemas/v4/yaml-profile.md) of the IR
specification, also for versions 1 to 3.1.

- **Input.** The profile is a small part of YAML 1.2. Anchors, aliases, tags, merge keys and directives give
  `unsupported_yaml_feature`. A number such as `0x1F`, `007` or `.inf` gives `invalid_literal`. Plain
  `yes`, `2026-01-15` and `1.2.3` are texts. These refusals also have the line and the column in `position`.
- **Output.** The output is the canonical YAML of the profile, so it has no comments of the input.
- **Size.** Only a program that calls a YAML function, or reads or writes trees, contains the YAML parser.
- **JSON is YAML.** `read_yaml` also reads a JSON file, but `read` is faster.

Children of a node are in a `Box`. Read them with `.view()`: `.get()` copies the whole subtree.

## Document trees

A document tree is a directory with one file for each type and value. The library reads and writes
the files as values:

```blood
let files = morphir_ir.write_tree(file, morphir_ir.TreeOptions {})?
for f in files { report(f.path, f.text) }

let result = morphir_ir.read_tree_files(files, morphir_ir.ReadOptions {})?
```

For a directory, use [`morphir_ir_fs`](../morphir_ir_fs/README.md). For another place, such as an
archive, write a layer for the service `TreeSource` and call `read_tree`. The service has only two
functions: one gives the paths and one reads a file. Thus the reader cannot change something.

- **Version.** A tree of version 3 has the version `"3.1.0"` in each file, and its Library comes back as
  version 3. Versions 1 and 2 have no trees: convert the file first.
- **Order.** The modules come back in the sorted order of their directories, because a directory has no
  order. Types, values and constructors keep their order.
- **Format.** `TreeOptions { format: .Yaml }` gives a YAML tree. When reading, the manifest decides:
  `manifest.json`, `manifest.yaml` or `manifest.yml`. All files must have its format, and the result has it in
  `format`.
- **Problems.** A `TreeRefusal` has the first problem of each file. The path is the file without its
  extension, `#` and the JSON Pointer: `pkg/acme/orders/domain/order.type#/def`.
- **Files.** The reader refuses a missing file, a JSON or YAML file under `pkg/` or `deps/` that no module
  lists, and two files for one document, such as `order.type.yaml` and `order.type.yml`.
- **Names.** A tree of version 3 refuses a name such as `S3` with `invalid_name`, because its words `s`,
  `3` are the name `s-3`. `morphir_ir.v4` permits it.
- **Long paths.** `TreeOptions.path_budget` is the maximum number of characters in a path, 4000 if you give none. A
  longer name gets a short file name with a hash. Use 200 for a tree that must also work on Windows.
- **Package version.** The `version` of a version 4 manifest is `package_version` in the model. One file has no
  place for it, so `write` refuses until you remove it.
- **Annotations.** `write_tree` refuses a version 4 module specification with annotations, because the
  file of a module has no place for them.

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
a real 3.5 MB file has 68 levels. YAML has the same limit and needs no larger stack.

A YAML text can have 256 MiB and 20,000,000 values. More gives `invalid_yaml`.

The version 4 text of a file has more levels than the version 3 text. A very deep version 3 file
can therefore need a higher limit after a conversion.

## Conformance

The library passes each case of the
[Morphir Compatibility Kit](https://github.com/finos/morphir/tree/main/spec/ir/mck) that it
claims: IR versions 3.0, 3.1 and 4.0, JSON and YAML, one file and document trees.

| Kit in finos/morphir CLI 0.4.0-beta.12 (`d3154e9b`) | Checks |
| --- | --- |
| Pass | 1,068 |
| Fail | 0 |
| Skipped: Ion | 78 |
| Skipped: pending in the kit | 4 |

88 of these checks use document trees. Our tests add the published trees `acme-orders` of finos/morphir,
and do each test of the tree reader in both formats. We also compared all samples and a model with 823
files as JSON with the .NET CLI 0.5.0-alpha.7 by hand, in both directions.

The kit has no cases for versions 1 and 2. For these versions the library follows the source of
morphir-elm, and the tests use files that morphir-elm wrote. No tool writes these versions today,
so this evidence is thinner than for versions 3 and 4. The published JSON Schemas of versions 1
and 2 give other names for some literals. The reader accepts both spellings and writes the one of
morphir-elm.
