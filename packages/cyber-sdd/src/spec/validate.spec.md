---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - validate.test.ts
---

# Validate: the structural checks of a design spec

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs validate` (parent R184, R194). The `spec-controller` skill's
Validate section lists fourteen checks, V1 to V14, that a cold reader runs against a spec folder. Those that read
structure need no judgment, so each is code, with its code in `src/spec/validate.ts` and its criteria in its vitest
tests. A check that needs judgment is reported `manual`, and one whose condition the caller did not give is reported
`na`; neither is passed. The statement form is `statement.spec.md`'s, not this piece's.

- A1 (induced, from `validate.ts`) `spec-controller`, which validates a spec before it hands it back.
- A2 (induced, from `validate.ts`) A cold reader, which runs the same command later against the folder.

## Use cases

### UC1 — Validate a spec folder (A1, A2)

- **Trigger:** `spec-controller` finishes a Write or a Review, or a cold reader checks a spec.
- **Entry node:** `V` in the validate flowchart.
- **Entry points:** `rules.mjs validate <spec path> [--kind child|standalone] [--ready] [--review-since <rev>] [--split
  <commit>] [--tests <path>]...` (primary).
- **Inputs:** the spec folder or its README.md, and the context some checks need: whether it is a child, whether it is
  presented as ready, the revision a review started from, a split commit, the project's tests.
- **Success:** one result per check, `pass`, `fail` with each finding and its line, `manual`, or `na`, and a failing exit
  code when any check fails.
- **serves:** parent#R6
- **Extensions:** none, every check has a result.

## Decision graph

```mermaid
flowchart TD
  V([A spec folder])
  V -->|E1: the title, outcome, and sections| c1[V1 pass or fail]
  V -->|E2: the ID of each item, and no ID twice| c2[V2 pass or fail]
  V -->|E3: an ID the history removed| c3[V3 pass or fail]
  V -->|E4: each use case| c4[V4 pass or fail]
  V -->|E5: each criterion's citations| c5[V5 pass or fail]
  V -->|E6: a banned word| c6[V6 pass or fail]
  V -->|E7: V7 and V8| man[manual]
  V -->|E8: V9, ready| c9[V9 pass or fail]
  V -->|E9: V10, a review since a revision| c10[V10 pass or fail]
  V -->|E10: V11, a split commit| c11[V11 pass or fail]
  V -->|E11: V12, the project's tests| c12[V12 pass, fail, or manual]
  V -->|E12: V13, the child folder names| c13[V13 pass or fail]
  V -->|E13: V14, ready| c14[V14 pass or fail]
  V -->|E14: a check whose condition was not given| na[na]
  V -->|E15: a child or a standalone spec| kind[The sections and checks that apply]
  V -->|E16: any check fails| code[The command fails]
  V -->|E20: the sections in the house order| c1
  V -->|E21: an Open questions item that says none is open| noq[No open question, and no ID needed]
  V -->|E22: an Open questions item that lists IDs held elsewhere| noq
  V -->|E23: an open question marked kept open| kept[Not counted by V9]
  V -->|E24: a use case's bullets in the house form| c4
  V -->|E25: a criterion under a use case's heading| c5
  V -->|E26: a house spec's Actors| shared[Shared with the family, not a second label]
  V -->|E28: a Causes section| c1
  V -->|E27: an open question that only asks to confirm an assumed statement| kept
```

- E1 (induced, from `spec-controller` skill V1) a spec has one H1 title, followed (for a standalone or parent spec) by a one-sentence
  outcome, and then its `##` sections in the order the skill lists, with Decision graph optional and no other section.
  A child has its title, a link to the parent's terms, then Use cases, Decision graph, Criteria, and Open questions.
- E2 (induced, from `spec-controller` skill V2) each item under Non-goals, Key terms, Actors and goals, Criteria, and Open questions
  starts with an ID of its prefix, so does each use case heading and each edge of the graph, and no ID labels two items
  across the parent and its children.
- E3 (induced, from `spec-controller` skill V3) an ID that a commit in the spec's history removed, without adding it back in the
  same commit, fails when it labels an item now; a spec with no history cannot be checked and reads `manual`.
- E4 (induced, from `spec-controller` skill V4) a use case is a `### UCn — <title> (<actor IDs>)` heading with Trigger, Entry
  points, Inputs, Success, and Extensions in that order; with a Decision graph, an Entry node sits between Trigger and
  Entry points and names a node of the graph; Extensions are `UCn.m` items or `none, <why>`.
- E5 (induced, from `spec-controller` skill V5) a criterion cites a use case that exists; `UC*` is valid only in a parent and
  expands to every use case of the parent and its children, and fails when none exists; with a Decision graph, each
  edge cited exists in it and each outcome node, a node with no edge out, is reached by an edge a criterion cites.
- E6 (induced, from `spec-controller` skill V6) a line that matches `\b(TBD|TODO)\b|not (yet )?built`, case-insensitive, fails.
- E7 (induced, from `spec-controller` skill V7, V8) whether a criterion names the implementation or pins an encoding, and whether
  the spec holds design, tasks, a stack choice, or alternatives, takes judgment, so V7 and V8 read `manual`.
- E8 (induced, from `spec-controller` skill V9) with `--ready`, an item under Open questions or a node of the graph marked `open`
  fails, except the items E21 to E23 and E27 name.
- E9 (induced, from `spec-controller` skill V10) with `--review-since <rev>`, a line of the diff of the spec since the revision that
  starts with an `N`, `A`, or `UC` ID, added or removed, fails.
- E10 (induced, from `spec-controller` skill V11) with `--split <commit>`, a line of the commit that `git show -U0` adds or removes
  once, and that is not a title, a link to the parent, or a table row, fails.
- E11 (induced, from `spec-controller` skill V12) with `--tests`, a `.feature` file in the spec folder fails, and a criterion named by
  none of the tests reads `manual`, since a skill-instruction use case needs no test.
- E12 (induced, from `spec-controller` skill V13) a child folder named `cli`, `lib`, `library`, `skill`, or `mcp` fails.
- E13 (induced, from `spec-controller` skill V14) with `--ready`, a standalone or parent spec whose References hold neither a link to
  a research artifact nor `Research: skipped, <reason>` fails.
- E14 (assumed) V9, V10, V11, V12, and V14 apply only to the situation their text names; with no flag for it the result
  is `na`, not `pass`.
- E15 (assumed) a spec is a child when `--kind child` says so, or when it links `../README.md` of an existing parent;
  otherwise it is standalone; `--kind` wins.
- E16 (assumed) the command prints the whole result as JSON and exits 1 when any check is `fail`; `manual` and `na` do
  not fail it.
- E17 (assumed) a link is a research artifact when its text or its target contains `research`, any case.
- E18 (assumed) a node of the graph is marked `open` when the word `open` is in its label.
- E19 (assumed) an Entry node names a node when a backticked word in it is a node ID, or a node's label is in its text.
- E20 (directed, the Council 2026-12-09, Q232 O361) V1 also passes the house order the project's own specs use: What,
  Key terms, Goals, Non-goals, Actors, Use cases, What it serves, Decision graph, Criteria, Open questions, and
  References, with What, Use cases, Criteria, Open questions, and References required of a standalone or parent spec
  and Use cases, Criteria, and Open questions of a child; V1 reports the findings of whichever order finds fewer. V2
  reads the house Goals (`G`) and Actors (`A`) items as it reads the skill's.
- E21 (directed, the Council 2026-12-09, Q232 O361) an Open questions item whose text starts with `None`, such as
  `None open.`, is no open question for V9 and needs no ID for V2.
- E22 (directed, the Council 2026-12-09, Q232 O361) an Open questions item that starts with a list of question IDs,
  such as `Q65, Q66, and Q67 moved to the parent`, points at questions held elsewhere: it labels none of them for V2
  and is no open question for V9.
- E23 (assumed, from the Council's decision O362, 2026-12-09) an open question the Council chose to keep open carries
  `kept open` in the parenthetical right after its ID, such as `Q65: (kept open by the Council's choice, ...)`; V9
  does not count it, so a spec can be ready while it stands.
- E24 (directed, the Council 2026-12-09, Q232 O361) V4 also reads a use case's bullets in the house form,
  `- Trigger (directed, ...): <text>`, whose parenthetical may nest parentheses, and accepts `Extensions: none yet.`
  as it accepts `none, <why>`.
- E25 (directed, the Council 2026-12-09, Q232 O361) a criterion under a `UCn` heading of the Criteria section, or under
  a heading beneath one, cites that use case for V5, and in a parent a `UC*` heading cites every use case.
- E26 (assumed, Q232 O361) the items of a house spec's Actors section repeat the family's actors under the same IDs,
  so V2 does not read an actor ID in two specs of the family as one ID labelling two items.

- E27 (directed, the Council 2026-12-09, Q233, "assumed is not blocking") an open question that only asks the Council to confirm an
  assumed statement ends with `It is assumed.`; V9 does not count it and lists it in its note, since an assumed
  statement is a state a ready spec may hold (parent K14).
- E28 (directed, the Council 2026-12-10, O409) a spec may have a Causes section, between Criteria and Open questions in both
  orders, for a parent, a standalone, or a child spec; it is never required. V2 reads each of its items as starting
  with a `W` ID, and counts those IDs with the rest of the family's.