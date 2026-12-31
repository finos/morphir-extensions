# Spec Delta

## ADDED Requirements

### Requirement: A document tree can be read
The binding SHALL read a JSON document tree of IR version 3.1 or 4.0 from the paths and texts of its
files, and give the same model as for one file. The manifest decides the version. The binding MUST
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

### Requirement: Each file of a tree is accounted for
The binding SHALL refuse a tree when a listed file is missing, or when a JSON or YAML file under `pkg/` or
`deps/` belongs to no listed module or name. It MUST ignore files with other extensions, JSON files
outside these two directories, and, with a warning, a `package.json` directly in a package directory.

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
- **WHEN** the tree has `manifest.json` and `manifest.yaml`
- **THEN** the binding refuses the tree and does not select one of them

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
The binding SHALL write a tree only to a directory that does not exist or is empty. When a write fails, the
target MUST NOT have a part of the tree.

#### Scenario: Directory with files
- **WHEN** the target directory has a file
- **THEN** the binding refuses to write and changes nothing

#### Scenario: Write fails
- **WHEN** the disk gives an error after some files are written
- **THEN** the target does not exist or is still empty, and the program gets the error

#### Scenario: Path outside the directory
- **WHEN** a program gives a file with the path `../x`, or two files with the same path
- **THEN** the binding refuses to write and changes nothing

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
- **WHEN** the files have no `manifest.json`
- **THEN** the binding refuses the tree with `missing_member` at `manifest`

#### Scenario: Different version in one file
- **WHEN** the manifest declares `4` and one type file declares `"3.1.0"`
- **THEN** the binding refuses the tree with `version_mismatch` at `/formatVersion` of that file

#### Scenario: Deep file
- **WHEN** one file of a tree is nested more deeply than the limit
- **THEN** the binding refuses the tree with `nesting_too_deep` at that file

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
The binding SHALL write a version 3.0, 3.1 or 4.0 file as a JSON document tree, with one file for each type
and value. Each file of a classic tree MUST declare `"3.1.0"`. The binding MUST refuse a model that a
tree cannot hold, and then give no files.

#### Scenario: Round trip
- **WHEN** a program writes a file as a tree and reads the tree
- **THEN** it gets the same modules, types and values, and the modules are in sorted order

#### Scenario: Stable output
- **WHEN** a program writes a tree, reads it and writes it again
- **THEN** the two trees have the same paths and byte-identical texts

#### Scenario: Name with an initialism
- **WHEN** the binding writes the type `user-ID`
- **THEN** the file name is `user-_id.type.json`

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

## MODIFIED Requirements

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

### Requirement: Conformance is shown by the Morphir Compatibility Kit
The binding SHALL have an adapter for the IR suite of the Morphir Compatibility Kit.
The adapter MUST claim versions 3 and 4, the `json` profile and the `single` and `tree`
layouts, and nothing that the library does not do.

#### Scenario: Claimed cases
- **WHEN** the kit runs with the adapter at the pinned kit revision
- **THEN** no case that the claims select fails

#### Scenario: Cases outside the claims
- **WHEN** the kit has a case for YAML or Ion, also for a tree
- **THEN** the report shows that case as skipped, not as passed

#### Scenario: Limits of the evidence
- **WHEN** the documentation makes a compatibility claim
- **THEN** it names the kit revision, the claimed versions, the profile and the layouts,
  and says that fixtures cover versions 1 and 2 and most of the tree rules
