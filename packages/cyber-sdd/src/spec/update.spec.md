---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - update.test.ts
imports:
  update: ./update.ts
metadata:
  ail: "1.0"
---

# Update: the registry update of a project

The implementation spec of the registry update a command that changes the spec set writes first (spec-integrity R394, R396, R405, R434), with its code in `src/spec/update.ts` and its criteria in its vitest tests. It reads the project through one reading (`reading.ts`), brings the registry the project holds up to date with it, or creates it, and writes nothing: the write is the write step's (`write.ts`), in the same all-or-nothing change as the files.

- **A1** (induced) The write step (`write.ts`) and any caller that wants the registry the files give.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R345, update -->

## Use cases

### **UC1** (induced) — Bring the registry up to date (A1)
<!-- ail sdd.from: update; sdd.serves: spec-integrity#R394 -->

- **Trigger:** a command that changes the spec set, or a caller that wants the registry the files give.
- **Entry node:** `U` in the update flowchart.
- **Entry points:** `updatedRegistry(root, { legacy, history, fs })` in `src/spec/update.ts` (primary).
- **Inputs:** the package root, the project's registry, the history of each spec file, and optionally a file reader.
- **Success:** the registry the files give, or why the project's registry cannot be read; no file written.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([A package root])
  U -->|E1: the files| o1[The registry from one reading, nothing written]
  U -->|E2: a file reader| o2[The registry for the files that reader holds]
  U -->|E3: a registry that cannot be read| o3[Named, no update]
```

- **E1** (induced) the update is made from one reading of the files and writes no file, the registry among them.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R394, R396, R434}, update -->
- **E2** (induced) the update reads the files through the reader it is given, so it can be made for an edit set before the set is written.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R434}, update -->
- **E3** (induced) a registry that cannot be read is named, and no update is made.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R397, update -->
