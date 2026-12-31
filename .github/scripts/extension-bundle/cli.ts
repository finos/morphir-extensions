// Command line for the release workflow and the rust:bundle task.
//
//   bun cli.ts select <tag>
//       Check a release tag against rust/extensions.toml,
//       bindings/blood/extensions.toml and the version of the extension.
//       Prints short-id, version, language, crate or package, extension-id,
//       module and checks as key=value lines (for $GITHUB_OUTPUT).
//   bun cli.ts list [rust|blood]
//       Print the short id of each extension, one per line.
//   bun cli.ts info <short-id>
//       Print the same lines for one extension, without a tag.
//   bun cli.ts bundle <short-id> --wasm <file> --claims <file> --out <dir> --git-commit <sha>
//       Check the claims and write the four bundle files.

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  type Extension,
  findExtension,
  folder,
  joinExtensions,
  language,
  parseTag,
  readBytes,
  readExtensions,
  versionFile,
  versionIn,
  writeBundle,
} from "./bundle.ts";

const root = resolve(import.meta.dir, "../../..");

function flag(args: string[], name: string): string {
  const at = args.indexOf(`--${name}`);
  const value = at >= 0 ? args[at + 1] : undefined;
  if (!value) throw new Error(`--${name} is required`);
  return value;
}

function read(path: string): string {
  return readFileSync(join(root, path), "utf8");
}

function extensions(): Extension[] {
  return joinExtensions(
    readExtensions(read("rust/extensions.toml")),
    readExtensions(read("bindings/blood/extensions.toml"), "package"),
  );
}

function versionOf(extension: Extension): string {
  return versionIn(extension, read(versionFile(extension)));
}

function print(shortId: string, version: string): void {
  const extension = findExtension(extensions(), shortId);
  const lines = {
    "short-id": shortId,
    version,
    language: language(extension),
    ...(extension.crate === undefined ? { package: extension.package } : { crate: extension.crate }),
    "extension-id": extension.extensionId,
    module: extension.module,
    checks: extension.checks.join(" "),
  };
  for (const [key, value] of Object.entries(lines)) console.log(`${key}=${value}`);
}

function select(tag: string): void {
  const { shortId, version } = parseTag(tag);
  const extension = findExtension(extensions(), shortId);
  const found = versionOf(extension);
  if (found !== version) {
    throw new Error(`tag ${tag} has version ${version}, but the version in ${versionFile(extension)} is ${found}`);
  }
  print(shortId, version);
}

function info(shortId: string): void {
  print(shortId, versionOf(findExtension(extensions(), shortId)));
}

function bundle(args: string[]): void {
  const [shortId] = args;
  if (!shortId || shortId.startsWith("--")) throw new Error("the short id is required");
  const extension = findExtension(extensions(), shortId);
  const out = resolve(flag(args, "out"));
  const files = writeBundle(out, {
    extension,
    version: versionOf(extension),
    gitCommit: flag(args, "git-commit"),
    wasm: readBytes(resolve(flag(args, "wasm"))),
    claims: JSON.parse(readFileSync(resolve(flag(args, "claims")), "utf8")),
    expectedClaims: JSON.parse(read(`${folder(extension)}/claims/expected.json`)),
  });
  console.log(`bundle ${extension.extensionId} in ${out}:`);
  for (const file of files) console.log(`  ${file}`);
}

try {
  const [command, ...args] = process.argv.slice(2);
  if (command === "select" && args.length === 1) select(args[0]);
  else if (command === "info" && args.length === 1) info(args[0]);
  else if (command === "list" && (args.length === 0 || args[0] === "rust" || args[0] === "blood")) {
    for (const extension of extensions()) {
      if (args.length === 0 || language(extension) === args[0]) console.log(extension.shortId);
    }
  }
  else if (command === "bundle") bundle(args);
  else throw new Error("usage: cli.ts select <tag> | cli.ts list [rust|blood] | cli.ts info <short-id> | cli.ts bundle <short-id> --wasm --claims --out --git-commit");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
