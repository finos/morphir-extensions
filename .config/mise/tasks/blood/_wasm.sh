# Finds the WebAssembly tools for the Blood tasks. Source this file after `_env.sh`; do not run it.
# Blood needs clang and wasm-ld of the same LLVM major version. Set BLOOD_CC and BLOOD_WASM_LD,
# or install them: `brew install llvm@22 lld@22`, or `apt-get install clang-18 lld-18`.
if [ -z "${BLOOD_CC:-}" ] && [ -z "${BLOOD_WASM_LD:-}" ]; then
    for v in 23 22 21 20 19 18; do
        for pair in "clang-$v wasm-ld-$v" "/opt/homebrew/opt/llvm@$v/bin/clang /opt/homebrew/opt/lld@$v/bin/wasm-ld"; do
            read -r cc ld <<<"$pair"
            if command -v "$cc" >/dev/null 2>&1 && command -v "$ld" >/dev/null 2>&1; then
                BLOOD_CC="$(command -v "$cc")"
                BLOOD_WASM_LD="$(command -v "$ld")"
                export BLOOD_CC BLOOD_WASM_LD
                break 2
            fi
        done
    done
fi
if [ -z "${BLOOD_CC:-}" ] || [ -z "${BLOOD_WASM_LD:-}" ]; then
    echo "clang and wasm-ld of the same LLVM version are necessary. See .config/mise/tasks/blood/_wasm.sh." >&2
    exit 1
fi
echo "clang: $BLOOD_CC, wasm-ld: $BLOOD_WASM_LD"
out="$(git rev-parse --show-toplevel)/.morphir/out/blood"
mkdir -p "$out"
# 8 MiB is sufficient for a model with the depth limit of the library, 1,000 levels.
stack="${WASM_STACK_SIZE:-8388608}"
