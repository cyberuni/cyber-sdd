---
implements:
  - ../.agents/spec/README.md
  - ../.agents/spec/implement/README.md
  - ../.agents/spec/spec/README.md
  - ../.agents/spec/code/README.md
  - ../.agents/spec/steer/README.md
  - ../.agents/spec/hone/README.md
  - ../.agents/spec/init/README.md
  - ../.agents/spec/config/README.md
---

# Skills

Each capability of the SDD plugin is reached through one skill, and a reader can tell from a skill's name which
capability it serves. (directed)

## Use cases

### UC1 — Name a capability's skill

- R1 (directed): a skill is named for the folder of the design spec it serves, under `.agents/spec/`.
- R2 (approved, Q48): the skills of `init` and `config` take the `<verb>-<plugin>` form, `init-sdd` and `config-sdd`,
  because a bare `/init` or `/config` collides with a harness built-in where skills carry no plugin prefix. No other
  skill takes it.
- R3 (directed): a skill not yet built is a placeholder named as R1 and R2 say, so the name is fixed before its design
  spec is settled.
- R5 (directed, the Council 2026-12-08, parent R219; Q181 O219, Q182 O223): a controller skill is named with a noun for
  the set it holds, and a workflow skill with a verb for its act. The controllers are `spec` and `code`, so the skill
  once named `implement` is `code`, its folder is `code/`, and its design spec folder is `code/`, so R1 still holds. The
  workflow verb that routes to it is `code`, as in `/develop code`.
- R6 (directed, the Council 2026-12-08, parent R217; Q178 O213): the workflow skill, once `feature`, is named `develop`,
  since it names the act and not the thing worked on, and its design spec folder is `develop/`, so R1 still holds. Its
  verbs are create, update, deprecate, delete, save, and resume, plus `spec` and `code` (R217).

| Design spec folder | Skill | State |
| --- | --- | --- |
| `implement/` | `implement` | built: create |
| `spec/` | `spec` | built |
| `code/` | `code` | built |
| `steer/` | `steer` | placeholder |
| `hone/` | `hone` | placeholder |
| `init/` | `init-sdd` | placeholder |
| `config/` | `config-sdd` | built |

The spec root's own README is the parent of the family and has no skill: there is no router. (directed)

R4 is retired: the shared `reconcile` skill it named was dissolved into the controllers (Q64). Its ID is not reused.