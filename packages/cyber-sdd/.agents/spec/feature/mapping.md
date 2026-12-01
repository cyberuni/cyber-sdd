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
| R6 | `feature.spec.md` R63, R84; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R7 | `implement` cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined` | assumed |
| R8 | `feature.spec.md` R125; `spec` cases `ask-new-intent`, `ask-new-intent-single` | assumed |
| R9 | `feature.spec.md` R85 | assumed |
| R10 | `feature.spec.md` R125; `spec` cases `ask-new-intent`, `ask-new-intent-single` | assumed |
| R11 | `feature.spec.md` R84; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R12 | `feature.spec.md` R126; `spec` cases `write-missed-need`, `write-missed-need-settled` | assumed |
| R14 | `feature.spec.md` R63 | assumed |
| R15 | `spec` cases `reconcile-down` | assumed |
| R16 | `feature.spec.md` R129 | assumed |
| R17 | `feature.spec.md` R85 | assumed |
| R18 | `feature.spec.md` R85 | assumed |
| R19 | `spec` cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative` | assumed |
| R20 | `spec` cases `reconcile-conservative`, `reconcile-unsure` | assumed |
| R21 | `feature.spec.md` R130; `spec` cases `ask-edit-new-purpose` | assumed |
| R22 | `feature.spec.md` R63, R104; `implement` cases `reconcile-from-code` | assumed |
| R23 | `feature.spec.md` R93; `implement` cases `reconcile-from-code` | assumed |
| R24 | `feature.spec.md` R85 | assumed |
| R25 | `implement` cases `reconcile-from-code` | assumed |
| R26 | `feature.spec.md` R66; `implement` cases `reconcile-conservative`, `reconcile-conflict` | assumed |
| R27 | `spec` cases `reconcile-code` | assumed |
| R28 | `feature.spec.md` R63 | assumed |
| R29 | `feature.spec.md` R134; `spec` cases `write-deprecate-replaced`, `write-deprecate-bare`, `write-deprecate-change` | assumed |
| R30 | `feature.spec.md` R135 | assumed |
| R31 | `feature.spec.md` R134; `spec` cases `write-deprecate-replaced`, `write-deprecate-bare` | assumed |
| R32 | `feature.spec.md` R136; `spec` cases `ask-deprecate`, `ask-deprecate-missing` | assumed |
| R33 | `feature.spec.md` R137; `spec` cases `ask-deprecate` | assumed |
| R34 | `feature.spec.md` R138; `spec` cases `ask-delete-deprecated`, `write-deprecate-change` | assumed |
| R35 | `feature.spec.md` R142; `spec` cases `write-delete`; `implement` cases `delete-write` | assumed |
| R36 | `feature.spec.md` R143; `spec` cases `write-delete`; `implement` cases `delete-ask`, `delete-write` | assumed |
| R37 | `feature.spec.md` R85, R144; `spec` cases `ask-deprecate`, `write-delete` | assumed |
| R38 | `feature.spec.md` R146; `spec` cases `reconcile-down`, `write-delete`; `implement` cases `reconcile-from-code`, `delete-write` | assumed |
| R39 | `feature.spec.md` R145 | assumed |
| R40 | `implement` cases `delete-ask`, `delete-write` | assumed |
| R54 | `feature.spec.md` R85, R127; `spec` cases `write-failed-evidence` | assumed |
| R59 | `feature.spec.md` R84; `spec` cases `ask-place-words`, `write-place-words` | assumed |
| R71 | `feature.spec.md` R131; `spec` cases `ask-edit-missing` | assumed |
| R72 | `feature.spec.md` R139; `spec` cases `ask-deprecate-missing` | assumed |
| R73 | `feature.spec.md` R63 | assumed |
| R74 | `feature.spec.md` R147; `spec` cases `ask-deprecate-missing` | assumed |
| R75 | `feature.spec.md` R131 | assumed |
| R76 | `feature.spec.md` R132 | assumed |
| R77 | `spec` cases `reconcile-code`; `implement` cases `reconcile-from-code` | assumed |
| R78 | `feature.spec.md` R127 | assumed |
| R100 | `feature.spec.md` R121 | assumed |
| R101 | `spec` cases `reconcile-review`; `implement` cases `reconcile-architecture` | assumed |
| R102 | `implement` cases `gate-known-failing`, `gate-own-failure`, `gate-no-base-untouched`, `gate-no-base-touched`, `gate-eval-base-reuse` | assumed |

## Untraced

None: every design criterion in the feature spec has a row.
