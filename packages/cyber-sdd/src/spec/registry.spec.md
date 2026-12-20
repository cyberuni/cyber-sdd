---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - registry.test.ts
metadata:
  ail: "1.0"
---

# Registry: the interim registry of the spec reference graph

The functional spec of the piece that holds the project's registry (spec-integrity R391, R394, R395, R396, R405, R441, R444) and compares the files with it (R388, R392, R398, R400), with its code in `src/spec/registry.ts` and its criteria in its vitest tests. The registry is one JSON file for the project, in its `.agents/spec/` folder, `registry.json`, an interim mechanism until the AIL syntax tree makes references first-class. This piece reads it, serializes it, brings it up to date from a snapshot of the files, and compares; it writes no file, since the write is the command's, in the same all-or-nothing change as its files (R320). `src/spec/project.ts` reads the files into the snapshot and calls it.

- A1 (induced) The whole-project check (`project.ts`), which reads the registry and compares it with the files, and the commands that change the spec set, which bring it up to date first.
  <!-- ail id: A1; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Hold the registry (A1)

- **Trigger:** the check reads the files against the registry, or a command brings the registry up to date before it changes the spec set.
- **Entry node:** `G` in the registry flowchart.
- **Entry points:** `loadRegistry(root)`, `parseRegistry(text)`, `serializeRegistry(registry)`, `updateRegistry(previous, snapshot, history)`, `compareRegistry(registry, snapshot)`, `idsHeld(registry, file)`, and `registryView(root, registry, defined)` in `src/spec/registry.ts`; `updatedRegistry(root)` in `src/spec/update.ts` calls them on a project.
- **Inputs:** the registry file or its text, and a snapshot of the files: each statement of each spec file with its references, its mark, and whether they are all valid.
- **Success:** the registry brought up to date, or the differences from it, or why it cannot be read.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, a project with no registry has none and is judged by its files (R392).

## Decision graph

```mermaid
flowchart TD
  G([The files and the registry])
  G -->|E1: a registry| o1[Written in one stable order, read back as it was]
  G -->|E2: a registry text or file| o2[Not read, with its reason, or none]
  G -->|E3: no registry| o3[Created from the valid statements, the removed IDs retired]
  G -->|E4: files that differ from the registry| o4[Valid statements written, the others as they were]
  G -->|E5: a statement gone from the files, cited by none| o5[Dropped, its ID retired]
  G -->|E6: a statement gone from the files, cited by one| o6[Kept marked with no reason, its ID not retired]
  G -->|E7: a marked statement nothing cites any more| o7[Retired by the next update]
  G -->|E8: statements gone from the files that cite each other| o8[Both retired in the one update, in any order]
  G -->|E9: a statement of the files| o9[Not valid when it cites itself]
  G -->|E10: a file of the registry| o10[Its IDs in use and retired]
  G -->|E11: the files and a registry| o11[Each difference with the value held, no fix]
  G -->|E12: the registry as the check reads the files| o12[Removed or not, and the value held]
  G -->|E13: a file reader| o13[The registry read through it]
```

- E1 (induced) a registry serializes to one JSON file in a stable order, files and statements and IDs in natural order, and reads back as it was; each statement holds its references, each with its list, its item, and the statements it resolved to as `<file>#<ID>`, and each file its retired IDs.
  <!-- ail id: E1; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R391, ../../.agents/spec/spec-integrity/README.md#R444 -->
- E2 (induced) a registry text that is not JSON, or is no registry of version 1, or holds a malformed entry, is not read, and the reason is given; a project with no registry file has none, and a file that cannot be read is corrupt.
  <!-- ail id: E2; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R397, ../../.agents/spec/spec-integrity/README.md#R400 -->
- E3 (induced) with no registry yet, the first update creates it from the files: each statement whose references are all valid with them, a statement that holds an invalid reference left out, and each ID the history shows a file defined and the file no longer defines retired; an ID the file still defines is not retired.
  <!-- ail id: E3; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R396, ../../.agents/spec/spec-integrity/README.md#R394 -->
- E4 (induced) with a registry, an update writes each statement of the files whose references are all valid with its current references and mark; a statement of the files that holds an invalid reference keeps the value the registry held, or stays absent when new, so the registry never holds an invalid reference.
  <!-- ail id: E4; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R394, ../../.agents/spec/spec-integrity/README.md#R395 -->
- E5 (induced) a statement the registry held that the files no longer hold, and that no statement of the files cites, is dropped from the registry and its ID retired for its file; a file gone entirely retires its IDs the same way.
  <!-- ail id: E5; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R394 -->
- E6 (induced) a statement the registry held that the files no longer hold, and that a statement of the files still cites, by its text or by the value the registry kept for it, stays in the registry marked to be removed with no reason, its references emptied, and its ID is not retired; a reason the registry held for it is kept.
  <!-- ail id: E6; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R405, ../../.agents/spec/spec-integrity/README.md#R406 -->
- E7 (induced) a statement the registry keeps marked is retired by the next update once no statement of the files cites it; the registry holds it until then.
  <!-- ail id: E7; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R405 -->
- E8 (induced) only a statement the files hold counts as a citer: statements gone from the files that cite each other, or one the other, are retired in the same update, and the registry the update leaves is the same in whatever order the statements are taken.
  <!-- ail id: E8; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R441, ../../.agents/spec/spec-integrity/README.md#R405 -->
- E9 (induced) a statement that cites itself holds an invalid reference, as one whose item does not resolve does, and a statement with no reference is valid.
  <!-- ail id: E9; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R391, ../../.agents/spec/spec-integrity/README.md#R330 -->
- E10 (induced) the IDs a file has used are those the registry holds for it in use and retired, in natural order, none for a file the registry does not hold.
  <!-- ail id: E10; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R444, ../../.agents/spec/spec-integrity/README.md#R303 -->
- E11 (induced) the comparison lists each statement of the files whose valid references or mark differ from the registry's, new or changed, with its file, its line, and the value the registry held, and each statement the registry holds that the files lack, except one it keeps marked (E6); it lists none for a statement that holds an invalid reference, and proposes no fix.
  <!-- ail id: E11; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R388, ../../.agents/spec/spec-integrity/README.md#R398, ../../.agents/spec/spec-integrity/README.md#R363 -->
- E12 (induced) the registry's view of a file tells the check whether a statement is removed, retired in the registry or kept by it though gone from the files, and what the registry held a statement's item resolved to.
  <!-- ail id: E12; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R331, ../../.agents/spec/spec-integrity/README.md#R363 -->
- E13 (induced) the registry is read through the file reader it is given, the disk by default, so the registry an edit set leaves is read as it would be once written.
  <!-- ail id: E13; sdd.from: src/spec/registry.ts, ../../.agents/spec/spec-integrity/README.md#R320, ../../.agents/spec/spec-integrity/README.md#R397 -->
