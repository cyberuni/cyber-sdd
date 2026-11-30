# Mapping: design criteria to functional criteria

The link between the design criteria of [session](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and criterion IDs mapped to it. A design criterion with no row is
untraced (listed below) and its verdict is unevaluated until it has a row and an acceptance check (R112, R114). The
acceptance checks of the design criteria (R114) are the eval cases in
[evals.yaml](../../../skills/feature/evals/acceptance/evals.yaml), found by criterion ID.

Every row is assumed (R118): a proposal, not settled.

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |

## Untraced

Every design criterion in the session spec has no row yet: R41 to R52 (12 of 12). They describe save and resume, which
are not built, and no functional criterion delivers them yet.
