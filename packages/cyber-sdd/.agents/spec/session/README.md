# Session

The Council's work on a feature survives a stop and continues later in another session, harness, or machine. (induced from UC6, UC7)

Terms K1 to K11 and K13 are in the parent, [SDD](../README.md), and hold here. A use case or criterion that cites a statement not defined here, such as UC3 or R22, means that statement of the parent, [SDD](../README.md), where the plugin's use cases moved from implement (Q226 O346). These use cases are reached through `/sdd:sdd save` and `/sdd:sdd resume`, the entry point's two routed words (R227).

## What

The Council stops work on a feature before the change is complete, and a later session in another harness or on another machine has no record of what was settled or what comes next. Without this capability, the Council answers the same questions again and an agent can quietly redo or undo earlier work.

This capability saves the work so a later session continues from its next step without asking the Council again what it settled.

## Key terms

- K12 (assumed) Next step: the first action of the remaining work recorded when the work was saved.

## Actors

- A1 (directed): the Council, who owns the project's intent. The same A1 as in the parent, [SDD](../README.md), where it moved from implement (Q226 O346).

## Use cases

### UC6 — Save the work on a feature (A1)

- Trigger (directed): the Council stops work on a feature before the change is complete, to continue it later in
  another session, harness, or machine.
- Entry points (approved; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop save` (primary)): skill: `/sdd:sdd save` (primary).
- Inputs (assumed): the session's work on the feature; its statements and their states; its open questions; the
  feature's item in the project tracker, if any.
- Success (directed): a later session can continue the work from its next step without asking the Council again what
  it settled. The Council is also offered an update of the feature's tracker item and a commit of the work.
- Extensions:
  - UC6.1 (assumed): the work holds uncommitted changes. The Council is offered a commit of each coherent unit; what
    it declines is recorded as not committed.
  - UC6.2 (assumed): the feature has no tracker item. No tracker update is offered.
  - UC6.3 (assumed): the work on this feature was saved before. The saved state is replaced, not duplicated.
  - UC6.4 (assumed): the Council declines both offers. The work is saved anyway.

### UC7 — Resume the work on a feature (A1)

- Trigger (directed): the Council picks up work on a feature that was saved.
- Entry points (directed; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop resume` (primary)): skill: `/sdd:sdd resume`
  (primary).
- Inputs (assumed): the saved work; the repository as it now stands.
- Success (induced from UC6): the work continues from its next step, every settled statement stays settled, and the
  Council is not asked again what it answered.
- Extensions:
  - UC7.1 (assumed): the repository changed since the save. Statements the changes affect are reconciled as in the parent's ([SDD](../README.md)) UC3
    before the work continues, and each gate verdict whose record no longer matches runs again (K9); if the changes
    already completed the work, the Council is told.
  - UC7.2 (assumed): work on several features is saved. The Council is asked which to resume.
  - UC7.3 (assumed): the work's branch is checked out in another checkout. The Council is told where, and nothing
    changes here.
  - UC7.4 (assumed): no work is saved. The Council is told, and nothing changes.

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets.

### UC6

- R41 (induced, from UC6): after the Council saves its work on a feature, a later session, in another harness or on
  another machine, can continue the work from its next step (K12) without asking the Council again what it settled.
- R42 (induced, from UC6): when the Council saves its work on a feature, it is offered an update of the feature's
  tracker item and a commit of the work.
- R43 (induced, from UC6.1): when the work being saved holds uncommitted changes, the Council is offered a commit of
  each coherent unit, and what it declines is recorded as not committed.
- R44 (induced, from UC6.2): when the feature being saved has no tracker item, no tracker update is offered.
- R45 (induced, from UC6.3): when work on a feature is saved again, the earlier saved state is replaced, not
  duplicated.
- R46 (induced, from UC6.4): when the Council declines both the tracker update and the commit, the work is saved
  anyway.

### UC7

- R47 (induced, from UC7): when the Council resumes work on a feature that was saved, the work continues from its next
  step (K12).
- R48 (induced, from UC7, K7): after work is resumed, every statement that was settled when it was saved is still
  settled, and the Council is not asked again a question it answered.
- R49 (induced, from UC7.1, K9): when the repository changed since the work was saved, the statements the changes
  affect are reconciled as an implementation edit is ([SDD](../README.md) R22) before the work continues, each gate verdict whose record
  no longer matches runs again, and when the changes already completed the work, the Council is told.
- R50 (induced, from UC7.2): when work on several features is saved, the Council is asked which to resume.
- R51 (induced, from UC7.3): when the saved work's branch is checked out in another checkout, the Council is told
  where, and nothing changes in the current checkout.
- R52 (induced, from UC7.4): when no work is saved, the Council is told, and nothing changes.


## Open questions

- Q68: Is "next step" (K12) the right name and meaning for where saved work resumes? It is assumed.

The assumed statements of this spec (K12, UC6 and UC7's inputs and extensions, and the criteria induced only from them) are kept unconfirmed by the Council's choice, as the parent's ([SDD](../README.md)) Q65 says.

Status: save and resume are built as `/sdd:sdd save` and `/sdd:sdd resume`, in the `sdd` entry point (R227); UC6, UC7, and R41 to R52 are realized in
[realization.md](realization.md). Their eval cases have not been run yet.

## References

- [SDD](../README.md): the parent, whose use cases (UC1 to UC5, UC9, UC10) are the work these use cases save and resume; `/sdd:sdd save` and `/sdd:sdd resume`, the entry point's two routed words (R227), are their entry points.
- `repobuddy:checkpoint`: what UC6 and UC7 save and resume the work through (directed); they add the tracker
  update and the commit on top.
- Evidence for the `repobuddy:checkpoint` dependency: it saves and resumes per branch across checkouts, records a
  resume marker, and was used to resume the work on this very spec.
