# Realization: implement

The realization of the [implement](README.md) design spec: for each design criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent R204). It differs from
RUP's in grain (a design criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `code`
holds it (parent R189, R193).

Each section is one design criterion, joined by its key `implement#R<n>` (parent R195). Each line is one edge, in the
statement-line form of parent R199: an ID, a state, and the text, which names the caller and the called piece and cites
the called piece's intent part with a link. The edges are induced, since the Architect reads them off how the code is
split (parent R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

## implement#R6

- R6-E1 (induced, from mapping.md R6) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-new`, `create-placed-states`.
- R6-E2 (induced, from mapping.md R6) implement -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1). Tests: spec cases `ask-place-words`, `write-place-words`.
- R6-E3 (induced, from src/spec/validate.ts validate) spec -> script `src/spec`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E1`, `src/spec/validate.test.ts#E2`, `src/spec/validate.test.ts#E4`, `src/spec/validate.test.ts#E5`, `src/spec/validate.test.ts#E6`.
- R6-E4 (induced, from src/spec/statement.ts parseStatement) spec -> script `src/spec`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E8`.
- R6-E5 (induced, from src/spec/statement.ts lint) spec -> script `src/spec`: [statement UC2](../../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`, `src/spec/statement.test.ts#E10`.
- R6-E6 (induced, from src/spec/ids.ts nextId) spec -> script `src/spec`: [ids UC1](../../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E1`, `src/spec/ids.test.ts#E2`, `src/spec/ids.test.ts#E3`, `src/spec/ids.test.ts#E4`.
- R6-E7 (induced, from src/spec/facts.ts facts) spec -> script `src/spec`: [facts UC1](../../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E1`, `src/spec/facts.test.ts#E2`, `src/spec/facts.test.ts#E3`, `src/spec/facts.test.ts#E6`.

## implement#R7

- R7-E1 (induced, from mapping.md R7) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-placed-states`.
- R7-E2 (induced, from mapping.md R7) implement -> code: [code UC5](../../../skills/code/code.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined`.
- R7-E3 (induced, from src/verdicts/verdicts.ts gate) code -> script `src/verdicts`: [verdicts UC2](../../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
- R7-E4 (induced, from src/realization/select.ts selectDesign) code -> script `src/realization`: [select UC1](../../../src/realization/select.spec.md#uc1--select-the-tests-a-design-criterion-involves-a1-a2). Tests: vitest tests `src/realization/select.test.ts#E1`, `src/realization/select.test.ts#E2`, `src/realization/select.test.ts#E3`, `src/realization/select.test.ts#E4`, `src/realization/select.test.ts#E5`, `src/realization/select.test.ts#E6`, `src/skill-scripts/code/select.test.ts#E1`.
- R7-E5 (induced, from src/verdicts/check.ts checkVerdict) code -> script `src/verdicts`: [check UC1](../../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
- R7-E6 (induced, from src/verdicts/verdicts.ts decideGate) code -> script `src/verdicts`: [verdicts UC6](../../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
- R7-E7 (induced, from src/realization/check.ts checkRealization) code -> script `src/realization`: [check UC1](../../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E1`, `src/realization/check.test.ts#E2`, `src/realization/check.test.ts#E3`, `src/realization/check.test.ts#E4`, `src/realization/check.test.ts#E5`, `src/realization/check.test.ts#E6`, `src/realization/check.test.ts#E7`, `src/realization/check.test.ts#E8`, `src/realization/check.test.ts#E9`.

## implement#R8

- R8-E1 (induced, from mapping.md R8) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `overlap`, `create-overlap`.
- R8-E2 (induced, from mapping.md R8) implement -> spec: [spec UC2](../../../skills/spec/spec.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec cases `ask-new-intent`, `ask-new-intent-single`.

## implement#R9

- R9-E1 (induced, from mapping.md R9) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-conflict`.

## implement#R10

- R10-E1 (induced, from mapping.md R10) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-vague`.
- R10-E2 (induced, from mapping.md R10) implement -> spec: [spec UC2](../../../skills/spec/spec.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec cases `ask-new-intent`, `ask-new-intent-single`.

## implement#R11

- R11-E1 (induced, from mapping.md R11) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-miss-need-failing`.
- R11-E2 (induced, from mapping.md R11) implement -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1). Tests: spec cases `ask-place-words`, `write-place-words`.

## implement#R12

- R12-E1 (induced, from mapping.md R12) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`.
- R12-E2 (induced, from mapping.md R12) implement -> spec: [spec UC5](../../../skills/spec/spec.spec.md#uc5--revise-the-spec-after-a-missed-need-a1). Tests: spec cases `write-missed-need`, `write-missed-need-settled`.

## implement#R14

- R14-E1 (induced, from mapping.md R14) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-edit-report`.
- R14-E2 (induced, from src/implement/changes.ts changes) implement -> script `src/implement`: [changes UC1](../../../src/implement/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/implement/changes.test.ts#E1`, `src/implement/changes.test.ts#E2`, `src/implement/changes.test.ts#E3`, `src/implement/changes.test.ts#E4`, `src/implement/changes.test.ts#E5`, `src/implement/changes.test.ts#E6`.

## implement#R15

- R15-E1 (induced, from mapping.md R15) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-edit-report`.
- R15-E2 (induced, from mapping.md R15) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-down`.

## implement#R16

- R16-E1 (induced, from mapping.md R16) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-edit-report`.

## implement#R17

- R17-E1 (induced, from mapping.md R17) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-same-feature-conflict`.

## implement#R18

- R18-E1 (induced, from mapping.md R18) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-cross-conflict`.

## implement#R19

- R19-E1 (induced, from mapping.md R19) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-edit-report`.
- R19-E2 (induced, from mapping.md R19) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative`.
- R19-E3 (induced, from src/spec/repair.ts repair) spec -> script `src/spec`: [repair UC1](../../../src/spec/repair.spec.md#uc1--decide-which-statement-of-a-conflict-changes-a1). Tests: vitest tests `src/spec/repair.test.ts#E1`, `src/spec/repair.test.ts#E2`, `src/spec/repair.test.ts#E3`, `src/spec/repair.test.ts#E4`, `src/spec/repair.test.ts#E5`, `src/spec/repair.test.ts#E6`, `src/spec/repair.test.ts#E7`.

## implement#R20

- R20-E1 (induced, from mapping.md R20) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-reword`.
- R20-E2 (induced, from mapping.md R20) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-conservative`, `reconcile-unsure`.
- R20-E3 (induced, from src/spec/conservative.ts conservative) spec -> script `src/spec`: [conservative UC1](../../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`, `src/spec/conservative.test.ts#E2`, `src/spec/conservative.test.ts#E3`, `src/spec/conservative.test.ts#E4`, `src/spec/conservative.test.ts#E5`, `src/spec/conservative.test.ts#E6`, `src/spec/conservative.test.ts#E7`, `src/spec/conservative.test.ts#E8`.

## implement#R21

- R21-E1 (induced, from mapping.md R21) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-purpose-shift`.
- R21-E2 (induced, from mapping.md R21) implement -> spec: [spec UC3](../../../skills/spec/spec.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec cases `ask-edit-new-purpose`.

## implement#R22

- R22-E1 (induced, from mapping.md R22) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-new-behavior`, `impl-conflict-ask`.
- R22-E2 (induced, from mapping.md R22) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-from-code`.
- R22-E3 (induced, from src/implement/changes.ts changes) implement -> script `src/implement`: [changes UC1](../../../src/implement/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/implement/changes.test.ts#E1`, `src/implement/changes.test.ts#E2`, `src/implement/changes.test.ts#E3`, `src/implement/changes.test.ts#E4`, `src/implement/changes.test.ts#E5`, `src/implement/changes.test.ts#E6`.

## implement#R23

- R23-E1 (induced, from mapping.md R23) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-new-behavior`.
- R23-E2 (induced, from mapping.md R23) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-from-code`.

## implement#R24

- R24-E1 (induced, from mapping.md R24) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-conflict-ask`.

## implement#R25

- R25-E1 (induced, from mapping.md R25) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-new-goal`, `update-no-spec`.
- R25-E2 (induced, from mapping.md R25) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-from-code`.

## implement#R26

- R26-E1 (induced, from mapping.md R26) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-conservative`.
- R26-E2 (induced, from mapping.md R26) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-conservative`, `reconcile-conflict`.

## implement#R27

- R27-E1 (induced, from mapping.md R27) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `impl-replaces-induced`.
- R27-E2 (induced, from mapping.md R27) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-code`.

## implement#R28

- R28-E1 (induced, from mapping.md R28) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-both-ends`.
- R28-E2 (induced, from src/implement/changes.ts changes) implement -> script `src/implement`: [changes UC1](../../../src/implement/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/implement/changes.test.ts#E1`, `src/implement/changes.test.ts#E2`, `src/implement/changes.test.ts#E3`, `src/implement/changes.test.ts#E4`, `src/implement/changes.test.ts#E5`, `src/implement/changes.test.ts#E6`.

## implement#R29

- R29-E1 (induced, from mapping.md R29) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-basic`, `deprecate-with-dependents`.
- R29-E2 (induced, from mapping.md R29) implement -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-change`, `write-deprecate-same`.
- R29-E3 (induced, from src/spec/deprecate.ts deprecate) spec -> script `src/spec`: [deprecate UC1](../../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E1`, `src/spec/deprecate.test.ts#E2`, `src/spec/deprecate.test.ts#E3`, `src/spec/deprecate.test.ts#E4`.

## implement#R30

- R30-E1 (induced, from mapping.md R30) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-basic`, `deprecate-verdict-changed`.
- R30-E2 (induced, from src/verdicts/compare.ts compareFiles) implement -> script `src/verdicts`: [compare UC1](../../../src/verdicts/compare.spec.md#uc1--compare-a-record-with-the-record-before-a1). Tests: vitest tests `src/verdicts/compare.test.ts#E1`, `src/verdicts/compare.test.ts#E2`, `src/verdicts/compare.test.ts#E3`, `src/verdicts/compare.test.ts#E4`, `src/verdicts/compare.test.ts#E5`, `src/verdicts/compare.test.ts#E6`.

## implement#R31

- R31-E1 (induced, from mapping.md R31) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-basic`.
- R31-E2 (induced, from mapping.md R31) implement -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-replaced`, `write-deprecate-bare`.

## implement#R32

- R32-E1 (induced, from mapping.md R32) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-no-replacement`.
- R32-E2 (induced, from mapping.md R32) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`, `ask-deprecate-missing`.

## implement#R33

- R33-E1 (induced, from mapping.md R33) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-with-dependents`.
- R33-E2 (induced, from mapping.md R33) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`.

## implement#R34

- R34-E1 (induced, from mapping.md R34) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-already`, `deprecate-change-replacement`.
- R34-E2 (induced, from mapping.md R34) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-delete-deprecated`.
- R34-E3 (induced, from mapping.md R34) implement -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-change`.

## implement#R35

- R35-E1 (induced, from mapping.md R35) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-basic`, `delete-remove-alias`.
- R35-E2 (induced, from mapping.md R35) implement -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R35-E3 (induced, from mapping.md R35) implement -> code: [code UC3](../../../skills/code/code.spec.md#uc3--delete-a-features-implementation-a1). Tests: code cases `delete-write`.

## implement#R36

- R36-E1 (induced, from mapping.md R36) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-basic`, `delete-leftover-reference`.
- R36-E2 (induced, from mapping.md R36) implement -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R36-E3 (induced, from mapping.md R36) implement -> code: [code UC1](../../../skills/code/code.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code cases `delete-ask`.
- R36-E4 (induced, from mapping.md R36) implement -> code: [code UC3](../../../skills/code/code.spec.md#uc3--delete-a-features-implementation-a1). Tests: code cases `delete-write`.
- R36-E5 (induced, from src/delete/leftovers.ts findLeftovers) implement -> script `src/delete`: [leftovers UC1](../../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
- R36-E6 (induced, from src/delete/leftovers.ts findLeftovers) code -> script `src/delete`: [leftovers UC1](../../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.

## implement#R37

- R37-E1 (induced, from mapping.md R37) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-settled-dependent`.
- R37-E2 (induced, from mapping.md R37) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`.
- R37-E3 (induced, from mapping.md R37) implement -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.

## implement#R38

- R38-E1 (induced, from mapping.md R38) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-unsettled-dependent`.
- R38-E2 (induced, from mapping.md R38) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-down`.
- R38-E3 (induced, from mapping.md R38) implement -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R38-E4 (induced, from mapping.md R38) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-from-code`.
- R38-E5 (induced, from mapping.md R38) implement -> code: [code UC3](../../../skills/code/code.spec.md#uc3--delete-a-features-implementation-a1). Tests: code cases `delete-write`.

## implement#R39

- R39-E1 (induced, from mapping.md R39) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-basic`.

## implement#R40

- R40-E1 (induced, from mapping.md R40) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-shared-code`.
- R40-E2 (induced, from mapping.md R40) implement -> code: [code UC1](../../../skills/code/code.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code cases `delete-ask`.
- R40-E3 (induced, from mapping.md R40) implement -> code: [code UC3](../../../skills/code/code.spec.md#uc3--delete-a-features-implementation-a1). Tests: code cases `delete-write`.

## implement#R54

- R54-E1 (induced, from mapping.md R54) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`.
- R54-E2 (induced, from mapping.md R54) implement -> spec: [spec UC6](../../../skills/spec/spec.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec cases `write-failed-evidence`.
- R54-E3 (induced, from src/implement/revisions.ts revisions) implement -> script `src/implement`: [revisions UC1](../../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.

## implement#R59

- R59-E1 (induced, from mapping.md R59) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-placed-states`.
- R59-E2 (induced, from mapping.md R59) implement -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1). Tests: spec cases `ask-place-words`, `write-place-words`.

## implement#R71

- R71-E1 (induced, from mapping.md R71) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-missing`.
- R71-E2 (induced, from mapping.md R71) implement -> spec: [spec UC3](../../../skills/spec/spec.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec cases `ask-edit-missing`.

## implement#R72

- R72-E1 (induced, from mapping.md R72) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-missing`.
- R72-E2 (induced, from mapping.md R72) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate-missing`.

## implement#R73

- R73-E1 (induced, from mapping.md R73) Council -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--deprecate-a-feature-a1). Tests: implement cases `deprecate-basic`.

## implement#R74

- R74-E1 (induced, from mapping.md R74) Council -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--delete-a-feature-a1). Tests: implement cases `delete-missing`.
- R74-E2 (induced, from mapping.md R74) implement -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate-missing`.

## implement#R75

- R75-E1 (induced, from mapping.md R75) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-missing-impl`.

## implement#R76

- R76-E1 (induced, from mapping.md R76) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-code-no-statement`.

## implement#R77

- R77-E1 (induced, from mapping.md R77) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-no-spec`.
- R77-E2 (induced, from mapping.md R77) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-code`.
- R77-E3 (induced, from mapping.md R77) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-from-code`.

## implement#R78

- R78-E1 (induced, from mapping.md R78) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-gate-stuck`, `gate-unattainable`.
- R78-E2 (induced, from src/implement/revisions.ts revisions) implement -> script `src/implement`: [revisions UC1](../../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.

## implement#R100

- R100-E1 (induced, from mapping.md R100) Council -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--create-a-feature-a1). Tests: implement cases `create-oracle-finding`.
- R100-E2 (induced, from mapping.md R100) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-oracle-settled`.

## implement#R101

- R101-E1 (induced, from mapping.md R101) implement -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec cases `reconcile-review`.
- R101-E2 (induced, from mapping.md R101) implement -> code: [code UC4](../../../skills/code/code.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code cases `reconcile-architecture`.

## implement#R102

- R102-E1 (induced, from mapping.md R102) Council -> implement: [implement UC2](../../../skills/implement/implement.spec.md#uc2--update-a-feature-a1). Tests: implement cases `update-oracle-settled`.
- R102-E2 (induced, from mapping.md R102) implement -> code: [code UC5](../../../skills/code/code.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code cases `gate-known-failing`, `gate-own-failure`, `gate-no-base-untouched`, `gate-no-base-touched`, `gate-eval-base-reuse`.
- R102-E3 (induced, from src/verdicts/verdicts.ts gate) code -> script `src/verdicts`: [verdicts UC2](../../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
- R102-E4 (induced, from src/realization/select.ts reverseIndex) code -> script `src/realization`: [select UC2](../../../src/realization/select.spec.md#uc2--find-the-design-criteria-a-change-touches-a1). Tests: vitest tests `src/realization/select.test.ts#E7`, `src/realization/select.test.ts#E8`, `src/realization/select.test.ts#E9`, `src/realization/select.test.ts#E10`, `src/realization/select.test.ts#E11`.
- R102-E5 (induced, from src/verdicts/hash.ts hashInputs) code -> script `src/verdicts`: [hash UC1](../../../src/verdicts/hash.spec.md#uc1--record-the-hashes-a-row-rests-on-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E1`, `src/verdicts/hash.test.ts#E2`, `src/verdicts/hash.test.ts#E3`, `src/verdicts/hash.test.ts#E4`.
- R102-E6 (induced, from src/verdicts/hash.ts staleness) code -> script `src/verdicts`: [hash UC2](../../../src/verdicts/hash.spec.md#uc2--decide-whether-a-standing-row-still-stands-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E4`, `src/verdicts/hash.test.ts#E5`, `src/verdicts/hash.test.ts#E6`, `src/verdicts/hash.test.ts#E7`.
- R102-E7 (induced, from src/verdicts/record.ts writeRow) code -> script `src/verdicts`: [record UC1](../../../src/verdicts/record.spec.md#uc1--record-a-functional-verdict-a1). Tests: vitest tests `src/verdicts/record.test.ts#E1`, `src/verdicts/record.test.ts#E7`, `src/verdicts/record.test.ts#E9`, `src/verdicts/record.test.ts#E10`, `src/verdicts/record.test.ts#E11`.
- R102-E8 (induced, from src/verdicts/check.ts checkVerdict) code -> script `src/verdicts`: [check UC1](../../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
- R102-E9 (induced, from src/verdicts/read.ts markStaleness) code -> script `src/verdicts`: [read UC1](../../../src/verdicts/read.spec.md#uc1--decide-whether-the-rows-of-a-record-still-stand-a1-a2). Tests: vitest tests `src/verdicts/read.test.ts#E1`, `src/verdicts/read.test.ts#E2`, `src/verdicts/read.test.ts#E3`, `src/verdicts/read.test.ts#E4`.
- R102-E10 (induced, from src/verdicts/verdicts.ts decideGate) code -> script `src/verdicts`: [verdicts UC6](../../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
- R102-E11 (induced, from src/realization/serves.ts serves) code -> script `src/realization`: [serves UC1](../../../src/realization/serves.spec.md#uc1--name-the-design-criteria-a-piece-or-a-test-serves-a1-a2). Tests: vitest tests `src/realization/serves.test.ts#E1`, `src/realization/serves.test.ts#E2`, `src/realization/serves.test.ts#E3`, `src/realization/serves.test.ts#E4`, `src/realization/serves.test.ts#E5`, `src/realization/serves.test.ts#E6`, `src/realization/serves.test.ts#E7`.

## Untraced

None: every design criterion of the implement spec has a collaboration graph above (47 criteria, 121 edges).
