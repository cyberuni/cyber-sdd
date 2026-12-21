---
implements:
  project-spec: ../../.agents/spec/README.md
  spec-controller: ../../skills/spec-controller/spec-controller.spec.md
tests:
  - ids.test.ts
sources:
  cyber-sdd: https://github.com/cyberuni/cyber-sdd
imports:
  ids: ./ids.ts
  split: ../../skills/spec-controller/references/split.md
  spec-controller-skill: ../../skills/spec-controller/SKILL.md
metadata:
  ail: "1.0"
---

# Ids: the next free ID of a spec

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs next-id` (parent R184, R194). A spec gives each item an
ID, and an ID is never reused: a removed item's ID stays taken (`spec-controller` skill, Write; V3), since no statement is kept as retired (cyber-sdd#289 Q125 O315). Finding the next free ID needs
no judgment, so it is its own piece, with its code in `src/spec/ids.ts` and its criteria in its vitest tests.

- **A1** (induced) `spec-controller`, which adds an item to a spec and must not take an ID that was ever used.
  <!-- ail sdd.from: ids -->

## Use cases

### **UC1** (induced) — Take the next ID for a prefix (A1)
<!-- ail sdd.from: ids; sdd.serves: project-spec#R6 -->

- **Trigger:** `spec-controller` adds a criterion, a key term, an edge, or any other item.
- **Entry node:** `N` in the next-id flowchart.
- **Entry points:** `rules.mjs next-id <file> <prefix> [--also <file>]...` (primary).
- **Inputs:** the spec file, the prefix (`R`, `K`, `E`, `UC1`), and the other files of the spec's family.
- **Success:** the next free ID, and where the highest number was found.
- **Extensions:** none, a prefix with no ID yet gives number 1.

## Decision graph

```mermaid
flowchart TD
  N([A file and a prefix])
  N -->|E1: the IDs the file defines| max[The highest number plus one]
  N -->|E3: an ID the file's git history removed| max
  N -->|E4: another file of the family| max
  N -->|E5: a gap among the numbers| max
  N -->|E6: a prefix that is an ID| ext[The next extension of that ID]
  N -->|E7: an ID cited in prose| ign[Not counted]
  N -->|E9: an ID in an annotation, as id, sdd.from, or sdd.serves| ign
  N -->|E8: a bad prefix or a missing file| rej[Refused]
  N -->|E10: an ID the project's registry holds, in use or retired| reg[The highest number plus one]
```

- **E1** (induced) the next ID of a prefix is the highest number of
  that prefix among the IDs the file defines, plus one.
  <!-- ail sdd.from: spec-controller-skill#V2; sdd.why: an ID is never reused, V2 -->
- **E3** (induced) an ID that a commit in the file's history
  removed counts although the file no longer holds it.
  <!-- ail sdd.from: spec-controller-skill#V3; sdd.why: an ID `git log -p` shows removed -->
- **E4** (induced) the IDs of each `--also` file, and of its history, count too.
  <!-- ail sdd.from: split, spec-controller-skill#V2; sdd.why: a caller names the files whose IDs the next one must also clear, as a split does, so a moved statement keeps its ID, since uniqueness is per spec file and this is the caller's choice -->
- **E5** (assumed) the next number is above the highest, never the lowest gap, since a gap may be the ID of a removed statement (E3).
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E6** (assumed) a prefix that is an ID, such as `UC1` or `A1`, gives the next extension of it, `UC1.2` or `A1.2`.
  <!-- ail -->
- **E7** (assumed) an ID defines an item only where a list item, a table row, a heading, or an edge label starts with it; one
  cited in prose, or in another spec's text, does not.
  <!-- ail -->
- **E8** (assumed) a prefix that is neither capital letters nor an ID of them, or a file that does not exist, is refused, so
  a typo never answers 1.
  <!-- ail -->
- **E9** (induced) an ID in the annotation under a statement, as its `id`, or among its `sdd.from` or `sdd.serves` items, defines no item and is
  not counted: the `id` repeats the ID of the line above it, and the others cite.
  <!-- ail sdd.from: project-spec#{R199, R280}; sdd.decided-by: cyber-sdd#289 {Q64, O178} -->
- **E10** (induced) an ID the project's registry holds for the file, in use or retired, counts although the file and its history no longer hold it, so each spec file numbers its own IDs and never offers one used before (spec-integrity R303, R444); a project with no registry counts none, and a registry that cannot be read refuses the call, naming it (spec-integrity R397).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R303, R444, R397}, ids -->
