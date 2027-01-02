# Fixtures

These files are only for the tests. The library does not read them.

| File | Origin |
| --- | --- |
| `format-version-conformance.json`, `naming-conformance.json` | finos/morphir `docs/spec/ir/fixtures/` at `1364e658cfbd237e7d47eb1f7f7a7c943d609e87` (Apache-2.0) |
| `v1/rentals.json`, `v2/rentals.json` | finos/morphir-elm at `bc99af69a8b24d391311fae3822a87eafef3c334` (Apache-2.0), written by the morphir-elm CLI |
| `v3/example-project*.json` | finos/morphir `spec/ir/mck/documents/v3/` at `1364e658cfbd237e7d47eb1f7f7a7c943d609e87` (Apache-2.0) |
| `ir-yaml-profile/` | finos/morphir `tests/fixtures/ir-yaml-profile/` at `1364e658cfbd237e7d47eb1f7f7a7c943d609e87` (Apache-2.0). The tests expect a refusal for each file in `rejected/` |
| `v4/complete-example.json` | finos/morphir `website/static/ir/examples/v4/complete-example.json` at `1364e658cfbd237e7d47eb1f7f7a7c943d609e87` (Apache-2.0) |
| `v4/complete-example.canonical.json` | The canonical JSON of the kit case distributions-0004 in finos/morphir `spec/ir/mck/distributions.feature`, at the same commit (Apache-2.0) |
| `v1/every-node.json`, `v2/every-node.json`, `v3/every-node.json` | Made for this library from the codecs of morphir-elm at `02aa36af`. All three hold the same model with each classic node kind |
| `trees/acme-orders/` | finos/morphir `spec/mck/bounded-generation/fixtures/acme-orders/` at `1364e658cfbd237e7d47eb1f7f7a7c943d609e87` (Apache-2.0): `tree/` is its directory `plain-json/`, and `single-file.json` is the same model in one file |
| `trees/kit-cases.json` | The YAML cases document-tree-0003, 0004, 0005, 0007 to 0009, 0011 to 0014 and 0017 of the kit, in finos/morphir `spec/ir/mck/document-tree.feature` at the same commit (Apache-2.0), written again as JSON. `files` is the tree, `file` is the same model in one file, and `readOnly` marks a tree that a writer does not write. Remove this file when the library reads YAML, because the kit then runs these cases |
