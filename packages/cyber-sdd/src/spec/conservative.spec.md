---
tests:
  - conservative.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.conservative: ./conservative.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Conservative: whether a spec change leaves every settled statement as it is

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs conservative` (parent K11, R61, R184, R194). Parent K11,
as the Council revised it (Q153), is the one definition of a conservative spec change: every settled statement keeps its
ID, so that it is the same statement, and adding or rewording an unsettled statement does not count against it. Most
of that is a comparison of two versions of a spec. Whether a reworded settled statement is still the same statement
takes judgment (parent R61), so it is not decided here, and the answer is `undecided` with that question. The code is in
`src/spec/conservative.ts` and the criteria in its vitest tests. It is a pure decision: it edits no file, and judges
no verdict (K11).

- **A1** (derived) `spec-controller`, which returns whether a Reconcile's change is conservative (`spec-controller.spec.md` E59 to E61).
  <!-- ail sdd.from: conservative -->

## Use cases

### **UC1** — Decide whether a spec change is conservative (A1)

<!-- ail sdd.from: conservative; sdd.serves: project-spec#R20 -->

(derived)

- **Trigger:** Reconcile finishes a change to a spec.
- **Entry node:** `Cv` in the conservative flowchart.
- **Entry points:** `rules.mjs conservative <before spec> <after spec>`, or `rules.mjs conservative <spec> --before
  <rev>` for the spec as it was at a revision (primary).
- **Inputs:** the spec before the change and after it. A statement is a statement line of parent R199, in any file the
  call names; a settled statement is approved, decided, or accepted in the spec before (parent K7).
- **Success:** `conservative`, `not-conservative` with each statement that makes it so, or `undecided` with the
  statements to ask the Council about.
- **Extensions:**
  - **UC1.1** (derived) A settled statement keeps its ID with other words: the answer is `undecided`, and the question is whether it is
    still the same statement (E5).
    <!-- ail sdd.from: conservative -->

## Decision graph

```mermaid
flowchart TD
  Cv([The spec before and after a change])
  Cv -->|E1: every settled statement keeps its ID, state, and text| yes[conservative]
  Cv -->|E2: a settled statement is gone| no[not-conservative]
  Cv -->|E3: a settled statement is no longer settled| no
  Cv -->|E4: an unsettled statement is added, removed, or reworded| yes
  Cv -->|E5: a settled statement keeps its ID with other words| und[undecided, with the question]
  Cv -->|E6: both E2 or E3 and E5| no
  Cv -->|E7: any call| pure[No file is written, no verdict read]
  Cv -->|E8: an ID labels two statements| und
  Cv -->|E10: a settled field bullet of a use case changes| uc[compared as a statement, named by use case and field]
  Cv -->|E11: a settled use case is gone with its fields| no
  Cv -->|E12: the command prints its answer| nx[next says the review is still owed]
  Cv -->|E9: a use case carries a state| oE9[It is a statement of the spec like any other]
```

- **E1** (decided) when every statement settled before the change is still in the spec
  under its ID, is still settled (its state is the word after the ID), and has the same text, the change is conservative.
  <!-- ail sdd.from: spec-controller#E59, project-spec#{K11, R279}; sdd.decided-by: cyber-sdd#289 {Q65, O189, Q100, O253} -->
- **E2** (derived) when a statement settled before the change is gone
  (parent R60, cyber-sdd#289 Q125 O315: no statement is kept as retired), the change is not conservative, and the answer names it.
  <!-- ail sdd.from: spec-controller#E60, project-spec#{K11, R60} -->
- **E3** (assumed) when a statement settled before the change is unsettled after it, the change is not conservative: K11
  leaves every settled statement as it is, and its state is part of it.
  <!-- ail -->
- **E4** (derived) a statement that was unsettled before the change counts for
  nothing, whether it is added, removed, reworded, or settled by the change: only the settled statements before it are
  compared.
  <!-- ail sdd.from: spec-controller#E59, project-spec#K11 -->
- **E5** (decided) when a statement settled before the change keeps its ID with other words, whether it is the same statement is a judgment this rule does not make, so the answer is `undecided` and asks it, naming each such statement. Words that differ only in spaces or line breaks are the same words, and so is a change in the annotation under the statement (its `from`, `sdd.serves`, or `sdd.why`, parent R280), which is not part of its words.
  <!-- ail from: spec-controller#E61, project-spec#R61; sdd.decided-by: cyber-sdd#289 {Q64, O178, Q100, O253}, Council 2026-12-28 -->
- **E6** (assumed) a settled statement that is gone or no longer settled decides the answer as not conservative whatever
  the answer to a question under E5 or E8, since no answer to it can make the change conservative.
  <!-- ail -->
- **E7** (assumed) the decision is a pure function of the two texts; the command edits nothing and reads no verdict.
  <!-- ail -->
- **E8** (assumed) an ID that labels two statements in either version leaves it unknown which one is meant, so the answer is
  `undecided`, naming it, unless E2 or E3 already settles the answer.
  <!-- ail -->
- **E9** (derived) a use case that carries a state, its heading `### **UC<n>** — <title> (<actor IDs>)` with `(<state>)` on its own line under it, is a statement of the spec like any other (parent R199, K1): a settled one that is gone, no longer settled, or retitled decides the answer by E2, E3, and E5, and one that is unsettled counts for nothing (E4).
  <!-- ail sdd.from: conservative, project-spec#R199; sdd.decided-by: cyber-sdd#289 {Q117, O303} -->
- **E10** (decided) a use case's field bullet that carries a state is compared as a statement is, although it has no ID: it is matched and named by its use case's ID and its field, as `UC1 Success`, so a settled one that is gone, no longer settled, or reworded decides the answer by E2, E3, and E5, and an unsettled one counts for nothing (E4).
  <!-- ail sdd.decided-by: cyber-sdd#314 {Q28, O32} -->
- **E11** (derived) a use case that is gone, with a settled heading, is named once by its ID, and its field bullets are not named again; with no settled heading, each settled field bullet that is gone is named.
  <!-- ail sdd.from: conservative -->
- **E12** (derived) the command's output says in `next` that this answer is not the review of the rung, which a Reconcile still owes, and what to give the reviewer.
  <!-- ail sdd.from: spec-controller#{E55, E56} -->

The text of a statement that does not parse as a statement line of parent R199 is the whole line after its ID, so any edit
to such a line counts as other words (E5); its state is the first word in its parenthesis.
