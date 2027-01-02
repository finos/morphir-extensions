# Proposal

## Why

`morphir-blood` and the library `morphir_ir` read only JSON. The IR specification of finos/morphir has a second format with the same standing, the
[YAML profile](https://github.com/finos/morphir/blob/main/docs/spec/ir/schemas/v4/yaml-profile.md), and other Morphir programs write it. Today such a model stops here:

```console
$ morphir-blood validate orders.yaml
orders.yaml: error[cannot_read]: this version reads only JSON
```

YAML is also easier to read and to review. The same type in both formats:

```yaml
quantity:
  Public:
    doc: The number of items.
    TypeAliasDefinition:
      typeParams: []
      typeExp: morphir/SDK:basics#int
```

```json
"quantity": {
  "Public": {
    "doc": "The number of items.",
    "TypeAliasDefinition": {
      "typeParams": [],
      "typeExp": "morphir/SDK:basics#int"
    }
  }
}
```

The CLI must have this before its first release, because the default format of `migrate` depends on it.

## What Changes

- The library reads and writes YAML: one file of each IR version, and document trees of versions 3.1 and 4.0. The JSON functions do not change.
- The reader accepts exactly what the YAML profile permits. For example, it refuses an anchor, a tag and the number `0x1F`. Each refusal has a line and a column.
- The writer gives the canonical YAML of the profile, so the same model gives the same bytes as in the other Morphir programs.
- `validate`, `migrate` and `generate` read YAML files and YAML trees. The program finds the format from the name, or from the content.
- `migrate` writes YAML. The format comes from `--output-format`, or else from the extension of the output.
- **BREAKING:** without these two, `migrate` writes YAML and not JSON, as the [guide of finos/morphir](https://github.com/finos/morphir/blob/main/docs/user-guides/cli-tools/ir-migrate.md) says.
  The README of the program announced this. There is no release of the program yet.
- `migrate --replace` can replace a tree of the other format.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blood-ir-binding`: the library also reads and writes YAML, for one file and for trees.
- `blood-cli`: the commands read YAML, and `migrate` selects the format of its output.

## Tracking

Bead `morphir-r4wk` (label `repo:morphir-extensions`).

## Impact

- `morphir_ir` gets its first dependency, the package `yaml`. It is a part of the Blood toolchain and pure Blood, so the library still needs no permission and the
  build downloads nothing more.
- `morphir_ir`, `morphir_ir_fs`, `morphir_cli` and `morphir_mck_adapter` change. The generator, `morphir_config`, `morphir_extension_host` and the extension `morphir-blood` do not change.
- The Morphir Compatibility Kit checks the YAML cases in the existing CI job. There is no new job.
- Not in this change: Ion, the draft trees with short names, YAML between the program and an extension, comments of a YAML file in the output, and a release.
