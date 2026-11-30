# Mapping: design criteria to functional criteria

The link between the design criteria of [feature](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and criterion IDs mapped to it. A design criterion with no row is
untraced (listed below) and its verdict is unevaluated until it has a row and an acceptance check (R112, R114). The
acceptance checks of the design criteria (R114) are the eval cases in
the `evals.yaml` of each verb folder under [evals](../../../skills/feature/evals/) (and the root `evals.yaml` for the Oracle and Architect cases), found by criterion ID; their case IDs start with `accept-`.

Every row is assumed (R118): a proposal, not settled. The first four rows come from the "serves" trace an earlier pass
added to unsettled functional criteria, moved here from those criteria; the rest are proposed from each functional
criterion's own "serves".

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R6 | `feature.spec.md` R63, R84; `spec.spec.md` R87 | assumed |
| R7 | `implement.spec.md` R82, R98 | assumed |
| R8 | `feature.spec.md` R125; `spec.spec.md` R122 | assumed |
| R9 | `feature.spec.md` R85 | assumed |
| R10 | `feature.spec.md` R125; `spec.spec.md` R122 | assumed |
| R11 | `feature.spec.md` R84; `spec.spec.md` R87 | assumed |
| R12 | `feature.spec.md` R126; `spec.spec.md` R123 | assumed |
| R14 | `feature.spec.md` R63 | assumed |
| R15 | `spec.spec.md` R88 | assumed |
| R16 | `feature.spec.md` R129 | assumed |
| R17 | `feature.spec.md` R85 | assumed |
| R18 | `feature.spec.md` R85 | assumed |
| R19 | `spec.spec.md` R88, R80 | assumed |
| R20 | `spec.spec.md` R95 | assumed |
| R21 | `feature.spec.md` R130; `spec.spec.md` R133 | assumed |
| R22 | `feature.spec.md` R63, R104; `implement.spec.md` R90 | assumed |
| R23 | `feature.spec.md` R93; `implement.spec.md` R90 | assumed |
| R24 | `feature.spec.md` R85 | assumed |
| R25 | `implement.spec.md` R90 | assumed |
| R26 | `feature.spec.md` R66; `implement.spec.md` R91 | assumed |
| R27 | `spec.spec.md` R80, R96 | assumed |
| R28 | `feature.spec.md` R63 | assumed |
| R29 | `feature.spec.md` R134; `spec.spec.md` R141 | assumed |
| R30 | `feature.spec.md` R135 | assumed |
| R31 | `feature.spec.md` R134; `spec.spec.md` R141 | assumed |
| R32 | `feature.spec.md` R136; `spec.spec.md` R140 | assumed |
| R33 | `feature.spec.md` R137; `spec.spec.md` R140 | assumed |
| R34 | `feature.spec.md` R138; `spec.spec.md` R140 | assumed |
| R35 | `feature.spec.md` R142; `spec.spec.md` R148; `implement.spec.md` R150 | assumed |
| R36 | `feature.spec.md` R143; `spec.spec.md` R148; `implement.spec.md` R149, R150 | assumed |
| R37 | `feature.spec.md` R85, R144; `spec.spec.md` R140, R148 | assumed |
| R38 | `feature.spec.md` R146; `spec.spec.md` R88, R80, R148; `implement.spec.md` R90, R150 | assumed |
| R39 | `feature.spec.md` R145 | assumed |
| R40 | `implement.spec.md` R149, R150 | assumed |
| R54 | `feature.spec.md` R85, R127; `spec.spec.md` R124 | assumed |
| R59 | `feature.spec.md` R84; `spec.spec.md` R87 | assumed |
| R71 | `feature.spec.md` R131; `spec.spec.md` R133 | assumed |
| R72 | `feature.spec.md` R139; `spec.spec.md` R140 | assumed |
| R73 | `feature.spec.md` R63 | assumed |
| R74 | `feature.spec.md` R147; `spec.spec.md` R140 | assumed |
| R75 | `feature.spec.md` R131 | assumed |
| R76 | `feature.spec.md` R132 | assumed |
| R77 | `spec.spec.md` R87; `implement.spec.md` R90 | assumed |
| R78 | `feature.spec.md` R127 | assumed |
| R100 | `feature.spec.md` R121 | assumed |
| R101 | `spec.spec.md` R97; `implement.spec.md` R110 | assumed |
| R102 | `implement.spec.md` R98, R103 | assumed |

## Untraced

None: every design criterion in the feature spec has a row.
