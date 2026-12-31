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
| `aggregate#by-key`, `aggregate#with-filter` | The key goes to `group_values`, the filter becomes `morphir_sdk.list.filter` |
| `aggregate#aggregate-map`, `aggregate#aggregate-map-2`, `aggregate#aggregate-map-3`, `aggregate#aggregate-map-4` | `morphir_sdk.list.map_2(morphir_sdk.aggregate.group_values(list, key, value), list, f)` |

This module is not available yet:

| Module |
| --- |
| `decimal` |

## Aggregations

An `Aggregation` of Morphir has functions in it, and Blood has no functions in data. Thus an
aggregation is a function of the items of a group here: `sumOf .value` is
`morphir_sdk.aggregate.sum_of(items, { a => a.value })`. An `Aggregator` is the list of the items.

`morphir_sdk.aggregate.group_values` is not a function of Morphir. For each item of a list, it gives
the value of the group of that item.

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
| The order of the entries of a `Dict` | The last new key first | By key, as in `elm/core`. Two dictionaries with the same entries are equal |
| The groups of `groupBy` and `aggregate` | The last new group first | By key |
| The items in a group | The last item first | The order of the list, as in the documentation of Morphir |
| The types of a key of a `Dict` or a `Set` | A type that `elm/core` can compare | All types |
| A change of a `Dict` or a `Set` | Time in proportion to the logarithm of the size | A copy, thus time in proportion to the size |
| The order of texts | By UTF-16 units | By characters. Only characters above `U+FFFF` have a different place |
| `sin`, `ln`, `power` and other functions of `Float` | | The last digit can be different |

When the program stops, Blood reports the functions and the lines. The reason is in the source at
that line.
