---
tests:
  - arguments.test.ts
  - written-calls.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.arguments: ./arguments.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Arguments: what each rules.mjs command takes

The code spec of the reading of a `rules.mjs` call's arguments, which every command of the shared table goes through before it runs (parent R201), with its code in `src/skill-scripts/arguments.ts` and its criteria in its vitest tests. The usage lines a usage error prints are also the list of what a command takes, so the two never differ. A call read only in part does something its caller did not ask for, so an argument the command does not take is refused rather than passed over. What an argument means is each command's own code spec's, not this one's.

- **A1** (derived) an agent or a script that runs a `rules.mjs` command.
  <!-- ail sdd.from: arguments -->

## Use cases

### **UC1** — Read a call's arguments (A1)

<!-- ail sdd.from: arguments; sdd.serves: project-spec#R201 -->

(derived)

- Trigger (derived) a `rules.mjs` command is run.
  <!-- ail sdd.from: arguments -->
- Entry node (derived) `U` in the flowchart.
  <!-- ail sdd.from: arguments -->
- Entry points (derived) `takes(cmd, args)` in `src/skill-scripts/arguments.ts`, which `serve` in `rules.ts` calls (primary).
  <!-- ail sdd.from: arguments -->
- Inputs (derived) the command and its arguments.
  <!-- ail sdd.from: arguments -->
- Success (derived) the command runs on arguments it takes, or a usage error names the one it does not and nothing is done.
  <!-- ail sdd.from: arguments -->
- Extensions (derived) none, every input has an outcome.
  <!-- ail sdd.from: arguments -->

## Decision graph

```mermaid
flowchart TD
  U([Read a call's arguments])
  U -->|E1: a flag the command does not take| oE1[Refused, the flag named]
  U -->|E2: a word the command does not take| oE2[Refused, the word named]
  U -->|E3: a field of the use case named, as a word of its own| oE3[Refused, the address of the field given]
  U -->|E4: any usage error| oE4[The usage lines printed]
  U -->|E5: no command, or --help| oE5[The commands listed, check first]
  U -->|E6: a call the texts or the scripts write| oE6[The command takes it]
```

- **E1** (derived) a flag the command, or the form of it that its first word names, does not take is a usage error that names the flag, and nothing is done; the flags it takes are those of its usage lines, and the argument after a flag that takes a value is its value, whatever it begins with.
  <!-- ail sdd.from: arguments -->
- **E2** (derived) a word past the last one the command takes is a usage error that names the word, and nothing is done.
  <!-- ail sdd.from: arguments -->
- **E3** (derived) when that word is a field of the use case the command `read` or `update` was given, the usage error gives the address of the field as one quoted argument, `"<path>#UC1 Success"`.
  <!-- ail sdd.from: arguments -->
- **E4** (derived) a usage error prints the usage lines of the command, every command having them, and a field address in them is quoted as the shell needs it.
  <!-- ail sdd.from: arguments -->
- **E5** (accepted) `rules.mjs --help`, or `rules.mjs` with no command, lists the commands the script takes, with their usage, `check` first where the script takes it, and succeeds.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q59, O125}, Council 2026-12-25 -->
- **E6** (derived) each `rules.mjs` call the skills' texts write or a script prints is one the command takes and, in a text, one the script of that skill serves, and each flag named on its own is taken by a call the same text names.
  <!-- ail sdd.from: project-spec#R201 -->
