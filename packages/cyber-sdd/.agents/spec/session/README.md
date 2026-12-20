---
imports:
  project-spec: ../README.md
metadata:
  ail: "1.0"
---

# Session

(induced) The Council's work on a feature survives a stop and continues later in another session, harness, or machine.
  <!-- ail sdd.from: UC6, UC7 -->

Terms K1 to K11 and K13 are in the parent, [SDD](../README.md), and hold here. A use case or criterion that cites a statement not defined here, such as UC3 or R22, means that statement of the parent, [SDD](../README.md), where the plugin's use cases moved from implement (Q226 O346). These use cases are reached through `/sdd:sdd save` and `/sdd:sdd resume`, the entry point's two routed words (R227).

## What

The Council stops work on a feature before the change is complete, and a later session in another harness or on another machine has no record of what was settled or what comes next. Without this capability, the Council answers the same questions again and an agent can quietly redo or undo earlier work.

This capability saves the work so a later session continues from its next step without asking the Council again what it settled.

## Key terms

- K12 (assumed) Next step: the first action of the remaining work recorded when the work was saved.
  <!-- ail id: K12 -->

## Actors

- A1 (directed) the Council, who owns the project's intent. The same A1 as in the parent, [SDD](../README.md), where it moved from implement (Q226 O346).
  <!-- ail id: A1 -->

## Use cases

### UC6 (assumed) — Save the work on a feature (A1)
<!-- ail id: UC6 -->

- Trigger (directed) the Council stops work on a feature before the change is complete, to continue it later in
  another session, harness, or machine.
  <!-- ail -->
- Entry points (approved) skill: `/sdd:sdd save` (primary).
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09 {Q219, O321} -->
- Inputs (assumed) the session's work on the feature; its statements and their states; its open questions; the
  feature's item in the project tracker, if any.
  <!-- ail -->
- Success (directed) a later session can continue the work from its next step without asking the Council again what
  it settled. The Council is also offered an update of the feature's tracker item and a commit of the work.
  <!-- ail -->
- Extensions:
  - UC6.1 (assumed) the work holds uncommitted changes. The Council is offered a commit of each coherent unit; what
    it declines is recorded as not committed.
    <!-- ail id: UC6.1 -->
  - UC6.2 (assumed) the feature has no tracker item. No tracker update is offered.
    <!-- ail id: UC6.2 -->
  - UC6.3 (assumed) the work on this feature was saved before. The saved state is replaced, not duplicated.
    <!-- ail id: UC6.3 -->
  - UC6.4 (assumed) the Council declines both offers. The work is saved anyway.
    <!-- ail id: UC6.4 -->

### UC7 (assumed) — Resume the work on a feature (A1)
<!-- ail id: UC7 -->

- Trigger (directed) the Council picks up work on a feature that was saved.
  <!-- ail -->
- Entry points (directed) skill: `/sdd:sdd resume`
  (primary).
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09 {Q219, O321} -->
- Inputs (assumed) the saved work; the repository as it now stands.
  <!-- ail -->
- Success (induced) the work continues from its next step, every settled statement stays settled, and the
  Council is not asked again what it answered.
  <!-- ail sdd.from: UC6 -->
- Extensions:
  - UC7.1 (assumed) the repository changed since the save. Statements the changes affect are reconciled as in the parent's ([SDD](../README.md)) UC3
    before the work continues, and each gate verdict whose record no longer matches runs again (K9); if the changes
    already completed the work, the Council is told.
    <!-- ail id: UC7.1 -->
  - UC7.2 (assumed) work on several features is saved. The Council is asked which to resume.
    <!-- ail id: UC7.2 -->
  - UC7.3 (assumed) the work's branch is checked out in another checkout. The Council is told where, and nothing
    changes here.
    <!-- ail id: UC7.3 -->
  - UC7.4 (assumed) no work is saved. The Council is told, and nothing changes.
    <!-- ail id: UC7.4 -->

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets.

### UC6

- R41 (induced) after the Council saves its work on a feature, a later session, in another harness or on
  another machine, can continue the work from its next step (K12) without asking the Council again what it settled.
  <!-- ail id: R41; sdd.from: UC6 -->
- R42 (induced) when the Council saves its work on a feature, it is offered an update of the feature's
  tracker item and a commit of the work.
  <!-- ail id: R42; sdd.from: UC6 -->
- R43 (induced) when the work being saved holds uncommitted changes, the Council is offered a commit of
  each coherent unit, and what it declines is recorded as not committed.
  <!-- ail id: R43; sdd.from: UC6.1 -->
- R44 (induced) when the feature being saved has no tracker item, no tracker update is offered.
  <!-- ail id: R44; sdd.from: UC6.2 -->
- R45 (induced) when work on a feature is saved again, the earlier saved state is replaced, not
  duplicated.
  <!-- ail id: R45; sdd.from: UC6.3 -->
- R46 (induced) when the Council declines both the tracker update and the commit, the work is saved
  anyway.
  <!-- ail id: R46; sdd.from: UC6.4 -->

### UC7

- R47 (induced) when the Council resumes work on a feature that was saved, the work continues from its next
  step (K12).
  <!-- ail id: R47; sdd.from: UC7 -->
- R48 (induced) after work is resumed, every statement that was settled when it was saved is still
  settled, and the Council is not asked again a question it answered.
  <!-- ail id: R48; sdd.from: UC7, project-spec#K7 -->
- R49 (induced) when the repository changed since the work was saved, the statements the changes
  affect are reconciled as an implementation edit is ([SDD](../README.md) R22) before the work continues, each gate verdict whose record
  no longer matches runs again, and when the changes already completed the work, the Council is told.
  <!-- ail id: R49; sdd.from: UC7.1, project-spec#K9 -->
- R50 (induced) when work on several features is saved, the Council is asked which to resume.
  <!-- ail id: R50; sdd.from: UC7.2 -->
- R51 (induced) when the saved work's branch is checked out in another checkout, the Council is told
  where, and nothing changes in the current checkout.
  <!-- ail id: R51; sdd.from: UC7.3 -->
- R52 (induced) when no work is saved, the Council is told, and nothing changes.
  <!-- ail id: R52; sdd.from: UC7.4 -->


## Open questions

- Q68: Is "next step" (K12) the right name and meaning for where saved work resumes? It is assumed.

The assumed statements of this spec (K12, UC6 and UC7's inputs and extensions, and the criteria induced only from them) are kept unconfirmed by the Council's choice, as the parent's ([SDD](../README.md)) Q65 says.

Status: save and resume are built as `/sdd:sdd save` and `/sdd:sdd resume`, in the `sdd` entry point (R227); UC6, UC7, and R41 to R52 are realized in
[realization.md](realization.md). Their eval cases have not been run yet.

## References

- [SDD](../README.md): the parent, whose use cases (UC1 to UC5, UC9, UC10) are the work these use cases save and resume; `/sdd:sdd save` and `/sdd:sdd resume`, the entry point's two routed words (R227), are their entry points.
- (directed) `repobuddy:checkpoint`: what UC6 and UC7 save and resume the work through; they add the tracker
  update and the commit on top.
  <!-- ail -->
- Evidence for the `repobuddy:checkpoint` dependency: it saves and resumes per branch across checkouts, records a
  resume marker, and was used to resume the work on this very spec.
