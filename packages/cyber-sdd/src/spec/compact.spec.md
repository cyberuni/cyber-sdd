---
tests:
  - compact.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.compact: ./compact.ts
---

# Compact: the record entry of a settled statement

The code spec of the command that compacts the record entry of a settled statement (parent R292, R293), with its code in `src/spec/compact.ts` and its criteria in its vitest tests. The agent names a settled statement and gives the one paragraph its entry is to hold; the command puts it in place of the entry's paragraphs through the write step (`write.ts`), so no record is edited by hand. It judges nothing about what the paragraph says but its quotations, each of which the entry it replaces holds word for word.

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs compact`.
  <!-- ail sdd.from: compact -->

## Use cases

### **UC1** — Compact a record entry (A1)

<!-- ail sdd.from: compact; sdd.serves: project-spec#R293 -->

(derived)

- Trigger (derived) an agent hands back a statement it leaves settled whose record entry holds more than one paragraph.
  <!-- ail sdd.from: compact -->
- Entry node (derived) K
  <!-- ail sdd.from: compact -->
- Entry points (derived) `compactEntry(root, input)` in `src/spec/compact.ts` and `rules.mjs compact` (primary).
  <!-- ail sdd.from: compact -->
- Inputs (derived) the statement and the one paragraph.
  <!-- ail sdd.from: compact -->
- Success (derived) the entry holds that paragraph alone, the quotations it dropped are listed, and the registry is written with it, or a refusal names why and writes nothing.
  <!-- ail sdd.from: compact -->
- Extensions (derived) none, every input has an outcome.
  <!-- ail sdd.from: compact -->

## Decision graph

```mermaid
flowchart TD
  K([Compact a record entry])
  K -->|E1: a settled statement and a paragraph| o1[The paragraph in place of the entry]
  K -->|E2: not one paragraph| o2[Refused]
  K -->|E3: an unsettled statement| o3[Refused]
  K -->|E4: no such statement or entry| o4[Refused]
  K -->|E5: a quotation the entry does not hold| o5[Refused, named]
  K -->|E6: quotations dropped| o6[Listed]
  K -->|E7: the entry already is that paragraph| o7[Refused]
  K -->|E8: through the script| o8[The same result, printed]
  K -->|E9: a use case's field bullet| uc[Refused, its use case's entry named]
```

- **E1** (derived) the paragraph given replaces the paragraphs of the statement's record entry, the other entries and the spec file are left as they are, and the registry is brought up to date in the same run (UC1, project-spec R292, R293).
  <!-- ail sdd.from: project-spec#R293 -->
- **E2** (derived) a text that is empty, holds a line break, or is a heading is refused, and no file is changed.
  <!-- ail sdd.from: project-spec#R293 -->
- **E3** (derived) the entry of a statement that is not approved, decided, or accepted is refused, its state named, and no file is changed (project-spec R292).
  <!-- ail sdd.from: project-spec#R293 -->
- **E4** (derived) a name that is no statement with an ID, or a statement with no record entry, is refused, and no file is changed.
  <!-- ail sdd.from: project-spec#R293 -->
- **E5** (derived) a paragraph that holds a quotation the entry does not hold word for word is refused, the quotation named, and no file is changed (project-spec R293).
  <!-- ail sdd.from: project-spec#R293 -->
- **E6** (derived) the result lists each quotation the entry held that the paragraph does not, so the caller can check that none of the deciding words is among them.
  <!-- ail sdd.from: project-spec#R293 -->
- **E7** (derived) a paragraph the entry already is, is refused as unchanged.
  <!-- ail sdd.from: project-spec#R293 -->
- **E8** (derived) `rules.mjs compact` gives the result of `compactEntry` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2.
  <!-- ail sdd.from: project-spec#R293 -->
- **E9** (derived) a use case's field bullet is refused, and the message names its use case's entry, `<path>#UC<n>`, as what to compact (project-spec R292).
  <!-- ail sdd.from: compact -->
