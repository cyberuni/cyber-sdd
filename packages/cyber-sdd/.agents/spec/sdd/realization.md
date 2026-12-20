---
implements:
  spec: ./README.md
imports:
  parent: ../README.md
metadata:
  ail: "1.0"
---

# Realization: sdd

The realization of the [sdd](README.md) design spec, the interpreter: for each design criterion, a collaboration graph
over the pieces that carry it out (parent#R190; [ADR-0040](../../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1, which holds the retired R204). Each section is one design criterion, headed by its bare ID, `## R<n>`, a criterion of the design spec this
file's front matter declares in `implements:` (parent#R195; Council 2026-12-20, cyber-sdd#289 Q413 O771, Q402 O747). Each line is one edge, in the statement form of parent#R199 and parent#R285: the line holds an ID, a state, and the text, and the annotation sits under it. The edges are induced from the
`sdd` skill and the pieces it runs, or assumed where a piece was written for them (Q226 O346).

Every design criterion of the sdd spec has a collaboration graph below, so the file lists no untraced criterion
(parent#R254).

## R233

- R233.1 (induced) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`, `create-miss-need`.
  <!-- ail id: R233.1; sdd.from: skills/sdd/SKILL.md -->
- R233.2 (induced) sdd -> spec: [spec UC1](../../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: sdd cases `create-miss-need`, `spike-before-spec`.
  <!-- ail id: R233.2; sdd.from: skills/sdd/SKILL.md -->

## R234

- R234.1 (induced) sdd -> script `src/workflows`: [lookup UC1](../../../src/workflows/lookup.spec.md#uc1--list-the-workflows-that-read-or-own-each-set-a1). Tests: vitest tests `src/workflows/lookup.test.ts#E6`, `src/workflows/lookup.test.ts#E7`.
  <!-- ail id: R234.1; sdd.from: skills/sdd/SKILL.md -->
- R234.2 (induced) sdd -> code: [code UC5](../../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: sdd cases `code-edit-gated-first`.
  <!-- ail id: R234.2; sdd.from: skills/sdd/SKILL.md -->

## R235

- R235.1 (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`, `spike-before-spec`.
  <!-- ail id: R235.1; sdd.from: skills/sdd/evals/evals.yaml -->

## R236

- R236.1 (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
  <!-- ail id: R236.1; sdd.from: skills/sdd/SKILL.md -->

## R237

- R237.1 (assumed) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
  <!-- ail id: R237.1; sdd.from: skills/sdd/SKILL.md -->
- R237.2 (assumed) sdd -> script `src/verdicts`: [read UC3](../../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E13`, `src/verdicts/read.test.ts#E14`, `src/verdicts/read.test.ts#E15`.
  <!-- ail id: R237.2; sdd.from: skills/sdd/SKILL.md; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- R237.3 (assumed) sdd -> spec: [spec UC13](../../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: sdd cases `code-in-words`, `code-ready-standing`, `code-not-ready`.
  <!-- ail id: R237.3; sdd.from: skills/sdd/SKILL.md; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
