# Mapping: design criteria to functional criteria

The link between the design criteria of [feature](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and criterion IDs mapped to it. A design criterion with no row is
untraced (listed below) and its verdict is unevaluated until it has a row and an acceptance check (R112, R114). The
acceptance checks of the design criteria (R114) are the eval cases in
[evals.yaml](../../../skills/feature/evals/acceptance/evals.yaml), found by criterion ID.

Every row is assumed (R118): a proposal, not settled. The first four rows come from the "serves" trace an earlier pass
added to unsettled functional criteria, moved here from those criteria; the rest are proposed from each functional
criterion's own "serves".

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R6 | `feature.spec.md` R63, R84; `spec.spec.md` R87 | assumed |
| R7 | `implement.spec.md` R82, R98 | assumed |
| R9 | `feature.spec.md` R85 | assumed |
| R11 | `feature.spec.md` R84; `spec.spec.md` R87 | assumed |
| R14 | `feature.spec.md` R63 | assumed |
| R15 | `spec.spec.md` R88 | assumed |
| R17 | `feature.spec.md` R85 | assumed |
| R18 | `feature.spec.md` R85 | assumed |
| R19 | `spec.spec.md` R88, R80 | assumed |
| R20 | `spec.spec.md` R95 | assumed |
| R22 | `feature.spec.md` R63, R104; `implement.spec.md` R90 | assumed |
| R23 | `feature.spec.md` R93; `implement.spec.md` R90 | assumed |
| R24 | `feature.spec.md` R85 | assumed |
| R25 | `implement.spec.md` R90 | assumed |
| R26 | `feature.spec.md` R66; `implement.spec.md` R91 | assumed |
| R27 | `spec.spec.md` R80, R96 | assumed |
| R28 | `feature.spec.md` R63 | assumed |
| R37 | `feature.spec.md` R85 | assumed |
| R38 | `spec.spec.md` R88, R80; `implement.spec.md` R90 | assumed |
| R59 | `feature.spec.md` R84; `spec.spec.md` R87 | assumed |
| R73 | `feature.spec.md` R63 | assumed |
| R77 | `spec.spec.md` R87; `implement.spec.md` R90 | assumed |
| R100 | `feature.spec.md` R121 | assumed |
| R101 | `spec.spec.md` R97; `implement.spec.md` R110 | assumed |
| R102 | `implement.spec.md` R98, R103 | assumed |

## Untraced

Every other design criterion in the feature spec has no row yet: R8, R10, R12, R16, R21, R29 to R36, R39, R40, R54,
R71, R72, and R74 to R76, and R78 (22 of 47). Most of them describe verbs that are not built yet (feature's Q76:
update, deprecate, delete), and no functional criterion delivers them yet: R16, R21, R29 to R36, R39, R40, R71, R72,
and R74 to R76 (17). The other five, R8, R10, R12, R54, and R78, belong to the built `create` verb or to every use
case, but no functional criterion delivers them either: the functional specs hold the routing, the verdicts, and the
conflict rules, not the overlap, vagueness, repair-target, or two-revision rules.
