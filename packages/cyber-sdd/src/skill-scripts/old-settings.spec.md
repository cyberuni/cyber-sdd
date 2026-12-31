---
tests:
  - old-settings.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.old-settings: ./old-settings.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Old settings: a setting file under an old name is reported

The code spec of how a `rules.mjs` command reports a setting file still named as SDD v2 named it when its plugin was `sdd`, with its code in `src/skill-scripts/old-settings.ts` and its criteria in its vitest tests. The settings were renamed with no alias, so nothing reads such a file any more; without the report it would be ignored in silence.

## Actors

- **A1** (derived) an agent or a script that runs a `rules.mjs` command.
  <!-- ail sdd.from: cyber-sdd#419 -->

## Use cases

### **UC1** — Report the old setting files (A1)

<!-- ail sdd.from: cyber-sdd#419; sdd.serves: project-spec#R201 -->

(derived)

- Trigger (derived) a `rules.mjs` command is run.
  <!-- ail sdd.from: cyber-sdd#419 -->
- Entry node (derived) `U` in the flowchart.
  <!-- ail sdd.from: cyber-sdd#419 -->
- Entry points (derived) `oldSettings(root, home)` in `src/skill-scripts/old-settings.ts`, which every script calls before its command (primary).
  <!-- ail sdd.from: cyber-sdd#419 -->
- Inputs (derived) the project root and the home folder.
  <!-- ail sdd.from: cyber-sdd#419 -->
- Success (derived) each old-named setting file is reported with its new name, and the command runs as asked.
  <!-- ail sdd.from: cyber-sdd#419 -->
- Extensions (derived) none, a folder that is not there holds no file.
  <!-- ail sdd.from: cyber-sdd#419 -->

## Decision graph

```mermaid
flowchart TD
  U([A repository or user file is read])
  U -->|E1: an old name in a repository or user file| o1[Reported with its new name]
  U -->|E2: a project section or local file| o2[Reported]
  U -->|E3: any other name| o3[Nothing]
  U -->|E4: a report was made| o4[Output and exit code unchanged]
```

## Criteria

- **E1** (derived) a file named for an old setting, `sdd.oracle`, `sdd.architect`, `sdd.explore-method`, `sdd.delegation`, `sdd.controllers`, `sdd.workflows`, or `sdd.builder` with any set and variant, in the `.agents/references/` of the project or of the home folder, is reported with its path, its new name, `cyber-sdd.` in place of `sdd.`, and that the file is not read.
  <!-- ail sdd.from: cyber-sdd#419 -->
- **E2** (derived) such a file is reported as well from the `.agents/references/` of a folder below the root, and from the local tier of the clone, `cyber-agentkit/references/` in its git folder.
  <!-- ail sdd.from: cyber-sdd#419 -->
- **E3** (derived) a file under a new name, and a file under a name that is no setting of this plugin, is not reported.
  <!-- ail sdd.from: cyber-sdd#419 -->
- **E4** (derived) the report goes to standard error, so the output and the exit code of the command are what they would be without it, and no file is renamed or written.
  <!-- ail sdd.from: cyber-sdd#419 -->
