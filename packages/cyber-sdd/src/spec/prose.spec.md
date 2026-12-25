---
tests:
  - prose.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.prose: ./prose.ts
---

# Write a section of prose through the spec reference graph

The code spec of the command that writes a section's prose (spec-integrity UC35, R550, R551, R552), with its code in `src/spec/prose.ts` and its criteria in its vitest tests. It replaces the body of one `##` section of a spec file and goes through the write step.

## Use cases

- **A1** (induced) an agent that changes specs, through `rules.mjs` or the command line (spec-integrity A8).
  <!-- ail sdd.from: prose -->

### **UC1** (induced) — Write a section's prose (A1)

<!-- ail sdd.from: prose; sdd.serves: spec-integrity#R550 -->

- Trigger (induced) an agent has text for a section that holds no statement.
  <!-- ail sdd.from: prose -->
- Entry node (induced) `U` in the flowchart.
  <!-- ail sdd.from: prose -->
- Entry points (induced) `writeSection(root, input)` in `src/spec/prose.ts` and `rules.mjs write-section` (primary).
  <!-- ail sdd.from: prose -->
- Inputs (induced) the spec file, the heading, and the text.
  <!-- ail sdd.from: prose -->
- Success (induced) the section holds the text and the registry is written with it, or a refusal that names why and writes nothing.
  <!-- ail sdd.from: prose -->
- Extensions (induced) none, every input has an outcome.
  <!-- ail sdd.from: prose -->

## Decision graph

```mermaid
flowchart TD
  U([A section's text])
  U -->|E1: a new spec| oE1[The text in place of the placeholder]
  U -->|E2: the last section| oE2[One newline ends the file]
  U -->|E3: a section the spec lacks| oE3[Added in the order of V1]
  U -->|E4: a section of statements| oE4[Refused]
  U -->|E5: a text that is no prose| oE5[Refused]
  U -->|E6: nothing to write in| oE6[Refused]
```

- **E1** (induced) a new spec's What holds the text in place of its placeholder, no other section changes, and the check reports no invalid reference (R550).
  <!-- ail sdd.from: spec-integrity#R550 -->
- **E2** (induced) the last section of the file is replaced, its heading read in any case, and the file ends in one newline (R550).
  <!-- ail sdd.from: spec-integrity#R550 -->
- **E3** (induced) a section of prose a project spec lacks is added in the order validate V1 gives the sections (R551).
  <!-- ail sdd.from: spec-integrity#R551 -->
- **E4** (induced) a section of statements or open questions, by its heading or by an ID it holds, is refused and no file is changed (R552).
  <!-- ail sdd.from: spec-integrity#R552 -->
- **E5** (induced) a text that is empty, or holds a heading of level 1 or 2, a statement, an ID, or an unclosed code fence, is refused and no file is changed (R552).
  <!-- ail sdd.from: spec-integrity#R552 -->
- **E6** (induced) a spec file that does not exist, or a section it lacks and the command cannot add, is refused and no file is changed (R552).
  <!-- ail sdd.from: spec-integrity#R552 -->
