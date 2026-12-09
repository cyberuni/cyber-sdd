# Realization: sdd

The realization of the [sdd](README.md) design spec, the interpreter: for each design criterion, a collaboration graph
over the pieces that carry it out (parent R204). Each section is one design criterion, joined by its key `sdd#R<n>`
(parent R195). Each line is one edge, in the statement-line form of parent R199. The edges are induced from the
`sdd` skill and the pieces it runs, or assumed where a piece was written for them (Q226 O346).

## sdd#R233

- R233-E1 (induced, from skills/sdd/SKILL.md step 1) Council -> sdd: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`, `create-miss-need`.
- R233-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5) sdd -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1). Tests: sdd cases `create-miss-need`, `spike-before-spec`.

## sdd#R234

- R234-E1 (induced, from skills/sdd/SKILL.md step 7) sdd -> script `src/workflows`: [lookup UC1](../../../src/workflows/lookup.spec.md#uc1--list-the-workflows-that-read-or-own-each-set-a1). Tests: vitest tests `src/workflows/lookup.test.ts#E6`, `src/workflows/lookup.test.ts#E7`.
- R234-E2 (induced, from skills/sdd/SKILL.md step 6) sdd -> code: [code UC5](../../../skills/code/code.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: sdd cases `code-edit-gated-first`.

## sdd#R235

- R235-E1 (assumed, from src/skill-scripts/implement-evals/sdd-stubs.ts) sdd -> script `src/skill-scripts/implement-evals`: [stubs UC1](../../../src/skill-scripts/implement-evals/stubs.spec.md#uc1--stand-stubs-in-for-the-controllers-and-the-workflows-a1-a2). Tests: vitest tests `src/skill-scripts/implement-evals/stubs.test.ts#E1`, `src/skill-scripts/implement-evals/stubs.test.ts#E5`.

## sdd#R236

- R236-E1 (assumed, from skills/sdd/SKILL.md step 7) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
- R236-E2 (assumed, from src/skill-scripts/implement-evals/setup.ts installStubs) sdd -> script `src/skill-scripts/implement-evals`: [stubs UC1](../../../src/skill-scripts/implement-evals/stubs.spec.md#uc1--stand-stubs-in-for-the-controllers-and-the-workflows-a1-a2). Tests: vitest tests `src/skill-scripts/implement-evals/stubs.test.ts#E1`, `src/skill-scripts/implement-evals/stubs.test.ts#E3`.

## sdd#R237

- R237-E1 (assumed, from skills/sdd/SKILL.md step 7) sdd -> implement: [sdd UC14](../../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `code-in-words`.
- R237-E2 (assumed, from skills/sdd/SKILL.md step 6; Q227 O353) sdd -> script `src/verdicts`: [read UC3](../../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E13`, `src/verdicts/read.test.ts#E14`, `src/verdicts/read.test.ts#E15`.
- R237-E3 (assumed, from skills/sdd/SKILL.md step 6; Q227 O353) sdd -> spec: [spec UC13](../../../skills/spec/spec.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: sdd cases `code-in-words`, `code-ready-standing`, `code-not-ready`.

## Untraced

None: every design criterion of the sdd spec has a collaboration graph above (5 criteria, 10 edges).
