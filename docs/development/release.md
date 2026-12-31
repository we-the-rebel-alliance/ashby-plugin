# Release

An annotated tag `v<version>` on a green commit of `master` starts `release.yml`.

## Cut a release

Run:

```sh
npx plugin-kit check
git tag -a v0.0.13 -m "v0.0.13"
git push origin v0.0.13
```

`package.json` and `CHANGELOG.md` have to be ready. `package.json` and the tag must name the same version.

## What CI publishes

`.github/workflows/release.yml` calls the organisation's reusable plugin release, pinned to a commit, on a `v*` tag.
The reusable workflow checks that the tag is on `master` and names the package's version, packs the committed `dist/`
with no rebuild, writes `conformance.json`, and creates a non-draft GitHub Release with:

- the npm tarball;
- `conformance.json`, from `npx plugin-kit check --json`;
- `SHA256SUMS`, over the tarball and the conformance report, each named by its bare file name so
  `sha256sum -c SHA256SUMS` passes in the download folder.

The workflow verifies the files against `SHA256SUMS` before it publishes. There is no npm publish and no signing key in
this repository. A consumer installs the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.13
```

## Before a release

- `npm run check` is green on `master`.
- The release-path mapping and synthetic effect counts in [Testing and checks](testing.md) match the tested current
  line; the archived v0.0.12 entry is unchanged.
- `CHANGELOG.md` names the change.
- The docs build with `mkdocs build --strict`.
