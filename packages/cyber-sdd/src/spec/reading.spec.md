---
tests:
  - reading.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.reading: ./reading.ts
---

# Reading: one reading of a project's spec files

The code spec of the reading of a package's spec files that the whole-project check and the registry update share (spec-integrity R434, R320), with its code in `src/spec/reading.ts` and its criteria in its vitest tests. It reads the files once, through one file reader (`files.ts`) and one resolver, and holds the parsed text, the IDs each file defines, each file's findings, and the snapshot the registry is brought up to date from, so neither the check nor the update parses a file the other has parsed.

- **A1** (derived) The whole-project check (`project.ts`), the registry update (`update.ts`), and the write step (`write.ts`).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R345, reading -->

## Use cases

### **UC1** — Read a project once (A1)

<!-- ail sdd.from: reading; sdd.serves: spec-integrity#R434 -->

(derived)

- **Trigger:** a caller needs the check, the registry update, or both, over the same files.
- **Entry node:** `R` in the reading flowchart.
- **Entry points:** `readProject(root, { fs, registry })` in `src/spec/reading.ts` (primary).
- **Inputs:** the package root, and optionally a file reader and a registry.
- **Success:** the spec files with their text, documents, defined IDs, findings, and snapshot, each read once.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  R([A package root])
  R -->|E1: the spec files| o1[Read once, fixtures left out, one findings and one snapshot for every caller]
  R -->|E2: an overlay of an edit set| o2[The project as the set would leave it, the disk untouched]
  R -->|E3: the registry| o3[Read through the same reader]
  R -->|E4: a text parsed before| oE4[The parse taken as it was]
  R -->|E5: the statements of a file asked for| oE5[Listed with no reference resolved]
  R -->|E6: some texts replaced| o6[A reading of them, the rest taken as read]
```

- **E1** (derived) the spec files are read once, a fixture tree left out, and each file holds one document, one findings, and one snapshot for every caller.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R434, reading -->
- **E2** (derived) through an overlay the project is read as the edit set would leave it, and the disk is untouched.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R434}, reading -->
- **E3** (derived) the registry is read through the same reader as the files, so a registry the overlay holds is the one the findings name a removed ID by.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R434, R331}, reading -->
- **E4** (derived) a run parses each text once, however many readings, resolvers, and findings read it: the items a file declares, its front-matter records, and the test titles of a test file are kept by the path and the text, so a changed text is parsed anew.
  <!-- ail sdd.from: reading; sdd.why: one command reads the project several times over, and parsing is most of its time (cyber-sdd#422) -->
- **E5** (derived) the statements of a file, each ID with its line, are read without resolving any reference, so a statement is found by its ID without the findings of any file.
  <!-- ail sdd.from: reading; sdd.why: finding one statement resolved every reference of the project (cyber-sdd#422) -->
- **E6** (derived) a reading gives a second one with the text of some files replaced, which reads no other file again and leaves the disk untouched, and whose documents, statements, defined IDs, and reference resolution are those of an overlay of the same texts.
  <!-- ail sdd.from: reading, spec-integrity#R557 -->
