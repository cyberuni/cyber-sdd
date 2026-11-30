---
implements:
  - ../.agents/spec/README.md
  - ../.agents/spec/feature/README.md
  - ../.agents/spec/spec/README.md
  - ../.agents/spec/implement/README.md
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
- R4 (approved, P23): a component that several skills share is a name-only skill, named for what it does to a
  change, with its functional spec beside it.
- R3 (directed): a skill not yet built is a placeholder named as R1 and R2 say, so the name is fixed before its design
  spec is settled.

| Design spec folder | Skill | State |
| --- | --- | --- |
| `feature/` | `feature` | built: create; loads `reconcile` |
| `spec/` | `spec` | built |
| `implement/` | `implement` | placeholder |
| `steer/` | `steer` | placeholder |
| `hone/` | `hone` | placeholder |
| `init/` | `init-sdd` | placeholder |
| `config/` | `config-sdd` | built |
| (shared component) | `reconcile` | built |

The spec root's own README is the parent of the family and has no skill: there is no router. (directed)
