---
implements:
  - ../.agents/spec/README.md
  - ../.agents/spec/sdd/README.md
  - ../.agents/spec/implement/README.md
  - ../.agents/spec/session/README.md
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
- R5 (directed, the Council 2026-12-08, parent R219; Q181 O219, Q182 O223; its last sentence superseded by parent
  R227, which gives the entry point no verbs): a controller skill is named with a noun for
  the set it holds, and a workflow skill with a verb for its act. The controllers are `spec-controller` and `code-controller`, so the skill
  once named `implement-workflow` is `code-controller`, its folder is `code/`, and its design spec folder is `code/`, so R1 still holds. The
  workflow verb that routes to it is `code-controller`, as in `/develop code`.
- R6 (retired, the Council 2026-12-09, Q226 O346, replaced by R8; was: (directed, the Council 2026-12-08, parent R217;
  Q178 O213; superseded by parent R223 and R227, see R8) the workflow skill, once `feature`, is named `develop`, since
  it names the act and not the thing worked on, and its design spec folder is `develop/`, so R1 still holds. Its verbs
  are create, update, deprecate, delete, save, and resume, plus `spec-controller` and `code-controller` (R217)): Its ID is not reused.
- R7 (induced, from parent R221, R227, and the Council's decision Q226 O346; revised by an agent from the Council's
  decision Q226 O346, 2026-12-09; was: (directed, the Council 2026-12-08 and 2026-12-09, parent R221, R227) the
  plugin's entry point is the skill named after the plugin, `sdd` (`/sdd:sdd`). It serves the spec root's own README,
  the parent of the family, and no design spec folder of its own, so R1 holds for every other skill. It is not a
  router: it reads the Council's request as prose, and `save` and `resume` are the only words it routes by): the
  plugin's entry point, the interpreter, is the skill named after the plugin, `sdd` (`/sdd:sdd`), and its design spec
  folder is `sdd/`, so R1 holds for it as for every other skill. It is not a router: it reads the Council's request as
  prose, and `save` and `resume` are the only words it routes by. The spec root's use cases are realized by the
  composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`.
- R8 (directed, the Council 2026-12-08, parent R223; revised by an agent from the Council's decision Q240 O384,
  2026-12-09, parent R241; was, in the second sentence: `{spec}` to `{code, test}`): the name `implement` had two lives. It named the controller of the
  implementation set until 9ea62b95, when that controller became `code` (R5); both names are now suffixed (`implement-workflow`, `code-controller`). Since R223 it names the workflow from
  `{spec}` to `{code, agent}`, once `feature` and then `develop` (R6), whose design spec folder is `implement/`, so R1
  still holds. The workflow is called by name only, by the entry point (R7); `implement-workflow` is never called with a
  controller's call shape, which a check in `pnpm verify` flags.
- R9 (assumed, from parent R221 and R222): a workflow skill declares the sets it reads and owns in its front matter, as
  `metadata.reads` and `metadata.owns`, each a string of set names separated by spaces; the entry point finds the
  workflows to run by a lookup over these declarations (`src/workflows/lookup.spec.md`).
- R10 (induced, from parent R216; the form moved here from parent R216 by an agent from the Council's decision
  2026-12-13, Q7 O12): a workflow or controller skill, which is called by name only, has the description `By name
  only`, so no request matches it, and `user-invocable: false` in its front matter, so it is not in the Council's
  command list.

| Design spec folder | Skill | State |
| --- | --- | --- |
| `sdd/` | `sdd` | built: the entry point, the interpreter |
| `implement/` | `implement-workflow` | built: the workflow from `{spec}` to `{code, agent}` |
| `spec/` | `spec-controller` | built |
| `code/` | `code-controller` | built |
| `steer/` | `steer` | placeholder |
| `hone/` | `hone` | placeholder |
| `init/` | `init-sdd` | placeholder |
| `config/` | `config-sdd` | built |

The spec root's own README is the parent of the family and has no skill: there is no router. (directed; superseded in
part by parent R221 and R227: the entry point, `sdd`, reads every request as prose and is not a router, and the
parent's use cases are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`, Q226 O346)

R4 is retired: the shared `reconcile` skill it named was dissolved into the controllers (Q64). Its ID is not reused.

### UC2 — Ship the scripts a skill calls

- R11 (directed, parent R201, R202, the Council's acceptance of the agent's choice, Q135 D16 and D17; moved here from
  parent R201 and R202 by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's
  finding J19 (V8)): the verdict rules and commands the skills call share one source, the package's `src/`, not one
  per skill. Each skill that calls them ships its own `scripts/` folder, built from that source, so a script that
  records verdicts is the controller's own, `spec-controller`'s included.
