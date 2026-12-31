# Builds and runs the Blood extension. Source this file after `_wasm.sh`; do not run it.
# EXTENSION_GUEST_DIR selects a module that is already built, for example a downloaded workflow
# artifact. Then `build_extension` builds nothing.
module="${EXTENSION_GUEST_DIR:-$out}/morphir-blood-extension.wasm"

build_extension() {
    if [ -n "${EXTENSION_GUEST_DIR:-}" ]; then return; fi
    blood build morphir_blood_extension --target wasm32-unknown-unknown --emit cdylib \
        --wasm-stack-size "$stack" -o "$module"
}

# Checks each generated workspace in a folder. The output must be correct as it is: the lock step
# and the check must not change a file.
check_output() {
    local workspace
    for workspace in "$1"/*; do
        rm -rf "$workspace.before"
        cp -R "$workspace" "$workspace.before"
        (cd "$workspace" && blood pkg lock && blood check)
        diff -r -x package.lock -x .blood "$workspace.before" "$workspace"
    done
}
