---
metadata:
  ail: "0.1"
  ail.implements.sdd-design: ./README.md
  ail.imports.project-spec: ../README.md
  ail.imports.sdd: ../../../skills/sdd/SKILL.md
  ail.imports.evals: ../../../skills/sdd/evals/evals.yaml
---

# Realization: sdd

The realization of the [sdd](README.md) feature spec, the interpreter: for each project criterion, a collaboration graph
over the pieces that carry it out (parent#R190; [ADR-0040](../../../../../docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md) D1, which holds the retired R204). Each section is one project criterion, headed by its bare ID, `## R<n>`, a criterion of the spec this
file's front matter declares in `implements:` (parent#R195; Council 2026-12-20, cyber-sdd#289 Q413 O771, Q402 O747). Each line is one edge, in the statement form of parent#R199 and parent#R285: the line holds an ID, a state, and the text, and the annotation sits under it. The edges are derived from the
`sdd` skill and the pieces it runs, or assumed where a piece was written for them (Q226 O346).

Every project criterion of the sdd spec has a collaboration graph below, so the file lists no untraced criterion
(parent#R254).

## R233

- **R233.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`, `create-miss-need`.
  <!-- ail sdd.from: sdd -->
- **R233.2** (derived) sdd -> spec: [spec UC1](../../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: sdd cases `create-miss-need`, `spike-before-spec`.
  <!-- ail sdd.from: sdd -->

## R234

- **R234.1** (derived) sdd -> script `src/workflows`: [lookup UC1](../../../src/workflows/lookup.spec.md#uc1--list-the-workflows-that-read-or-own-each-set-a1). Tests: vitest tests `src/workflows/lookup.test.ts#E6`, `src/workflows/lookup.test.ts#E7`.
  <!-- ail sdd.from: sdd -->
- **R234.2** (derived) sdd -> implement: [implement UC11](../../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: sdd cases `hand-edit-at-once`.
  <!-- ail sdd.from: sdd -->

## R235

- **R235.1** (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`, `spike-before-spec`.
  <!-- ail sdd.from: evals -->

## R236

- **R236.1** (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
  <!-- ail sdd.from: sdd -->

## R237

- **R237.1** (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
  <!-- ail sdd.from: sdd -->
- **R237.2** (assumed) sdd -> script `src/verdicts`: [read UC3](../../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E13`, `src/verdicts/read.test.ts#E14`, `src/verdicts/read.test.ts#E15`.
  <!-- ail sdd.from: sdd; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- **R237.3** (assumed) sdd -> spec: [spec UC13](../../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: sdd cases `code-in-words`, `code-ready-standing`, `code-not-ready`.
  <!-- ail sdd.from: sdd; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

## R580

- **R580.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`.
  <!-- ail sdd.from: sdd -->

## R581

- **R581.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `pending-work-conflict`, `build-wishes-asked-together`.
  <!-- ail sdd.from: sdd -->

## R582

- **R582.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `two-features-one-asks`.
  <!-- ail sdd.from: sdd -->

## R583

- **R583.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `pending-work-conflict`, `pending-work-hand-edit`.
  <!-- ail sdd.from: sdd -->

## R584

- **R584.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `three-features-one-asks`.
  <!-- ail sdd.from: sdd -->

## R585

- **R585.1** (derived) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `write-not-possible`.
  <!-- ail sdd.from: sdd -->
