// Runs the extension module in a small Extism host and writes the generated files.
// Usage: node session.mjs <module.wasm> <output folder> [<model.json>...]
// Without a model, it uses the samples.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [modulePath, outputFolder, ...models] = process.argv.slice(2);
const module = new WebAssembly.Module(readFileSync(modulePath));

const other = WebAssembly.Module.imports(module).filter((i) => i.module !== "extism:host/env" || i.kind !== "function");
assert.deepEqual(other, [], "the module may import only functions of extism:host/env");
assert(WebAssembly.Module.exports(module).some((e) => e.name === "handle" && e.kind === "function"), "no export `handle`");

/** One loaded plug-in with the part of the Extism kernel that the module uses. */
class Plugin {
  #memory = Buffer.alloc(1 << 16);
  #blocks = new Map();
  #next = 8;
  #vars = new Map();
  #input = 0;
  #output;
  #error;

  constructor() {
    const kernel = {
      alloc: (size) => BigInt(this.#alloc(Number(size))),
      free: () => {},
      length: (at) => BigInt(this.#blocks.get(Number(at)) ?? 0),
      load_u8: (at) => this.#memory.readUInt8(Number(at)),
      load_u64: (at) => this.#memory.readBigUInt64LE(Number(at)),
      store_u8: (at, value) => void this.#memory.writeUInt8(value & 0xff, Number(at)),
      store_u64: (at, value) => void this.#memory.writeBigUInt64LE(BigInt.asUintN(64, value), Number(at)),
      input_length: () => BigInt(this.#blocks.get(this.#input)),
      input_load_u8: (at) => this.#memory.readUInt8(this.#input + Number(at)),
      input_load_u64: (at) => this.#memory.readBigUInt64LE(this.#input + Number(at)),
      output_set: (at, size) => void (this.#output = Buffer.from(this.#memory.subarray(Number(at), Number(at + size)))),
      error_set: (at) => void (this.#error = at === 0n ? undefined : this.#text(at)),
      var_get: (key) => {
        const value = this.#vars.get(this.#text(key));
        return value ? BigInt(this.#put(value)) : 0n;
      },
      var_set: (key, at) => {
        if (at === 0n) this.#vars.delete(this.#text(key));
        else this.#vars.set(this.#text(key), Buffer.from(this.#block(at)));
      },
      config_get: () => 0n,
      get_log_level: () => 0x7fffffff,
    };
    const env = {};
    for (const { name } of WebAssembly.Module.imports(module)) {
      env[name] = kernel[name] ?? (() => { throw new Error(`the test kernel has no ${name}`); });
    }
    this.exports = new WebAssembly.Instance(module, { "extism:host/env": env }).exports;
    (this.exports._initialize ?? this.exports.__wasm_call_ctors)?.();
  }

  #alloc(size) {
    const at = this.#next;
    this.#next += Math.ceil((size + 1) / 8) * 8;
    if (this.#next > this.#memory.length) {
      this.#memory = Buffer.concat([this.#memory, Buffer.alloc(Math.max(this.#next, this.#memory.length))]);
    }
    this.#blocks.set(at, size);
    return at;
  }
  #put(bytes) {
    const at = this.#alloc(bytes.length);
    bytes.copy(this.#memory, at);
    return at;
  }
  #block(at) { return this.#memory.subarray(Number(at), Number(at) + this.#blocks.get(Number(at))); }
  #text(at) { return this.#block(at).toString("utf8"); }

  /** Sends text and gives the text of the answer. */
  send(text) {
    // The kernel memory lasts for one call. The variables stay.
    this.#blocks.clear();
    this.#next = 8;
    this.#output = this.#error = undefined;
    this.#input = this.#put(Buffer.from(text));
    const code = this.exports.handle();
    assert.equal(code, 0, `handle gave ${code}: ${this.#error}`);
    return this.#output.toString("utf8");
  }

  request(id, method, params = {}) { return this.#answer(id, JSON.stringify({ jsonrpc: "2.0", id, method, params })); }

  /** Sends the text of a model as it is: JavaScript would change its large numbers. */
  generate(id, ir) {
    const answer = this.#answer(id, `{"jsonrpc":"2.0","id":${id},"method":"morphir.backend.generate","params":{"ir":${ir},"target":"${target}","options":{}}}`);
    return answer.result;
  }

  #answer(id, text) {
    const answer = JSON.parse(this.send(text));
    assert.equal(answer.jsonrpc, "2.0");
    assert.equal(answer.id, id);
    return answer;
  }
}

const offer = { protocolVersions: ["0.1"], host: { name: "session.mjs", version: "1" } };
const options = {};
const target = "blood";
const plugin = new Plugin();

const claims = plugin.request("describe", "morphir.extension.describe", { protocolVersions: ["0.1"] }).result;
assert.equal(claims.extension.id, "morphir-blood");
assert.deepEqual(claims.capabilities.backend.targets, [target]);
assert.equal(plugin.request(1, "morphir.backend.generate").error.code, -32014, "generate before initialize");

const session = plugin.request(2, "morphir.initialize", offer).result;
assert.equal(session.protocolVersion, "0.1");
assert.deepEqual(session.extension, claims.extension);
assert.deepEqual(session.capabilities, claims.capabilities);

// A model with a problem does not end the session.
const failed = plugin.request(3, "morphir.backend.generate", { ir: { formatVersion: 7 }, target, options }).result;
assert.equal(failed.success, false);
assert.deepEqual(failed.artifacts, []);
assert.equal(failed.diagnostics[0].code, "unsupported_format_version_major");

// The library refuses a model with too many levels. The module must not stop.
const nested = (levels) => "[".repeat(levels) + "]".repeat(levels);
for (const levels of [1001, 9000]) {
  const text = `{"jsonrpc":"2.0","id":4,"method":"morphir.backend.generate","params":{"ir":${nested(levels)},"target":"blood"}}`;
  assert.equal(JSON.parse(plugin.send(text)).result.diagnostics[0].code, "nesting_too_deep", `${levels} levels`);
}
const tooDeep = JSON.parse(plugin.send(nested(20000)));
assert.equal(tooDeep.error.code, -32700);

if (models.length === 0) {
  for (const sample of ["customer", "schema", "pricing", "types", "values", "functions"]) {
    models.push(fileURLToPath(new URL(`../samples/${sample}/model.json`, import.meta.url)));
  }
}
for (const model of models) {
  // A sample has the name of its folder.
  const name = basename(model) === "model.json" ? basename(dirname(model)) : basename(model, ".json");
  const ir = readFileSync(model, "utf8");
  const first = plugin.generate(5, ir);
  assert.equal(first.success, true, JSON.stringify(first.diagnostics));
  assert.deepEqual(first.diagnostics, []);
  assert.deepEqual(plugin.generate(6, ir), first, "two runs are equal");
  for (const { path, content, binary } of first.artifacts) {
    assert.equal(binary, false);
    const file = join(outputFolder, name, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  console.log(`${name}: ${first.artifacts.length} files`);
}

assert.deepEqual(plugin.request(7, "morphir.shutdown").result, {});
assert.equal(plugin.request(8, "morphir.ping").error.code, -32014, "ping after shutdown");
assert.deepEqual(plugin.request(9, "morphir.exit").result, {});
console.log(`session on MEP 0.1: ok, module ${readFileSync(modulePath).length} bytes`);
