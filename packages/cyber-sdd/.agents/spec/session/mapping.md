# Mapping: design criteria to functional criteria

The link between the design criteria of [session](README.md) and the functional criteria that deliver them. It
belongs to neither spec; the workflow (`feature`) keeps it, and the spec controller's roll-up reads it (parent R112,
R113). Design and functional criteria relate n-to-n, because code organization follows the architecture.

One row per design criterion: the functional specs and the tests mapped to it (R167). `implement` proposes the rows in its
Write result (parent R113, P33) and the workflow records them here. A design criterion with no row is untraced (listed
below) and its verdict is unevaluated until it has a row (R112). There is no separate acceptance check of a design
criterion (O72).

Every row is assumed (R118): a proposal, not settled.

| Design criterion | Functional criteria mapped | State |
| --- | --- | --- |
| R41 | `feature` cases `save-record` | assumed |
| R42 | `feature` cases `save-offers` | assumed |
| R43 | `feature` cases `save-uncommitted`, `save-record` | assumed |
| R44 | `feature` cases `save-no-tracker` | assumed |
| R45 | `feature` cases `save-again` | assumed |
| R46 | `feature` cases `save-record` | assumed |
| R47 | `feature` cases `resume-basic` | assumed |
| R48 | `feature` cases `resume-basic` | assumed |
| R49 | `feature` cases `resume-repo-changed`, `resume-already-done` | assumed |
| R50 | `feature` cases `resume-several` | assumed |
| R51 | `feature` cases `resume-other-checkout` | assumed |
| R52 | `feature` cases `resume-none` | assumed |

## Untraced

None: every design criterion in the session spec has a row.
