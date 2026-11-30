---
name: compare
description: Compares two versions of an agent configuration to detect regressions or confirm improvements before committing a change.
---

# ACED Compare

Run the frozen `.feature` suite against two versions of a target agent configuration and diff the results.

## Identify the two versions

Default: current working tree vs. previous git revision.

```bash
git show HEAD:<relative-path-to-agent-config> > /tmp/aced-compare-before.md
```

The user may also provide:
- Two explicit file paths
- A git ref (branch, commit SHA, tag) for the "before" version

Read both versions in full before proceeding. **If the "before" version cannot be read (an unresolvable git ref or a missing path), report that the version cannot be resolved and stop — score neither side.**

## Run evals on both versions

For each version, run every scenario in the node's frozen `<node>.feature` in the project spec through `aced-case-judge` (same process as `run`) — passing the `.feature` path and the scenario name, never the scenario body. The judge blinds its own simulating context; handing it the `Then` or the rubric would defeat that.

Label results as **before** and **after**.

Do not write to `results/` during compare — this is a diff operation, not a recorded run. Only write if the user explicitly asks to record.

When you do write one, the record carries `scoring_model` on the same terms `run`'s does: the model
you dispatched `aced-case-judge` under, or `unknown` when you cannot name it. One value covers the
whole comparison — a diff scores both sides in a single invocation, so one model scored both — and
`unknown` is a recorded value, never an omitted field.

**Name the simulating model as `run` does**: pass the judge `SIMULATE_UNDER` — `eval.simulation.model`, <!-- field-mandate-ignore: SIMULATE_UNDER is aced-case-judge's input, declared in run's context block -->
else the model you run under — the same for both sides. That model is the comparison's
`simulating_model`, or `unknown` when you could name neither. A fail stands: never re-score a case
under another or stronger model (cyber-civitas decision 0013).

**Check the family on every comparison, recorded or not.** With `run`'s engine — `<aced-skills>` is
the directory containing this skill, so it resolves as the sibling `run`:

```bash
node "<aced-skills>/run/scripts/model-family.mjs" --simulating <simulating_model> --scoring <scoring_model>
```

Pass the model the judge actually ran under as `--scoring`. Print its `warnings` in the report. When you write a record, carry `simulating_model`,
`family_check`, and `warnings` on `run`'s terms.

**Refusals are loud, as in `run`.** A judge `BLOCKER` that names no route to the simulating model <!-- field-mandate-ignore: BLOCKER is aced-case-judge's output, which this skill reads -->
leaves that case unmeasured on its side, and the report names the refused simulating model. A
declared `judge.model` you could not dispatch under is named in the report beside the model that
ran: `Judge model: declared <declared>, ran <model that ran>`.

## Compute the diff

For each scenario, record:
- Before and after **per dimension** (`score`/`max`), plus each side's total against the same maximum
- Before pass/fail, after pass/fail
- Change type: `improved` | `regressed` | `unchanged` | `now-passing` | `now-failing`

Both sides are scored against the **same frozen scenario**, so their maxima match and their totals
are comparable to each other. Totals are **not** comparable across different scenarios — maxima
differ per scenario, so never average raw totals into a headline number. Aggregate instead:
- Net pass rate delta (e.g., +3 scenarios passing)
- Count by change type
- The per-dimension deltas, which are what say *where* the change landed

A dimension delta is the useful signal: a total that holds steady while one dimension drops and
another rises is a real change the total hides.

## Report

```
ACED Compare — <name>
──────────────────────────────
Before: 18/22 passing (82%)
After:  21/22 passing (95%)

Net change: +3 passing
Models:     simulated by <simulating_model>, scored by <scoring_model>
⚠ <each warning, when the family check is same or unknown>

IMPROVED (now passing, or a dimension gained):
  ✓ no trigger for an audit request   invoked no → yes (expected yes)   now passing
  ✓ stages only related files         3/5 → 4/5  correctness 2/3 → 3/3   now passing
  ✓ red tests block the commit        3/5 → 5/5  correctness 1/3 → 3/3, completeness 2/2 → 2/2  now passing

REGRESSED (now failing, or a dimension lost):
  none

UNCHANGED: 18 scenarios
```

## Regression gate

If any scenario regressed (a dimension dropped, the total dropped, or it flipped from pass to fail), warn explicitly:

```
⚠ REGRESSION DETECTED
  ✗ trigger on skill creation  invoked no → yes (expected no)  (was passing, now failing)

Do not commit this change until the regression is resolved.
Run improve to address it, or revert and try a different edit.
```

If no regressions and net improvement: confirm the change is safe to commit.

## Done when

- **C1.** The report shows the passing count and percentage before and after, the net change, and lists of improved, regressed, and unchanged scenarios.
- **C2.** When any scenario regressed, the report contains a regression warning and says not to commit.
- **C3.** When nothing regressed and the net change is an improvement, the report says the change is safe to commit.
- **C4.** The report names the simulating and scoring models and prints the same-family warning when one family did both; a recorded comparison carries both models and the family check.
