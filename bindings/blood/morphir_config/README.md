# morphir_config

Reads and merges the Morphir configuration, `morphir.toml` or `morphir.yaml`, with the rules of
[finos/morphir](https://github.com/finos/morphir/blob/main/docs/spec/morphir-toml/morphir-toml-merge-rules.md).

```blood
fn representation(project: [u8], vars: [(str, str)]) -> str fails { morphir_config.ConfigurationError } {
    let settings = morphir_config.merge([morphir_config.read("morphir.toml", project)?, morphir_config.variables(vars)])
    let found = settings.text(["codegen", "avro", "representation"])?
    if found is .Some(setting) { setting.value.clone() } else { "schema" }
}
```

This package has `caps: []`: it cannot read a file or a variable. The caller gives the texts and the variables, so a test needs no
file system.

`load` also finds the files. The caller gives the current directory and a function that reads one file:

```blood
fn extension(place: morphir_config.Place, open: |str| -> morphir_config.Content) -> str fails { morphir_config.ConfigurationError } {
    let found = morphir_config.load(place, .None, open)?
    if found.settings.text(["codegen", "avro", "extension"])? is .Some(setting) { setting.value.clone() } else { "avro" }
}
```

## Sources

`merge` gets the sources in their order, and a later source wins. For a Morphir program, the order is:

| Order | Source |
| --- | --- |
| 1 | The system file |
| 2 | The personal file of the user |
| 3 | The file of the project or workspace |
| 4 | The file of the workspace member |
| 5 | The files `*.user.*` next to 3, and then next to 4 |
| 6 | The variables `MORPHIR_…` |
| 7 | The command line |

Tables merge key by key. Each other value, also a list, replaces the earlier value completely. Each value keeps its `Origin`: the file
or the variable that it comes from.

## The search

| Source | Linux | macOS | Windows |
| --- | --- | --- | --- |
| System file | `/etc/morphir/morphir.toml` | The same | `%PROGRAMDATA%\morphir\morphir.toml`, or else in `C:\ProgramData` |
| Personal file | `~/.config/morphir/morphir.toml` | `~/Library/Application Support/morphir/morphir.toml` | `%APPDATA%\morphir\morphir.toml` |
| or | `morphir.toml` in `MORPHIR_HOME`, or else in `~/.morphir` | The same | The same |

On Linux and macOS, `XDG_CONFIG_HOME` replaces `~/.config` and `~/Library/Application Support`, if it is an absolute path. The tests use paths of all
three platforms. Nobody tried the program on a Windows computer yet.

1. The project is the nearest directory with `morphir.toml`, `.morphir/morphir.toml` or `.config/morphir/config.toml`, from the current directory
   upward. When the user selects a file, the search starts at its directory. The personal file is never a project.
2. The workspace is the nearest directory above the project whose `workspace.members` selects the project. Without one, the project is its own
   workspace, and `workspace.default_member` can select a member.
3. The file of one person is next to the file of the project: `morphir.user.toml`, or `config.user.toml` next to `config.toml`.

Each `.toml` can be a `.yaml`. Two files at one place are an error. `Loaded` has the settings, the directory of the workspace, the path of the
member, the used files, and what has no effect. These things have no effect, and do not stop the search:

- A file above the project that is wrong, because it can belong to another project. `Loaded.unused` has it with the problem
- `workspace.out_dir` in the file of a member, and an entry of `members` that leads out of the workspace
- `workspace.default_member` with the name of a directory that has no configuration file

`project` and `workspace` in a system file or a personal file have no effect, and are not in `unused`. Only the file of the workspace selects its
members: a `*.user.*` file or a variable cannot, as in morphir-rust.

## Files

TOML 1.0 and YAML 1.2 with the same content give the same settings. `read` refuses these things in each file, with the position or the key:

- Both formats: a syntax error, a key that occurs two times, an infinite number, and a whole number that does not fit in 64 bits
- YAML: null, an anchor, an alias, a tag, `<<`, a key that is not a text, a second document, and a file without content

In YAML, `yes` is a text and `true` is not. A date of TOML has the type `Date`. In YAML, it is a text.

No message has a value from a file.

## Variables

| Variable | Setting |
| --- | --- |
| `MORPHIR_CODEGEN__AVRO__DECIMAL_SCALE=4` | `codegen.avro.decimal_scale` is the number 4 |
| `MORPHIR_CODEGEN__AVRO__NAME=1.5` | `codegen.avro.name` is the text `1.5`. Only whole numbers have their own type |
| `MORPHIR_CODEGEN__TARGETS=["avro"]` | `codegen.targets` is a list |
| `MORPHIR_CODEGEN={"avro": {"scale": 4}}` | `codegen.avro.scale` is the number 4. It wins over `MORPHIR_CODEGEN__AVRO__SCALE` |

These variables are not settings: `MORPHIR_HOME`, `MORPHIR_OUT_DIR`, `MORPHIR_CONFIG`, `MORPHIR_CONFIG_FILE`, `MORPHIR_PROFILES`,
`MORPHIR_PROJECT`, `MORPHIR_WORKSPACE`, `MORPHIR_ISOLATED`, `MORPHIR_DISCOVERY_BOUNDARY` and `MORPHIR_LOG_…`. `MORPHIR_WORKSPACE__OUT_DIR` is
a setting.

## Secrets

The configuration can refer to a secret: `{ env = "TOKEN" }`, `{ file = "…" }`, `{ command = ["…"] }` or
`{ keyring = { service = "…", account = "…" } }`. Such a table becomes `Value.Secret`. The package does not read the secret and does not keep the
reference.

The specification uses these forms at each place. So a table that has only the key `env`, `file` or `command` with such a value is also a
secret reference. One more key makes it a usual table.

**Known limit: a usual setting can be lost.** `file` is also the name of usual settings, for example `logging.file`. With these two files, the
result has only `logging.level`, because a secret reference does not merge with a table:

```toml
# morphir.toml
[logging]
file = "logs/morphir.log"

# morphir.user.toml
[logging]
level = "debug"
```

The same occurs with a table `[codegen.avro]` that has only `file`. Without the second file, the table is a `Value.Secret`, and the package
does not find `logging.file`. To prevent this, write one more key in the first table.
[finos/morphir#1231](https://github.com/finos/morphir/issues/1231) proposes forms that no setting can have, such as `{ "$env" = "TOKEN" }`. This
package keeps the forms of the specification until there is a decision.

## Members of a workspace

`Settings.workspace` reads `members`, `exclude` and `default_member`, and `Workspace.has` says if a directory is a member. It compares only
names. `*` is any text in one name, `?` is one character, and `**` is any number of directories. An entry that can leave the workspace, such as
`../other`, selects nothing, and `Workspace.outside` has it for a warning.

## Differences from the specification and other programs

| | |
| --- | --- |
| Schema | The specification requires a check of the complete configuration. This package checks the type of a setting when the caller asks for it |
| Spaces in variables | `MORPHIR_A=" 4"` is a text, as in the specification and in Moon-Lander. morphir-rust gives the number 4 |
| `?` in `members` | It is one character, as in the .NET CLI. In morphir-rust, it is a question mark |
| One member | morphir-rust selects the member of a workspace when there is only one. This package selects only `default_member`, because it reads no directories |
