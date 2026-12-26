---
tests:
  - repair.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.repair: ./repair.ts
---

# Repair: which of two conflicting statements changes

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs repair` (parent K2, R67, R179, R180, R184, R194).
When two statements conflict, the state of each decides which, if either, an agent changes, and for two of one state
the date decides. A settled statement is never changed by an agent: against an unsettled one it stands and the
unsettled one changes, and two settled ones go to the Council. The decision needs no judgment, so it is its own piece, with its code in `src/spec/repair.ts` and its
criteria in its vitest tests. It is a pure decision: it edits no file, and says nothing of how the change is worded.

- **A1** (derived) `spec-controller`, which repairs conflicts in Reconcile.
  <!-- ail sdd.from: repair -->

## Use cases

### **UC1** — Decide which statement of a conflict changes (A1)

<!-- ail sdd.from: repair; sdd.serves: project-spec#R19 -->

(derived)

- **Trigger:** Reconcile finds two statements in conflict.
- **Entry node:** `C` in the repair flowchart.
- **Entry points:** `rules.mjs repair --a <state> [--a-date <date>] --b <state> [--b-date <date>] [--evidence
  a|b|both|none] [--from-code a|b] [--above-old yes|no --above-new yes|no]` (primary).
- **Inputs:** the state and the date of each statement, which of them the call carries evidence against, and, against a tentative one taken from the code, what the level above allows of each behavior.
- **Success:** the statement to change, or that none changes and where the conflict goes, with the edge of
  `spec-controller.spec.md` that says so.
- **Extensions:**
  - **UC1.1** (derived) Two statements of one state have no date, or the same date: the answer is `undecided`, not a guess (E9).
    <!-- ail sdd.from: repair -->

## Decision graph

```mermaid
flowchart TD
  C([Two statements in conflict])
  C -->|E1: one is settled, the other is not| unset[The unsettled one changes]
  C -->|E11: both are settled| council[None changes, and the conflict goes to the Council]
  C -->|E2: the states differ, the lower is assumed| low[That assumed one changes]
  C -->|E3: the states differ, the lower is derived| low
  C -->|E4: two derived| old[The older induction changes]
  C -->|E5: two assumed, or two borrowed| old
  C -->|E6: two tentative, no evidence| oq[None changes, and the conflict goes under Open questions]
  C -->|E7: two tentative, evidence against one| ev[That one changes, and the evidence is recorded]
  C -->|E8: two tentative, evidence against both| old
  C -->|E9: two of one state without two different dates| und[Undecided]
  C -->|E10: any call| pure[No file is read or written]
  C -->|E12: a borrowed one changes| ev
  C -->|E13: taken from the code, against a derived, borrowed, or assumed one| newer[The other one changes]
  C -->|E14: taken from the code, against a settled one| council
  C -->|E15: from-code names a side that is not derived| bad[Refused]
```

- **E1** (derived) when one statement is settled and the other is not, the unsettled one changes, by revision or removal, and the settled one stands.
  <!-- ail sdd.from: project-spec#{K7, R67}, spec-controller#E48; sdd.decided-by: Council 2026-12-09 {Q244, O389} -->
- **E2** (derived) of two unsettled statements of different states, the lowest-ranked
  changes, and an assumed one ranks lowest.
  <!-- ail sdd.from: project-spec#K2, spec-controller#E49 -->
- **E3** (derived) of a derived and a tentative statement, the derived one changes, except when it was derived from a change of the code (`--from-code`): then the tentative one changes only when the call says the level above allows the new behavior and not the old (`--above-old no --above-new yes`), and otherwise neither changes, the answer says what the level above allows, and the conflict goes under Open questions.
  <!-- ail sdd.from: project-spec#K2, spec-controller#E50; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E4** (derived) of two derived statements, the older induction changes and the
  newer overrides it.
  <!-- ail sdd.from: project-spec#{R180, K2}, spec-controller#E74 -->
- **E5** (derived) of two assumed statements, or two borrowed ones, the older changes and the newer wins.
  <!-- ail sdd.from: project-spec#R180, spec-controller#E53 -->
- **E6** (derived) of two tentative statements with no evidence that either is wrong,
  neither changes, and the conflict is written under the spec's Open questions.
  <!-- ail sdd.from: project-spec#R179, spec-controller#E52 -->
- **E7** (derived) of two tentative statements, the one the evidence shows wrong changes,
  and the evidence is recorded.
  <!-- ail sdd.from: project-spec#K7, spec-controller#E51 -->
- **E8** (assumed) of two tentative statements with evidence against both, the older changes, as for any two of one state
  (parent R180), and the evidence is recorded.
  <!-- ail -->
- **E9** (assumed) two statements of one state with a date missing or the same date have no older one, so the answer is
  `undecided`, and the caller finds out which is older.
  <!-- ail -->
- **E10** (assumed) the decision is a pure function of the states, the dates, and the evidence; the command edits nothing.
  <!-- ail -->
- **E11** (derived) when both statements are settled, no agent changes either, and the
  conflict goes to the Council.
  <!-- ail sdd.from: project-spec#R67, spec-controller#E48 -->
- **E12** (derived) a change to a borrowed statement, the lighter of two or the older of two, records the check of its source as evidence.
  <!-- ail sdd.from: repair -->
- **E13** (derived) of a statement derived from a change of the code and another derived, borrowed, or assumed one, the other changes, since the change is the newer, and no dates are needed; a change to a borrowed one records the check of its source.
  <!-- ail sdd.from: project-spec#R341; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E14** (derived) of a statement derived from a change of the code and a settled one, neither changes, and the conflict goes to the Council.
  <!-- ail sdd.from: project-spec#R339; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E15** (derived) `--from-code` naming a side whose state is not derived is refused.
  <!-- ail sdd.from: project-spec#R338; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
