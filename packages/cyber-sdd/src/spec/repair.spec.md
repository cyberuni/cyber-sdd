---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - repair.test.ts
imports:
  repair: ./repair.ts
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Repair: which of two conflicting statements changes

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs repair` (parent K2, R67, R179, R180, R184, R194).
When two statements conflict, the state of each decides which, if either, an agent changes, and for two of one state
the date decides. A settled statement is never changed by an agent: against an unsettled one it stands and the
unsettled one changes, and two settled ones go to the Council. The decision needs no judgment, so it is its own piece, with its code in `src/spec/repair.ts` and its
criteria in its vitest tests. It is a pure decision: it edits no file, and says nothing of how the change is worded.

- A1 (induced) `spec-controller`, which repairs conflicts in Reconcile.
  <!-- ail id: A1; sdd.from: repair -->

## Use cases

### UC1 — Decide which statement of a conflict changes (A1)

- **Trigger:** Reconcile finds two statements in conflict.
- **Entry node:** `C` in the repair flowchart.
- **Entry points:** `rules.mjs repair --a <state> [--a-date <date>] --b <state> [--b-date <date>] [--evidence
  a|b|both|none]` (primary).
- **Inputs:** the state and the date of each statement, and which of them the call carries evidence against.
- **Success:** the statement to change, or that none changes and where the conflict goes, with the edge of
  `spec-controller.spec.md` that says so.
- **serves:** parent#R19
- **Extensions:**
  - UC1.1 (induced) Two statements of one state have no date, or the same date: the answer is `undecided`, not a guess (E9).
    <!-- ail id: UC1.1; sdd.from: repair -->

## Decision graph

```mermaid
flowchart TD
  C([Two statements in conflict])
  C -->|E1: one is settled, the other is not| unset[The unsettled one changes]
  C -->|E11: both are settled| council[None changes, and the conflict goes to the Council]
  C -->|E2: the states differ, the lower is assumed| low[That assumed one changes]
  C -->|E3: the states differ, the lower is induced| low
  C -->|E4: two induced| old[The older induction changes]
  C -->|E5: two assumed| old
  C -->|E6: two tentative, no evidence| oq[None changes, and the conflict goes under Open questions]
  C -->|E7: two tentative, evidence against one| ev[That one changes, and the evidence is recorded]
  C -->|E8: two tentative, evidence against both| old
  C -->|E9: two of one state without two different dates| und[Undecided]
  C -->|E10: any call| pure[No file is read or written]
```

- E1 (induced) when one statement is settled and the other is not, the unsettled one changes, by revision or removal, and the settled one stands.
  <!-- ail id: E1; sdd.from: `spec-controller.spec.md` E48, project-spec#{K7, R67}; sdd.decided-by: Council 2026-12-09 {Q244, O389} -->
- E2 (induced) of two unsettled statements of different states, the lowest-ranked
  changes, and an assumed one ranks lowest.
  <!-- ail id: E2; sdd.from: `spec-controller.spec.md` E49, project-spec#K2 -->
- E3 (induced) of an induced and a tentative statement, the induced one changes.
  <!-- ail id: E3; sdd.from: `spec-controller.spec.md` E50, project-spec#K2 -->
- E4 (induced) of two induced statements, the older induction changes and the
  newer overrides it.
  <!-- ail id: E4; sdd.from: `spec-controller.spec.md` E74, project-spec#{R180, K2} -->
- E5 (induced) of two assumed statements, the older changes and the newer wins.
  <!-- ail id: E5; sdd.from: `spec-controller.spec.md` E53, project-spec#R180 -->
- E6 (induced) of two tentative statements with no evidence that either is wrong,
  neither changes, and the conflict is written under the spec's Open questions.
  <!-- ail id: E6; sdd.from: `spec-controller.spec.md` E52, project-spec#R179 -->
- E7 (induced) of two tentative statements, the one the evidence shows wrong changes,
  and the evidence is recorded.
  <!-- ail id: E7; sdd.from: `spec-controller.spec.md` E51, project-spec#K7 -->
- E8 (assumed) of two tentative statements with evidence against both, the older changes, as for any two of one state
  (parent R180), and the evidence is recorded.
  <!-- ail id: E8 -->
- E9 (assumed) two statements of one state with a date missing or the same date have no older one, so the answer is
  `undecided`, and the caller finds out which is older.
  <!-- ail id: E9 -->
- E10 (assumed) the decision is a pure function of the states, the dates, and the evidence; the command edits nothing.
  <!-- ail id: E10 -->
- E11 (induced) when both statements are settled, no agent changes either, and the
  conflict goes to the Council.
  <!-- ail id: E11; sdd.from: `spec-controller.spec.md` E48, project-spec#R67 -->
