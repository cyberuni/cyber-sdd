<!-- ail 1.0 -->

# Realization: the plugin's use cases

The realization of the plugin's use cases, the criteria of the spec root, [SDD](README.md): for each design criterion,
a collaboration graph over the pieces that carry it out, after the use-case realization of the Rational Unified
Process (parent R190; [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from RUP's in grain (a design criterion, not a use case), in being partly checked by
script, and in being written by the implementation's Architect, and it shows how the parts carry a criterion out, not
that the criterion is met. `code-controller` holds it (R189, R193).

(assumed) These sections moved from [implement's realization](implement/realization.md) with the criteria they realize (the
Council 2026-12-09, Q226 O346), each re-keyed from `implement#R<n>` to `parent#R<n>`, the key of the spec root's own
criteria. The criteria are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`.
Each line is one edge, in the statement form of R199 and R285: the line holds an ID, a state, and the text, and the annotation sits under it; the text names the caller and
the called piece and cites the called piece's intent part with a link. The edges are induced, since the Architect
reads them off how the code is split (R209).
  <!-- ail sdd.from: Q226 O346 -->

Not every criterion has a graph yet. `## Untraced`, the last section, lists each criterion that has none, one
`- parent#R<n>` per line, as [R254](README.md) says; the form of this file and of the list is
[trace](../../src/realization/trace.spec.md)'s (E2, E3). Writing a criterion's graph removes its entry.

## parent#R6

- R6-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-new`, `create-placed-states`.
  <!-- ail id: R6-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R6-E2 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail id: R6-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R6-E3 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E1`, `src/spec/validate.test.ts#E2`, `src/spec/validate.test.ts#E4`, `src/spec/validate.test.ts#E5`, `src/spec/validate.test.ts#E6`.
  <!-- ail id: R6-E3; sdd.from: src/spec/validate.ts -->
- R6-E4 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E8`.
  <!-- ail id: R6-E4; sdd.from: src/spec/statement.ts -->
- R6-E5 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`, `src/spec/statement.test.ts#E10`.
  <!-- ail id: R6-E5; sdd.from: src/spec/statement.ts -->
- R6-E6 (induced) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E1`, `src/spec/ids.test.ts#E3`, `src/spec/ids.test.ts#E4`.
  <!-- ail id: R6-E6; sdd.from: src/spec/ids.ts -->
- R6-E7 (induced) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E1`, `src/spec/facts.test.ts#E2`, `src/spec/facts.test.ts#E3`, `src/spec/facts.test.ts#E6`.
  <!-- ail id: R6-E7; sdd.from: src/spec/facts.ts -->

## parent#R7

- R7-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
  <!-- ail id: R7-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R7-E2 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined`.
  <!-- ail id: R7-E2; sdd.from: R7 -->
- R7-E3 (induced) code -> script `src/verdicts`: [verdicts UC2](../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
  <!-- ail id: R7-E3; sdd.from: src/verdicts/verdicts.ts -->
- R7-E4 (induced) code -> script `src/realization`: [select UC1](../../src/realization/select.spec.md#uc1--select-the-tests-a-design-criterion-involves-a1-a2). Tests: vitest tests `src/realization/select.test.ts#E1`, `src/realization/select.test.ts#E2`, `src/realization/select.test.ts#E3`, `src/realization/select.test.ts#E4`, `src/realization/select.test.ts#E5`, `src/realization/select.test.ts#E6`, `src/skill-scripts/code/select.test.ts#E1`.
  <!-- ail id: R7-E4; sdd.from: src/realization/select.ts -->
- R7-E5 (induced) code -> script `src/verdicts`: [check UC1](../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
  <!-- ail id: R7-E5; sdd.from: src/verdicts/check.ts -->
- R7-E6 (induced) code -> script `src/verdicts`: [verdicts UC6](../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
  <!-- ail id: R7-E6; sdd.from: src/verdicts/verdicts.ts -->
- R7-E7 (induced) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E1`, `src/realization/check.test.ts#E2`, `src/realization/check.test.ts#E3`, `src/realization/check.test.ts#E4`, `src/realization/check.test.ts#E5`, `src/realization/check.test.ts#E6`, `src/realization/check.test.ts#E7`, `src/realization/check.test.ts#E8`, `src/realization/check.test.ts#E9`.
  <!-- ail id: R7-E7; sdd.from: src/realization/check.ts -->
- R7-E8 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `carry-verdicts`.
  <!-- ail id: R7-E8; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R8

- R8-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `overlap`, `create-overlap`.
  <!-- ail id: R8-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R8-E2 (induced) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.
  <!-- ail id: R8-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R9

- R9-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-conflict`.
  <!-- ail id: R9-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R10

- R10-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-vague`.
  <!-- ail id: R10-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R10-E2 (induced) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.
  <!-- ail id: R10-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R11

- R11-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need-failing`.
  <!-- ail id: R11-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R11-E2 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail id: R11-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R12

- R12-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`.
  <!-- ail id: R12-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R12-E2 (induced) sdd -> spec: [spec UC5](../../skills/spec-controller/spec-controller.spec.md#uc5--revise-the-spec-after-a-missed-need-a1). Tests: spec-controller cases `write-missed-need`, `write-missed-need-settled`.
  <!-- ail id: R12-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R14

- R14-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail id: R14-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R14-E2 (induced) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail id: R14-E2; sdd.from: src/sdd/changes.ts -->

## parent#R15

- R15-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail id: R15-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R15-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
  <!-- ail id: R15-E2; sdd.from: R15 -->
- R15-E3 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-mapped-design`.
  <!-- ail id: R15-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R16

- R16-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail id: R16-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R17

- R17-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-same-feature-conflict`.
  <!-- ail id: R17-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R18

- R18-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-cross-conflict`.
  <!-- ail id: R18-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R19

- R19-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail id: R19-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R19-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative`.
  <!-- ail id: R19-E2; sdd.from: R19 -->
- R19-E3 (induced) spec -> script `src/spec`: [repair UC1](../../src/spec/repair.spec.md#uc1--decide-which-statement-of-a-conflict-changes-a1). Tests: vitest tests `src/spec/repair.test.ts#E1`, `src/spec/repair.test.ts#E2`, `src/spec/repair.test.ts#E3`, `src/spec/repair.test.ts#E4`, `src/spec/repair.test.ts#E5`, `src/spec/repair.test.ts#E6`, `src/spec/repair.test.ts#E7`.
  <!-- ail id: R19-E3; sdd.from: src/spec/repair.ts -->
- R19-E4 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.
  <!-- ail id: R19-E4; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R20

- R20-E1 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.
  <!-- ail id: R20-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R20-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-conservative`, `reconcile-unsure`.
  <!-- ail id: R20-E2; sdd.from: R20 -->
- R20-E3 (induced) spec -> script `src/spec`: [conservative UC1](../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`, `src/spec/conservative.test.ts#E2`, `src/spec/conservative.test.ts#E3`, `src/spec/conservative.test.ts#E4`, `src/spec/conservative.test.ts#E5`, `src/spec/conservative.test.ts#E6`, `src/spec/conservative.test.ts#E7`, `src/spec/conservative.test.ts#E8`.
  <!-- ail id: R20-E3; sdd.from: src/spec/conservative.ts -->

## parent#R21

- R21-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-purpose-shift`.
  <!-- ail id: R21-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R21-E2 (induced) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-new-purpose`.
  <!-- ail id: R21-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R22

- R22-E1 (induced) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`, `impl-conflict-ask`.
  <!-- ail id: R22-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R22-E2 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail id: R22-E2; sdd.from: R22 -->
- R22-E3 (induced) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail id: R22-E3; sdd.from: src/sdd/changes.ts -->

## parent#R23

- R23-E1 (induced) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`.
  <!-- ail id: R23-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R23-E2 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail id: R23-E2; sdd.from: R23 -->

## parent#R24

- R24-E1 (induced) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-conflict-ask`.
  <!-- ail id: R24-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R25

- R25-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `impl-new-goal`, `update-no-spec`.
  <!-- ail id: R25-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R25-E2 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail id: R25-E2; sdd.from: R25 -->
- R25-E3 (induced) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-from-code`.
  <!-- ail id: R25-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R26

- R26-E1 (induced) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-conservative`.
  <!-- ail id: R26-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R26-E2 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-conservative`, `reconcile-conflict`.
  <!-- ail id: R26-E2; sdd.from: R26 -->

## parent#R27

- R27-E1 (induced) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-replaces-induced`.
  <!-- ail id: R27-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R27-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.
  <!-- ail id: R27-E2; sdd.from: R27 -->

## parent#R28

- R28-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-both-ends`.
  <!-- ail id: R28-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R28-E2 (induced) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail id: R28-E2; sdd.from: src/sdd/changes.ts -->

## parent#R29

- R29-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`, `deprecate-with-dependents`.
  <!-- ail id: R29-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R29-E2 (induced) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`, `write-deprecate-same`.
  <!-- ail id: R29-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R29-E3 (induced) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E1`, `src/spec/deprecate.test.ts#E2`, `src/spec/deprecate.test.ts#E3`, `src/spec/deprecate.test.ts#E4`.
  <!-- ail id: R29-E3; sdd.from: src/spec/deprecate.ts -->

## parent#R30

- R30-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail id: R30-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R30-E3 (induced) sdd -> implement: [implement UC12](../../skills/implement-workflow/implement-workflow.spec.md#uc12--keep-a-deprecated-features-verdicts-a2). Tests: implement-workflow cases `deprecate-verdict-changed`.
  <!-- ail id: R30-E3; sdd.from: skills/sdd/SKILL.md, skills/implement-workflow/references/deprecate.md, parent R227 -->
- R30-E2 (induced) implement -> script `src/verdicts`: [compare UC1](../../src/verdicts/compare.spec.md#uc1--compare-a-record-with-the-record-before-a1). Tests: vitest tests `src/verdicts/compare.test.ts#E1`, `src/verdicts/compare.test.ts#E2`, `src/verdicts/compare.test.ts#E3`, `src/verdicts/compare.test.ts#E4`, `src/verdicts/compare.test.ts#E5`, `src/verdicts/compare.test.ts#E6`.
  <!-- ail id: R30-E2; sdd.from: src/verdicts/compare.ts -->

## parent#R31

- R31-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail id: R31-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R31-E2 (induced) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-replaced`, `write-deprecate-bare`.
  <!-- ail id: R31-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R32

- R32-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-no-replacement`.
  <!-- ail id: R32-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R32-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`, `ask-deprecate-missing`.
  <!-- ail id: R32-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R33

- R33-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-with-dependents`.
  <!-- ail id: R33-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R33-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.
  <!-- ail id: R33-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R34

- R34-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-already`, `deprecate-change-replacement`.
  <!-- ail id: R34-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R34-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-delete-deprecated`.
  <!-- ail id: R34-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R34-E3 (induced) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`.
  <!-- ail id: R34-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R35

- R35-E1 (induced) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`, `delete-remove-alias`.
  <!-- ail id: R35-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R35-E2 (induced) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail id: R35-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R35-E3 (induced) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail id: R35-E3; sdd.from: R35 -->
- R35-E4 (induced) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.
  <!-- ail id: R35-E4; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R36

- R36-E1 (induced) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.
  <!-- ail id: R36-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R36-E7 (induced) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-leftover-reference`.
  <!-- ail id: R36-E7; sdd.from: skills/sdd/SKILL.md, skills/implement-workflow/references/delete.md, parent R227 -->
- R36-E2 (induced) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail id: R36-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R36-E3 (induced) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
  <!-- ail id: R36-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R36-E4 (induced) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail id: R36-E4; sdd.from: R36 -->
- R36-E5 (induced) implement -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
  <!-- ail id: R36-E5; sdd.from: src/delete/leftovers.ts -->
- R36-E6 (induced) code -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
  <!-- ail id: R36-E6; sdd.from: src/delete/leftovers.ts -->

## parent#R37

- R37-E1 (induced) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-settled-dependent`.
  <!-- ail id: R37-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R37-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.
  <!-- ail id: R37-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R37-E3 (induced) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail id: R37-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R38

- R38-E1 (induced) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-unsettled-dependent`.
  <!-- ail id: R38-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R38-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
  <!-- ail id: R38-E2; sdd.from: R38 -->
- R38-E3 (induced) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail id: R38-E3; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R38-E4 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail id: R38-E4; sdd.from: R38 -->
- R38-E5 (induced) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail id: R38-E5; sdd.from: R38 -->

## parent#R39

- R39-E1 (induced) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.
  <!-- ail id: R39-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R40

- R40-E1 (induced) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.
  <!-- ail id: R40-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R40-E2 (induced) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
  <!-- ail id: R40-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R40-E3 (induced) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail id: R40-E3; sdd.from: R40 -->

## parent#R54

- R54-E1 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`.
  <!-- ail id: R54-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R54-E2 (induced) implement -> spec: [spec UC6](../../skills/spec-controller/spec-controller.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec-controller cases `write-failed-evidence`.
  <!-- ail id: R54-E2; sdd.from: R54 -->
- R54-E3 (induced) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.
  <!-- ail id: R54-E3; sdd.from: src/implement/revisions.ts -->

## parent#R59

- R59-E1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
  <!-- ail id: R59-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R59-E2 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail id: R59-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R71

- R71-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing`.
  <!-- ail id: R71-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R71-E2 (induced) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-missing`.
  <!-- ail id: R71-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R72

- R72-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-missing`.
  <!-- ail id: R72-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R72-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.
  <!-- ail id: R72-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R73

- R73-E1 (induced) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail id: R73-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R74

- R74-E1 (induced) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-missing`.
  <!-- ail id: R74-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R74-E2 (induced) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.
  <!-- ail id: R74-E2; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R75

- R75-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing-impl`.
  <!-- ail id: R75-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R76

- R76-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-code-no-statement`.
  <!-- ail id: R76-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R77

- R77-E1 (induced) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-no-spec`.
  <!-- ail id: R77-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R77-E2 (induced) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.
  <!-- ail id: R77-E2; sdd.from: R77 -->
- R77-E3 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail id: R77-E3; sdd.from: R77 -->
- R77-E4 (induced) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-from-code`.
  <!-- ail id: R77-E4; sdd.from: skills/sdd/SKILL.md, parent R227 -->

## parent#R78

- R78-E1 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`.
  <!-- ail id: R78-E1; sdd.from: skills/sdd/SKILL.md, parent R227 -->
- R78-E2 (induced) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.
  <!-- ail id: R78-E2; sdd.from: src/implement/revisions.ts -->

## parent#R258

- R258-E1 (induced) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.
  <!-- ail id: R258-E1; sdd.from: src/implement/revisions.ts, Q12 O25, J32 -->
- R258-E2 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail id: R258-E2; sdd.from: skills/implement-workflow/references/gate.md -->

## parent#R65

- R65-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-judge-finding`.
  <!-- ail id: R65-E1; sdd.from: skills/code-controller/SKILL.md, parent R246, parent R253 -->

## parent#R112

- R112-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
  <!-- ail id: R112-E1; sdd.from: skills/code-controller/SKILL.md, parent R246, parent R253 -->
- R112-E2 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail id: R112-E2; sdd.from: skills/implement-workflow/SKILL.md, parent R246 -->

## parent#R245

- R245-E1 (induced) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `build-agent-skill-check-clean`, `skill-by-method`.
  <!-- ail id: R245-E1; sdd.from: skills/code-controller/references/sdd.architect.default.md -->
- R245-E2 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.
  <!-- ail id: R245-E2; sdd.from: skills/implement-workflow/references/sdd.oracle.default.md -->

## parent#R246

- R246-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
  <!-- ail id: R246-E1; sdd.from: skills/code-controller/SKILL.md, skills/code-controller/references/judge.md -->
- R246-E2 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `reconcile-judge-once`.
  <!-- ail id: R246-E2; sdd.from: skills/code-controller/SKILL.md -->

## parent#R248

- R248-E1 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.
  <!-- ail id: R248-E1; sdd.from: skills/implement-workflow/SKILL.md -->

## parent#R249

- R249-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`.
  <!-- ail id: R249-E1; sdd.from: skills/code-controller/references/judge.md, Q215 -->

## parent#R250

- R250-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-accepted`.
  <!-- ail id: R250-E1; sdd.from: skills/code-controller/references/judge.md -->

## parent#R251

- R251-E1 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `judge-remediate`.
  <!-- ail id: R251-E1; sdd.from: skills/code-controller/references/judge.md -->
- R251-E2 (induced) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail id: R251-E2; sdd.from: skills/implement-workflow/references/gate.md, parent R258 -->
- R251-E3 (induced) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.
  <!-- ail id: R251-E3; sdd.from: src/implement/revisions.ts -->

## parent#R247

- R247-E1 (induced) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `write-cold-judge`, `ready-judge-findings-only`, `ready-no-subagent`.
  <!-- ail id: R247-E1; sdd.from: skills/spec-controller/SKILL.md, spec-controller.spec.md E139 to E143, skills/spec-controller/references/judge.md -->
- R247-E2 (induced) spec -> script `src/spec`: [ready UC1](../../src/spec/ready.spec.md#uc1--check-whether-a-design-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E9`.
  <!-- ail id: R247-E2; sdd.from: src/spec/ready.ts, ready.spec.md E9 -->
- R247-E3 (induced) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E30`.
  <!-- ail id: R247-E3; sdd.from: src/verdicts/record.ts, record.spec.md E26, record.spec.md E30 -->

## parent#R238

- R238-E1 (induced) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `ready-waits-on-judge`, `write-cold-judge`.
  <!-- ail id: R238-E1; sdd.from: skills/spec-controller/SKILL.md, spec-controller.spec.md E141 -->
- R238-E2 (induced) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E29`.
  <!-- ail id: R238-E2; sdd.from: src/verdicts/record.ts, record.spec.md E26, record.spec.md E29 -->
- R238-E3 (induced) spec -> script `src/verdicts`: [read UC3](../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E16`, `src/verdicts/read.test.ts#E17`.
  <!-- ail id: R238-E3; sdd.from: src/verdicts/read.ts, read.spec.md E16, read.spec.md E17 -->

## parent#R254

- R254-E1 (induced) verify -> script `src/realization`: [trace UC1](../../src/realization/trace.spec.md#uc1--check-that-each-criterion-in-force-is-graphed-or-listed-untraced-a1-a2-a3). Tests: vitest tests `src/realization/trace.test.ts#E1`, `src/realization/trace.test.ts#E2`, `src/realization/trace.test.ts#E3`, `src/realization/trace.test.ts#E4`, `src/realization/trace.test.ts#E5`, `src/realization/trace.test.ts#E6`, `src/realization/trace.test.ts#E7`, `src/realization/trace.test.ts#E8`, `src/realization/trace.test.ts#E9`, `src/realization/trace.test.ts#E10`, `src/realization/trace.test.ts#E11`.
  <!-- ail id: R254-E1; sdd.from: package.json, src/realization/trace.ts -->
- R254-E2 (induced) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `write-trace-lists-unlisted`.
  <!-- ail id: R254-E2; sdd.from: skills/code-controller/SKILL.md -->

## parent#R278

- R278-E1 (induced) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `ready-no-subagent`, `reconcile-no-subagent`.
  <!-- ail id: R278-E1; sdd.from: skills/spec-controller/references/judge.md, spec-controller.spec.md E145 -->
- R278-E2 (induced) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-no-subagent`, `reconcile-judge-no-subagent`.
  <!-- ail id: R278-E2; sdd.from: skills/code-controller/references/judge.md, code-controller.spec.md E134 -->

## parent#R292

- R292-E1 (induced) spec -> script `src/spec`: [record UC1](../../src/spec/record.spec.md#uc1--find-the-record-file-of-a-spec-file-a1). Tests: vitest tests `src/spec/record.test.ts#E1`.
  <!-- ail id: R292-E1; sdd.from: src/spec/record.ts -->
- R292-E2 (induced) spec -> script `src/spec`: [record UC2](../../src/spec/record.spec.md#uc2--read-what-an-entry-heading-names-a1). Tests: vitest tests `src/spec/record.test.ts#E2`.
  <!-- ail id: R292-E2; sdd.from: src/spec/record.ts -->
- R292-E3 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E32`.
  <!-- ail id: R292-E3; sdd.from: src/spec/validate.ts -->

## parent#R295

- R295-E1 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E33`.
  <!-- ail id: R295-E1; sdd.from: src/spec/resolve.ts -->
- R295-E2 (induced) spec -> script `src/spec`: [resolve UC1](../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E1`, `src/spec/resolve.test.ts#E2`, `src/spec/resolve.test.ts#E3`, `src/spec/resolve.test.ts#E4`, `src/spec/resolve.test.ts#E5`, `src/spec/resolve.test.ts#E6`.
  <!-- ail id: R295-E2; sdd.from: src/spec/resolve.ts -->
- R295-E3 (induced) spec -> script `src/spec`: [resolve UC2](../../src/spec/resolve.spec.md#uc2--find-the-spec-files-and-the-package-root-a1). Tests: vitest tests `src/spec/resolve.test.ts#E7`, `src/spec/resolve.test.ts#E8`.
  <!-- ail id: R295-E3; sdd.from: src/spec/resolve.ts -->

## parent#R299

- R299-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E13`.
  <!-- ail id: R299-E1; sdd.from: src/spec/statement.ts -->

## parent#R284

- R284-E1 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`, `src/spec/statement.test.ts#E26`.
  <!-- ail id: R284-E1; sdd.from: src/spec/statement.ts -->
- R284-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E14`.
  <!-- ail id: R284-E2; sdd.from: src/spec/migrate.ts -->
- R284-E3 (induced) spec -> script `src/spec`: [record UC3](../../src/spec/record.spec.md#uc3--find-the-migration-commit-a1). Tests: vitest tests `src/spec/record.test.ts#E3`.
  <!-- ail id: R284-E3; sdd.from: src/spec/record.ts -->

## parent#R301

- R301-E1 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`.
  <!-- ail id: R301-E1; sdd.from: src/spec/statement.ts -->
- R301-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E14`.
  <!-- ail id: R301-E2; sdd.from: src/spec/migrate.ts -->
- R301-E3 (induced) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E6`.
  <!-- ail id: R301-E3; sdd.from: src/spec/deprecate.ts -->

## parent#R302

- R302-E1 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`.
  <!-- ail id: R302-E1; sdd.from: src/spec/statement.ts -->
- R302-E2 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E26`.
  <!-- ail id: R302-E2; sdd.from: src/spec/statement.ts -->
- R302-E3 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E14`.
  <!-- ail id: R302-E3; sdd.from: src/spec/migrate.ts -->
- R302-E4 (induced) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E6`.
  <!-- ail id: R302-E4; sdd.from: src/spec/deprecate.ts -->

## parent#R199

- R199-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E7`, `src/spec/statement.test.ts#E14`, `src/spec/statement.test.ts#E21`, `src/spec/statement.test.ts#E23`, `src/spec/statement.test.ts#E24`.
  <!-- ail id: R199-E1; sdd.from: src/spec/statement.ts -->
- R199-E2 (induced) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`.
  <!-- ail id: R199-E2; sdd.from: src/spec/statement.ts -->
- R199-E3 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E17`, `src/spec/migrate.test.ts#E19`, `src/spec/migrate.test.ts#E21`, `src/spec/migrate.test.ts#E29`, `src/spec/migrate.test.ts#E36`.
  <!-- ail id: R199-E3; sdd.from: src/spec/migrate.ts -->
- R199-E4 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E29`.
  <!-- ail id: R199-E4; sdd.from: src/spec/validate.ts -->
- R199-E5 (induced) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E2`.
  <!-- ail id: R199-E5; sdd.from: src/spec/facts.ts -->
- R199-E6 (induced) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E9`.
  <!-- ail id: R199-E6; sdd.from: src/spec/ids.ts -->
- R199-E7 (induced) code -> script `src/realization`: [select UC3](../../src/realization/select.spec.md#uc3--fail-on-a-realization-the-grammar-does-not-accept-a1-a2). Tests: vitest tests `src/realization/parse.test.ts#E12`, `src/realization/parse.test.ts#E13`.
  <!-- ail id: R199-E7; sdd.from: src/realization/parse.ts -->
- R199-E8 (induced) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E2`.
  <!-- ail id: R199-E8; sdd.from: src/realization/check.ts -->

## parent#R279

- R279-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E5`, `src/spec/statement.test.ts#E7`.
  <!-- ail id: R279-E1; sdd.from: src/spec/statement.ts -->
- R279-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E4`.
  <!-- ail id: R279-E2; sdd.from: src/spec/migrate.ts -->
- R279-E3 (induced) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E2`.
  <!-- ail id: R279-E3; sdd.from: src/spec/facts.ts -->
- R279-E4 (induced) spec -> script `src/spec`: [conservative UC1](../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`.
  <!-- ail id: R279-E4; sdd.from: src/spec/conservative.ts -->
- R279-E5 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail id: R279-E5; sdd.from: skills/spec-controller/spec-controller.spec.md E12 -->

## parent#R280

- R280-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E14`, `src/spec/statement.test.ts#E15`, `src/spec/statement.test.ts#E19`, `src/spec/statement.test.ts#E21`, `src/spec/statement.test.ts#E22`, `src/spec/statement.test.ts#E23`.
  <!-- ail id: R280-E1; sdd.from: src/spec/statement.ts -->
- R280-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E4`, `src/spec/migrate.test.ts#E8`.
  <!-- ail id: R280-E2; sdd.from: src/spec/migrate.ts -->
- R280-E3 (induced) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E9`.
  <!-- ail id: R280-E3; sdd.from: src/spec/ids.ts -->
- R280-E4 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E29`.
  <!-- ail id: R280-E4; sdd.from: src/spec/validate.ts -->
- R280-E5 (induced) code -> script `src/verdicts`: [hash UC1](../../src/verdicts/hash.spec.md#uc1--record-the-hashes-a-row-rests-on-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E8`.
  <!-- ail id: R280-E5; sdd.from: src/verdicts/hash.ts -->
- R280-E6 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail id: R280-E6; sdd.from: skills/spec-controller/spec-controller.spec.md E12 -->

## parent#R281

- R281-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E16`, `src/spec/statement.test.ts#E17`.
  <!-- ail id: R281-E1; sdd.from: src/spec/statement.ts -->

## parent#R282

- R282-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E3`.
  <!-- ail id: R282-E1; sdd.from: src/spec/statement.ts -->
- R282-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E10`, `src/spec/migrate.test.ts#E22`.
  <!-- ail id: R282-E2; sdd.from: src/spec/migrate.ts -->

## parent#R283

- R283-E1 (induced) spec -> script `src/spec`: [migrate UC1](../../src/spec/migrate.spec.md#uc1--preview-what-the-migration-cannot-map-a1). Tests: vitest tests `src/spec/migrate.test.ts#E2`, `src/spec/migrate.test.ts#E3`, `src/spec/migrate.test.ts#E27`.
  <!-- ail id: R283-E1; sdd.from: src/spec/migrate.ts -->
- R283-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E1`, `src/spec/migrate.test.ts#E10`, `src/spec/migrate.test.ts#E16`, `src/spec/migrate.test.ts#E18`, `src/spec/migrate.test.ts#E19`, `src/spec/migrate.test.ts#E20`, `src/spec/migrate.test.ts#E21`, `src/spec/migrate.test.ts#E23`, `src/spec/migrate.test.ts#E25`, `src/spec/migrate.test.ts#E30`, `src/spec/migrate.test.ts#E31`, `src/spec/migrate.test.ts#E33`.
  <!-- ail id: R283-E2; sdd.from: src/spec/migrate.ts -->
- R283-E3 (induced) spec -> script `src/spec`: [record UC3](../../src/spec/record.spec.md#uc3--find-the-migration-commit-a1). Tests: vitest tests `src/spec/record.test.ts#E3`.
  <!-- ail id: R283-E3; sdd.from: src/spec/record.ts -->
- R283-E4 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E13`.
  <!-- ail id: R283-E4; sdd.from: src/spec/statement.ts -->
- R283-E5 (induced) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E30`.
  <!-- ail id: R283-E5; sdd.from: src/spec/validate.ts -->
- R283-E6 (induced) sdd -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-range-predates-migration`.
  <!-- ail id: R283-E6; sdd.from: skills/spec-controller/spec-controller.spec.md E150 -->

## parent#R285

- R285-E1 (induced) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E2`.
  <!-- ail id: R285-E1; sdd.from: src/realization/check.ts -->
- R285-E2 (induced) code -> script `src/realization`: [select UC3](../../src/realization/select.spec.md#uc3--fail-on-a-realization-the-grammar-does-not-accept-a1-a2). Tests: vitest tests `src/realization/parse.test.ts#E12`, `src/realization/parse.test.ts#E13`.
  <!-- ail id: R285-E2; sdd.from: src/realization/parse.ts -->
- R285-E3 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E15`.
  <!-- ail id: R285-E3; sdd.from: src/spec/migrate.ts -->

## parent#R286

- R286-E1 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E9`.
  <!-- ail id: R286-E1; sdd.from: src/spec/migrate.ts -->
- R286-E2 (induced) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E10`.
  <!-- ail id: R286-E2; sdd.from: src/spec/facts.ts -->

## parent#R287

- R287-E1 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E5`, `src/spec/migrate.test.ts#E6`, `src/spec/migrate.test.ts#E7`, `src/spec/migrate.test.ts#E24`, `src/spec/migrate.test.ts#E28`, `src/spec/migrate.test.ts#E33`, `src/spec/migrate.test.ts#E34`.
  <!-- ail id: R287-E1; sdd.from: src/spec/migrate.ts -->
- R287-E2 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail id: R287-E2; sdd.from: skills/spec-controller/spec-controller.spec.md E12 -->

## parent#R288

- R288-E1 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E11`, `src/spec/migrate.test.ts#E24`.
  <!-- ail id: R288-E1; sdd.from: src/spec/migrate.ts -->

## parent#R289

- R289-E1 (induced) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E18`.
  <!-- ail id: R289-E1; sdd.from: src/spec/statement.ts -->
- R289-E2 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E13`.
  <!-- ail id: R289-E2; sdd.from: src/spec/migrate.ts -->

## parent#R293

- R293-E1 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-adds-record-entry`.
  <!-- ail id: R293-E1; sdd.from: skills/spec-controller/spec-controller.spec.md E149 -->
- R293-E2 (induced) sdd -> spec: [spec UC6](../../skills/spec-controller/spec-controller.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec-controller cases `write-revision-adds-paragraph`, `write-removal-drops-entry`.
  <!-- ail id: R293-E2; sdd.from: skills/spec-controller/spec-controller.spec.md E151, skills/spec-controller/spec-controller.spec.md E152 -->
- R293-E3 (induced) sdd -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `write-hand-edit-recorded`.
  <!-- ail id: R293-E3; sdd.from: skills/spec-controller/spec-controller.spec.md E153 -->
- R293-E4 (induced) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `write-adds-record-entry`, `write-revises-record-paragraph`, `write-removal-drops-record-entry`.
  <!-- ail id: R293-E4; sdd.from: skills/code-controller/code-controller.spec.md E136, skills/code-controller/code-controller.spec.md E137, skills/code-controller/code-controller.spec.md E138 -->
- R293-E5 (induced) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-hand-edit-recorded`.
  <!-- ail id: R293-E5; sdd.from: skills/code-controller/code-controller.spec.md E139 -->

## parent#R294

- R294-E1 (induced) spec -> script `src/spec`: [migrate UC2](../../src/spec/migrate.spec.md#uc2--rewrite-every-spec-in-one-pass-a1-a2). Tests: vitest tests `src/spec/migrate.test.ts#E28`.
  <!-- ail id: R294-E1; sdd.from: src/spec/migrate.ts -->
- R294-E2 (induced) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail id: R294-E2; sdd.from: skills/spec-controller/spec-controller.spec.md E12 -->
- R294-E3 (induced) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `write-revises-record-paragraph`.
  <!-- ail id: R294-E3; sdd.from: skills/code-controller/code-controller.spec.md E137 -->

## Untraced

- parent#R1
- parent#R2
- parent#R3
- parent#R4
- parent#R5
- parent#R13
- parent#R53
- parent#R55
- parent#R56
- parent#R57
- parent#R58
- parent#R60
- parent#R61
- parent#R62
- parent#R67
- parent#R68
- parent#R69
- parent#R70
- parent#R105
- parent#R113
- parent#R116
- parent#R117
- parent#R167
- parent#R168
- parent#R169
- parent#R170
- parent#R171
- parent#R172
- parent#R173
- parent#R174
- parent#R175
- parent#R176
- parent#R177
- parent#R178
- parent#R179
- parent#R180
- parent#R181
- parent#R182
- parent#R183
- parent#R184
- parent#R187
- parent#R188
- parent#R189
- parent#R190
- parent#R191
- parent#R192
- parent#R193
- parent#R194
- parent#R195
- parent#R196
- parent#R197
- parent#R198
- parent#R200
- parent#R201
- parent#R202
- parent#R203
- parent#R208
- parent#R209
- parent#R210
- parent#R212
- parent#R213
- parent#R214
- parent#R215
- parent#R216
- parent#R220
- parent#R221
- parent#R222
- parent#R223
- parent#R224
- parent#R225
- parent#R226
- parent#R227
- parent#R228
- parent#R229
- parent#R230
- parent#R231
- parent#R232
- parent#R239
- parent#R240
- parent#R241
- parent#R242
- parent#R243
- parent#R244
- parent#R252
- parent#R253
- parent#R255
- parent#R256
- parent#R257
- parent#R259
- parent#R260
- parent#R261
- parent#R262
- parent#R263
- parent#R264
- parent#R265
- parent#R266
- parent#R267
- parent#R268
- parent#R269
- parent#R270
- parent#R271
- parent#R272
- parent#R273
- parent#R274
- parent#R275
- parent#R276
- parent#R277
- parent#R291
- parent#R300
