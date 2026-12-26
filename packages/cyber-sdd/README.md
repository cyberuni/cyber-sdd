# cyber-sdd-2

The next generation of Spec-Driven Development, built iteratively alongside the
shipped `cyber-sdd` plugin so the two can coexist in one repository.

It has two sides, following the `cyber-asana` shape:

- **Plugin side** — `plugin.json` plus `skills/`, loaded by Claude Code, Cursor,
  Codex, and Copilot CLI.
- **CLI side** — `cyber-sdd-2`, the deterministic engine the skills call into
  instead of re-deriving work in prose.

## Status

The CLI exposes `--version` and `--help`. The plugin's entry point is the `sdd` skill, `/sdd:sdd`: the Council
asks for a change in prose, and it runs the workflows that change needs, such as `implement-workflow`, from the spec to
the code. `help`, `check`, `status`, `save`, and `resume` are its only routed words; `check` runs the spec checks and `status`
shows where each feature stands.

- `spec-controller` writes and judges the project spec: what a consumer of a capability is judged against.
- `code-controller` writes and judges the implementation: the code spec beside the code, its tests, and the code.
- `config-sdd` shows and changes the plugin's settings.
- `hone`, `steer`, and `init-sdd` are placeholders and are not built yet.

The controllers and the workflow are called by name, not by a user.

## How tests are checked

SDD judges the tests of your criteria before they count, on every change that adds or changes a criterion or a test of one.

1. The builder completes the tests. It may write the code at the same time.
2. A judge that wrote neither tests nor code checks the tests against the criteria, without seeing the code. A mismatch goes back to the builder.
3. The judged tests are committed as the seal.
4. The gate script compares them with the seal. It does not pass while a sealed test has changed and not been judged and sealed again.
5. A test the builder finds wrong goes to a judge, and you hear how it ended.

It adds an agent run for the judge. It does not watch the test runner's configuration or a test helper outside the sealed files.

## Built with itself

This package's own specs are written, traced, and checked by the skills it ships: the project specs in
[`.agents/spec`](.agents/spec/README.md), and a `<name>.spec.md` beside each piece of code. `pnpm verify` at the
repository root runs its checks on them. To change this package with this checkout's copy of the skills, start
Claude Code from the repository root with `claude --plugin-dir packages/cyber-sdd`.

## Development

```bash
pnpm --filter cyber-sdd-2 build
pnpm --filter cyber-sdd-2 test
pnpm --filter cyber-sdd-2 typecheck
```
