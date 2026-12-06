#!/usr/bin/env bash
# The brand guard: this plugin's runtime code names no other product. Tests, fixtures, docs, scripts, CI, history,
# built output and the lockfile are not runtime code, so they are not read. The organisation's repository check
# excludes the same paths and runs this script from a job the `ci` job needs.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

found=0
while IFS= read -r -d '' path; do
  case "$path" in
    test/*|tests/*|fixtures/*|docs/*|scripts/*|.github/*|dist/*|build/*|site/*|coverage/*|node_modules/*) continue ;;
    CHANGELOG*|package-lock.json|npm-shrinkwrap.json|pnpm-lock.yaml|yarn.lock) continue ;;
  esac
  case "$path" in
    *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.json|*.yml|*.yaml|*.sh|*.html) ;;
    *) continue ;;
  esac
  if printf '%s\n' "$path" | grep -qiE '(^|/)(j[e]lly|t[o]qan|r[u]ne)([-_.]|$)'; then
    printf '%s: a product name in its path\n' "$path" >&2
    found=1
  fi
  if grep -nIiE '\b(j[e]lly|t[o]qan|r[u]ne)\b' "$path"; then
    printf '%s: a product name in its runtime code\n' "$path" >&2
    found=1
  fi
done < <(git ls-files -z)

exit "$found"
