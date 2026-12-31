# blood-code-generation Specification

## Purpose

Defines the Blood code that the Blood extension generates from a Morphir Library: its
files, its types, what its functions compute, and what the extension refuses.

As an example, the Morphir module `Acme.Orders:Pricing` has a record `Line` and a function
`total`. The output has `acme_orders/pricing.blood` with a struct `Line` and a function
`total`, and a Blood program calls `acme_orders.pricing.total(rate, lines)`.

## Requirements

### Requirement: The output is a complete Blood workspace
The extension SHALL write a workspace file, one package for the Library with one source
file for each Morphir module, and the package `morphir_sdk`. The workspace file SHALL name
the Blood version that the extension was tested with.

#### Scenario: Check the output
- **WHEN** a user runs `blood pkg lock` and `blood check` in the output folder
- **THEN** both commands succeed without a change to the files

#### Scenario: Two runs
- **WHEN** the extension generates from the same file two times
- **THEN** all files are equal, byte for byte

### Requirement: Names follow Blood conventions
A type or constructor name SHALL be UpperCamel. A module, value, field or parameter name
SHALL be snake_case. A name that is a Blood keyword SHALL use the raw form `r#name`. The
extension SHALL refuse two Morphir names that give the same Blood name in one scope.

#### Scenario: Keyword
- **WHEN** a record has a field named `type`
- **THEN** the field in Blood is `r#type`

#### Scenario: Module with the name of a special file
- **WHEN** a Library has a module `package`
- **THEN** the output has the package file and the code of the module, and `blood check`
  accepts it

#### Scenario: Collision
- **WHEN** one module has the values `in-USD` and `in-usd`, which both give `in_usd`
- **THEN** the result has the code `name_collision` and names both values

### Requirement: Types keep their structure
A record alias SHALL become a struct and a custom type SHALL become an enum, with type
parameters. Recursive types SHALL be supported. An alias of another type SHALL be replaced
by its target, because Blood has no plain alias.

#### Scenario: Recursive custom type
- **WHEN** a Library has a generic `Tree a` with a `Node` that holds two trees
- **THEN** the output has a generic enum `Tree<A>` that `blood check` accepts

#### Scenario: Recursion in a tuple
- **WHEN** a constructor of `Expression` has the argument `( Expression, Expression )`
- **THEN** the argument in Blood is a `Box` of the tuple, and `blood check` accepts it

#### Scenario: Alias of a number
- **WHEN** a field has the type `Rate`, an alias of `Float`
- **THEN** the field in Blood has the type `f64`

#### Scenario: Two aliases with the same fields
- **WHEN** `Point` and `Position` are aliases of the same record, and a function takes a
  `Point` and returns it as a `Position`
- **THEN** both names use one struct, and `blood check` accepts the function

### Requirement: Functions compute the Morphir result
A generated function SHALL give the result that the Morphir language defines for the same
input. Each difference that a number type of Blood causes SHALL stop the program or be
listed in the documentation, and SHALL NOT give a wrong value.

#### Scenario: Integer division by zero
- **WHEN** a generated function computes `7 // 0`
- **THEN** the result is `0`, as in the Morphir SDK

#### Scenario: Integer that is too large
- **WHEN** a generated addition gives a value outside the 64-bit range
- **THEN** the program stops with an overflow error

#### Scenario: Dictionary order
- **WHEN** a generated function inserts the keys `b` and `a` and lists the keys
- **THEN** the order is `a`, `b`

### Requirement: Functions as arguments
The extension SHALL support a function, a lambda or a partial application as a direct
argument of a call, also when it uses local values. It SHALL support a local function
definition, and a value whose type is a function when each use gives all arguments.

#### Scenario: Lambda with a local value
- **WHEN** a function calls `List.map (\x -> x + offset) xs` and `offset` is a parameter
- **THEN** the generated function gives the correct list

#### Scenario: Value that returns a function
- **WHEN** `applyTo : Float -> (Ratio -> Float)` has a lambda as its body and each caller
  gives two arguments
- **THEN** the generated `apply_to` has two parameters

### Requirement: Unsupported content is refused
The extension SHALL refuse content that it cannot generate correctly: functions stored in
data, extensible records, record types without a name, types for which no value can exist,
types that use themselves with larger and larger arguments, holes, native and external bodies,
SDK functions that `morphir_sdk` does not have, content of other packages, and
distributions other than a Library.

#### Scenario: Function in a record
- **WHEN** a record field has a function type
- **THEN** the result has the code `unsupported_type` with the name of the record and the
  field

#### Scenario: Missing SDK function
- **WHEN** a function calls an SDK function that `morphir_sdk` does not have
- **THEN** the result has the code `unsupported_sdk_function` with the name of the SDK
  function

#### Scenario: Integer literal outside 64 bits
- **WHEN** a value has the integer literal `9223372036854775808`
- **THEN** the result has the code `number_out_of_range`

### Requirement: Functions that Blood cannot pass are refused
The extension SHALL refuse a function argument that has a function as its own parameter, one
function parameter that two function arguments of the same call use, and an aggregation that
comes from a name.

#### Scenario: One function in two arguments
- **WHEN** a function with the parameter `g : Int -> Int` calls `compose g g 1`
- **THEN** the result has the code `unsupported_value` with the names of the function and
  of `g`, because Blood 0.0.28 lends a function to one argument at a time

### Requirement: SDK coverage
`morphir_sdk` SHALL have the types and functions of the SDK modules Basics, Char, String,
List, Maybe, Result, Tuple, Dict, Set, Int, Decimal, Key and Aggregate. The documentation
SHALL list each function of these modules that is not available.

#### Scenario: Coverage list
- **WHEN** the tests compare `morphir_sdk` with the list of SDK functions
- **THEN** each function is available or is in the documented list of exceptions

### Requirement: A real model works
The extension SHALL generate the full Liquidity Coverage Ratio example of finos/morphir
(IR version 3, 635 functions) without a diagnostic, and `blood check` SHALL accept the
output.

#### Scenario: Liquidity Coverage Ratio
- **WHEN** the extension generates from `lcr-morphir-ir.json`
- **THEN** the result has no error diagnostic, and `blood check` in the output succeeds
