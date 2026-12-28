---
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../.agents/spec/README.md
  ail.implements.sdd: ../.agents/spec/sdd/README.md
  ail.implements.implement: ../.agents/spec/implement/README.md
  ail.implements.session: ../.agents/spec/session/README.md
  ail.implements.spec: ../.agents/spec/spec/README.md
  ail.implements.code: ../.agents/spec/code/README.md
  ail.implements.steer: ../.agents/spec/steer/README.md
  ail.implements.hone: ../.agents/spec/hone/README.md
  ail.implements.init: ../.agents/spec/init/README.md
  ail.implements.config: ../.agents/spec/config/README.md
  ail.imports.plugin-manifest: ../plugin.json
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Skills

(decided) Each capability of the SDD plugin is reached through one skill, and a reader can tell from a skill's name which
capability it serves.
  <!-- ail -->

## Use cases

### **UC1** — Name a capability's skill

<!-- ail sdd.from: plugin-manifest -->

(derived)

- **R1** (decided) a skill is named for the folder of the feature spec it serves, under `.agents/spec/`.
  <!-- ail -->
- **R2** (approved) the skills of `init` and `config` take the `<verb>-<plugin>` form, `init-sdd` and `config-sdd`,
  because a bare `/init` or `/config` collides with a harness built-in where skills carry no plugin prefix. No other
  skill takes it.
  <!-- ail sdd.decided-by: Council Q48 -->
- **R3** (decided) a skill not yet built is a placeholder named as R1 and R2 say, so the name is fixed before its feature spec is settled.
  <!-- ail -->
- **R5** (decided) a controller skill is named with a noun for the set it holds, and a workflow skill with a verb for its act. The controllers are `spec-controller` and `code-controller`, so the skill once named `implement-workflow` is `code-controller`, its folder is `code/`, and its feature spec folder is `code/`, so R1 still holds. The workflow verb that routes to it is `code-controller`, as in `/develop code`.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-08, Council 2026-12-08 {Q181, O219, Q182, O223} -->
- **R7** (derived) the plugin's entry point, the interpreter, is the skill `sdd` (`/cyber-sdd:sdd`), and its feature spec folder is `sdd/`, so R1 holds for it as for every other skill. It is not a router: it reads the Council's request as prose, and `help`, `check`, `status`, `save`, and `resume` are the only words it routes by. The spec root's use cases are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`.
  <!-- ail sdd.from: project-spec#{R221, R227}; sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- **R8** (decided) the name `implement` had two lives. It named the controller of the implementation set until 9ea62b95, when that controller became `code` (R5); both names are now suffixed (`implement-workflow`, `code-controller`). Since R223 it names the workflow from `{spec}` to `{code, agent}`, once `feature` and then `develop` (R6), whose feature spec folder is `implement/`, so R1 still holds. The workflow is called by name only, by the entry point (R7); `implement-workflow` is never called with a controller's call shape, which a check in `pnpm verify` flags.
  <!-- ail sdd.from: project-spec#{R223, R241}; sdd.decided-by: Council 2026-12-08, Council 2026-12-09 {Q240, O384} -->
- **R9** (assumed) a workflow skill declares the sets it reads and owns in its front matter, as
  `metadata.reads` and `metadata.owns`, each a string of set names separated by spaces; the entry point finds the
  workflows to run by a lookup over these declarations (`src/workflows/lookup.spec.md`).
  <!-- ail sdd.from: project-spec#{R221, R222} -->
- **R10** (derived) a workflow or controller skill, which is called by name only, has the description `By name
  only`, so no request matches it, and `user-invocable: false` in its front matter, so it is not in the Council's
  command list.
  <!-- ail sdd.from: project-spec#R216; sdd.decided-by: Council 2026-12-13 {Q7, O12} -->

| Feature spec folder | Skill | State |
| --- | --- | --- |
| `sdd/` | `sdd` | built: the entry point, the interpreter |
| `implement/` | `implement-workflow` | built: the workflow from `{spec}` to `{code, agent}` |
| `spec/` | `spec-controller` | built |
| `code/` | `code-controller` | built |
| `steer/` | `steer` | placeholder |
| `hone/` | `hone` | placeholder |
| `init/` | `init-sdd` | placeholder |
| `config/` | `config-sdd` | built |

(decided) The spec root's own README is the parent of the family and has no skill: there is no router.
<!-- ail sdd.from: project-spec#{R221, R227} -->

R4 is retired: the shared `reconcile` skill it named was dissolved into the controllers (Q64). Its ID is not reused.

### **UC2** — Ship the scripts a skill calls

<!-- ail sdd.from: plugin-manifest -->

(derived)

- **R11** (decided) the verdict rules and commands the skills call share one source, the package's `src/`, not one
  per skill. Each skill that calls them ships its own `scripts/` folder, built from that source, so a script that
  records verdicts is the controller's own, `spec-controller`'s included.
  <!-- ail sdd.from: project-spec#{R201, R202}; sdd.decided-by: Council 2026-12-13 {Q10, O18, J19}, cyber-sdd#289 {Q135, D16, D17} -->
- **R12** (derived) the plugin is built for Claude Code, Codex, Cursor, and Copilot CLI, so its skills are installed in each of them from one manifest.
  <!-- ail sdd.from: plugin-manifest -->
