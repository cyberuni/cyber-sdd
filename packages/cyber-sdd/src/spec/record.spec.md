---
tests:
  - record.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.record: ./record.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Record: where the record of a spec is, and how its entries are headed

The code spec of the piece the spec tools share for the record of a spec (parent R292, R194). A statement's history, the Council's quoted words, and its evidence are in a record file beside its spec, one `##` heading per entry. Where that file is and what a heading names need no judgment, so they are one piece, with its code in `src/spec/record.ts` and its criteria in its vitest tests, and the validation, the changes classifier, the leftovers sweep, the call-shape check, and the conservative check use it instead of each spelling these out (cyber-sdd#289 P26).

- **A1** (derived) The tools of `spec-controller` that read or write a record file.
  <!-- ail sdd.from: record -->

## Use cases

### **UC1** — Find the record file of a spec file (A1)

<!-- ail sdd.from: record; sdd.serves: project-spec#R292 -->

(derived)

- **Trigger:** a tool has a spec file and needs its record file, or has a file name and needs to know whether it is a record file.
- **Entry node:** `F` in the record flowchart.
- **Entry points:** `recordFileOf(file)`, `isRecordFile(name)`, `isRecordPath(root, path)`, and `recordSource(recordFile)` in `src/spec/record.ts` (primary).
- **Inputs:** a spec file path, a file name, or a root and a path under it.
- **Success:** the path of its record file, or that it has none.
- **Extensions:** none, a file that is not a spec file has no record file.

### **UC2** — Read what an entry heading names (A1)

<!-- ail sdd.from: record; sdd.serves: project-spec#R292 -->

(derived)

- **Trigger:** a tool reads or writes a `##` heading of a record file.
- **Entry node:** `H` in the record flowchart.
- **Entry points:** `entryKind(heading)`, `entryHeadings(text)`, and `sectionHeading(title)` in `src/spec/record.ts` (primary).
- **Inputs:** a heading text, or the text of a record file, or the title of a heading of the spec.
- **Success:** whether the heading names a statement, a use case, or a section, and the heading of the section entry for a title.
- **Extensions:** none, every heading is one of the three.

## Decision graph

```mermaid
flowchart TD
  F([A spec file or a file name])
  F -->|E1: README.md or realization.md| cm[changes.md beside it]
  F -->|E1: name.spec.md| nc[name.changes.md beside it]
  F -->|E1: architecture.md| ac[architecture.changes.md beside it]
  F -->|E1: any other file| none[No record file]
  F -->|E4: a changes.md outside .agents/spec/ or .agents/specs/ or with no README.md or realization.md beside it, an architecture.changes.md outside those or with no architecture.md beside it, or any other name.changes.md with no name.spec.md beside it| nr[Not a record file, the project's own document]
  H([A heading of a record file])
  H -->|E2: UC and a number| uc[A use case entry]
  H -->|E2: Section and a title| sc[A section entry]
  H -->|E2: any other text| st[A statement entry]
  C([A folder and a revision])
```

- **E1** (approved) the record file of a `README.md` or a `realization.md` is `changes.md` beside it, one file for both, of a `<name>.spec.md` it is `<name>.changes.md` beside it, and of an `architecture.md` it is `architecture.changes.md` beside it; any other file has none. A record file is named `changes.md` or `<name>.changes.md`, and is not a spec file.
  <!-- ail sdd.from: project-spec#R292; sdd.decided-by: cyber-sdd#289 {Q89, O222, P26}, Council 2026-12-27 {Q191, O423} -->
- **E2** (decided) a `##` heading of a record file names a statement by its ID, a use case by `UC<n>`, or a section by `Section: <title>`, the title being that of the nearest heading above a line with a state and no ID; `Section: <title>` is the heading of that line's entry, and no statement ID or `UC<n>` can be the same text.
  <!-- ail sdd.from: project-spec#R292; sdd.decided-by: cyber-sdd#289 {Q123, O311, P26} -->
- **E4** (assumed) a file is a record file only where it sits beside the spec it records: `changes.md` in a folder under `.agents/spec/` or `.agents/specs/` that holds a `README.md` or `realization.md` of a project or feature spec, `architecture.changes.md` in a folder under one of those two that holds an `architecture.md`, and `<name>.changes.md` beside a `<name>.spec.md`. A project document such as `docs/changes.md`, with no spec beside it, is not a record file, so the tools that skip record files still read it. A file of an older revision is judged against the files of that revision, not against the working tree, so the record of a deleted spec is still a record.
  <!-- ail sdd.from: project-spec#R292; sdd.decided-by: cyber-sdd#289 {F87, P26} -->
