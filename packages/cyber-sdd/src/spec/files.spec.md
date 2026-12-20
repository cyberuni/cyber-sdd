---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - files.test.ts
metadata:
  ail: "1.0"
---

# Files: the one file reader of the spec reference graph

The functional spec of the reader every part of the spec reference graph reads files through (spec-integrity R320, R434), with its code in `src/spec/files.ts` and its criteria in its vitest tests. It is the disk, or an overlay of text held in memory over it, so the write step checks an edit set by reading the project as the set would leave it, before anything is written. The resolver, the check, and the registry read through it and read nothing behind its back.

- A1 (induced) The resolver (`resolve.ts`), the file findings (`integrity.ts`), the registry (`registry.ts`), the reading of a project (`reading.ts`), and the write step (`write.ts`).
  <!-- ail id: A1; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R345 -->

## Use cases

### UC1 — Read files and folders (A1)

- **Trigger:** a reader of the graph needs the text of a file, whether a path is a file or a folder, or the entries of a folder.
- **Entry node:** `F` in the files flowchart.
- **Entry points:** `disk` and `overlay(edits, base)` in `src/spec/files.ts` (primary).
- **Inputs:** a path, and for an overlay the edit set: a path to its text, or to `null` for a file removed.
- **Success:** the text, the kind of the path, or the entries, as the project would hold them with the set applied.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R320
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  F([A path to read])
  F -->|E1: the disk| o1[The file system's own answer]
  F -->|E2: a file the overlay holds| o2[Its text from the overlay, every other file from the base]
  F -->|E3: a file the overlay removes| o3[Absent from every read and from its folder]
  F -->|E4: a file the overlay creates| o4[The file and the folders above it exist and are listed]
  F -->|E5: a path that is no folder| o5[Not listed, and a file is no folder]
```

- E1 (induced) the disk reader reads files and folders as the file system holds them.
  <!-- ail id: E1; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E2 (induced) an overlay replaces the text of a file it holds and reads every other file from the base.
  <!-- ail id: E2; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E3 (induced) an overlay that removes a file hides it from every read and from its folder.
  <!-- ail id: E3; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E4 (induced) an overlay that creates a file makes it and the folders above it exist, and lists them.
  <!-- ail id: E4; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E5 (induced) a path that is no folder is not listed, and a file is no folder.
  <!-- ail id: E5; sdd.from: src/spec/files.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
