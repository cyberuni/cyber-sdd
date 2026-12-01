# Mapping: design criteria to functional criteria

The link between the design criteria of [feature](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and the tests mapped to it (R167). `implement` proposes the rows in its
Write result (parent R113, P33) and the workflow records them here. A design criterion with no row is untraced (listed
below) and its verdict is unevaluated until it has a row (R112). There is no separate acceptance check of a design
criterion (O72).

Every row is assumed (R118): a proposal, not settled. The first four rows come from the "serves" trace an earlier pass
added to unsettled functional criteria, moved here from those criteria; the rest are proposed from each functional
criterion's own "serves".

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R6 | `feature` cases `create-new`, `create-placed-states`; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R7 | `feature` cases `create-placed-states`; `implement` cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined` | assumed |
| R8 | `feature` cases `overlap`, `create-overlap`; `spec` cases `ask-new-intent`, `ask-new-intent-single` | assumed |
| R9 | `feature` cases `create-conflict` | assumed |
| R10 | `feature` cases `create-vague`; `spec` cases `ask-new-intent`, `ask-new-intent-single` | assumed |
| R11 | `feature` cases `create-miss-need-failing`; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R12 | `feature` cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`; `spec` cases `write-missed-need`, `write-missed-need-settled` | assumed |
| R14 | `feature` cases `update-edit-report` | assumed |
| R15 | `feature` cases `update-edit-report`; `spec` cases `reconcile-down` | assumed |
| R16 | `feature` cases `update-edit-report` | assumed |
| R17 | `feature` cases `update-same-feature-conflict` | assumed |
| R18 | `feature` cases `update-cross-conflict` | assumed |
| R19 | `feature` cases `update-edit-report`; `spec` cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative` | assumed |
| R20 | `feature` cases `update-reword`; `spec` cases `reconcile-conservative`, `reconcile-unsure` | assumed |
| R21 | `feature` cases `update-purpose-shift`; `spec` cases `ask-edit-new-purpose` | assumed |
| R22 | `feature` cases `impl-new-behavior`, `impl-conflict-ask`; `implement` cases `reconcile-from-code` | assumed |
| R23 | `feature` cases `impl-new-behavior`; `implement` cases `reconcile-from-code` | assumed |
| R24 | `feature` cases `impl-conflict-ask` | assumed |
| R25 | `feature` cases `impl-new-goal`, `update-no-spec`; `implement` cases `reconcile-from-code` | assumed |
| R26 | `feature` cases `impl-conservative`; `implement` cases `reconcile-conservative`, `reconcile-conflict` | assumed |
| R27 | `feature` cases `impl-replaces-induced`; `spec` cases `reconcile-code` | assumed |
| R28 | `feature` cases `update-both-ends` | assumed |
| R29 | `feature` cases `deprecate-basic`, `deprecate-with-dependents`; `spec` cases `write-deprecate-replaced`, `write-deprecate-bare`, `write-deprecate-change` | assumed |
| R30 | `feature` cases `deprecate-basic`, `deprecate-verdict-changed` | assumed |
| R31 | `feature` cases `deprecate-basic`; `spec` cases `write-deprecate-replaced`, `write-deprecate-bare` | assumed |
| R32 | `feature` cases `deprecate-no-replacement`; `spec` cases `ask-deprecate`, `ask-deprecate-missing` | assumed |
| R33 | `feature` cases `deprecate-with-dependents`; `spec` cases `ask-deprecate` | assumed |
| R34 | `feature` cases `deprecate-already`, `deprecate-change-replacement`; `spec` cases `ask-delete-deprecated`, `write-deprecate-change` | assumed |
| R35 | `feature` cases `delete-basic`, `delete-remove-alias`; `spec` cases `write-delete`; `implement` cases `delete-write` | assumed |
| R36 | `feature` cases `delete-basic`, `delete-leftover-reference`; `spec` cases `write-delete`; `implement` cases `delete-ask`, `delete-write` | assumed |
| R37 | `feature` cases `delete-settled-dependent`; `spec` cases `ask-deprecate`, `write-delete` | assumed |
| R38 | `feature` cases `delete-unsettled-dependent`; `spec` cases `reconcile-down`, `write-delete`; `implement` cases `reconcile-from-code`, `delete-write` | assumed |
| R39 | `feature` cases `delete-basic` | assumed |
| R40 | `feature` cases `delete-shared-code`; `implement` cases `delete-ask`, `delete-write` | assumed |
| R54 | `feature` cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`; `spec` cases `write-failed-evidence` | assumed |
| R59 | `feature` cases `create-placed-states`; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R71 | `feature` cases `update-missing`; `spec` cases `ask-edit-missing` | assumed |
| R72 | `feature` cases `deprecate-missing`; `spec` cases `ask-deprecate-missing` | assumed |
| R73 | `feature` cases `deprecate-basic` | assumed |
| R74 | `feature` cases `delete-missing`; `spec` cases `ask-deprecate-missing` | assumed |
| R75 | `feature` cases `update-missing-impl` | assumed |
| R76 | `feature` cases `update-code-no-statement` | assumed |
| R77 | `feature` cases `update-no-spec`; `spec` cases `reconcile-code`; `implement` cases `reconcile-from-code` | assumed |
| R78 | `feature` cases `create-gate-stuck`, `gate-unattainable` | assumed |
| R100 | `feature` cases `create-oracle-finding`, `update-oracle-settled` | assumed |
| R101 | `spec` cases `reconcile-review`; `implement` cases `reconcile-architecture` | assumed |
| R102 | `feature` cases `update-oracle-settled`; `implement` cases `gate-known-failing`, `gate-own-failure`, `gate-no-base-untouched`, `gate-no-base-touched`, `gate-eval-base-reuse` | assumed |

## Untraced

None: every design criterion in the feature spec has a row.
