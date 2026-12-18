# Realization: the plugin's use cases

The realization of the plugin's use cases, the criteria of the spec root, [SDD](README.md): for each design criterion,
a collaboration graph over the pieces that carry it out, after the use-case realization of the Rational Unified
Process (parent R190; [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from RUP's in grain (a design criterion, not a use case), in being partly checked by
script, and in being written by the implementation's Architect, and it shows how the parts carry a criterion out, not
that the criterion is met. `code-controller` holds it (R189, R193).

These sections moved from [implement's realization](implement/realization.md) with the criteria they realize (the
Council 2026-12-09, Q226 O346), each re-keyed from `implement#R<n>` to `parent#R<n>`, the key of the spec root's own
criteria (assumed, Q226 O346). The criteria are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`.
Each line is one edge, in the statement form of R199 and R285: the line holds an ID, a state, and the text, and the annotation sits under it; the text names the caller and
the called piece and cites the called piece's intent part with a link. The edges are induced, since the Architect
reads them off how the code is split (R209).

Not every criterion has a graph yet. `## Untraced`, the last section, lists each criterion that has none, one
`- parent#R<n>` per line, as [R254](README.md) says; the form of this file and of the list is
[trace](../../src/realization/trace.spec.md)'s (E2, E3). Writing a criterion's graph removes its entry.

## parent#R6

- R6-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-new`, `create-placed-states`.
- R6-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
- R6-E3 (induced, from src/spec/validate.ts validate) spec -> script `src/spec`: [validate UC1](../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E1`, `src/spec/validate.test.ts#E2`, `src/spec/validate.test.ts#E4`, `src/spec/validate.test.ts#E5`, `src/spec/validate.test.ts#E6`.
- R6-E4 (induced, from src/spec/statement.ts parseStatement) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E8`.
- R6-E5 (induced, from src/spec/statement.ts lint) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`, `src/spec/statement.test.ts#E10`.
- R6-E6 (induced, from src/spec/ids.ts nextId) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E1`, `src/spec/ids.test.ts#E2`, `src/spec/ids.test.ts#E3`, `src/spec/ids.test.ts#E4`.
- R6-E7 (induced, from src/spec/facts.ts facts) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E1`, `src/spec/facts.test.ts#E2`, `src/spec/facts.test.ts#E3`, `src/spec/facts.test.ts#E6`.

## parent#R7

- R7-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
- R7-E2 (induced, from mapping.md R7) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined`.
- R7-E3 (induced, from src/verdicts/verdicts.ts gate) code -> script `src/verdicts`: [verdicts UC2](../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
- R7-E4 (induced, from src/realization/select.ts selectDesign) code -> script `src/realization`: [select UC1](../../src/realization/select.spec.md#uc1--select-the-tests-a-design-criterion-involves-a1-a2). Tests: vitest tests `src/realization/select.test.ts#E1`, `src/realization/select.test.ts#E2`, `src/realization/select.test.ts#E3`, `src/realization/select.test.ts#E4`, `src/realization/select.test.ts#E5`, `src/realization/select.test.ts#E6`, `src/skill-scripts/code/select.test.ts#E1`.
- R7-E5 (induced, from src/verdicts/check.ts checkVerdict) code -> script `src/verdicts`: [check UC1](../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
- R7-E6 (induced, from src/verdicts/verdicts.ts decideGate) code -> script `src/verdicts`: [verdicts UC6](../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
- R7-E7 (induced, from src/realization/check.ts checkRealization) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E1`, `src/realization/check.test.ts#E2`, `src/realization/check.test.ts#E3`, `src/realization/check.test.ts#E4`, `src/realization/check.test.ts#E5`, `src/realization/check.test.ts#E6`, `src/realization/check.test.ts#E7`, `src/realization/check.test.ts#E8`, `src/realization/check.test.ts#E9`.
- R7-E8 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `carry-verdicts`.

## parent#R8

- R8-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `overlap`, `create-overlap`.
- R8-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.

## parent#R9

- R9-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-conflict`.

## parent#R10

- R10-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-vague`.
- R10-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.

## parent#R11

- R11-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need-failing`.
- R11-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.

## parent#R12

- R12-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`.
- R12-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC5](../../skills/spec-controller/spec-controller.spec.md#uc5--revise-the-spec-after-a-missed-need-a1). Tests: spec-controller cases `write-missed-need`, `write-missed-need-settled`.

## parent#R14

- R14-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
- R14-E2 (induced, from src/sdd/changes.ts changes) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.

## parent#R15

- R15-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
- R15-E2 (induced, from mapping.md R15) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
- R15-E3 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-mapped-design`.

## parent#R16

- R16-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.

## parent#R17

- R17-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-same-feature-conflict`.

## parent#R18

- R18-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-cross-conflict`.

## parent#R19

- R19-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
- R19-E2 (induced, from mapping.md R19) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative`.
- R19-E3 (induced, from src/spec/repair.ts repair) spec -> script `src/spec`: [repair UC1](../../src/spec/repair.spec.md#uc1--decide-which-statement-of-a-conflict-changes-a1). Tests: vitest tests `src/spec/repair.test.ts#E1`, `src/spec/repair.test.ts#E2`, `src/spec/repair.test.ts#E3`, `src/spec/repair.test.ts#E4`, `src/spec/repair.test.ts#E5`, `src/spec/repair.test.ts#E6`, `src/spec/repair.test.ts#E7`.
- R19-E4 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.

## parent#R20

- R20-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.
- R20-E2 (induced, from mapping.md R20) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-conservative`, `reconcile-unsure`.
- R20-E3 (induced, from src/spec/conservative.ts conservative) spec -> script `src/spec`: [conservative UC1](../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`, `src/spec/conservative.test.ts#E2`, `src/spec/conservative.test.ts#E3`, `src/spec/conservative.test.ts#E4`, `src/spec/conservative.test.ts#E5`, `src/spec/conservative.test.ts#E6`, `src/spec/conservative.test.ts#E7`, `src/spec/conservative.test.ts#E8`.

## parent#R21

- R21-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-purpose-shift`.
- R21-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-new-purpose`.

## parent#R22

- R22-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`, `impl-conflict-ask`.
- R22-E2 (induced, from mapping.md R22) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
- R22-E3 (induced, from src/sdd/changes.ts changes) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.

## parent#R23

- R23-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`.
- R23-E2 (induced, from mapping.md R23) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.

## parent#R24

- R24-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-conflict-ask`.

## parent#R25

- R25-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `impl-new-goal`, `update-no-spec`.
- R25-E2 (induced, from mapping.md R25) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
- R25-E3 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-from-code`.

## parent#R26

- R26-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-conservative`.
- R26-E2 (induced, from mapping.md R26) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-conservative`, `reconcile-conflict`.

## parent#R27

- R27-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-replaces-induced`.
- R27-E2 (induced, from mapping.md R27) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.

## parent#R28

- R28-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-both-ends`.
- R28-E2 (induced, from src/sdd/changes.ts changes) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.

## parent#R29

- R29-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`, `deprecate-with-dependents`.
- R29-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`, `write-deprecate-same`.
- R29-E3 (induced, from src/spec/deprecate.ts deprecate) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E1`, `src/spec/deprecate.test.ts#E2`, `src/spec/deprecate.test.ts#E3`, `src/spec/deprecate.test.ts#E4`.

## parent#R30

- R30-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
- R30-E3 (induced, from skills/sdd/SKILL.md step 7 and skills/implement-workflow/references/deprecate.md; revised by the split, parent R227) sdd -> implement: [implement UC12](../../skills/implement-workflow/implement-workflow.spec.md#uc12--keep-a-deprecated-features-verdicts-a2). Tests: implement-workflow cases `deprecate-verdict-changed`.
- R30-E2 (induced, from src/verdicts/compare.ts compareFiles) implement -> script `src/verdicts`: [compare UC1](../../src/verdicts/compare.spec.md#uc1--compare-a-record-with-the-record-before-a1). Tests: vitest tests `src/verdicts/compare.test.ts#E1`, `src/verdicts/compare.test.ts#E2`, `src/verdicts/compare.test.ts#E3`, `src/verdicts/compare.test.ts#E4`, `src/verdicts/compare.test.ts#E5`, `src/verdicts/compare.test.ts#E6`.

## parent#R31

- R31-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
- R31-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-replaced`, `write-deprecate-bare`.

## parent#R32

- R32-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-no-replacement`.
- R32-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`, `ask-deprecate-missing`.

## parent#R33

- R33-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-with-dependents`.
- R33-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.

## parent#R34

- R34-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-already`, `deprecate-change-replacement`.
- R34-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-delete-deprecated`.
- R34-E3 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`.

## parent#R35

- R35-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`, `delete-remove-alias`.
- R35-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
- R35-E3 (induced, from mapping.md R35) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
- R35-E4 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.

## parent#R36

- R36-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.
- R36-E7 (induced, from skills/sdd/SKILL.md step 7 and skills/implement-workflow/references/delete.md; revised by the split, parent R227) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-leftover-reference`.
- R36-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
- R36-E3 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
- R36-E4 (induced, from mapping.md R36) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
- R36-E5 (induced, from src/delete/leftovers.ts findLeftovers) implement -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
- R36-E6 (induced, from src/delete/leftovers.ts findLeftovers) code -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.

## parent#R37

- R37-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-settled-dependent`.
- R37-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.
- R37-E3 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.

## parent#R38

- R38-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-unsettled-dependent`.
- R38-E2 (induced, from mapping.md R38) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
- R38-E3 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
- R38-E4 (induced, from mapping.md R38) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
- R38-E5 (induced, from mapping.md R38) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.

## parent#R39

- R39-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.

## parent#R40

- R40-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.
- R40-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
- R40-E3 (induced, from mapping.md R40) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.

## parent#R54

- R54-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`.
- R54-E2 (induced, from mapping.md R54) implement -> spec: [spec UC6](../../skills/spec-controller/spec-controller.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec-controller cases `write-failed-evidence`.
- R54-E3 (induced, from src/implement/revisions.ts revisions) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.

## parent#R59

- R59-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
- R59-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.

## parent#R71

- R71-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing`.
- R71-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-missing`.

## parent#R72

- R72-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-missing`.
- R72-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.

## parent#R73

- R73-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.

## parent#R74

- R74-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-missing`.
- R74-E2 (induced, from skills/sdd/SKILL.md steps 2 and 5; revised by the split, parent R227) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.

## parent#R75

- R75-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing-impl`.

## parent#R76

- R76-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-code-no-statement`.

## parent#R77

- R77-E1 (induced, from skills/sdd/SKILL.md step 1; revised by the split, parent R227) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-no-spec`.
- R77-E2 (induced, from mapping.md R77) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.
- R77-E3 (induced, from mapping.md R77) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
- R77-E4 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-from-code`.

## parent#R78

- R78-E1 (induced, from skills/sdd/SKILL.md step 7; revised by the split, parent R227) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`.
- R78-E2 (induced, from src/implement/revisions.ts revisions) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.

## parent#R258

- R258-E1 (induced, from src/implement/revisions.ts revisions, kind judge; moved from R78-E3, whose ID is not reused, by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.
- R258-E2 (induced, from skills/implement-workflow/references/gate.md steps 3 and 4) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.

## parent#R65

- R65-E1 (induced, from skills/code-controller/SKILL.md Gate steps 10 and 11; parent R246, R253) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-judge-finding`.

## parent#R112

- R112-E1 (induced, from skills/code-controller/SKILL.md Gate steps 10 and 11; parent R246, R253) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
- R112-E2 (induced, from skills/implement-workflow/SKILL.md step 3; parent R246) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.

## parent#R245

- R245-E1 (induced, from skills/code-controller/references sdd.builder.*.default.md and sdd.architect.default.md Build and Grade halves) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `build-agent-skill-check-clean`, `skill-by-method`.
- R245-E2 (induced, from skills/implement-workflow/references/sdd.oracle.default.md Build and Grade halves) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.

## parent#R246

- R246-E1 (induced, from skills/code-controller/SKILL.md Gate step 10 and references/judge.md) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
- R246-E2 (induced, from skills/code-controller/SKILL.md Reconcile step 5; folds the fresh architecture review into the judge) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `reconcile-judge-once`.

## parent#R248

- R248-E1 (induced, from skills/implement-workflow/SKILL.md step 6) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.

## parent#R249

- R249-E1 (induced, from skills/code-controller/references/judge.md steps 1 and 2; Q215 recommended) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`.

## parent#R250

- R250-E1 (induced, from skills/code-controller/references/judge.md Run the judge step 3) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-accepted`.

## parent#R251

- R251-E1 (induced, from skills/code-controller/references/judge.md Remediate a finding) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `judge-remediate`.
- R251-E2 (induced, from skills/implement-workflow/references/gate.md steps 3 and 4; parent R258, was parent R78 until the split for J32) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
- R251-E3 (induced, from src/implement/revisions.ts revisions, kind judge) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.

## parent#R247

- R247-E1 (induced, from skills/spec-controller/SKILL.md step 7 and references/judge.md; spec-controller.spec.md E139 to E143) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `write-cold-judge`, `ready-judge-findings-only`, `ready-no-subagent`.
- R247-E2 (induced, from src/spec/ready.ts readiness; ready.spec.md E9) spec -> script `src/spec`: [ready UC1](../../src/spec/ready.spec.md#uc1--check-whether-a-design-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E9`.
- R247-E3 (induced, from src/verdicts/record.ts record ready; record.spec.md E26, E30) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E30`.

## parent#R238

- R238-E1 (induced, from skills/spec-controller/SKILL.md step 7; spec-controller.spec.md E141) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `ready-waits-on-judge`, `write-cold-judge`.
- R238-E2 (induced, from src/verdicts/record.ts record ready; record.spec.md E26, E29) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E29`.
- R238-E3 (induced, from src/verdicts/read.ts stale; read.spec.md E16, E17) spec -> script `src/verdicts`: [read UC3](../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E16`, `src/verdicts/read.test.ts#E17`.

## parent#R254

- R254-E1 (induced, from package.json check:trace and src/realization/trace.ts checkTraces) verify -> script `src/realization`: [trace UC1](../../src/realization/trace.spec.md#uc1--check-that-each-criterion-in-force-is-graphed-or-listed-untraced-a1-a2-a3). Tests: vitest tests `src/realization/trace.test.ts#E1`, `src/realization/trace.test.ts#E2`, `src/realization/trace.test.ts#E3`, `src/realization/trace.test.ts#E4`, `src/realization/trace.test.ts#E5`, `src/realization/trace.test.ts#E6`, `src/realization/trace.test.ts#E7`, `src/realization/trace.test.ts#E8`, `src/realization/trace.test.ts#E9`, `src/realization/trace.test.ts#E10`, `src/realization/trace.test.ts#E11`.
- R254-E2 (induced, from skills/code-controller/SKILL.md Write step 5) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1). Tests: code-controller cases `write-trace-lists-unlisted`.

## parent#R278

- R278-E1 (induced, from skills/spec-controller/references/judge.md step 4; spec-controller.spec.md E145) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3). Tests: spec-controller cases `ready-no-subagent`, `reconcile-no-subagent`.
- R278-E2 (induced, from skills/code-controller/references/judge.md step 4; code-controller.spec.md E134) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-no-subagent`, `reconcile-judge-no-subagent`.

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
- parent#R199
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
- parent#R279
- parent#R280
- parent#R281
- parent#R282
- parent#R283
- parent#R284
- parent#R285
- parent#R286
- parent#R287
- parent#R288
- parent#R289
- parent#R291
- parent#R292
- parent#R293
- parent#R294
- parent#R295
- parent#R299
- parent#R300
