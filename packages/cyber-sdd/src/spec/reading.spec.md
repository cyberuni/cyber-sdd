---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - reading.test.ts
metadata:
  ail: "1.0"
---

# Reading: one reading of a project's spec files

The functional spec of the reading of a package's spec files that the whole-project check and the registry update share (spec-integrity R434, R320), with its code in `src/spec/reading.ts` and its criteria in its vitest tests. It reads the files once, through one file reader (`files.ts`) and one resolver, and holds the parsed text, the IDs each file defines, each file's findings, and the snapshot the registry is brought up to date from, so neither the check nor the update parses a file the other has parsed.

- A1 (induced) The whole-project check (`project.ts`), the registry update (`update.ts`), and the write step (`write.ts`).
  <!-- ail id: A1; sdd.from: src/spec/reading.ts, ../../.agents/spec/spec-integrity/README.md#R345 -->

## Use cases

### UC1 — Read a project once (A1)

- **Trigger:** a caller needs the check, the registry update, or both, over the same files.
- **Entry node:** `R` in the reading flowchart.
- **Entry points:** `readProject(root, { legacy, fs, registry })` in `src/spec/reading.ts` (primary).
- **Inputs:** the package root, and optionally a file reader and a registry.
- **Success:** the spec files with their text, documents, defined IDs, findings, and snapshot, each read once.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R434
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  R([A package root])
  R -->|E1: the spec files| o1[Read once, fixtures left out, one findings and one snapshot for every caller]
  R -->|E2: an overlay of an edit set| o2[The project as the set would leave it, the disk untouched]
  R -->|E3: the registry| o3[Read through the same reader]
```

- E1 (induced) the spec files are read once, a fixture tree left out, and each file holds one document, one findings, and one snapshot for every caller.
  <!-- ail id: E1; sdd.from: src/spec/reading.ts, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E2 (induced) through an overlay the project is read as the edit set would leave it, and the disk is untouched.
  <!-- ail id: E2; sdd.from: src/spec/reading.ts, ../../.agents/spec/spec-integrity/README.md#R320, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E3 (induced) the registry is read through the same reader as the files, so a registry the overlay holds is the one the findings name a removed ID by.
  <!-- ail id: E3; sdd.from: src/spec/reading.ts, ../../.agents/spec/spec-integrity/README.md#R434, ../../.agents/spec/spec-integrity/README.md#R331 -->
