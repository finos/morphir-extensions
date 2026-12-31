# morphir_ir_fs

Reads and writes [Morphir IR document trees](../morphir_ir/README.md#document-trees) in
directories. It is a separate package because `morphir_ir` has no permission for the file system.

```blood
let result = provide { morphir_ir_fs.Directory("orders") } { morphir_ir.read_tree(morphir_ir.ReadOptions {})? }
let files = morphir_ir.write_tree(result.file, morphir_ir.TreeOptions {})?
morphir_ir_fs.write_directory("orders-copy", files)?
```

This package has no permission of its own. Your program needs `caps: [.Fs]` in its `package.blood`,
and both packages in `deps`.

## Read

`Directory` is the source of `morphir_ir.read_tree`. It lists the files of the directory itself and
all files under `pkg/` and `deps/`. A symbolic link there is a `SourceError` with the path of the
link: its files can be outside the tree.

## Write

`write_directory` writes only to a directory that does not exist or is empty. The files go to a new
directory beside the target, which then gets the name of the target. Thus the target has the complete
tree or nothing, also after an error.

A `WriteError` has a `problem`, a `path` and a `message`:

| `problem` | Cause |
| --- | --- |
| `TargetInUse` | The target has files, or is a file or a symbolic link |
| `BadPath` | The target has no name of its own, such as `.`, or a path in the list is not a path in a tree |
| `Io` | An error of the file system |

- The function does not wait until the data is on the disk. A loss of power can damage a tree that is
  new.
- The directories above the target that the function made stay after an error.
- The tests use the file system in memory of Blood and real directories on macOS and Linux. Nobody
  tested Windows, where the rename onto an empty directory that exists can fail. The target then stays
  empty.
