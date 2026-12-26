---
tests:
  - section-move.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.section-move: ./section-move.ts
---

# Move a section of a realization through the spec reference graph

The code spec of the command that moves a criterion's section within a realization (spec-integrity UC36, R555, R556), with its code in `src/spec/section-move.ts` and its criteria in its vitest tests. A section moves to another spec only with its criterion, which `move-statement` does.

## Use cases

- **A1** (derived) an agent that changes specs, through `rules.mjs` or the command line (spec-integrity A8).
  <!-- ail sdd.from: section-move -->

### **UC1** — Move a criterion's section of a realization (A1)

<!-- ail sdd.from: section-move; sdd.serves: spec-integrity#R555 -->

(derived)

- Trigger (derived) an agent reorders the sections of a realization.
  <!-- ail sdd.from: section-move -->
- Entry node (derived) `U` in the flowchart.
  <!-- ail sdd.from: section-move -->
- Entry points (derived) `moveSection(root, input)` in `src/spec/section-move.ts` and `rules.mjs move-section` (primary).
  <!-- ail sdd.from: section-move -->
- Inputs (derived) the project spec or its realization, the criterion, and the one it goes before.
  <!-- ail sdd.from: section-move -->
- Success (derived) the section is in its new place with its lines unchanged, or a refusal that names why and writes nothing.
  <!-- ail sdd.from: section-move -->
- Extensions (derived) none, every input has an outcome.
  <!-- ail sdd.from: section-move -->

## Decision graph

```mermaid
flowchart TD
  U([A section of a realization])
  U -->|E1: a section named to go before| oE1[Moved before it, unchanged]
  U -->|E2: none named| oE2[Moved last, before Untraced]
  U -->|E3: no such section| oE3[Refused]
  U -->|E4: already there| oE4[Refused]
  U -->|E5: no realization| oE5[Refused]
```

- **E1** (derived) a section goes before the section named, its lines unchanged, and the check reports no invalid reference (R555).
  <!-- ail sdd.from: spec-integrity#R555 -->
- **E2** (derived) with no section named it goes last, before `## Untraced`, the realization named by its own path as well as by its spec (R555).
  <!-- ail sdd.from: spec-integrity#R555 -->
- **E3** (derived) a criterion with no section in the realization, `Untraced` among them, is refused and no file is changed (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
- **E4** (derived) a move that would leave the section where it is is refused (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
- **E5** (derived) a spec with no realization is refused (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
