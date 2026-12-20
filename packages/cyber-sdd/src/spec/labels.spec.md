---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - labels.test.ts
metadata:
  ail: "1.0"
---

# Labels: the items a file declares

The functional spec of the piece that reads which list identifiers a file declares (spec-integrity R532, R533, R534), with its code in `src/spec/labels.ts` and its criteria in its vitest tests. A reference `<key>#<ID>` names an item of a file that is no spec only when the file opts in and declares it, so the resolver asks this piece.

- A1 (induced) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail id: A1; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R341 -->

## Use cases

### UC1 — Read the labels of a file (A1)

- **Trigger:** the resolver has a reference into a file that is no spec.
- **Entry node:** `I` in the labels flowchart.
- **Entry points:** `declaredLabels(text)` and `optsIn(front)` in `src/spec/labels.ts` (primary).
- **Inputs:** the text of a file, or its front matter.
- **Success:** the labels the text declares, a duplicate listed each time, and whether the front matter opts the file in.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R341
- **Extensions:** none, a file that declares nothing gives an empty list.

## Decision graph

```mermaid
flowchart TD
  I([A file])
  I -->|E1: metadata.ail 1.0| op[Opted in]
  I -->|E2: a heading, a table row, or a list item| dl[Its label declared]
  I -->|E3: a paragraph that starts with a bold label| pl[Its label declared]
  I -->|E4: a follower| fl[Declared only before an allowed follower]
  I -->|E5: fenced code or front matter| nl[Nothing declared]
  I -->|E6: a label twice| du[Listed twice, digits as written]
```

- E1 (induced) a file opts in only through `metadata.ail` of its front matter, the string `"1.0"`; any other value, a comment line, and a missing front matter do not.
  <!-- ail id: E1; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R532, ../../.agents/spec/spec-integrity/README.md#R534 -->
- E2 (induced) a label, one to three capital letters and a number with optional dotted numbers, declares an item at the start of a heading, in the first cell of a table row, or at the start of a list item, bare, in bold, or in backticks.
  <!-- ail id: E2; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R532 -->
- E3 (induced) a bold label that starts a paragraph declares it, a label inside a paragraph, or one that starts a paragraph bare, does not.
  <!-- ail id: E3; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R532 -->
- E4 (induced) a label is declared when an end of line, a space, `.`, `:`, `)`, `|`, or an em dash follows it, after a closing `**` or backtick for a bold or backticked label, and `.` or `:` just inside the closing marker counts; a `,`, a `;`, or a `-` after it declares nothing.
  <!-- ail id: E4; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R532 -->
- E5 (induced) fenced code, and front matter, declare nothing.
  <!-- ail id: E5; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R532 -->
- E6 (induced) labels are listed in order, a label declared twice listed twice, and digits are kept as written, so `E01` and `E1` are two labels.
  <!-- ail id: E6; sdd.from: src/spec/labels.ts, ../../.agents/spec/spec-integrity/README.md#R533 -->
