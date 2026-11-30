# Mapping: design criteria to functional criteria

The link between the design criteria of [session](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and criterion IDs mapped to it. A design criterion with no row is
untraced (listed below) and its verdict is unevaluated until it has a row and an acceptance check (R112, R114). The
acceptance checks of the design criteria (R114) are the eval cases in
the `evals.yaml` of each verb folder under [evals](../../../skills/feature/evals/) (and the root `evals.yaml` for the Oracle and Architect cases), found by criterion ID; their case IDs start with `accept-`.

Every row is assumed (R118): a proposal, not settled.

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R41 | `feature.spec.md` R151 | assumed |
| R42 | `feature.spec.md` R152 | assumed |
| R43 | `feature.spec.md` R153 | assumed |
| R44 | `feature.spec.md` R154 | assumed |
| R45 | `feature.spec.md` R155 | assumed |
| R46 | `feature.spec.md` R156 | assumed |
| R47 | `feature.spec.md` R157 | assumed |
| R48 | `feature.spec.md` R158 | assumed |
| R49 | `feature.spec.md` R159 | assumed |
| R50 | `feature.spec.md` R160 | assumed |
| R51 | `feature.spec.md` R161 | assumed |
| R52 | `feature.spec.md` R162 | assumed |

## Untraced

None: every design criterion in the session spec has a row.
