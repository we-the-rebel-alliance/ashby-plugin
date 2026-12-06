#!/usr/bin/env bash
# The brand guard: this plugin's runtime code names no other product. Tests, fixtures, docs, scripts, CI, history,
# built output and the lockfile are not runtime code, so they are not read. The organisation's repository check
# excludes the same paths and runs this script from a job the `ci` job needs.
#
# The names are assembled so this file does not spell them. The first two match anywhere, including an underscored or
# joined identifier. The four-letter compact client name matches only at a non-alphanumeric edge, with an optional
# plural, so `prune` and `runestone` pass while `work_rune` and `runes` fail.
set -euo pipefail

brand_a='j'"el""ly"
brand_b='t'"oq""an"
brand_c='r'"u""ne"
TEXT_PATTERN="(${brand_a}|${brand_b}|(^|[^[:alnum:]])${brand_c}s?([^[:alnum:]]|$))"
PATH_PATTERN="$TEXT_PATTERN"

# Directories and history that are not runtime code. A lockfile keeps the names it shipped under, and a changelog keeps
# its history. Binary media is not read as text.
skip_path() {
  case "$1" in
    test/*|tests/*|fixtures/*|docs/*|scripts/*|.github/*|dist/*|build/*|site/*|coverage/*|node_modules/*|.venv/*|vendor/*|references/*|evals/*|bench/*) return 0 ;;
    CHANGELOG*|package-lock.json|npm-shrinkwrap.json|pnpm-lock.yaml|yarn.lock) return 0 ;;
    *.png|*.jpg|*.jpeg|*.gif|*.webp|*.ico|*.woff2|*.woff|*.ttf|*.otf|*.zip|*.gz|*.tgz) return 0 ;;
  esac
  return 1
}

# Every path git would see: tracked and untracked but not ignored. A file with a NUL byte is read with `grep -a`.
scan_tree() {
  local root="$1" found=0 path
  while IFS= read -r -d '' path; do
    if skip_path "$path"; then continue; fi
    if printf '%s\n' "$path" | grep -qiE -- "$PATH_PATTERN"; then
      printf '%s: a product name in its path\n' "$path" >&2
      found=1
    fi
    if grep -aqiE -- "$TEXT_PATTERN" "$root/$path"; then
      printf '%s: a product name in its runtime code\n' "$path" >&2
      found=1
    fi
  done < <(git -C "$root" ls-files -z --cached --others --exclude-standard)
  return "$found"
}

# One self-test tree: a clean file with ordinary words, then the planted text or path the guard must catch.
self_case() {
  local expected="$1" label="$2" setup="$3" dir status=0
  dir="$(mktemp -d "$self_test_root/case.XXXXXX")"
  git -C "$dir" init -q
  "$setup" "$dir"
  scan_tree "$dir" >/dev/null 2>&1 || status=$?
  case "$expected:$status" in
    pass:0|fail:1) return 0 ;;
    *)
      printf 'brand-guard: self-test %s expected %s, got status %s\n' "$label" "$expected" "$status" >&2
      return 1
      ;;
  esac
}

clean_tree() {
  mkdir -p "$1/src"
  printf 'const word = "prune runestone ordinary"\n' > "$1/src/prune.ts"
  printf 'name = "ordinary"\n' > "$1/src/clean.toml"
  printf 'select 1;\n' > "$1/src/clean.sql"
  printf 'ordinary\n' > "$1/src/noext"
}

plant_text_a() { clean_tree "$1"; printf 'const name = "%s_ops"\n' "$brand_a" > "$1/src/app.ts"; }
plant_text_b() { clean_tree "$1"; printf 'const name = "%s_BRAND"\n' "$brand_b" > "$1/src/app.ts"; }
plant_text_c() { clean_tree "$1"; printf 'const name = "work_%s"\n' "$brand_c" > "$1/src/app.ts"; }
plant_nul() { clean_tree "$1"; printf '%sClient\000\n' "$brand_b" > "$1/src/nul.ts"; }
plant_path_a() { clean_tree "$1"; printf 'ordinary\n' > "$1/src/my${brand_a}.ts"; }
plant_path_b() { clean_tree "$1"; mkdir -p "$1/src/$brand_b"; printf 'ordinary\n' > "$1/src/$brand_b/foo.ts"; }
plant_path_c() { clean_tree "$1"; mkdir -p "$1/src/work_${brand_c}"; printf 'ordinary\n' > "$1/src/work_${brand_c}/foo.ts"; }

self_test() {
  self_test_root="$(mktemp -d)"
  trap 'rm -rf "$self_test_root"' EXIT
  self_case pass "a clean file and ordinary words" clean_tree
  self_case fail "an underscored first name" plant_text_a
  self_case fail "a joined second name" plant_text_b
  self_case fail "an underscored compact client name" plant_text_c
  self_case fail "a NUL-padded second name" plant_nul
  self_case fail "a first name in a file name" plant_path_a
  self_case fail "a second name in a directory" plant_path_b
  self_case fail "a compact client name in a directory" plant_path_c
  printf 'brand-guard: self-test ok\n'
}

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ "${1:-}" = "--self-test" ]; then
  self_test
  exit 0
fi
cd "$root"
scan_tree "$root"
