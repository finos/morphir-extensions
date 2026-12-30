# Shared setup for the Blood tasks. Source this file; do not run it.
set -eu
cd "$(git rev-parse --show-toplevel)/bindings/blood"
if ! command -v blood >/dev/null 2>&1 || ! blood --version >/dev/null 2>&1; then
    echo "Blood is not available. Use MISE_ENV=blood, for example: MISE_ENV=blood mise run blood:check" >&2
    exit 1
fi
