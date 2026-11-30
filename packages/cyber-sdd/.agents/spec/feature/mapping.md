# Mapping: design criteria to functional criteria

The link between the design criteria of [feature](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and criterion IDs mapped to it. A design criterion with no row is
untraced (listed below) and its verdict is unevaluated until it has a row and an acceptance check (R112, R114).

Every row is assumed (R118): a proposal, not settled. The first four rows come from the "serves" trace an earlier pass
added to unsettled functional criteria, moved here from those criteria; the rest are proposed from each functional
criterion's own "serves".

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R9 | `feature.spec.md` R85 | assumed |
| R14 | `feature.spec.md` R63 | assumed |
| R15 | `spec.spec.md` R88 | assumed |
| R17 | `feature.spec.md` R85 | assumed |
| R18 | `feature.spec.md` R85 | assumed |
| R19 | `spec.spec.md` R88, R80 | assumed |
| R20 | `spec.spec.md` R95 | assumed |
| R22 | `feature.spec.md` R63, R104; `implement.spec.md` R90 | assumed |
| R24 | `feature.spec.md` R85 | assumed |
| R25 | `implement.spec.md` R90 | assumed |
| R27 | `spec.spec.md` R80, R96 | assumed |
| R28 | `feature.spec.md` R63 | assumed |
| R37 | `feature.spec.md` R85 | assumed |
| R100 | `feature.spec.md` R121 | assumed |
| R101 | `spec.spec.md` R97; `implement.spec.md` R110 | assumed |

## Untraced

Every other design criterion in the feature spec has no row yet: R6, R7, R8, R10, R11, R12, R16, R21, R23, R26, R29 to
R36, R38 to R52, R54, R59, R71 to R78, and R102 (44 of 59).
