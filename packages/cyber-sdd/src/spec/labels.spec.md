---
tests:
  - labels.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.labels: ./labels.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Labels: the items a file declares

The code spec of the piece that reads which list identifiers an AIL file declares (spec-integrity R532, R533, R534; cyber-sdd#304 Q16, Q19), with its code in `src/spec/labels.ts` and its criteria in its vitest tests. A reference `<key>#<ID>` names an item of a file only when the file is an AIL file and declares it, a spec file or not, so the resolver asks this piece.

- **A1** (induced) The reference resolver of `spec-controller` (`resolve.ts`), which reads each item of a reference list through this piece.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R341, labels -->

## Use cases

### **UC1** (induced) — Read the labels of a file (A1)

<!-- ail sdd.from: labels; sdd.serves: spec-integrity#R341 -->

- **Trigger:** the resolver has a reference into a file.
- **Entry node:** `I` in the labels flowchart.
- **Entry points:** `declaredItems(text, path)`, `declaredLabels(text)`, and `declaredLabelsAt(text)` in `src/spec/labels.ts` (primary).
- **Inputs:** the text of a file and its path.
- **Success:** the items the text declares, each with how many times and its extent, or nothing when the file is no AIL file.
- **Extensions:** none, an AIL file that declares nothing gives no item.

## Decision graph

```mermaid
flowchart TD
  I([A file])
  I -->|E1: the comment line or metadata.ail| op[An AIL file]
  I -->|E7: a section or an entry the model reads| mi[Declared with its extent]
  I -->|E2: a heading, a table row, or a list item| dl[Its label declared]
  I -->|E3: a paragraph that starts with a bold label| pl[Its label declared]
  I -->|E4: a follower| fl[Declared only before an allowed follower]
  I -->|E5: fenced code or front matter| nl[Nothing declared]
  I -->|E6: a label twice| du[Listed twice, digits as written]
  I -->|E8: where each label opens| ln[Each label with its line]
  I -->|E9: the bold heading of a code use case| o9[Declared once, as a project spec's is]
  I -->|E10: front matter whose ail is not the string 1.0| o10[Declares nothing]
```

- **E1** (induced) a file is an AIL file when `parseInstructionFile` reads it, which the comment line `<!-- ail 1.0 -->` before its first heading or `metadata.ail` in its front matter decides, and a file that does neither declares no item (cyber-sdd#304 Q16).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R532, R534}, labels; sdd.decided-by: cyber-sdd#304 {Q16, Q19} -->
- **E2** (induced) a label, one to three capital letters and a number with optional dotted numbers, declares an item when it is bold, at the start of a heading of any level, a list item, or a paragraph (E3); until the specs are migrated a bare label declares too, at a heading or a list item, and a backticked one at a list item; a label in a table row names an item and declares none (R546); a group heading `### UCn` under `## Criteria` cites the use case and declares nothing.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R532, labels; sdd.decided-by: Council 2026-12-24 -->
- **E3** (induced) a bold label that starts a paragraph declares it, a label inside a paragraph, or one that starts a paragraph bare, does not.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R532, labels -->
- **E4** (induced) a label is declared when an end of line, a space, `.`, `:`, `)`, `|`, or an em dash follows it, after a closing `**` or backtick for a bold or backticked label, and `.` or `:` just inside the closing marker counts; a `,`, a `;`, or a `-` after it declares nothing.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R532, labels -->
- **E5** (induced) fenced code, and front matter, declare nothing.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R532, labels -->
- **E6** (induced) labels are listed in order, a label declared twice listed twice, and digits are kept as written, so `E01` and `E1` are two labels.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R533, labels -->
- **E7** (induced) the ID of each section and each entry the model of an AIL file reads is a declared item with its extent when the ID is a label, so a heading with no bold label, whose ID is its anchor, declares nothing, and an item that both the model and the leading labels name is declared once, as many times as either names it; a statement with no `id` in its annotation is declared once by its bold label alone (cyber-sdd#304 Q16, Q19).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R533, labels, spec-integrity#R546; sdd.decided-by: cyber-sdd#304 {Q16, Q19} -->
- **E8** (induced) `declaredLabelsAt` lists the labels of `declaredLabels` in the same order, each with the 1-based line it opens on, so a check names where a label sits.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R399, labels -->
- **E9** (induced) a code spec's use case in the form of project-spec R199, `### **UC<n>** (<state>) — <title> (<actor IDs>)` with its annotation under it, declares `UC<n>` once, as the heading of a project spec does; the plain heading of the form before it declares it too, until the migration, and a group heading `### UC<n>` under Criteria declares nothing (spec-integrity R546).
  <!-- ail sdd.from: spec-integrity#R546; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E10** (induced) a file with front matter opts in only when its `metadata.ail` is the string "1.0": any other value, an unquoted `1.0` among them, or a comment line beside front matter does not opt it in, and it declares no item (R534).
  <!-- ail sdd.from: spec-integrity#R534 -->
