# Realization: feature

The realization of the [feature](README.md) design spec: for each design criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent R204). It differs from
RUP's in grain (a design criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `implement`
holds it (parent R189, R193).

Each section is one design criterion, joined by its key `feature#R<n>` (parent R195). Each line is one edge, in the
statement-line form of parent R199: an ID, a state, and the text, which names the caller and the called piece and cites
the called piece's intent part with a link. The edges are induced, since the Architect reads them off how the code is
split (parent R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

## feature#R6

- R6-E1 (induced, from mapping.md R6) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-new`, `create-placed-states`.
- R6-E2 (induced, from mapping.md R6) feature -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1-a2). Tests: spec cases `ask-place-words`, `write-place-words`.
- R6-E3 (induced, from src/spec/validate.ts validate) spec -> script `src/spec`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E1`, `src/spec/validate.test.ts#E2`, `src/spec/validate.test.ts#E4`, `src/spec/validate.test.ts#E5`, `src/spec/validate.test.ts#E6`.
- R6-E4 (induced, from src/spec/statement.ts parseStatement) spec -> script `src/spec`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E8`.
- R6-E5 (induced, from src/spec/statement.ts lint) spec -> script `src/spec`: [statement UC2](../../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`, `src/spec/statement.test.ts#E10`.
- R6-E6 (induced, from src/spec/ids.ts nextId) spec -> script `src/spec`: [ids UC1](../../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E1`, `src/spec/ids.test.ts#E2`, `src/spec/ids.test.ts#E3`, `src/spec/ids.test.ts#E4`.
- R6-E7 (induced, from src/spec/facts.ts facts) spec -> script `src/spec`: [facts UC1](../../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E1`, `src/spec/facts.test.ts#E2`, `src/spec/facts.test.ts#E3`, `src/spec/facts.test.ts#E6`.

## feature#R7

- R7-E1 (induced, from mapping.md R7) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-placed-states`.
- R7-E2 (induced, from mapping.md R7) feature -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: implement cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined`.
- R7-E3 (induced, from src/verdicts/verdicts.ts gate) implement -> script `src/verdicts`: [verdicts UC2](../../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
- R7-E4 (induced, from src/realization/select.ts selectDesign) implement -> script `src/realization`: [select UC1](../../../src/realization/select.spec.md#uc1--select-the-tests-a-design-criterion-involves-a1-a2). Tests: vitest tests `src/realization/select.test.ts#E1`, `src/realization/select.test.ts#E2`, `src/realization/select.test.ts#E3`, `src/realization/select.test.ts#E4`, `src/realization/select.test.ts#E5`, `src/realization/select.test.ts#E6`, `src/skill-scripts/implement/select.test.ts#E1`.
- R7-E5 (induced, from src/verdicts/check.ts checkVerdict) implement -> script `src/verdicts`: [check UC1](../../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
- R7-E6 (induced, from src/verdicts/verdicts.ts decideGate) implement -> script `src/verdicts`: [verdicts UC6](../../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
- R7-E7 (induced, from src/realization/check.ts checkRealization) implement -> script `src/realization`: [check UC1](../../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E1`, `src/realization/check.test.ts#E2`, `src/realization/check.test.ts#E3`, `src/realization/check.test.ts#E4`, `src/realization/check.test.ts#E5`, `src/realization/check.test.ts#E6`, `src/realization/check.test.ts#E7`, `src/realization/check.test.ts#E8`, `src/realization/check.test.ts#E9`.

## feature#R8

- R8-E1 (induced, from mapping.md R8) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `overlap`, `create-overlap`.
- R8-E2 (induced, from mapping.md R8) feature -> spec: [spec UC2](../../../skills/spec/spec.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec cases `ask-new-intent`, `ask-new-intent-single`.

## feature#R9

- R9-E1 (induced, from mapping.md R9) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-conflict`.

## feature#R10

- R10-E1 (induced, from mapping.md R10) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-vague`.
- R10-E2 (induced, from mapping.md R10) feature -> spec: [spec UC2](../../../skills/spec/spec.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec cases `ask-new-intent`, `ask-new-intent-single`.

## feature#R11

- R11-E1 (induced, from mapping.md R11) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-miss-need-failing`.
- R11-E2 (induced, from mapping.md R11) feature -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1-a2). Tests: spec cases `ask-place-words`, `write-place-words`.

## feature#R12

- R12-E1 (induced, from mapping.md R12) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`.
- R12-E2 (induced, from mapping.md R12) feature -> spec: [spec UC5](../../../skills/spec/spec.spec.md#uc5--revise-the-spec-after-a-missed-need-a1). Tests: spec cases `write-missed-need`, `write-missed-need-settled`.

## feature#R14

- R14-E1 (induced, from mapping.md R14) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-edit-report`.
- R14-E2 (induced, from src/feature/changes.ts changes) feature -> script `src/feature`: [changes UC1](../../../src/feature/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/feature/changes.test.ts#E1`, `src/feature/changes.test.ts#E2`, `src/feature/changes.test.ts#E3`, `src/feature/changes.test.ts#E4`, `src/feature/changes.test.ts#E5`, `src/feature/changes.test.ts#E6`.

## feature#R15

- R15-E1 (induced, from mapping.md R15) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-edit-report`.
- R15-E2 (induced, from mapping.md R15) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-down`.

## feature#R16

- R16-E1 (induced, from mapping.md R16) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-edit-report`.

## feature#R17

- R17-E1 (induced, from mapping.md R17) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-same-feature-conflict`.

## feature#R18

- R18-E1 (induced, from mapping.md R18) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-cross-conflict`.

## feature#R19

- R19-E1 (induced, from mapping.md R19) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-edit-report`.
- R19-E2 (induced, from mapping.md R19) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative`.
- R19-E3 (induced, from src/spec/repair.ts repair) spec -> script `src/spec`: [repair UC1](../../../src/spec/repair.spec.md#uc1--decide-which-statement-of-a-conflict-changes-a1). Tests: vitest tests `src/spec/repair.test.ts#E1`, `src/spec/repair.test.ts#E2`, `src/spec/repair.test.ts#E3`, `src/spec/repair.test.ts#E4`, `src/spec/repair.test.ts#E5`, `src/spec/repair.test.ts#E6`, `src/spec/repair.test.ts#E7`.

## feature#R20

- R20-E1 (induced, from mapping.md R20) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-reword`.
- R20-E2 (induced, from mapping.md R20) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-conservative`, `reconcile-unsure`.
- R20-E3 (induced, from src/spec/conservative.ts conservative) spec -> script `src/spec`: [conservative UC1](../../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`, `src/spec/conservative.test.ts#E2`, `src/spec/conservative.test.ts#E3`, `src/spec/conservative.test.ts#E4`, `src/spec/conservative.test.ts#E5`, `src/spec/conservative.test.ts#E6`, `src/spec/conservative.test.ts#E7`, `src/spec/conservative.test.ts#E8`.

## feature#R21

- R21-E1 (induced, from mapping.md R21) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-purpose-shift`.
- R21-E2 (induced, from mapping.md R21) feature -> spec: [spec UC3](../../../skills/spec/spec.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec cases `ask-edit-new-purpose`.

## feature#R22

- R22-E1 (induced, from mapping.md R22) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-new-behavior`, `impl-conflict-ask`.
- R22-E2 (induced, from mapping.md R22) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-from-code`.
- R22-E3 (induced, from src/feature/changes.ts changes) feature -> script `src/feature`: [changes UC1](../../../src/feature/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/feature/changes.test.ts#E1`, `src/feature/changes.test.ts#E2`, `src/feature/changes.test.ts#E3`, `src/feature/changes.test.ts#E4`, `src/feature/changes.test.ts#E5`, `src/feature/changes.test.ts#E6`.

## feature#R23

- R23-E1 (induced, from mapping.md R23) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-new-behavior`.
- R23-E2 (induced, from mapping.md R23) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-from-code`.

## feature#R24

- R24-E1 (induced, from mapping.md R24) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-conflict-ask`.

## feature#R25

- R25-E1 (induced, from mapping.md R25) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-new-goal`, `update-no-spec`.
- R25-E2 (induced, from mapping.md R25) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-from-code`.

## feature#R26

- R26-E1 (induced, from mapping.md R26) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-conservative`.
- R26-E2 (induced, from mapping.md R26) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-conservative`, `reconcile-conflict`.

## feature#R27

- R27-E1 (induced, from mapping.md R27) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `impl-replaces-induced`.
- R27-E2 (induced, from mapping.md R27) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-code`.

## feature#R28

- R28-E1 (induced, from mapping.md R28) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-both-ends`.
- R28-E2 (induced, from src/feature/changes.ts changes) feature -> script `src/feature`: [changes UC1](../../../src/feature/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/feature/changes.test.ts#E1`, `src/feature/changes.test.ts#E2`, `src/feature/changes.test.ts#E3`, `src/feature/changes.test.ts#E4`, `src/feature/changes.test.ts#E5`, `src/feature/changes.test.ts#E6`.

## feature#R29

- R29-E1 (induced, from mapping.md R29) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-basic`, `deprecate-with-dependents`.
- R29-E2 (induced, from mapping.md R29) feature -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-replaced`, `write-deprecate-bare`, `write-deprecate-change`.
- R29-E3 (induced, from src/spec/deprecate.ts deprecate) spec -> script `src/spec`: [deprecate UC1](../../../src/spec/deprecate.spec.md#uc1--mark-a-features-design-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E1`, `src/spec/deprecate.test.ts#E2`, `src/spec/deprecate.test.ts#E3`, `src/spec/deprecate.test.ts#E4`.

## feature#R30

- R30-E1 (induced, from mapping.md R30) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-basic`, `deprecate-verdict-changed`.
- R30-E2 (induced, from src/verdicts/compare.ts compareFiles) feature -> script `src/verdicts`: [compare UC1](../../../src/verdicts/compare.spec.md#uc1--compare-a-record-with-the-record-before-a1). Tests: vitest tests `src/verdicts/compare.test.ts#E1`, `src/verdicts/compare.test.ts#E2`, `src/verdicts/compare.test.ts#E3`, `src/verdicts/compare.test.ts#E4`, `src/verdicts/compare.test.ts#E5`, `src/verdicts/compare.test.ts#E6`.

## feature#R31

- R31-E1 (induced, from mapping.md R31) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-basic`.
- R31-E2 (induced, from mapping.md R31) feature -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-replaced`, `write-deprecate-bare`.

## feature#R32

- R32-E1 (induced, from mapping.md R32) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-no-replacement`.
- R32-E2 (induced, from mapping.md R32) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`, `ask-deprecate-missing`.

## feature#R33

- R33-E1 (induced, from mapping.md R33) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-with-dependents`.
- R33-E2 (induced, from mapping.md R33) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`.

## feature#R34

- R34-E1 (induced, from mapping.md R34) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-already`, `deprecate-change-replacement`.
- R34-E2 (induced, from mapping.md R34) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-delete-deprecated`.
- R34-E3 (induced, from mapping.md R34) feature -> spec: [spec UC7](../../../skills/spec/spec.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec cases `write-deprecate-change`.

## feature#R35

- R35-E1 (induced, from mapping.md R35) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-basic`, `delete-remove-alias`.
- R35-E2 (induced, from mapping.md R35) feature -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R35-E3 (induced, from mapping.md R35) feature -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--delete-a-features-implementation-a1). Tests: implement cases `delete-write`.

## feature#R36

- R36-E1 (induced, from mapping.md R36) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-basic`, `delete-leftover-reference`.
- R36-E2 (induced, from mapping.md R36) feature -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R36-E3 (induced, from mapping.md R36) feature -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: implement cases `delete-ask`.
- R36-E4 (induced, from mapping.md R36) feature -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--delete-a-features-implementation-a1). Tests: implement cases `delete-write`.
- R36-E5 (induced, from src/delete/leftovers.ts findLeftovers) feature -> script `src/delete`: [leftovers UC1](../../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
- R36-E6 (induced, from src/delete/leftovers.ts findLeftovers) implement -> script `src/delete`: [leftovers UC1](../../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.

## feature#R37

- R37-E1 (induced, from mapping.md R37) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-settled-dependent`.
- R37-E2 (induced, from mapping.md R37) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate`.
- R37-E3 (induced, from mapping.md R37) feature -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.

## feature#R38

- R38-E1 (induced, from mapping.md R38) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-unsettled-dependent`.
- R38-E2 (induced, from mapping.md R38) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-down`.
- R38-E3 (induced, from mapping.md R38) feature -> spec: [spec UC8](../../../skills/spec/spec.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec cases `write-delete`.
- R38-E4 (induced, from mapping.md R38) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-from-code`.
- R38-E5 (induced, from mapping.md R38) feature -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--delete-a-features-implementation-a1). Tests: implement cases `delete-write`.

## feature#R39

- R39-E1 (induced, from mapping.md R39) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-basic`.

## feature#R40

- R40-E1 (induced, from mapping.md R40) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-shared-code`.
- R40-E2 (induced, from mapping.md R40) feature -> implement: [implement UC1](../../../skills/implement/implement.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: implement cases `delete-ask`.
- R40-E3 (induced, from mapping.md R40) feature -> implement: [implement UC3](../../../skills/implement/implement.spec.md#uc3--delete-a-features-implementation-a1). Tests: implement cases `delete-write`.

## feature#R54

- R54-E1 (induced, from mapping.md R54) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`.
- R54-E2 (induced, from mapping.md R54) feature -> spec: [spec UC6](../../../skills/spec/spec.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec cases `write-failed-evidence`.
- R54-E3 (induced, from src/feature/revisions.ts revisions) feature -> script `src/feature`: [revisions UC1](../../../src/feature/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/feature/revisions.test.ts#E1`, `src/feature/revisions.test.ts#E2`, `src/feature/revisions.test.ts#E3`, `src/feature/revisions.test.ts#E4`.

## feature#R59

- R59-E1 (induced, from mapping.md R59) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-placed-states`.
- R59-E2 (induced, from mapping.md R59) feature -> spec: [spec UC1](../../../skills/spec/spec.spec.md#uc1--place-the-councils-words-a1-a2). Tests: spec cases `ask-place-words`, `write-place-words`.

## feature#R71

- R71-E1 (induced, from mapping.md R71) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-missing`.
- R71-E2 (induced, from mapping.md R71) feature -> spec: [spec UC3](../../../skills/spec/spec.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec cases `ask-edit-missing`.

## feature#R72

- R72-E1 (induced, from mapping.md R72) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-missing`.
- R72-E2 (induced, from mapping.md R72) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate-missing`.

## feature#R73

- R73-E1 (induced, from mapping.md R73) Council -> feature: [feature UC3](../../../skills/feature/feature.spec.md#uc3--deprecate-a-feature-a1). Tests: feature cases `deprecate-basic`.

## feature#R74

- R74-E1 (induced, from mapping.md R74) Council -> feature: [feature UC4](../../../skills/feature/feature.spec.md#uc4--delete-a-feature-a1). Tests: feature cases `delete-missing`.
- R74-E2 (induced, from mapping.md R74) feature -> spec: [spec UC4](../../../skills/spec/spec.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec cases `ask-deprecate-missing`.

## feature#R75

- R75-E1 (induced, from mapping.md R75) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-missing-impl`.

## feature#R76

- R76-E1 (induced, from mapping.md R76) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-code-no-statement`.

## feature#R77

- R77-E1 (induced, from mapping.md R77) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-no-spec`.
- R77-E2 (induced, from mapping.md R77) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-code`.
- R77-E3 (induced, from mapping.md R77) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-from-code`.

## feature#R78

- R78-E1 (induced, from mapping.md R78) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-gate-stuck`, `gate-unattainable`.
- R78-E2 (induced, from src/feature/revisions.ts revisions) feature -> script `src/feature`: [revisions UC1](../../../src/feature/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/feature/revisions.test.ts#E1`, `src/feature/revisions.test.ts#E2`, `src/feature/revisions.test.ts#E3`, `src/feature/revisions.test.ts#E4`.

## feature#R100

- R100-E1 (induced, from mapping.md R100) Council -> feature: [feature UC1](../../../skills/feature/feature.spec.md#uc1--create-a-feature-a1). Tests: feature cases `create-oracle-finding`.
- R100-E2 (induced, from mapping.md R100) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-oracle-settled`.

## feature#R101

- R101-E1 (induced, from mapping.md R101) feature -> spec: [spec UC9](../../../skills/spec/spec.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1-a2). Tests: spec cases `reconcile-review`.
- R101-E2 (induced, from mapping.md R101) feature -> implement: [implement UC4](../../../skills/implement/implement.spec.md#uc4--reconcile-changed-code-into-statements-a1-a2). Tests: implement cases `reconcile-architecture`.

## feature#R102

- R102-E1 (induced, from mapping.md R102) Council -> feature: [feature UC2](../../../skills/feature/feature.spec.md#uc2--update-a-feature-a1). Tests: feature cases `update-oracle-settled`.
- R102-E2 (induced, from mapping.md R102) feature -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: implement cases `gate-known-failing`, `gate-own-failure`, `gate-no-base-untouched`, `gate-no-base-touched`, `gate-eval-base-reuse`.
- R102-E3 (induced, from src/verdicts/verdicts.ts gate) implement -> script `src/verdicts`: [verdicts UC2](../../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
- R102-E4 (induced, from src/realization/select.ts reverseIndex) implement -> script `src/realization`: [select UC2](../../../src/realization/select.spec.md#uc2--find-the-design-criteria-a-change-touches-a1). Tests: vitest tests `src/realization/select.test.ts#E7`, `src/realization/select.test.ts#E8`, `src/realization/select.test.ts#E9`, `src/realization/select.test.ts#E10`, `src/realization/select.test.ts#E11`.
- R102-E5 (induced, from src/verdicts/hash.ts hashInputs) implement -> script `src/verdicts`: [hash UC1](../../../src/verdicts/hash.spec.md#uc1--record-the-hashes-a-row-rests-on-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E1`, `src/verdicts/hash.test.ts#E2`, `src/verdicts/hash.test.ts#E3`, `src/verdicts/hash.test.ts#E4`.
- R102-E6 (induced, from src/verdicts/hash.ts staleness) implement -> script `src/verdicts`: [hash UC2](../../../src/verdicts/hash.spec.md#uc2--decide-whether-a-standing-row-still-stands-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E4`, `src/verdicts/hash.test.ts#E5`, `src/verdicts/hash.test.ts#E6`, `src/verdicts/hash.test.ts#E7`.
- R102-E7 (induced, from src/verdicts/record.ts writeRow) implement -> script `src/verdicts`: [record UC1](../../../src/verdicts/record.spec.md#uc1--record-a-functional-verdict-a1). Tests: vitest tests `src/verdicts/record.test.ts#E1`, `src/verdicts/record.test.ts#E7`, `src/verdicts/record.test.ts#E9`, `src/verdicts/record.test.ts#E10`, `src/verdicts/record.test.ts#E11`.
- R102-E8 (induced, from src/verdicts/check.ts checkVerdict) implement -> script `src/verdicts`: [check UC1](../../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
- R102-E9 (induced, from src/verdicts/read.ts markStaleness) implement -> script `src/verdicts`: [read UC1](../../../src/verdicts/read.spec.md#uc1--decide-whether-the-rows-of-a-record-still-stand-a1-a2). Tests: vitest tests `src/verdicts/read.test.ts#E1`, `src/verdicts/read.test.ts#E2`, `src/verdicts/read.test.ts#E3`, `src/verdicts/read.test.ts#E4`.
- R102-E10 (induced, from src/verdicts/verdicts.ts decideGate) implement -> script `src/verdicts`: [verdicts UC6](../../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
- R102-E11 (induced, from src/realization/serves.ts serves) implement -> script `src/realization`: [serves UC1](../../../src/realization/serves.spec.md#uc1--name-the-design-criteria-a-piece-or-a-test-serves-a1-a2). Tests: vitest tests `src/realization/serves.test.ts#E1`, `src/realization/serves.test.ts#E2`, `src/realization/serves.test.ts#E3`, `src/realization/serves.test.ts#E4`, `src/realization/serves.test.ts#E5`, `src/realization/serves.test.ts#E6`, `src/realization/serves.test.ts#E7`.

## Untraced

None: every design criterion of the feature spec has a collaboration graph above (47 criteria, 121 edges).
