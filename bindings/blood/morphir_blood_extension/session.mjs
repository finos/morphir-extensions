// Runs the extension module in a small Extism host, in one session for each protocol version and in one
// without an offer for model envelopes, and writes the generated files.
// Usage: node session.mjs <module.wasm> <output folder> [<model.json>...]
// Without a model, it uses the samples.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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

  /** Sends a model in an envelope, as MEP 0.2.0-draft.1 permits. */
  generateModel(id, ir, change = {}) {
    const input = tuple(irVersion(ir));
    const bytes = Buffer.from(ir);
    const payload = {
      codec: input.codec,
      layout: "single-document",
      decodedByteLength: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      content: bytes.toString("base64"),
      ...change,
    };
    const model = { envelopeVersion: input.envelopeVersion, modelId: "test", revision: "1", irVersion: input.irVersion, profile: input.profile, payload };
    return this.request(id, input.operation, { model, input, target, contextDigest: "1".repeat(64), options });
  }

  #answer(id, text) {
    const answer = JSON.parse(this.send(text));
    assert.equal(answer.jsonrpc, "2.0");
    assert.equal(answer.id, id);
    return answer;
  }
}

/** The transport tuple of this extension for one IR version. */
function tuple(irVersion) {
  return { operation: "morphir.backend.generateModel", profile: "morphir-ir", codec: "morphir-json", envelopeVersion: "0.1.0-draft.1", irVersion };
}
function irVersion(ir) { return `${JSON.parse(ir).formatVersion}.0.0`; }

const options = {};
const target = "blood";
const host = { name: "session.mjs", version: "1" };
// A host can also offer Ion, and higher limits than those of the extension.
const highest = 2 ** 31 - 1;
const modelTransport = {
  tuples: [{ ...tuple("4.0.0"), profile: "morphir-model", codec: "ion-binary" }, tuple("4.0.0"), tuple("3.0.0")],
  limits: { maxEncodedBytes: highest, maxDecodedBytes: highest, maxDepth: 128, maxNodes: highest },
};

if (models.length === 0) {
  for (const sample of ["customer", "schema", "pricing", "types", "values", "functions", "dates"]) {
    models.push(fileURLToPath(new URL(`../samples/${sample}/model.json`, import.meta.url)));
  }
}

const plain = runSession("0.1", { protocolVersions: ["0.1"], host });
const enveloped = runSession("0.2.0-draft.1", { protocolVersions: ["0.2.0-draft.1", "0.1"], host, modelTransport });
assert.deepEqual(enveloped, plain, "the two protocol versions give the same files");
// The .NET CLI starts with this offer when it has a document tree.
const noOffer = runSession("0.2.0-draft.1", { protocolVersions: ["0.2.0-draft.2", "0.2.0-draft.1"], host, modelAccess: {} });
assert.deepEqual(noOffer, plain, "a session without an offer for envelopes gives the same files");
for (const [name, result] of plain) {
  for (const { path, content, binary } of result.artifacts) {
    assert.equal(binary, false);
    const file = join(outputFolder, name, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  console.log(`${name}: ${result.artifacts.length} files`);
}
console.log(`sessions on MEP 0.1 and 0.2.0-draft.1: ok, module ${readFileSync(modulePath).length} bytes`);

/** Runs one session and gives the result for each model. */
function runSession(version, offer) {
  const plugin = new Plugin();
  const claims = plugin.request("describe", "morphir.extension.describe", { protocolVersions: [version] }).result;
  assert.deepEqual(claims, JSON.parse(readFileSync(new URL("claims/expected.json", import.meta.url), "utf8")));
  assert.equal(plugin.request(1, "morphir.backend.generate").error.code, -32014, "generate before initialize");

  const session = plugin.request(2, "morphir.initialize", offer).result;
  assert.equal(session.protocolVersion, version);
  assert.deepEqual(session.extension, claims.extension);
  const { modelTransport: claimed, ...others } = claims.capabilities;
  const { modelTransport: agreed, ...agreedOthers } = session.capabilities;
  assert.deepEqual(agreedOthers, others);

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

  const small = '{"formatVersion":4,"distribution":{"Library":{"packageName":"a","dependencies":{},"def":{"modules":{}}}}}';
  if (!offer.modelTransport) {
    assert.equal(agreed, undefined);
    assert.equal(plugin.generateModel(4, small).error.code, -32013, "a session without an offer has no envelopes");
  } else {
    assert.deepEqual(agreed, { tuples: [tuple("4.0.0"), tuple("3.0.0")], limits: { ...claimed.limits, maxDepth: 128 }, guarantees: [] });
    // A damaged envelope gives an error and no files.
    for (const [change, code] of [[{ sha256: "0".repeat(64) }, "digest_mismatch"], [{ content: "AAAA" }, "length_mismatch"]]) {
      const answer = plugin.generateModel(4, small, change);
      assert.equal(answer.result, undefined);
      assert.deepEqual(answer.error, { code: -32602, message: `model admission refused: ${code}` });
    }
    assert.match(plugin.generateModel(4, `{"formatVersion":4,"x":${nested(200)}}`).error.message, /depth_limit$/);
    assert.equal(plugin.generateModel(4, small).result.success, true);
  }

  const results = models.map((model) => {
    // A sample has the name of its folder.
    const name = basename(model) === "model.json" ? basename(dirname(model)) : basename(model, ".json");
    const ir = readFileSync(model, "utf8");
    const result = plugin.generate(5, ir);
    assert.equal(result.success, true, JSON.stringify(result.diagnostics));
    assert.deepEqual(result.diagnostics, []);
    assert.deepEqual(plugin.generate(6, ir), result, "two runs are equal");
    if (agreed) assert.deepEqual(plugin.generateModel(6, ir).result, result, "an envelope gives the same files");
    return [name, result];
  });

  assert.deepEqual(plugin.request(7, "morphir.shutdown").result, {});
  assert.equal(plugin.request(8, "morphir.ping").error.code, -32014, "ping after shutdown");
  assert.deepEqual(plugin.request(9, "morphir.exit").result, {});
  return results;
}
