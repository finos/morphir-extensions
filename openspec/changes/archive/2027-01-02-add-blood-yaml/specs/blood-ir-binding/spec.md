# Spec Delta

## ADDED Requirements

### Requirement: A file can be read from YAML
The binding SHALL read a YAML file of each IR version with the YAML profile of the IR specification, and give the same model,
warnings and problems as for the JSON file with the same content. The program MUST say that the text is YAML. Numbers
MUST keep their digits, and a plain scalar MUST have only the meaning that the profile gives it.

#### Scenario: Same model
- **WHEN** a program reads a model from JSON and from YAML
- **THEN** it gets two equal files

#### Scenario: Plain texts
- **WHEN** a documentation text is written as plain `yes`, `2026-01-15` or `1.2.3`
- **THEN** the binding reads it as text

#### Scenario: Other spellings of a number
- **WHEN** an integer literal is written as `+5`
- **THEN** the binding reads the number `5`

#### Scenario: Problem in the model
- **WHEN** a YAML file has a value with an unknown tag
- **THEN** the refusal has the same code and the same JSON Pointer as for the JSON file

#### Scenario: Version is not first
- **WHEN** a YAML file has `distribution` before `formatVersion`
- **THEN** the binding reads the file and reports the warning `format_version_not_first`

### Requirement: YAML outside of the profile is refused
The binding SHALL refuse YAML that the profile does not permit, with the code of the profile, the location, and the line and
column. It MUST NOT guess the meaning of such a text. It MUST limit the size of the input, the number of its values and their depth.

#### Scenario: Anchor, alias, tag, merge key or directive
- **WHEN** a file has `&a`, `*a`, `!!int`, the plain key `<<` or a line `%YAML 1.2`
- **THEN** the binding refuses it with `unsupported_yaml_feature`

#### Scenario: Number without a JSON form
- **WHEN** a plain scalar is `0x1F`, `0o17`, `007` or `.inf`
- **THEN** the binding refuses it with `invalid_literal`

#### Scenario: Key that is not text
- **WHEN** a mapping has the plain key `1` or `true`
- **THEN** the binding refuses it with `invalid_type`

#### Scenario: Two documents
- **WHEN** a file has no document, or more than one
- **THEN** the binding refuses it with `invalid_yaml`

#### Scenario: Repeated key
- **WHEN** a mapping has the same key two times, with or without quotes, also for `formatVersion`
- **THEN** the binding refuses it with `duplicate_member`, with the location, line and column of the second key

### Requirement: YAML output is canonical
The binding SHALL write the canonical YAML of the profile, so that the same model gives the same bytes as in each other program
that follows the profile. The binding MUST be able to read all YAML that it writes and get an equal file.

#### Scenario: Text that looks like a number
- **WHEN** a name or a text is `2052`, `true` or `null`
- **THEN** the output has it in double quotes

#### Scenario: Names in a list
- **WHEN** a type has the value `Reference: ["morphir/SDK:list#list", a]`
- **THEN** the list is on one line, and only the text with `:` and `#` has quotes

#### Scenario: Stable output
- **WHEN** a program writes YAML, reads it and writes it again
- **THEN** the two outputs are byte-identical

#### Scenario: Each character
- **WHEN** a text has a line break, a control character or a byte order mark
- **THEN** the binding reads the same text back

## MODIFIED Requirements

### Requirement: Conformance is shown by the Morphir Compatibility Kit
The binding SHALL have an adapter for the IR suite of the Morphir Compatibility Kit.
The adapter MUST claim versions 3 and 4, the `json` and `yaml` profiles and the `single` and `tree`
layouts, and nothing that the library does not do.

#### Scenario: Claimed cases
- **WHEN** the kit runs with the adapter at the pinned kit revision
- **THEN** no case that the claims select fails

#### Scenario: Cases outside the claims
- **WHEN** the kit has a case for Ion, also for a tree
- **THEN** the report shows that case as skipped, not as passed

#### Scenario: Limits of the evidence
- **WHEN** the documentation makes a compatibility claim
- **THEN** it names the kit revision, the claimed versions, the profiles and the layouts,
  and says that fixtures cover versions 1 and 2

### Requirement: A document tree can be read
The binding SHALL read a JSON or YAML document tree of IR version 3.1 or 4.0 from the paths and texts of its
files, and give the same model as for one file. The manifest decides the version and the format. The binding MUST
return the modules in the sorted order of their directories, because a directory has no order.

#### Scenario: Version 4 tree
- **WHEN** a program reads a version 4 Library, Specs or Application tree
- **THEN** it gets the distribution that the equivalent single file gives, with sorted modules

#### Scenario: Version 3.1 Library tree
- **WHEN** a program reads a tree whose files declare `"3.1.0"` and whose manifest says `Library`
- **THEN** it gets a classic Library of version `3`

#### Scenario: Version 3.1 Specs tree
- **WHEN** a program reads a tree whose files declare `"3.1.0"` and whose manifest says `Specs`
- **THEN** it gets a classic Specs distribution of version `"3.1.0"`

#### Scenario: Definitions in the module file
- **WHEN** a module file holds its types or values as an object with definitions, not as a list of names
- **THEN** the binding reads them from the module file

#### Scenario: Access of a module with specifications
- **WHEN** the file of a module with specifications has the member `access`
- **THEN** the binding refuses the tree with `unknown_member`, because a specification has no access

#### Scenario: Other 3.x version
- **WHEN** the manifest declares `3`, `"3.0.0"` or `"3.2.0"`
- **THEN** the binding refuses the tree with `version_mismatch` at `manifest#/formatVersion`

#### Scenario: YAML tree
- **WHEN** a program reads a tree with `manifest.yaml` or `manifest.yml`, and the same tree in JSON
- **THEN** it gets equal results

### Requirement: Each file of a tree is accounted for
The binding SHALL refuse a tree when a listed file is missing, when a JSON or YAML file under `pkg/` or
`deps/` belongs to no listed module or name, or when it has a different format than the manifest. It MUST ignore files with other extensions, files
outside these two directories, and, with a warning, a file `package` of the format directly in a package directory.

#### Scenario: Missing file
- **WHEN** a module lists the type `order` and the tree has no `order.type.json` in that module
- **THEN** the binding refuses the tree with `missing_member` at the path of the missing file

#### Scenario: File that no module lists
- **WHEN** a module directory has `old.value.json` and the module does not list `old`
- **THEN** the binding refuses the tree with `invalid_distribution_shape` at that file

#### Scenario: Name and place are different
- **WHEN** the file `order.type.json` has the name `invoice`
- **THEN** the binding refuses the tree with `invalid_distribution_shape` at `/name` of that file

#### Scenario: Dependency that the manifest does not list
- **WHEN** the tree has files under `deps/` for a package that is not in `dependencies`
- **THEN** the binding refuses the tree with `invalid_distribution_shape`

#### Scenario: Two formats
- **WHEN** the tree has more than one of `manifest.json`, `manifest.yaml` and `manifest.yml`
- **THEN** the binding refuses the tree and does not select one of them

#### Scenario: One file in the other format
- **WHEN** a YAML tree has the file `order.type.json` in a module directory
- **THEN** the binding refuses the tree with `invalid_distribution_shape` at that file

#### Scenario: Two extensions for one document
- **WHEN** a YAML tree has `order.type.yaml` and `order.type.yml` in one directory
- **THEN** the binding refuses the tree with `invalid_distribution_shape` and does not select one of them

#### Scenario: File that the source gives two times
- **WHEN** a source gives the same path two times
- **THEN** the binding refuses the tree and does not select one of the two texts

#### Scenario: Notes beside the model
- **WHEN** a package directory has a `README.md`
- **THEN** the binding reads the tree

### Requirement: A tree is written to a directory completely or not at all
The binding SHALL write a tree only to a directory that does not exist or is empty, except when the program asks to
replace a tree. When a write fails, the target MUST NOT have a part of the tree. A replacement MUST refuse a target with
a file that is not a part of a JSON or YAML document tree, and after a failure the old tree MUST still exist.

#### Scenario: Directory with files
- **WHEN** the target directory has a file and the program did not ask for a replacement
- **THEN** the binding refuses to write and changes nothing

#### Scenario: Write fails
- **WHEN** the disk gives an error after some files are written
- **THEN** the target does not exist or is still empty, and the program gets the error

#### Scenario: Path outside the directory
- **WHEN** a program gives a file with the path `../x`, or two files with the same path
- **THEN** the binding refuses to write and changes nothing

#### Scenario: Replacement
- **WHEN** a program asks to replace the tree in a directory
- **THEN** the directory has exactly the files of the new tree

#### Scenario: Replacement of other files
- **WHEN** a program asks for a replacement and the directory has a file `pkg/acme/README.md` or `notes.txt`
- **THEN** the binding refuses to write, names the file, and changes nothing

#### Scenario: Private tree
- **WHEN** a program replaces a tree in a directory that only its owner can open
- **THEN** only the owner can open the new directory

#### Scenario: Loss of power
- **WHEN** the computer stops at any point of a replacement
- **THEN** a complete tree, old or new, is at the target, or the complete old tree is beside it

#### Scenario: Replacement fails
- **WHEN** the disk gives an error during a replacement
- **THEN** the old tree is at the target, or the error names the directory beside it that has the old tree

#### Scenario: Replacement with another format
- **WHEN** a program replaces a JSON tree with the YAML tree of the same model
- **THEN** the directory has only the files of the YAML tree

### Requirement: A refusal of a tree names the file
A refusal or warning for a tree SHALL have the location
`<logical path>#<JSON Pointer>`, where the logical path has no file extension. For a file that is not
there, the location MUST be the logical path only.

#### Scenario: Problem in a definition
- **WHEN** `pkg/acme/orders/domain/order.type.json` has an unknown tag in its definition
- **THEN** the location starts with `pkg/acme/orders/domain/order.type#/def`

#### Scenario: No manifest
- **WHEN** the files have no manifest
- **THEN** the binding refuses the tree with `missing_member` at `manifest`

#### Scenario: Different version in one file
- **WHEN** the manifest declares `4` and one type file declares `"3.1.0"`
- **THEN** the binding refuses the tree with `version_mismatch` at `/formatVersion` of that file

#### Scenario: Deep file
- **WHEN** one file of a tree is nested more deeply than the limit
- **THEN** the binding refuses the tree with `nesting_too_deep` at that file

#### Scenario: Wrong YAML in one file
- **WHEN** one type file of a YAML tree has an anchor
- **THEN** the binding refuses the tree with `unsupported_yaml_feature` at that file, with the line and column

### Requirement: A file can be written as a document tree
The binding SHALL write a version 3.0, 3.1 or 4.0 file as a JSON or YAML document tree, with one file for each type
and value. Each file of a classic tree MUST declare `"3.1.0"`. The binding MUST refuse a model that a
tree cannot hold, and then give no files.

#### Scenario: Round trip
- **WHEN** a program writes a file as a tree and reads the tree
- **THEN** it gets the same modules, types and values, and the modules are in sorted order

#### Scenario: Stable output
- **WHEN** a program writes a tree, reads it and writes it again
- **THEN** the two trees have the same paths and byte-identical texts, in each of the two formats

#### Scenario: Name with an initialism
- **WHEN** the binding writes the type `user-ID`
- **THEN** the file name is `user-_id.type.json`, or `user-_id.type.yaml` in a YAML tree

#### Scenario: Version 1 or 2
- **WHEN** a program writes a version 1 or version 2 file as a tree
- **THEN** the binding refuses it, and the program can convert the file to version 3 first

#### Scenario: Annotations of a module
- **WHEN** a version 4 module specification has annotations
- **THEN** the binding refuses to write the tree with `invalid_distribution_shape`

#### Scenario: Patch version
- **WHEN** a program writes a version `"4.0.1"` file as a tree and reads the tree
- **THEN** the files of the tree and the file that comes back declare `"4.0.1"`

#### Scenario: Name without a classic form
- **WHEN** a version 3.1 tree, or a version 3 model for a tree, has a type with the name `S3`
- **THEN** the binding refuses it with `invalid_name`, because the content of the files has the name as words
