---
metadata:
  ail: "0.1"
---

# AGENTS.md

- **scripts:** repository scripts are in `package.json` such as `test` and `verify`

## Commit Discipline

- **Unit of work:** one complete, reviewed, coherent, independently revertable change
- **Auto-commit rule:** commit a unit of work automatically

## System context

This repo is one package of [civitas](https://cyber-uni.github.io/civitas/), the system its sibling packages compose into. The [layer architecture](https://cyber-uni.github.io/civitas/layers/) and the [cross-package decisions](https://cyber-uni.github.io/decisions/) are recorded there; a decision inside this repo cites them rather than restating them.

- The process layer must not depend on the fleet. The fleet calls a sortie carried out by SDD an **SDD-mission**, to keep it apart from a fleet *mission*, which can span repositories; that naming is the fleet's, and nothing here needs to change for it.

## Use SDD here

<!-- ail depends: #validation-after-changes -->

SDD v2 (`packages/cyber-sdd`) is built with itself. Changing what it does starts from its spec, not its code:

- **Behavior changes** to SDD v2: run its `sdd` skill, which updates the spec, the code spec, the tests, and the code in that order. A change to wording, formatting, or tooling that no spec statement covers may be made directly.
- **Spec statements** are added, changed, and removed only with `node skills/spec-controller/scripts/rules.mjs` (run in `packages/cyber-sdd`; `code-controller` ships the same script), never by hand: it keeps the record files and `registry.json` in step.
- **Run this checkout's copy** of the skills, not the installed plugin, which lags behind. In a session started with `claude --plugin-dir packages/cyber-sdd`, invoke `/cyber-sdd:sdd`. In any other, or if you cannot tell, do not invoke it: open `packages/cyber-sdd/skills/sdd/SKILL.md` and carry it out from its first step, including the separate judge calls, not as background reading; open each skill it loads from `packages/cyber-sdd/skills/` the same way.
- **A defect found while using it** is a defect in SDD: fix it here, or file an issue. File one for `cyber-agentkit` in [its repository](https://github.com/cyber-uni/cyber-agentkit/issues).

`plugins/sdd`, `plugins/aced`, and `plugins/quill` still keep their specs in the first-generation form, under `.agents/specs/`.

## Architecture

This repo holds two generations of the SDD process plugin, and the two domain plugins that
implement the first generation's production-chain roles.

**Key directories:**

- `packages/cyber-sdd/` — SDD v2: the plugin, its CLI, and its own specs, in `.agents/spec/` (the project spec and its feature specs) and
  `<name>.spec.md` beside the code (code specs). Published as the `cyber-sdd` plugin
- `plugins/sdd/` — SDD v1, the first generation of the process: project specs, change requests, the mission loop, both gates. No longer published to npm; SDD v2 has the name `cyber-sdd`
- `plugins/aced/` — ACED, the agent-configuration domain plugin. Published as `cyber-aced`
- `plugins/quill/` — Quill, the documentation domain plugin. Published as `cyber-quill`
- `.agents/specs/{sdd,aced,quill}/` — each plugin's own project spec, `.feature` suites, and durable ledger
- `docs/adr/` — architecture decision records
- `.research/<topic>/` — background research dossiers (`topic` / `evidence` / `conclusion` / `changes`) linked from ADRs and governances; `conclusion.md` is the file other documents cite
- `apps/web/` — the Astro docs site published to GitHub Pages

**How the first-generation plugins relate:** SDD v1 defines the loop and the gates. ACED and Quill each register
a role-map entry so the conductor resolves their domain's spec-producer, spec-judge,
impl-producer, and impl-judge. A plugin never re-implements the loop.

## Validation After Changes

**Always run before committing or pushing:**

```bash
pnpm verify
```

CI runs `pnpm verify` on every PR.

## Adding a New Skill

Separate the two axes:

- **Placement** — which plugin the skill belongs to, decided by domain
- **Pattern** — process, tool-based, or standard

Create `plugins/<plugin>/skills/<skill-name>/SKILL.md`, or `packages/cyber-sdd/skills/<skill-name>/SKILL.md` for SDD v2:

```markdown
---
name: skill-name
description: "One sentence trigger description — WHAT it does, WHEN to invoke it, key situations it handles."
---

# Skill Title

...content...
```

For **name-only skills** (loaded **by name** by another skill, never matched to a user
situation), set the description to exactly `"By name only"` and nothing else. The minimal
description is the mechanism, not a label: the description is the only surface the model
matches against, so anything added to it is another handle for a spurious match. Identity —
what the skill is, who calls it, what it returns — goes in the body and README.

`user-invocable` is a **visibility** flag only: it controls whether a skill appears in the
user's command list and never determines how a skill is selected. A skill may legitimately
be `user-invocable: false` and still situationally triggered. See
[ADR-0031](docs/adr/0031-selection-is-not-visibility.md).

## Language

Write all content in en-US (American English spelling: "color", "organize", "behavior", etc.).
