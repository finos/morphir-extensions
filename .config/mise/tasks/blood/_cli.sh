# Builds and runs the Blood CLI. Source this file after `_env.sh`; do not run it.
cli_out="$(git rev-parse --show-toplevel)/.morphir/out/blood/cli"
cli="$cli_out/morphir-blood"

build_cli() {
    mkdir -p "$cli_out"
    blood build morphir_cli.main -o "$cli"
}

# The settings of the person who runs the task must not change the result, and the lock of an installation must not go to
# the home of this person. These two directories have no configuration file.
isolate_configuration() {
    local name
    for name in $(compgen -e MORPHIR_ || true); do unset "$name"; done
    export MORPHIR_HOME="$cli_out/home" XDG_CONFIG_HOME="$cli_out/config"
    mkdir -p "$MORPHIR_HOME" "$XDG_CONFIG_HOME"
}

# Checks that the program ends with an exit code. Use it only for a command that must fail.
expect_exit() {
    local want="$1" found=0
    shift
    "$cli" "$@" >/dev/null 2>&1 || found=$?
    if [ "$found" != "$want" ]; then
        echo "morphir-blood $*: expected the exit code $want, found $found" >&2
        exit 1
    fi
}

# Checks that two files have the same JSON. The order of the members has no meaning, and a tree
# sorts the modules.
same_model() {
    node -e '
        const { readFileSync } = require("node:fs");
        const [a, b] = process.argv.slice(1).map((path) => JSON.parse(readFileSync(path, "utf8")));
        require("node:assert").deepStrictEqual(a, b);
    ' "$1" "$2"
}

# Checks that `generate` with these arguments reports an installation with no written and no removed file.
installs_nothing() {
    "$cli" generate "$@" 2>&1 | grep -q '^Installed in .*: 0 written, [0-9]* unchanged, 0 removed$' || {
        echo "morphir-blood generate $*: the second installation changed files" >&2
        exit 1
    }
}

# Takes a model through the formats and the layouts, and checks that it stays the same. The files go to the
# directory $2, which must not have files.
round_trip() {
    local model="$1" to="$2" format tree
    "$cli" validate "$model"
    "$cli" migrate "$model" --output "$to/file.json"
    "$cli" migrate "$model" --output "$to/file.yaml"
    "$cli" validate "$to/file.yaml"
    "$cli" migrate "$to/file.yaml" --output "$to/from-yaml.json"
    cmp "$to/file.json" "$to/from-yaml.json"
    for format in json yaml; do
        tree="$to/$format.morphir-dist"
        "$cli" migrate "$model" --output "$tree" --output-format "$format"
        has_format "$tree" "$format"
        "$cli" validate "$tree"
        "$cli" migrate "$tree" --output "$to/back-$format.json"
        same_model "$to/file.json" "$to/back-$format.json"
        # The same tree again. Now nothing can change.
        "$cli" migrate "$to/back-$format.json" --output "$tree" --output-format "$format" --replace
        "$cli" migrate "$tree" --json >"$to/again.json"
        cmp "$to/back-$format.json" "$to/again.json"
    done
    cmp "$to/back-json.json" "$to/back-yaml.json"
}

# Checks that each file of a tree has the extension of its format.
has_format() {
    local other
    test -f "$1/manifest.$2"
    other="$(find "$1" -type f ! -name "*.$2")"
    if [ -n "$other" ]; then
        echo "The tree $1 has files that are not $2: $other" >&2
        exit 1
    fi
}

# Checks that the files of `round_trip` in the directory $1 give the same Blood code as the directory $2.
same_code() {
    local to="$1" want="$2" input
    for input in file.yaml json.morphir-dist yaml.morphir-dist; do
        "$cli" generate "$to/$input" --out-dir "$to/code-of-$input"
        diff -r "$want" "$to/code-of-$input/generate/blood.dest"
    done
}
