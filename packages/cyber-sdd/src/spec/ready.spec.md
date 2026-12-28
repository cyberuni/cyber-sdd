---
tests:
  - ready.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.ready: ./ready.ts
  ail.imports.spec-integrity: ../../.agents/spec/spec-integrity/README.md
---

# Ready: whether a spec is ready before code is built from it

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs ready` (parent K14, R238). Spec readiness is the
check a spec passes before any workflow builds from it, distinct from the gate of parent K9, which is decided
from verdicts after `implement-workflow` has run. The script's part is deterministic: `check --ready` (`folder-check.spec.md`) over the
sections the change touched, and every open question, which now holds each pending conflict with a settled statement
(`spec-controller.spec.md` E48). So the script needs no judgment, and is its own piece, with its code in `src/spec/ready.ts` and its
criteria in its vitest tests (parent R194). The checks that take judgment (V7, V8, V12) are the spec judge's (parent
R247), and a spec is ready only when that judge's pass is recorded too (parent K14, R238): the script never judges,
and the record carries the judge's pass. Recording a passing check, with the judge that passed the spec, is
`src/verdicts/record.spec.md`'s readiness row, and whether that row still stands and records a judge's pass is
`src/verdicts/read.spec.md`'s.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

- **A1** (decided) `spec-controller`, which checks readiness after a Write or Reconcile that
  changed the spec set, and records a passing check.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **A2** (decided) `sdd`, the interpreter, which runs no workflow lookup until the
  spec is ready.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

## Use cases

### **UC1** — Check whether a spec is ready (A1, A2)

<!-- ail sdd.from: ready; sdd.serves: project-spec#R238 -->

(derived)

- **Trigger:** a change touched the spec set, or a request that changed no set finds no standing readiness record.
- **Entry node:** `R` in the readiness flowchart.
- **Entry points:** `rules.mjs ready <spec> [--sections <title>,<title>...] [--kind child|standalone]` (primary), and
  `rules.mjs record ready --file <verdicts.md> --spec <spec> [--sections ...]`, which records it when it passes.
- **Inputs:** the spec folder or its README.md, and the titles of the `##` sections the change touched.
- **Success:** ready or not ready, with each reason by its check and line, the open questions kept open by the
  Council, and the ones that only ask to confirm an assumed statement, neither of which counts.
- **Extensions:**
  - **UC1.1** (assumed) A section named is not in the spec: nothing is decided, and the error names it (E7).
    <!-- ail -->

## Decision graph

```mermaid
flowchart TD
  R([A spec, and the sections the change touched])
  R -->|E1: check --ready finds no failing check that counts| ok[Ready]
  R -->|E2: a failing check that counts| no[Not ready, with each reason]
  R -->|E3: a finding outside the sections touched| skip[Does not count]
  R -->|E4: an open question, wherever the change was| oq[Counts]
  R -->|E5: an open question kept open by the Council| kept[Listed, does not count]
  R -->|E6: V7, V8, V10, V11, V12| nr[Never read]
  R -->|E7: a section named that the spec lacks| err[An error naming it]
  R -->|E8: an open question that only asks to confirm an assumed statement| kept
  R -->|E9: the checks left to a reader| judge[Not graded here: the spec judge's pass is in the record]
  R -->|E10: a statement marked to be removed| rm[Not ready, naming each statement]
  R -->|E11: a spec file marked to be removed| rmx[Not ready, naming its mark]
  R -->|E12: a mark only the registry holds| rmr[Not ready, naming each statement]
  R -->|E13: statements named, a finding on other text| old[Reported, does not count]
  R -->|E14: statements named, an open question| oqn{Names one of them, a settled one, or none?}
```

- **E1** (decided) a spec is ready when `check --ready` reports no failing check that counts; the reply says ready, with no reason.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-25 -->
- **E2** (decided) a failing check that counts makes the spec not ready, and each of its
  findings is a reason, with its check and its line; the command fails.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E3** (assumed) with `--sections` and no `--statements`, a finding counts only when its line is in one of the named `##` sections, or when it names no line, as a missing section or a removed ID does; with neither, every finding counts.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E4** (assumed) with no `--statements`, every open question counts, whatever sections were touched, since a pending conflict with a settled statement is written there and holds the whole spec back.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354, Q231, O357} -->
- **E5** (decided) an open question marked kept open (`folder-check.spec.md` E23) does not
  count, and the reply lists it.
  <!-- ail sdd.decided-by: Council 2026-12-09 O362 -->
- **E6** (decided) V7 and V8 take judgment, and V10,
  V11, and V12 need a condition readiness does not give, so none of them is read.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E7** (assumed) a section named that the spec does not have is an error, so a mistyped title never reads as ready.
  <!-- ail -->
- **E8** (decided) an open question that only asks to confirm an assumed statement
  (`folder-check.spec.md` E27) does not count, and the reply lists it apart from the questions kept open.
  <!-- ail sdd.decided-by: Council 2026-12-09 Q233 -->
- **E9** (decided) this script never grades the checks it leaves to a
  reader and carries no judge's pass: its `ready` says only that the script's checks pass. The spec is ready for a
  workflow only when the readiness row also records the spec judge's pass (`src/verdicts/read.spec.md` E16).
  <!-- ail sdd.from: project-spec#{K14, R247}; sdd.decided-by: Council 2026-12-13 {Q214, O11} -->
- **E10** (derived) a statement marked to be removed, by `sdd.removing` in its annotation (`statement.spec.md` E30), holds the spec not ready whatever sections the change touched, as an open question does (E4): the reason names the statement and the mark, under the check `removing`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R411 -->
- **E11** (derived) a spec file marked to be removed, by `metadata.sdd.removing` in its front matter (spec-integrity R494), is not ready whatever sections the change touched: the reason names the mark, under the check `removing`, as E10 does for a statement (UC27.11, R496).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R496 -->
- **E12** (derived) a statement whose removal mark only the registry holds, as one a hand edit removed while still cited, holds the spec not ready and is named (R411).
  <!-- ail sdd.from: spec-integrity#R411 -->
- **E13** (decided) with `--statements`, the statements the change added or reworded and any they conflict with, a finding counts only when its line is in one of them or it names no line; the rest are reported under `older`, and the readiness row names the statements graded.
  <!-- ail sdd.from: project-spec#K14; sdd.decided-by: Council 2026-12-26 Q15 -->
- **E14** (derived) with `--statements`, an open question counts when it names a statement graded, names a settled one, as a conflict with it does, or names no statement; any other is reported and does not count.
  <!-- ail sdd.from: project-spec#K14 -->
