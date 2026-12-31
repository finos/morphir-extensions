# `morphir_sdk`

The functions of the Morphir SDK that generated Blood code calls. The Blood extension writes a copy
of this package beside each package that it generates.

The names come from `Morphir.IR.SDK` in
[finos/morphir-elm](https://github.com/finos/morphir-elm) at the commit in
[`sdk-spec`](../../../.config/mise/tasks/blood/sdk-spec). `List.sortBy` is `morphir_sdk.list.sort_by`.
The parameters have the order of Morphir, but the functions come last: `List.foldl f z list` is
`morphir_sdk.list.foldl(z, list, f)`.

## Functions that are not here

A test compares these tables with the full list, so they are complete.

Generated code writes these functions directly:

| Morphir | Blood |
| --- | --- |
| `basics#divide` | `a / b` |
| `basics#equal`, `basics#not-equal` | `a == b`, `a != b` |
| `basics#less-than`, `basics#less-than-or-equal` | `a < b`, `a <= b` |
| `basics#greater-than`, `basics#greater-than-or-equal` | `a > b`, `a >= b` |
| `basics#not`, `basics#and`, `basics#or`, `basics#xor` | `!a`, `a && b`, `a \|\| b`, `a != b` |
| `basics#compose-left`, `basics#compose-right` | `{ a => g(f(a)) }` |

These modules are not available yet:

| Module |
| --- |
| `dict` |
| `set` |
| `decimal` |
| `key` |
| `aggregate` |

## Differences from Morphir

The reference is morphir-elm, which uses the numbers and texts of JavaScript.

| Subject | morphir-elm | Here |
| --- | --- | --- |
| `Int` | Exact to 53 bits, then not exact | 64 bits. A larger result stops the program |
| `a // b`, `truncate` | Keep the lower 32 bits of a large result | Correct for 64 bits |
| `modBy 0`, `remainderBy 0` | A crash, `NaN` | Stop the program |
| `a ^ b` with a negative `Int` exponent | A fraction | Stops the program, unless `a` is 1 or -1 |
| `round`, `floor`, `ceiling`, `truncate` of `NaN` or a very large number | A value that is not an `Int` | Stop the program |
| `String.toInt` of a number outside 64 bits | A number that is not exact | `Nothing` |
| `NaN` in `compare`, `sort` and `sortBy` | No order | After all other numbers |
| `toUpper`, `toLower` | A character can become two: `ß` gives `SS` | One character for one character: `ß` stays |
| `toLocaleUpper`, `toLocaleLower` | The locale of the computer | The same as `toUpper` and `toLower` |
| A text position between the two halves of an emoji | Half a character | `U+FFFD` for the half |
| The order of texts | By UTF-16 units | By characters. Only characters above `U+FFFF` have a different place |
| `sin`, `ln`, `power` and other functions of `Float` | | The last digit can be different |

When the program stops, Blood reports the functions and the lines. The reason is in the source at
that line.
