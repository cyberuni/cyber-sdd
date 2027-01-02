# cyber-sdd

The second generation of Spec-Driven Development. The first is in [`plugins/sdd`](https://github.com/cyberuni/cyber-sdd/tree/main/plugins/sdd),
whose plugin is named `sdd`, so the two can coexist in one repository.

It has two sides, following the `cyber-asana` shape:

- **Plugin side** — `plugin.json` plus `skills/`, built for Claude Code, Codex, Cursor, and Copilot CLI
  ([which were tried](#harnesses)).
- **CLI side** — `cyber-sdd`, the deterministic engine the skills call into
  instead of re-deriving work in prose.

## Status

The CLI exposes `--version` and `--help`. The plugin's entry point is the `sdd` skill, `/cyber-sdd:sdd`: the Council
asks for a change in prose, and it runs the workflows that change needs, such as `implement-workflow`, from the spec to
the code. `help`, `check`, `status`, `save`, and `resume` are its only routed words; `check` runs the spec checks and `status`
shows where each feature stands.

- `spec-controller` writes and judges the spec: what a consumer of a capability is judged against.
- `code-controller` writes and judges the implementation: the code spec beside the code, its tests, and the code.
- `config-sdd` shows and changes the plugin's settings.
- `hone`, `steer`, and `init-sdd` are placeholders and are not built yet.

The controllers and the workflow are called by name, not by a user.

## Harnesses

Only Claude Code was tried. The builds for Codex, Cursor, and Copilot CLI pass `plugin build --check`, and none of
them has been installed or run.

Known to be missing on all three:

- **Dependencies are not installed.** None of the three reads a plugin's dependencies, so install
  `cyber-agentkit` and `repobuddy` yourself. SDD loads its settings with the first, and saves and resumes work
  through the second.
- **The instructions are written for Claude Code.** They write a call as `/cyber-sdd:sdd`, say to load a skill with
  the Skill tool, and name Sonnet as an example of a mid-tier model. Each harness has its own way to call a skill,
  and its own models.

Not known until they are tried:

- Whether the harness can start a subagent, and choose its model. The judges read your spec, tests, and code in a
  subagent that did not write them, and where one cannot start, it is not tested that SDD says so.
- Whether the harness keeps the three skills that are called by name only (`spec-controller`, `code-controller`,
  `implement-workflow`) out of what you can call.

## How tests are checked

SDD judges the tests of your criteria before they count, on every change that adds or changes a criterion or a test of one.

1. The builder completes the tests. It may write the code at the same time.
2. A judge that wrote neither tests nor code checks the tests against the criteria, without seeing the code. A mismatch goes back to the builder.
3. The judged tests are committed as the seal.
4. The gate script compares them with the seal. It does not pass while a sealed test has changed and not been judged and sealed again.
5. A test the builder finds wrong goes to a judge, and you hear how it ended.

It adds an agent run for the judge. It does not watch the test runner's configuration or a test helper outside the sealed files.


## TDD mode

TDD mode builds a change one criterion at a time: red, green, refactor.

- Ask for it in the request, such as `add token refresh, TDD`, or make it the project's default with `/config-sdd set mode tdd`. Without either, no cycle is forced.
- **Red:** all the criterion's tests are written and fail by an assertion or `not implemented`. A load, syntax, or import error is not red. A test whose behavior already holds cannot go red, and is listed.
- **Green:** the code changes until they pass, with the tests unchanged and every test passing.
- **Refactor:** the builder, as the Architect, improves what the change built, or records why nothing needs it.
- A script runs the tests and commits each step, and the gate replays every step. It reads vitest and node:test, and refuses another runner, jest included, at the start. A step commits code and tests only, and a new file only when told.

**Cost:** for each criterion, 3 commits, then at each gate a replay of every step. A step's criterion tests run at red and green, and your whole test script runs at green, and at refactor when the refactor changed something; each gate runs those again. The last gate ends the cycle, which adds no run. It is worth it where a test seen to fail before the code is worth that, such as logic with many edge cases, and not for wording or wiring.

**Merging:** the replay needs the step commits. A passing gate ends the cycle, and a squash merge then carries nothing to replay. A squash merge of a cycle not ended fails the gate. Saved work resumes where its last step was, as long as the branch keeps its commits. End a cycle before merging other work into the branch.
## Where a spec goes in a monorepo

The project spec lives in a `.agents/spec/` folder, and that folder's place is the only record of it. There is no
setting to keep in step.

- **Creating it.** SDD takes the project you name, matched against the workspace packages (`packages` in
  `pnpm-workspace.yaml`, else `workspaces` in the root `package.json`) and the projects that already have specs. When
  you name none, it takes the one you are in. It shows the folder, such as `packages/apex/.agents/spec/`, and writes
  nothing until you say yes. When it cannot tell which project, it asks. This holds for the project spec and for each
  new feature spec, and the folder is always in your current checkout.
- **Finding it.** SDD uses the project above the current folder, then the ones below it, and then searches the rest of
  the git repository. So with the spec in `packages/app/`, work started in `code/ts/` finds it. When it finds several
  and you are inside none of them, it lists them for you to name one.
- The search stays in the git repository. It skips `node_modules`, folders git ignores, and other checkouts.

To move a spec you already have, move its `.agents/spec/` folder and run `rules.mjs check-spec` there.

## Built with itself

This package's own specs are written, traced, and checked by the skills it ships: the specs in
[`.agents/spec`](.agents/spec/README.md), and a `<name>.spec.md` beside each piece of code. `pnpm verify` at the
repository root runs its checks on them. To change this package with this checkout's copy of the skills, start
Claude Code from the repository root with `claude --plugin-dir packages/cyber-sdd`.

## Development

```bash
pnpm --filter cyber-sdd build
pnpm --filter cyber-sdd test
pnpm --filter cyber-sdd typecheck
```
