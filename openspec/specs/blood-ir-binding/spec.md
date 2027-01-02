# blood-ir-binding Specification

## Purpose

Lets a Blood program read, inspect, build and write Morphir IR files in every
published IR version, as JSON or as YAML, with the version differences handled by the library.

A small example. These three spellings are the same reference to a variable `x`:

| Version | JSON |
| --- | --- |
| 1 and 2 | `["variable", {}, ["x"]]` |
| 3.0 and 3.1 | `["Variable", {}, ["x"]]` |
| 4.0 | `{ "Variable": "x" }` |

A program sees one classic variable node for the first two rows and one version 4
variable node for the last row.

## Requirements

### Requirement: Every published IR version can be modelled
The binding SHALL model Morphir IR versions 1, 2, 3.0, 3.1 and 4.0. It MUST cover
each type, value, pattern, literal, specification, definition and distribution that
the version defines.

#### Scenario: Classic file
- **WHEN** a program reads a valid file of version 1, 2, 3.0 or 3.1
- **THEN** it gets a classic distribution and the version that the file declares

#### Scenario: Version 4 file
- **WHEN** a program reads a valid version 4 Library, Specs or Application file
- **THEN** it gets a version 4 distribution and the version that the file declares

#### Scenario: Built in memory
- **WHEN** a program builds a distribution without a source file and writes it
- **THEN** the binding reads the written file back as an equal distribution

### Requirement: The format version decides before the content is read
The binding SHALL find and check `formatVersion` before it reads the distribution.
It MUST accept the integers `1` and `2`, and for later majors the integer or the
exact release string that the format-version specification permits.

#### Scenario: Supported versions
- **WHEN** the version is `1`, `2`, `3`, `"3.0.0"`, `"3.1.0"`, `4` or `"4.0.0"`
- **THEN** the binding reads the file as that version

#### Scenario: Later minor version
- **WHEN** the version is `"3.2.0"`
- **THEN** the binding refuses the file with `unsupported_format_version_minor`

#### Scenario: Unknown major version
- **WHEN** the version is `5`
- **THEN** the binding refuses the file with `unsupported_format_version_major`

#### Scenario: Missing version
- **WHEN** the file has no `formatVersion`
- **THEN** the binding refuses it with `missing_format_version` and does not guess a
  version

#### Scenario: Version is not first
- **WHEN** a valid file has `distribution` before `formatVersion`
- **THEN** the binding reads the file and reports the warning
  `format_version_not_first`

### Requirement: A file can be written in its own version
The binding SHALL write a file in the version that the file declared, in the
canonical spelling of that version. It MUST NOT change the version unless the caller
asks for a conversion. A document tree is the one exception: a version 3.0 file has the
version `"3.1.0"` as a tree, because version 3.0 has no trees.

#### Scenario: Same version out
- **WHEN** a program reads a valid file and writes it without a conversion
- **THEN** the output declares the same version and reads back as an equal file

#### Scenario: Canonical version spelling
- **WHEN** a file declares `"3.0.0"`
- **THEN** the output has the integer `3` as `formatVersion`, before `distribution`

#### Scenario: Stable output
- **WHEN** a program writes a file, reads the output and writes it again
- **THEN** the two outputs are byte-identical

#### Scenario: Version 3 through a tree
- **WHEN** a program writes a version `3` Library as a tree, reads the tree and writes one file
- **THEN** the file declares version `3`

### Requirement: Versions 1 and 2 use the spelling of morphir-elm
The binding SHALL write versions 1 and 2 as morphir-elm wrote them. It MUST also read
the different spellings that the published JSON Schemas of those versions permit.

#### Scenario: Version 1 whole number
- **WHEN** the binding writes the whole number 5 in version 1
- **THEN** the literal is `["int_literal", 5]`

#### Scenario: Version 2 whole number
- **WHEN** the binding writes the whole number 5 in version 2
- **THEN** the literal is `["WholeNumberLiteral", 5]`

#### Scenario: Schema spelling
- **WHEN** a version 1 or version 2 file contains `["whole_number_literal", 5]`
- **THEN** the binding reads the whole number 5

#### Scenario: Elm golden files
- **WHEN** the binding reads the rentals files that morphir-elm wrote in versions 1
  and 2
- **THEN** both files give the same distribution

### Requirement: Numbers and text keep their exact value
The binding SHALL keep every digit of an integer literal and of a decimal literal, and
every character of a string, from the input to the output.

#### Scenario: Large integer
- **WHEN** a file contains the integer literal `123456789012345678901234567890`
- **THEN** the output contains the same digits

#### Scenario: Decimal with trailing zeros
- **WHEN** a file contains a decimal literal with the text `1.4500`
- **THEN** the output contains the text `1.4500`

### Requirement: Invalid input gives a located refusal
The binding SHALL refuse input that is not valid for its declared version. The refusal
MUST hold a stable code and the location in the input. Where the IR specification
names a code, the binding MUST use that code.

#### Scenario: Unknown node
- **WHEN** a version 3 file contains a value with the tag `"Loop"`
- **THEN** the refusal has the code `invalid_type` and the JSON Pointer of that value

#### Scenario: Tag of a different version
- **WHEN** a version 3 file contains `["variable", {}, ["x"]]`
- **THEN** the binding refuses the file

#### Scenario: Library value without a type
- **WHEN** a value in a classic Library has `{}` as its attribute
- **THEN** the binding refuses the file with `invalid_type`

#### Scenario: Duplicate member
- **WHEN** an object in a file has the same member two times
- **THEN** the binding refuses the file and does not select one of the two values

#### Scenario: Duplicate name
- **WHEN** a module has two values with the same name
- **THEN** the binding refuses the file at the second value

#### Scenario: Not JSON
- **WHEN** the input is not JSON or not UTF-8
- **THEN** the binding refuses it and the program continues to run

### Requirement: Nesting depth has a limit
The binding SHALL refuse a file that is nested more deeply than a limit. The default
limit MUST be 1,000 levels, and the caller can set a different limit.

#### Scenario: Deep file inside the limit
- **WHEN** a file is nested 1,000 levels deep
- **THEN** the binding reads it and writes it, natively and in a WebAssembly module
  with the documented stack size

#### Scenario: File over the limit
- **WHEN** a file is nested 1,001 levels deep and the limit is the default
- **THEN** the binding gives a refusal, not a crash

### Requirement: The library is pure
The library SHALL NOT read files, open network connections, start processes or contain
C code. A program that uses it MUST NOT need a permission for foreign code.

#### Scenario: WebAssembly
- **WHEN** a WebAssembly module contains only the library and an exported function
- **THEN** the module has no imports

#### Scenario: Dependency from another package
- **WHEN** a Blood package depends on the library without `allow_ffi`
- **THEN** Blood resolves the dependency and builds the package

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

### Requirement: The source of a tree is a choice of the program
The binding SHALL give the same result for the same files from memory and from a directory. The library that
reads the tree MUST need only a source of documents, with no operation that changes files. Access to a
directory MUST be in a separate package.

#### Scenario: Memory and directory
- **WHEN** a program reads the same tree from memory and from a directory
- **THEN** it gets equal results, with the same warnings or problems

#### Scenario: Reader without permission
- **WHEN** a program reads a tree from memory
- **THEN** it needs no permission for the file system, and a WebAssembly module with this reader has no imports

#### Scenario: Symbolic link
- **WHEN** a directory tree has a symbolic link under `pkg/` or `deps/`
- **THEN** the binding refuses to read the tree and names the link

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

### Requirement: One read reports the problems of all files
The binding SHALL report the first problem of each file of a tree, not only the first problem of the tree. A
problem in the manifest MUST end the read. The first problem in the list MUST be the one that comes first in
this order: manifest, own package, dependencies, files that are not listed.

#### Scenario: Two wrong files
- **WHEN** two type files of a tree have an unknown tag
- **THEN** the refusal has two problems, one for each file

#### Scenario: Wrong module file
- **WHEN** a module file is not valid
- **THEN** the refusal names that file, and does not report the types and values in its directory as not listed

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

### Requirement: Data of the manifest is not lost silently
The binding SHALL keep the `version` of a version 4 manifest as the package version, and write it in the
manifest of a version 4 tree. It MUST give a warning for `created`, and for a `layout` other than
`VfsMode`, because the model has no place for them.

#### Scenario: Version of a package
- **WHEN** a program reads a version 4 tree with `"version": "1.2.0"` and writes it as a tree
- **THEN** the new manifest has `"version": "1.2.0"`

#### Scenario: Tree with a version to one file
- **WHEN** a program reads that tree and writes it as one file
- **THEN** the binding refuses with `unsupported_package_version`, until the program removes the
  package version

#### Scenario: Time of creation
- **WHEN** a program reads a version 4 tree with `created`
- **THEN** the binding reads the tree and gives a warning at `manifest#/created`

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

### Requirement: File paths stay in the path budget
The binding SHALL NOT write a path that is longer than the path budget, counted in characters from the root
of the tree with the file extension. The default budget MUST be 4000. The binding MUST shorten a file name
that is too long, record it in the module file, and refuse a tree that cannot fit.

#### Scenario: Long name
- **WHEN** the budget leaves 25 characters for the file name of the type
  `customer-relationship-management-record`, without its extensions
- **THEN** the name is `customer-relati__44a101f8`, and `fileNames` in the module file has an entry for it

#### Scenario: A type and a value of the same name
- **WHEN** a module has a type and a value of the same name, and only the path of the value is too long
- **THEN** both files get the same shortened name, and `fileNames` has one entry for it

#### Scenario: Directory is too long
- **WHEN** the directory of a module is longer than the budget
- **THEN** the binding refuses with `invalid_distribution_shape` and names the path and the budget

#### Scenario: Budget that is too small
- **WHEN** a manifest or a program gives a budget below 64
- **THEN** the binding refuses it

#### Scenario: Path in a tree is too long
- **WHEN** a program reads a tree with a path that is longer than the budget in its manifest
- **THEN** the binding refuses the tree with `invalid_distribution_shape` at that file

#### Scenario: False entry in fileNames
- **WHEN** `fileNames` has a file name that is not the shortened form of its name
- **THEN** the binding refuses the tree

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
