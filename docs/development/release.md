# Release

A release is an annotated tag `v<version>` on a `master` commit whose CI passed. Only the owner decides a release; an
agent never pushes a tag on its own.

## Cut a release

The maintainer runs:

```sh
npx plugin-kit release 0.0.0
```

The command requires `package.json` and `CHANGELOG.md` to be ready, runs the checks and creates the annotated tag.
`package.json` and the tag must name the same version.

## What CI publishes

The `release` workflow runs on the tag, checks the version, packs the release files and creates the GitHub Release with:

- the npm tarball;
- `conformance.json`, from `npx plugin-kit check --json`;
- `SHA256SUMS`, over the tarball and the conformance report, each named by its bare file name so
  `sha256sum -c SHA256SUMS` passes in the download folder.

There is no npm publish. A consumer installs the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v<version>
```

## Before a release

- `npm run check` is green on `master`.
- `CHANGELOG.md` names the change.
- The docs build with `mkdocs build --strict`.
