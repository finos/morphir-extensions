# Morphir extension `morphir-blood`

This extension generates [Blood](https://github.com/anomalyco/blood) source code from a Morphir
Library: its types and its functions. It is a WebAssembly module for hosts that speak the Morphir
Extension Protocol (MEP), version `0.2.0-draft.1` or `0.1`.

| | |
| --- | --- |
| Target | `blood` |
| Input | A Library in an IR file of version 3 or 4 |
| Output | A Blood workspace for Blood 0.0.28 |

[`samples/`](../samples) has models with their output. For example,
[`samples/pricing/model.json`](../samples/pricing/model.json) becomes
[`samples/pricing/output`](../samples/pricing/output).

## Generate code

### With the MoonBit CLI

You need the [MoonBit CLI](https://github.com/finos/morphir-moonbit) 0.1.0 or later. Download the release
and check the files:

```sh
gh release download extension/blood/v0.1.0 --repo finos/morphir-extensions --dir morphir-blood
cd morphir-blood
shasum -a 256 --check ./*.sha256
```

Write a pin. It tells the CLI which module to run, and the CLI refuses a module with another SHA-256:

```sh
cat > pin.json <<EOF
{
  "contractVersion": "0.2.0",
  "artifact": {
    "path": "$PWD/morphir-blood-0.1.0.wasm",
    "sha256": "$(cut -c1-64 morphir-blood-0.1.0.wasm.sha256)"
  },
  "runtime": { "kind": "wasm", "abi": "extism-kernel-v1" },
  "origin": "finos/morphir-extensions extension/blood/v0.1.0"
}
EOF
```

Then generate the code of a model in the new folder `code`:

```sh
morphir extension generate model.json --target blood --extension-pin pin.json --output code
```

The MoonBit CLI refuses a model with more than 100,000 JSON values, before it calls the module. The
Liquidity Coverage Ratio example of finos/morphir is larger than that.

### From this repository

From the root of the repository, these commands build the module and run it in Node with one model or more:

```sh
MISE_ENV=blood mise install
MISE_ENV=blood mise run blood:extension
node bindings/blood/morphir_blood_extension/session.mjs \
    .morphir/out/blood/morphir-blood-extension.wasm .morphir/out/code bindings/blood/samples/pricing/model.json
```

The output is in `.morphir/out/code/pricing`:

```text
workspace.blood     the packages and the Blood version
pricing/            the package of the model: one file for each module
morphir_sdk/        the functions of the Morphir SDK that the code calls
```

The package has the name of the Morphir package, with `_` between the parts. Do not edit the files. Run
the generator again after a change of the model.

## Use the generated code

The output is complete. The lock step downloads the official Blood package `decimal`:

```sh
cd .morphir/out/code/pricing
blood pkg lock
blood check
```

To call the functions, put your own package beside the generated packages. `shop/package.blood`:

```blood
Package {
    name: "shop"
    src: "."
    entry: "shop.main"
    caps: [.Stdio]
    deps: [Dep { name: "pricing" }, Dep { name: "morphir_sdk" }]
}
```

`shop/main.blood`:

```blood
namespace shop

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let price = morphir_sdk.decimal.from_string("19.99") ?? morphir_sdk.decimal.zero()
    let total = pricing.quotes.total(pricing.quotes.Quote { price, quantity: 3 })
    std.sys.Stdio.write_out("$total\n")?
}
```

Add `"shop"` to the `members` in `workspace.blood`. Then `blood pkg lock` and `blood run shop.main`
write `59.97`.

The generator also writes `workspace.blood`. If you generate the code again, add `"shop"` again, or
copy only the folders of the packages.

## Types

| Morphir | Blood |
| --- | --- |
| Alias of a record | `struct` |
| Another alias | The type that it stands for |
| Custom type | `enum`. A `Box` is around an argument where Blood needs it |
| `Bool`, `Int`, `Float`, `String` | `bool`, `i64`, `f64`, `str` |
| `Char`, `Order`, `Never` | `morphir_sdk.char.Char`, `morphir_sdk.basics.Order`, `morphir_sdk.basics.Never` |
| `Int8`, `Int16`, `Int32`, `Int64` | `i8`, `i16`, `i32`, `i64` |
| `Maybe a`, `Result e a`, `List a` | `Option<A>`, `Result<A, E>`, `Vec<A>` |
| `( a, b )`, `()` | `(A, B)`, `()` |
| `Decimal` | `morphir_sdk.decimal.Decimal` |
| `LocalDate` | `std.time.Date` |
| `Month`, `DayOfWeek` | `morphir_sdk.local_date.Month`, `morphir_sdk.local_date.DayOfWeek` |
| `Dict k v`, `Set a` | `morphir_sdk.dict.Dict<K, V>`, `morphir_sdk.set.Set<A>` |
| `Aggregator a k` | `Vec<A>`, the items of a group |
| A type variable `a` | A type parameter `A` with `std.Eq`, `std.Ord`, `std.Clone` and `std.Storable` |

- Two record aliases with the same fields are one type in Morphir. They become one `struct`, with the
  name of the first alias. A comment is at the place of the other one.
- Each `struct` and `enum` derives `Eq`, `Ord` and `Show`.
- A name that Blood reserves gets `r#`, for example `r#match`.

## Functions

A Morphir function becomes a Blood function with the same parameters. A value without parameters
becomes a function without parameters: `zero` is `zero()`.

[The README of `morphir_sdk`](../morphir_sdk/README.md) lists the SDK functions that have another form,
and each difference from morphir-elm. The important ones are:

- `Int` has 64 bits. A larger result stops the program.
- `Decimal` has about 28 digits. It rounds the digits after the point that do not fit, and a number that
  is too large stops the program.
- `Dict` and `Set` are sorted, and a change makes a copy.
- `LocalDate.fromISO` reads only a full date. `2018-09` gives `Nothing`.

### Money

A Morphir `Decimal` has no fixed number of places, and the generator does not choose one: the model says
where it rounds. Morphir can round only to an integer, so the model moves the point. This function rounds
to 2 places:

```elm
toCents : Decimal -> Decimal
toCents amount =
    amount
        |> Decimal.shiftDecimalRight 2
        |> Decimal.round
        |> Decimal.shiftDecimalLeft 2
```

`100 / 3` becomes `33.33`. `Decimal.round` takes the even digit in the middle, so `19.985` becomes `19.98`
and `19.995` becomes `20`.

`Decimal.toString` leaves out the zeros at the end: `37.5`. For `37.50`, use the number in the field
`value`, which has the type `decimal.Decimal`: `"${total.value}"`. If your package depends on the Blood
package `decimal`, it can also use the other rounding modes of that type, a fixed number of places
(`rescale`), or a division of an amount into parts without a lost cent (`allocate`).

### Dates

Version 0.1.0 does not have `LocalDate`; version 0.2.0 has it. A `LocalDate` is a date of the Blood standard library, so your own code can make one with `std.time.date`
or `std.time.parse_date`.

- `addMonths` and `addYears` keep the day of the month. When the month is shorter, the result is its last
  day: 1 month after 31 January 2024 is 29 February 2024.
- The differences count full units. From 31 January to 1 February is 0 months, and from 15 January to 15
  February is 1 month.

[`samples/dates`](../samples/dates) has a model with the coupons of a bond.

## Use the module in a host

The module is an Extism guest. It has one export for the host, `handle`, and it imports only
`extism:host/env`. A session on MEP `0.1` sends the model as plain IR with `morphir.backend.generate`. A
session on `0.2.0-draft.1` can also send it in an envelope with `morphir.backend.generateModel`. The
envelope has the length and the SHA-256 of the model. Both give the same files.

`generateModel` needs an agreement: the host sends the member `modelTransport` in `morphir.initialize`, and
the answer has the same member. A host that does not send it gets a session without `generateModel`, on
`0.1` if the host knows that version and on `0.2.0-draft.1` if not.

| Problem | Answer |
| --- | --- |
| The envelope is damaged, is too large, or does not agree with the session | A request error with the reason, for example `model admission refused: digest_mismatch` |
| The model cannot become Blood code | A result with `success: false`, no files, and a diagnostic for each problem |
| The target or an option is not known | The same, with the code `unknown_target` or `unknown_option` |

A problem does not end the session. The module accepts envelopes with profile `morphir-ir`, codec
`morphir-json` and IR `3.0.0` or `4.0.0`, up to 48 MiB. It does not read Ion, and it knows no guarantees.

A host can limit the instructions of a call. The samples need 3 to 113 million, and the Liquidity Coverage
Ratio example of finos/morphir (3.4 MiB) needs 3.2 billion.

## What the generator refuses

The generator reads the full Library and reports each problem with the name of the definition. If there
is an error, it writes no files. It does not leave out a definition.

| Code | Reason |
| --- | --- |
| `unsupported_distribution` | The file has Specs or an Application, and not a Library |
| `unsupported_type` | Blood cannot have the type: an extensible record, a record without an alias, a function in data, a type without a value |
| `unsupported_value` | Blood cannot have the value: a function that is not an argument of a call, a native or external body, a definition that is not complete, an expression with too many levels |
| `unsupported_sdk_function` | `morphir_sdk` does not have the function, for example the functions of `LocalTime` |
| `unsupported_dependency` | The definition uses another package than the Morphir SDK |
| `type_unknown` | The types in the file do not give one Blood type |
| `number_out_of_range` | An `Int`, `Float` or `Decimal` literal does not fit in the Blood type |
| `name_collision` | Two names become the same Blood name |

A file that the generator cannot read has a code of [`morphir_ir`](../morphir_ir/README.md).

## Limits

- **Recursion.** Elm changes a call at the end of a function into a loop. Blood does not promise this.
  A very deep recursion can use the full stack, and then the program stops. On a computer with a stack
  of 8 MiB, a small function reached 300,000 levels and not 1,000,000. For long lists, use the functions
  of the SDK, such as `List.foldl`: they are loops.
- **The tail of a list.** The pattern `head :: tail` copies the tail. A recursive function that takes one
  item at a time needs time in proportion to the square of the length.
- **Levels of an expression.** Blood reads an expression with 128 levels or fewer. The generator refuses a
  definition with more than 90 levels, with the text "divide the definition".
- **Chains of types.** `blood check` refuses a chain of more than 64 custom types in which each one
  contains the next one. The generator does not find this problem.
