# ACED — Agent Config Evaluation & Development

ACED is a plugin specialized in **agent configuration** — the skills, `AGENTS.md` sections, subagent definitions, and commands that shape how AI agents behave.

It applies spec-driven development to the agent configuration layer: author a frozen `.feature` suite (with inline `@rubric` scoring criteria), score agent behavior against it, catch regressions before they ship, and improve configurations until they pass.

## What it does

Agent configuration has the same failure modes as prompts: silent regressions, trigger mismatch, ambiguous rules, coverage gaps. Unlike code, there is no type-checker, linter, or test runner for it. ACED fills that gap.

Evaluation runs in layers:

| Layer | What it checks |
|---|---|
| **Structural** | Required fields and format (via `/cyber-agentkit:skill check`) |
| **Trigger** | Does the agent invoke this configuration at the right times? |
| **Behavior** | When invoked, does the agent follow the steps and rules? |
| **Quality** | Is the output actually good? |

## When ACED fits (and when it doesn't)

Not every agent configuration benefits from ACED. **Fit** = which of the four layers above carry
real signal. ACED classifies each subject **in explore** (before authoring an eval suite) and
records a `**Fit:**` line in its spec:

| Fit | The subject… | ACED does |
|---|---|---|
| **strong** | makes a genuine activation decision + non-deterministic judgment | full eval — trigger near-misses required |
| **partial** | mechanically executes a predetermined path (graded behavior, no activation choice) | behavior/quality evals; **no trigger near-miss** required |
| **wrong-squad** | is a deterministic script/engine (assertable output, not graded) | **recuses** — use an ordinary test harness (`node:test`), not ACED |

A second, independent axis — **`measured: worth | not-worth`** — says whether real headless runs
(the measured layer, `bench`) answer a question simulation cannot. It is opt-in, declared under
`bench:` in `eval.md`, and dollars never decide it.

Only the **Structural** layer signal on a subject means it is **wrong-squad** — `/cyber-agentkit:skill check`
already covers that. The classifier lives in `skills/aced-fit/` (model: the
spec's `design/fit.md`).

## Skills

| Skill | When to use |
|---|---|
| `init-aced` | Git-ignore ACED's run output; with SDD v1, also register ACED's roles |
| `add-scenario` | Add a new test case from a real failure or edge case |
| `run` | Score the frozen `.feature` suite against the current agent configuration |
| `compare` | Diff scores before/after an edit — regression gate |
| `bench` | Measure a change with real headless runs (the measured layer) — plan, price, and run only on an explicit yes |
| `enhance` | Diagnose failing cases and propose targeted edits |
| `report` | Project-wide health dashboard across all eval suites |

The skills need no other SDD plugin. The `run`/`compare`/`add-scenario`/`report` skills are thin reporting over the frozen `.feature` suite. No ACED skill writes a first suite: write `eval.md` and the `.feature` by hand (see Eval suite structure and `aced-builder-spec`, Suite form), or have SDD v1 write them.

## Agents

`aced-case-judge` scores cases for `run` and `compare`. The other three fill roles in SDD v1 (plugin `sdd`): v1's conductor dispatches them, and without v1 they do nothing.



| Agent | Role |
|---|---|
| `aced-scenario-writer` | spec-producer — writes the spec.md body and the `.feature` (boolean scenarios, inline `@rubric` for graded behavior, `@trigger` `Scenario Outline` for activation) |
| `aced-spec-validator` | spec-judge — judges the `.feature` against the agent-scenario criteria (incl. `@rubric` structure) |
| `aced-impl-judge` | impl-judge — **runs** the frozen `.feature` suite (reading each scenario's inline rubric) over N runs, collapses to a boolean per scenario |
| `aced-case-judge` | internal scorer for `aced-impl-judge` — scores one scenario on its inline rubric |

The impl-producer (building the agent config to pass the frozen suite — the verification is the frozen `.feature` itself, not a separate eval suite) is the `define-agent` / `enhance` skills or the SDD-default impl-producer (the conductor running `impl-producer-governance` via a spawned builder); ACED does not bind a solution-producer (SDD default).

## Workflow

Without SDD v1 the loop starts at a suite on disk: implement → `run`/`compare` → `enhance` → `add-scenario` → `report`. The steps below that name `sdd:` work only with v1.



```
sdd:start-mission → sdd:spec-gate (spec gate) → implement → run/compare → improve
                                                                   ↑
                                                             add (new cases)
                                                                   ↑
                                                             report (project-wide)
```

1. **`sdd:start-mission`** — the conductor resolves `aced-scenario-writer` to write the `.feature`; `aced-spec-validator` judges it at the spec gate.
2. **implement** — the impl-producer (`define-agent` / `enhance`) builds the agent config to pass the frozen `.feature`; `aced-impl-judge` (impl-judge) **runs** the suite, scoring each scenario via `aced-case-judge` against its inline rubric and writing results to the shared `.agents/aced/results/` directory, keyed by target.
3. **`compare`** — before committing an edit, diff the before/after scores. Warns on regressions.
4. **`enhance`** — reads failing scenarios, groups by failure pattern, proposes before/after diffs to the agent configuration. Automatically runs `compare` after edits.
5. **`add-scenario`** — adds scenarios from production failures, edge cases, or gaps. Appends to the frozen `.feature` (additive — self-clears).
6. **`report`** — scans all eval suites and prints a health dashboard (healthy / degraded / critical / trending-down).

## Eval suite structure

```
.agents/specs/aced/<category>/<suite-name>/
  eval.md                 # measurement policy: subject + eval.{layers, judge, trigger}
  <suite-name>.feature    # the frozen suite — the single eval source
                          #   boolean scenarios, @rubric (inline rubric) for graded behavior,
                          #   @trigger Scenario Outline (Examples of query/should_trigger)
```

Run output is **not** colocated with the spec: it is written under the shared
`.agents/aced/results/` directory (`<ISO8601>.json`, keyed by target). Keeping it out of the spec
node is what stops non-deterministic judge output from accumulating beside the frozen suite;
`init-aced` is responsible for git-ignoring that directory.

`eval.md` is the **measurement policy** — a two-level shape so other measurement kinds slot in as siblings of `eval:`:

```yaml
subject: plugins/aced/skills/define-skill/SKILL.md
eval:
  layers: [trigger, behavior]
  judge:
    model: claude-sonnet-4-6    # any vendor's model; another family than the simulator's avoids self-grading
    default_threshold: 4        # fallback; per-scenario threshold is inline in @rubric
  simulation:                   # optional: the model the judge's blind simulation runs under
    model: claude-opus-4-6      # undeclared: the model `run` itself runs under
  trigger:
    activation_threshold: 0.5
    runs: 3
bench:                          # optional: the measured layer (real headless runs)
  measured: worth               # worth | not-worth; absent bench: = not-worth
  suite: harbor.nightly         # task set at .agents/aced/bench/<suite>/
  why: <one line per fit criterion>
# future (own CRs): a model matrix over the runner family / telemetry (per-run capture)
```

### Who graded whom

Two models take part in every case: one simulates the agent following the configuration, and one
scores the transcript. A judge from the same family as the simulator shares its blind spots, so
`run` and `compare` record both (`simulating_model` beside `scoring_model`) and check whether one
vendor family did both, with `skills/run/scripts/model-family.mjs`:

- `same`: the report prints a warning and the record carries it. Scores and verdicts do not change.
- `different`: no warning.
- `unknown`: a model could not be named or its vendor read; the report says it cannot tell.

To have another family grade the work, set `eval.judge.model` to a model of that family (a GPT or
Gemini model while the simulation runs on Claude, for example) and dispatch the judge through a
route your harness offers to that vendor. When the run cannot dispatch under the declared model,
the report names the declared model and the one that ran. A fail verdict stands: no judging step
re-scores a failed case under another or stronger model
([decision 0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/)).

## References

ACED owns four agent-configuration authoring standards and ships them in `references/`, so any
skill can load one by name with the `reference` skill of `cyber-agentkit`:

| Name | Purpose |
| ---- | ------- |
| `skill-design` | SKILL.md authoring — agent-first structure, placement, patterns, progressive disclosure, deterministic extraction, script placement and bundling, how a skill loads a reference |
| `skill-repo-structure` | Skill library repo layout — archetypes, manifests, CI, discipline sections, contributor conventions |
| `agent-tool-output` | Output rules for scripts, hooks, and CLIs that agents invoke |
| `cli-resolution` | How a skill runs its own scripts and a CLI it does not compile in, through a forwarding script |

A skill loads them in one line, never by path:

```text
Load `skill-design` and `agent-tool-output` with the `reference` skill of `cyber-agentkit`.
```

A repository overrides one at `.agents/references/<name>.md` in its root. A skill may carry its own copy at
`references/<name>.default.md`; ACED's copies declare `extends: [default]`, so they build on that
copy instead of competing with it. `define-skill` carries copies of
`skill-design` and `agent-tool-output`, kept equal to the ones here by a smoke test.

Write these documents agent-first: dense must / should / do not rules, self-contained, external
URLs and the names of related references only in `## References`, and no rationale sections.
ADRs record why. `plugin-design`, `slash-invocation`, and `universal-plugin` are owned by the
`universal-plugin` package.

## Installation

```bash
npx skills add cyberuni/cyberplace --plugin aced
```

## Relationship to SDD

ACED does not need SDD to run. It is itself built with SDD v1: specs live in `.agents/specs/aced/<category>/<skill>/`. It uses the same `spec.md` + `.feature` format as the `sdd` plugin, with the eval suite (`eval.md` + `<skill>.feature`) colocated in the same node directory.
