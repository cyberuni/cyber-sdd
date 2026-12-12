---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - facts.test.ts
---

# Facts: what a spec file holds

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs facts` (parent R184, R194). The skill reads a spec to
see which IDs it has, which statements are unsettled, and which sections and links it holds. Reading those needs no
judgment, so the skill reads one JSON summary and does not parse the spec itself. The piece's code is in
`src/spec/facts.ts` and its criteria are in its vitest tests.

- A1 (induced, from `facts.ts`) `spec-controller`, which reads a spec before it writes, reconciles, or reviews it.

## Use cases

### UC1 — Read the facts of a spec (A1)

- **Trigger:** `spec-controller` is about to place, revise, reconcile, or review statements of a spec.
- **Entry node:** `F` in the facts flowchart.
- **Entry points:** `rules.mjs facts <spec path>` (primary).
- **Inputs:** a spec file, or a spec folder, whose README.md is read.
- **Success:** the title, the sections, the IDs per prefix, the statements with their states, the unsettled ones, the
  retired ones, and the links.
- **serves:** parent#R6
- **Extensions:** none, a spec that holds none of these reports them empty.

## Decision graph

```mermaid
flowchart TD
  F([A spec path])
  F -->|E1: the IDs the file defines| ids[IDs per prefix, in number order]
  F -->|E2: each statement line| st[Its ID, state, and line, and a count per state]
  F -->|E3: a tentative, induced, or assumed statement| un[Listed as unsettled]
  F -->|E4: a retired statement| rt[Listed as retired]
  F -->|E5: each heading| sec[Its level, title, and line]
  F -->|E6: each Markdown link| lk[Its target, its kind, and whether a relative one resolves]
  F -->|E7: a malformed statement line| mal[Counted, and not read]
  F -->|E8: a folder| rd[Its README.md is read]
  F -->|E9: any path| none[Nothing is changed]
```

- E1 (induced, from `spec-controller` skill V2, `ids.spec.md` E7) the IDs a file defines are listed under their prefix, sorted by
  number, each once.
- E2 (induced, from parent K1, K2, R199) each statement line that has the form of `statement.spec.md` is listed with its
  ID, its state, and its line, and the count of each state is given.
- E3 (induced, from parent K7) a statement whose state is tentative, induced, or assumed is unsettled, and is listed so
  with its line.
- E4 (induced, from `ids.spec.md` E2) a statement in the state `retired` is listed as retired and is not unsettled.
- E5 (induced, from `spec-controller` skill V1) each heading is listed with its level, its title, and its line, so the skill sees
  which sections are present and in what order.
- E6 (induced, from parent R200: a reference is a Markdown link) each Markdown link outside a fence is listed with its
  line, text, and target, as external, an anchor, or relative, and a relative one says whether its file exists.
- E7 (assumed) a statement line that is malformed is counted, not listed as a statement; `lint` says which.
- E8 (assumed) a spec folder is read through its README.md; a path with no spec is refused.
- E9 (assumed) the command reads and prints, and changes no file.
