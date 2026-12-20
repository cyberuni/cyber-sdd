---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - update.test.ts
metadata:
  ail: "1.0"
---

# Update: the registry update of a project

The functional spec of the registry update a command that changes the spec set writes first (spec-integrity R394, R396, R405, R434), with its code in `src/spec/update.ts` and its criteria in its vitest tests. It reads the project through one reading (`reading.ts`), brings the registry the project holds up to date with it, or creates it, and writes nothing: the write is the write step's (`write.ts`), in the same all-or-nothing change as the files.

- A1 (induced) The write step (`write.ts`) and any caller that wants the registry the files give.
  <!-- ail id: A1; sdd.from: src/spec/update.ts, ../../.agents/spec/spec-integrity/README.md#R345 -->

## Use cases

### UC1 — Bring the registry up to date (A1)

- **Trigger:** a command that changes the spec set, or a caller that wants the registry the files give.
- **Entry node:** `U` in the update flowchart.
- **Entry points:** `updatedRegistry(root, { legacy, history, fs })` in `src/spec/update.ts` (primary).
- **Inputs:** the package root, the project's registry, the history of each spec file, and optionally a file reader.
- **Success:** the registry the files give, or why the project's registry cannot be read; no file written.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R394
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([A package root])
  U -->|E1: the files| o1[The registry from one reading, nothing written]
  U -->|E2: a file reader| o2[The registry for the files that reader holds]
  U -->|E3: a registry that cannot be read| o3[Named, no update]
```

- E1 (induced) the update is made from one reading of the files and writes no file, the registry among them.
  <!-- ail id: E1; sdd.from: src/spec/update.ts, ../../.agents/spec/spec-integrity/README.md#R394, ../../.agents/spec/spec-integrity/README.md#R396, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E2 (induced) the update reads the files through the reader it is given, so it can be made for an edit set before the set is written.
  <!-- ail id: E2; sdd.from: src/spec/update.ts, ../../.agents/spec/spec-integrity/README.md#R320, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E3 (induced) a registry that cannot be read is named, and no update is made.
  <!-- ail id: E3; sdd.from: src/spec/update.ts, ../../.agents/spec/spec-integrity/README.md#R397 -->
