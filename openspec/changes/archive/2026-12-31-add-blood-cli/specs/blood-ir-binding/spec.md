# Spec Delta

## MODIFIED Requirements

### Requirement: A tree is written to a directory completely or not at all
The binding SHALL write a tree only to a directory that does not exist or is empty, except when the program asks to
replace a tree. When a write fails, the target MUST NOT have a part of the tree. A replacement MUST refuse a target with
a file that is not a part of a JSON document tree, and after a failure the old tree MUST still exist.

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
