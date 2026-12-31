# Proposal

## Why

A team that writes business rules in Morphir cannot use them in a
[Blood](https://github.com/anomalyco/blood) program today. They must write the types
and the rules again by hand, and keep both copies equal.

This repository now has a Blood library that reads each Morphir IR version. It is the
base for a Morphir extension in Blood that does this work. The same extension also shows
that Blood can produce a real Morphir extension, before a design for a Blood CLI starts.

## What Changes

- Add an extension, `morphir-blood`, with one backend target, `blood`. It takes a
  Morphir Library and generates Blood source code: types and functions.
- Add a Blood package, `morphir_sdk`, with the functions of the Morphir SDK that the
  generated code calls. The extension writes it beside the generated package, so the
  output is complete and `blood check` accepts it as it is.
- Report each part that cannot become Blood code, with a code and a location. In that
  case the extension writes no files.
- Let the release workflow build an extension that is not a Rust crate.
- State in AGENTS.md that the Blood extension lives in this repository, and that it uses
  the Extism plug-in kit as a Git dependency. Blood has no registry for other packages.

Not in this change:

- Reading Blood code into Morphir IR.
- A release. The tag `extension/blood/v0.1.0` needs maintainer approval.
- YAML and document trees, and the Blood CLI.
- The move to each new Blood release. That is always a separate pull request.

## Capabilities

### New Capabilities

- `blood-extension`: the module that a Morphir host loads: its identity, protocol
  versions, input versions and behavior on a host.
- `blood-code-generation`: what the generated Blood code contains, what it computes, and
  what is refused.

### Modified Capabilities

- `extension-bundle-release`: the version of a release comes from the package of the
  extension, which can be a Rust crate or a Blood package.

## Tracking

Tracked by bead `morphir-k4gf` (label `repo:morphir-extensions`). On 2026-12-31 the
maintainer selected the purpose, generate types and functions, and approved this change.

## Impact

- New code: three packages in `bindings/blood/` (`morphir_sdk`, `morphir_blood_gen`,
  `morphir_blood_extension`) and the generated samples that the tests compare.
- New dependencies, in Blood only:
  [Eleven19/extism-blood-pdk](https://github.com/Eleven19/extism-blood-pdk) v0.3.1, which
  contains C code, and the official Blood package `decimal`.
- CI: new steps in the existing `Blood binding` job. No new job.
- Release: `.github/workflows/extension-release.yml`, its scripts and their tests.
- `morphir_ir` stays pure and gets no new dependency. The Rust extensions and their
  bundles do not change.
