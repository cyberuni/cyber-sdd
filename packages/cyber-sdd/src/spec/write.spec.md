---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - write.test.ts
metadata:
  ail: "1.0"
---

# Write: the one step every write of a spec file goes through

The functional spec of the write step of the spec reference graph (spec-integrity R320, R384, R342, R345, R364, R434, R397, R412), with its code in `src/spec/write.ts` and its criteria in its vitest tests. A writer of a spec file gives it an edit set, the text each file has now and the text it should have; the step reads the project through an overlay of the set (`files.ts`), checks it whole as the whole-project check reads it (`project.ts`) and against the registry (`registry.ts`), and only then writes the files and the updated registry together, or refuses and writes nothing. It judges nothing the caller decides: it carries out the change the caller directs, and refuses only what the graph's rules refuse (N11). The `sdd` command line and the `spec-controller` skill's script both call it, so the same set gives the same result (R342), and the migration, the deprecation, and each command that changes the spec set go through it (R345).

A set creates an invalid reference when the check reports a failure of the after state that the before state does not hold, told apart by file, kind, and message, so a failure already present elsewhere does not block it (R384).

- A1 (induced) The writers of spec files: the migration, the deprecation, and the commands that change the spec set, through the `sdd` command line and the `spec-controller` skill's script.
  <!-- ail id: A1; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R345 -->

## Use cases

### UC1 — Write an edit set (A1)

- **Trigger:** a writer has the new text of one or more spec files, or of files that cite them, and the text each had when it read them.
- **Entry node:** `W` in the write flowchart.
- **Entry points:** `writeEdits(root, edits, options)` and `planWrite(root, edits, options)` in `src/spec/write.ts` (primary).
- **Inputs:** the project's folder, the edit set, and the project's registry.
- **Success:** each file of the set written, the registry updated in the same run, and the result names the files and what became of the registry; or a refusal that names why and each file or reference, and no file written.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R320
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  W([An edit set for a project])
  W -->|E1: a set that passes| o1[The files and the updated registry written together]
  W -->|E2: a set that creates an invalid reference| o2[Refused with each reference, nothing written]
  W -->|E3: an invalid reference already present elsewhere| o3[Not a reason to refuse]
  W -->|E4: a registry that cannot be read| o4[Refused, the registry named]
  W -->|E5: a file changed since it was read| o5[Refused, the file named]
  W -->|E6: a reference added to a marked statement| o6[Refused, the statement and its mark named]
  W -->|E7: no registry yet| o7[Made from the files when the project has a spec folder]
  W -->|E8: a statement the set removes| o8[Retired in the registry, or kept marked while cited]
  W -->|E9: a failure during the writes| o9[Not undone, the files written named, or restored when asked]
  W -->|E10: a file outside the project| o10[Refused]
  W -->|E11: a file created or removed| o11[Part of the one check and write]
  W -->|E12: a set that changes nothing| o12[No file written]
  W -->|E13: the registry to bring up to date alone| o13[Written from the files, the removed IDs the history shows retired]
  W -->|E14: a reference or an entry to a spec file marked to be removed| o14[Refused, the file and its mark named]
```

- E1 (induced) one edit set is written together with the updated registry: each file of the set, and the registry, in one run, and the result names each file written and what became of the registry.
  <!-- ail id: E1; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R320, ../../.agents/spec/spec-integrity/README.md#R391, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E2 (induced) the set is checked whole before any file is written, and a set that would create an invalid reference, or cite a statement it removes, is refused with each such reference named by file, line, and kind, and no file is written.
  <!-- ail id: E2; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R384, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E3 (induced) an invalid reference already present elsewhere in the spec set does not block the write, and the check goes on reporting it.
  <!-- ail id: E3; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R384 -->
- E4 (induced) a registry that cannot be read refuses the write, names the registry, and changes no file; once the registry is removed, the next write creates it again from the files.
  <!-- ail id: E4; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R397, ../../.agents/spec/spec-integrity/README.md#R396 -->
- E5 (induced) a file the set rewrites, or the registry, that another writer changed after the caller read it stops the write, which names the file and writes none.
  <!-- ail id: E5; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R364 -->
- E6 (induced) a set that would add a reference to a statement marked to be removed is refused, naming the cited statement and its mark, and no file is written; a reference that already cites it does not block.
  <!-- ail id: E6; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R412 -->
- E7 (induced) a project with no registry gets one made from the files by the first write, each ID the history shows removed retired; a folder that holds no `.agents/spec/` folder is no project and gets none.
  <!-- ail id: E7; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R396, ../../.agents/spec/spec-integrity/README.md#R385 -->
- E8 (induced) a statement the set removes has its ID retired in the registry, and a statement still cited is kept marked, as the registry update does.
  <!-- ail id: E8; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R391, ../../.agents/spec/spec-integrity/README.md#R394, ../../.agents/spec/spec-integrity/README.md#R405 -->
- E9 (induced) a failure during the writes themselves is not undone, and the failure names each file written; a writer whose own criteria require it may ask for each file written to be restored.
  <!-- ail id: E9; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E10 (induced) a file outside the project is refused, and no file is written.
  <!-- ail id: E10; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E11 (induced) a file the set creates or removes is part of the one check and the one write.
  <!-- ail id: E11; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R320, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E12 (induced) a set that changes no file writes no file and leaves the registry as it is.
  <!-- ail id: E12; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R320 -->
- E13 (induced) `refreshRegistry(root, options)` writes the project's registry alone, brought up to date with its files or created from them, the IDs the history shows removed retired, and no spec file; it is the write step of a set that changes none.
  <!-- ail id: E13; sdd.from: src/spec/write.ts, ../../.agents/spec/spec-integrity/README.md#R394, ../../.agents/spec/spec-integrity/README.md#R396, ../../.agents/spec/spec-integrity/README.md#R434 -->
- E14 (induced) a set that would add a reference to a statement of a spec file marked to be removed (`metadata.sdd.removing`, spec-integrity R494), or an `implements:`, `imports:`, or `sources:` entry that names the file, is refused with the reason `marked-file`, naming the file and its mark, and no file is written; a reference or entry the project holds already, and an entry of a record removed with the file, does not block (UC27.11, R496, E6).
  <!-- ail id: E14; sdd.from: ../../.agents/spec/spec-integrity/README.md#R496 -->
