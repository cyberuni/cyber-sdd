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

- **A1** (induced) an agent that changes specs, through `rules.mjs` or the command line (spec-integrity A8).
  <!-- ail sdd.from: section-move -->

### **UC1** (induced) — Move a criterion's section of a realization (A1)

<!-- ail sdd.from: section-move; sdd.serves: spec-integrity#R555 -->

- Trigger (induced) an agent reorders the sections of a realization.
  <!-- ail sdd.from: section-move -->
- Entry node (induced) `U` in the flowchart.
  <!-- ail sdd.from: section-move -->
- Entry points (induced) `moveSection(root, input)` in `src/spec/section-move.ts` and `rules.mjs move-section` (primary).
  <!-- ail sdd.from: section-move -->
- Inputs (induced) the project spec or its realization, the criterion, and the one it goes before.
  <!-- ail sdd.from: section-move -->
- Success (induced) the section is in its new place with its lines unchanged, or a refusal that names why and writes nothing.
  <!-- ail sdd.from: section-move -->
- Extensions (induced) none, every input has an outcome.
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

- **E1** (induced) a section goes before the section named, its lines unchanged, and the check reports no invalid reference (R555).
  <!-- ail sdd.from: spec-integrity#R555 -->
- **E2** (induced) with no section named it goes last, before `## Untraced`, the realization named by its own path as well as by its spec (R555).
  <!-- ail sdd.from: spec-integrity#R555 -->
- **E3** (induced) a criterion with no section in the realization, `Untraced` among them, is refused and no file is changed (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
- **E4** (induced) a move that would leave the section where it is is refused (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
- **E5** (induced) a spec with no realization is refused (R556).
  <!-- ail sdd.from: spec-integrity#R556 -->
