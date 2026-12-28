---
tests:
  - facts.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.facts: ./facts.ts
  ail.imports.ids: ./ids.spec.md
  ail.imports.spec-controller-skill: ../../skills/spec-controller/SKILL.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Facts: what a spec file holds

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs facts` (parent R184, R194). The skill reads a spec to
see which IDs it has, which statements are unsettled, and which sections and links it holds. Reading those needs no
judgment, so the skill reads one JSON summary and does not parse the spec itself. The piece's code is in
`src/spec/facts.ts` and its criteria are in its vitest tests.

- **A1** (derived) `spec-controller`, which reads a spec before it writes, reconciles, or reviews it.
  <!-- ail sdd.from: facts -->

## Use cases

### **UC1** — Read the facts of a spec (A1)

<!-- ail sdd.from: facts; sdd.serves: project-spec#R6 -->

(derived)

- **Trigger:** `spec-controller` is about to place, revise, reconcile, or review statements of a spec.
- **Entry node:** `F` in the facts flowchart.
- **Entry points:** `rules.mjs facts <spec path>` (primary).
- **Inputs:** a spec file, or a spec folder, whose README.md is read.
- **Success:** the title, the sections, the IDs per prefix, the statements with their states, the unsettled ones, and the links.
- **Extensions:** none, a spec that holds none of these reports them empty.

## Decision graph

```mermaid
flowchart TD
  F([A spec path])
  F -->|E1: the IDs the file defines| ids[IDs per prefix, in number order]
  F -->|E2: each statement line| st[Its ID, state, and line, and a count per state]
  F -->|E10: the annotation under a statement| an[Its sources, upward links, and reason]
  F -->|E3: a tentative, derived, borrowed, or assumed statement| un[Listed as unsettled]
  F -->|E5: each heading| sec[Its level, title, and line]
  F -->|E6: each Markdown link| lk[Its target, its kind, and whether a relative one resolves]
  F -->|E7: a malformed statement line| mal[Counted, and not read]
  F -->|E8: a folder| rd[Its README.md is read]
  F -->|E9: any path| none[Nothing is changed]
```

- **E1** (derived) the IDs a file defines are listed under their prefix, sorted by
  number, each once.
  <!-- ail sdd.from: ids#E7, spec-controller-skill#V2 -->
- **E2** (decided) each statement line that has the form of `statement.spec.md` is listed with its
  ID, its state (the word after the ID), and its line, and the count of each state is given.
  <!-- ail sdd.from: project-spec#{K1, K2, R199, R279}; sdd.decided-by: cyber-sdd#289 {Q65, O189, Q100, O253} -->
- **E3** (derived) a statement whose state is tentative, derived, borrowed, or assumed is unsettled, and is listed so
  <!-- ail sdd.from: project-spec#K7 -->
- **E5** (derived) each heading is listed with its level, its title, and its line, so the skill sees
  which sections are present and in what order.
  <!-- ail sdd.from: spec-controller-skill#V1 -->
- **E6** (derived) each Markdown link outside a fence is listed with its
  line, text, and target, as external, an anchor, or relative, and a relative one says whether its file exists.
  <!-- ail sdd.from: project-spec#R200; sdd.why: a reference is a Markdown link -->
- **E7** (decided) a statement line that is malformed, in the old form or with no annotation (`statement.spec.md` E13, E14), is counted, not listed as a statement; `lint` says which.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q67, O185, Q100, O253} -->
- **E8** (assumed) a spec folder is read through its README.md; a path with no spec is refused.
  <!-- ail -->
- **E9** (assumed) the command reads and prints, and changes no file.
  <!-- ail -->
- **E10** (decided) the annotation under a statement is listed with it: its `from` items, its `sdd.serves` items, and its `sdd.why`, each as the lists and value `statement.spec.md` E16 and E17 read, so the skill reads a statement's upward links and origins from this summary and does not parse the annotation.
  <!-- ail from: project-spec#R286; sdd.decided-by: cyber-sdd#289 {Q70, O195, P25}, Council 2026-12-28 -->
