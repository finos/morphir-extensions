// Runs the WebAssembly module of `mise run blood:wasm`. Usage: node run.mjs <module.wasm>
import { readFileSync } from "node:fs";

const module = new WebAssembly.Module(readFileSync(process.argv[2]));
const imports = WebAssembly.Module.imports(module);
if (imports.length > 0) {
  console.error("The module must have no imports:", imports);
  process.exit(1);
}

const results = ["ok", "nesting_too_deep", "another result"];
const shapes = [
  "version 3 calls", "version 3 definitions", "version 4 definitions", "version 3 calls in a tree", "version 4 definitions in a tree",
  "version 3 calls in YAML", "version 4 definitions in YAML", "version 4 definitions in a YAML tree",
];
let failed = false;
const runs = [
  [1000, 0, 0], [1001, 0, 1], [1000, 1, 0], [1000, 2, 0], [1000, 3, 0], [1001, 3, 1], [998, 4, 0], [1002, 4, 1],
  [1000, 5, 0], [1001, 5, 1], [1000, 6, 0], [998, 7, 0], [1002, 7, 1],
];
for (const [levels, shape, expected] of runs) {
  // A new instance for each run: an instance is not usable after a trap.
  const { exports } = new WebAssembly.Instance(module);
  exports.__wasm_call_ctors?.();
  let found;
  try {
    found = results[exports.check_depth(levels, shape)];
  } catch (error) {
    found = `trap: ${error.message}`;
  }
  console.log(`${levels} levels, ${shapes[shape]}: ${found}`);
  failed ||= found !== results[expected];
}
process.exit(failed ? 1 : 0);
