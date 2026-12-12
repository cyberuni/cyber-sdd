---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - repair.test.ts
---

# Repair: which of two conflicting statements changes

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs repair` (parent K2, R67, R179, R180, R184, R194).
When two statements conflict, the state of each decides which, if either, an agent changes, and for two of one state
the date decides. A settled statement is never changed by an agent: against an unsettled one it stands and the
unsettled one changes, and two settled ones go to the Council. The decision needs no judgment, so it is its own piece, with its code in `src/spec/repair.ts` and its
criteria in its vitest tests. It is a pure decision: it edits no file, and says nothing of how the change is worded.

- A1 (induced, from `repair.ts`) `spec-controller`, which repairs conflicts in Reconcile.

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
  - UC1.1 (induced, from `repair.ts`) Two statements of one state have no date, or the same date: the answer is `undecided`, not a guess (E9).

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

- E1 (induced, from `spec-controller.spec.md` E48, parent K7, R67; revised by an agent from the Council's decision Q244 O389, 2026-12-09, parent R67; was: when either statement is settled (approved or directed), no agent changes either, and the conflict goes to the Council.) when one statement is settled (approved or directed) and the other is not, the unsettled one changes, by revision or removal, and the settled one stands.
- E2 (induced, from `spec-controller.spec.md` E49, parent K2) of two unsettled statements of different states, the lowest-ranked
  changes, and an assumed one ranks lowest.
- E3 (induced, from `spec-controller.spec.md` E50, parent K2) of an induced and a tentative statement, the induced one changes.
- E4 (induced, from `spec-controller.spec.md` E74, parent R180, K2) of two induced statements, the older induction changes and the
  newer overrides it.
- E5 (induced, from `spec-controller.spec.md` E53, parent R180) of two assumed statements, the older changes and the newer wins.
- E6 (induced, from `spec-controller.spec.md` E52, parent R179) of two tentative statements with no evidence that either is wrong,
  neither changes, and the conflict is written under the spec's Open questions.
- E7 (induced, from `spec-controller.spec.md` E51, parent K7) of two tentative statements, the one the evidence shows wrong changes,
  and the evidence is recorded.
- E8 (assumed) of two tentative statements with evidence against both, the older changes, as for any two of one state
  (parent R180), and the evidence is recorded.
- E9 (assumed) two statements of one state with a date missing or the same date have no older one, so the answer is
  `undecided`, and the caller finds out which is older.
- E10 (assumed) the decision is a pure function of the states, the dates, and the evidence; the command edits nothing.
- E11 (induced, from `spec-controller.spec.md` E48, parent R67) when both statements are settled, no agent changes either, and the
  conflict goes to the Council.
