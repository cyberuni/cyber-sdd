# Contributing

Guide for developing the plugins in this repository. AI coding assistants should also read [AGENTS.md](AGENTS.md).

## Setup

```sh
pnpm install
```

Node 22.11+ and pnpm 12 — both pinned in `mise.toml` and `.node-version`.

## Build and test

```sh
pnpm verify              # lint + build + typecheck + test + knip — what CI runs
pnpm test                # tests only
pnpm --filter cyber-sdd dev --help        # run the SDD v2 CLI from source
pnpm --filter cyber-sdd build:skills      # recompile the skill scripts after editing src/
```

## Working on SDD v2

SDD v2 is changed with SDD v2. Load this checkout's copy instead of the installed plugin:

```sh
claude --plugin-dir packages/cyber-sdd
```

Then ask for the change with `/cyber-sdd:sdd`. [AGENTS.md](AGENTS.md#use-sdd-here) says which changes need it.

## Docs site

The site is Astro + Starlight in `apps/web`, deployed to GitHub Pages by
`.github/workflows/deploy-docs.yml` on any push to `main` that touches `apps/web/**`.

```sh
pnpm web dev       # local dev server
pnpm web build     # production build
```

Pages live in `apps/web/src/content/docs/`.

## Releasing

Changesets drives versions and the changelog; publishing is secretless (npm trusted
publishing over OIDC).

```sh
pnpm changeset     # describe the change and its bump level
```

Merging to `main` opens a version PR; merging *that* publishes. `pnpm run version` runs
`changeset version`, then `turbo run version`. Each plugin with a canonical `plugin.json`
owns a `version` script: `universal-plugin plugin version --from-package`. Turbo runs every
package that has one, including `cyber-quill`. `scripts/sync-plugin-versions.mjs` then copies
the package version into any manifest the stamp did not write.

## Commits

Conventional Commits, enforced by commitlint on `commit-msg`. The `pre-commit` hook runs
`biome check` and the test suite, so a red tree cannot be committed.

## Releasing

`cyber-sdd` (SDD v2, `packages/cyber-sdd`) and `cyber-aced` publish from this repo and carry their release history
(`cyber-sdd@*` and `cyber-aced@*` tags; the `cyber-sdd` releases up to 0.8.1 are SDD v1's). SDD v1
(`plugins/sdd`, package `cyber-sdd-v1`) is private and no longer publishes. v1's `sdd-check-specs` bin points at the compiled
`skills/check-project-specs/scripts/check-project-specs.mjs`: `universal-plugin plugin build`
compiles every engine from `plugins/sdd/src/` into one committed, self-contained `.mjs` script
under `skills/<skill>/scripts/` (no runtime dependencies, Node 22.11 or later), so the package has
no `dist/` and no separate bin build. `pnpm check:plugins` runs `universal-plugin plugin build
--check` (the package script `check:scripts`) and fails while a compiled script is stale. A test
packs the package and runs the bin from a `node_modules` install (`check-specs-bin`). `cyber-aced`
still ships `aced-bench` compiled to `dist/` with tsdown (Node does not strip types under
`node_modules`); `pnpm build` produces it, and `bench-bin` runs it the same way.

The plugins install a second way: as their tracked files, with no `node_modules`. A skill script
that imports a package cannot resolve it there, so the build inlines gherkin-cli into every
v1 engine that uses it, from one committed bundle (`plugins/sdd/src/vendor/gherkin-cli.mjs`).
After bumping the gherkin-cli pin, run `pnpm --filter cyber-sdd-v1 build:vendor`, rebuild the plugin,
and commit the result; `check-suite-installed` fails until you do.

`cyber-quill` is staged but **not yet published**. Its package metadata is complete — name,
license, `files`, `repository` — and it is held at `"private": true` so a push to `main`
cannot publish it by accident. To cut its first release, drop `"private": true` from its
`package.json`, add a changeset, and merge the release PR.
