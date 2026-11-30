# Feature

The Council's intent is realized with the least input from the Council. (approved)

## What

The Council directs a project through agents and has no time to read everything they produce. Without this
capability, nothing records what a change the Council asked for was meant to do. The Council reads the
implementation to learn whether a change did what it meant. An agent can quietly undo an earlier decision while
making a new one. A gap an agent filled by guessing looks the same as a choice the Council made.

This capability carries each change the Council makes to a feature, from either end, to a state where the spec and
the implementation agree, and asks the Council only what an agent may not decide.

## Goals

Ordered by a feature's lifecycle, then by review.

- G1 (directed, A1): The Council creates a feature by stating its intent, and gets a spec and an implementation that
  realize it.
- G2 (directed, A1): The Council changes a feature by editing any statement in its spec, and the implementation
  follows.
- G3 (directed, A1): The Council changes a feature by editing its implementation, and the spec follows.
- G4 (assumed, A1): The Council deprecates a feature: it keeps working, is marked as going, and names what replaces
  it.
- G5 (directed, A1): The Council deletes a feature, and its spec, implementation, and tests go with it.
- G6 (directed, A1): The Council judges a result against its intent without reading the middle.
- G7 (approved, A1): The Council is asked only what an agent may not decide: a conflict with a settled statement, a
  choice of scope, such as which feature a change belongs to or how many features an intent is, or an intent the
  Council has not stated, such as a purpose or goal induced from code.
- G8 (directed, A1, A4): A reader of any statement can tell whether the Council settled it.
- G9 (approved, A2): The Oracle keeps a change true to what the product is for, and the change is charged only with
  what it caused (R13).
- G10 (approved, A3): The Architect keeps a change sound in the architecture, and the change is charged only with
  what it caused (R13).

## Non-goals

- N1 (directed): Catching implementation bugs through induced statements. Induced statements summarize behavior for
  the Council's review; tests catch bugs.
- N2 (directed): Deciding which features the product has. That is `steer`.
- N3 (directed): Improving the architecture beyond what a change needs. That is `hone`.
- N5 (directed): Renumbering statement IDs. That is the tidy step of `steer`.
- N6 (directed): Improving the process itself. That is `repobuddy:retro`.
- N7 (directed): Publishing a change for review, such as opening a pull request. That is outside SDD.

## Key terms

K1 to K11 are in the parent, [SDD](../README.md), and hold for every child.

- K12 (assumed) Next step: the first action of the remaining work recorded when the work was saved.

## Actors

- A1 (directed): the Council, who owns the project's intent.
- A2 (assumed): the Oracle, the agent role that speaks for what the product is for.
- A3 (assumed): the Architect, the agent role that speaks for the architecture.
- A4 (assumed): a later agent on the project, who never invokes this capability but acts on its statements.

## Use cases

### UC1 — Create a feature (A1)

- Trigger (approved, G1): the Council asks for a new feature and states its intent in prose.
- Entry points (approved): skill: `/feature create` (primary).
- Inputs (approved, G1): the Council's intent; the project's existing specs and implementation.
- Success (approved, G1, G6): the feature is complete: a complete change holds its spec and its implementation,
  and the Council has the purpose, the goals, and the result to judge. The result names each unsettled statement it
  rests on.
- Extensions:
  - UC1.1 (approved): the intent overlaps an existing feature. The Council is asked whether to update that feature or
    create a new one.
  - UC1.2 (approved, G7): the intent conflicts with a settled statement of another feature. The conflict goes to the
    Council.
  - UC1.3 (approved): the intent is too vague to state a single purpose. The Council is asked to narrow it, or to
    split it into several features.
  - UC1.4 (approved, G7; revised by the Council, F26, 2026-11-30): a gate fails. The agent revises unsettled statements
    or the implementation until it passes; a fix that needs a settled statement changed goes to the Council. An unsettled
    statement is revised after a failed verdict only with evidence that the statement, not the code, was wrong; each
    such revision is recorded and listed in the hand-off. Without that evidence the fix goes to the code, or to the
    Council.
  - UC1.5 (directed, G6): the result misses the Council's need. Most often the Council restates or clarifies what it
    wants, and its words are placed as the parent's R1 says and run as an update (G2). Otherwise, or as well, the
    Council reads the middle to find what went wrong, and approves or edits statements there. When the criteria
    passed and the result still missed, the defect is in the spec: the repair goes to the intent or the criteria, not
    to the implementation alone.
  - UC1.6 (approved): a criterion was already failing before the change, and the change did not cause it. It is
    reported, and it does not block the gate.
  - UC1.7 (assumed): a gate cannot pass after repeated revision. After two failed revisions of the same failure, the
    failure goes to the Council with the failing lines.

### UC2 — Update a feature by editing a statement (A1)

- Trigger (induced from G2): the Council edits, adds, removes, or approves a statement in the feature's spec, or
  states in prose a change to one.
- Entry points (directed): skill: `/feature update` (primary).
- Inputs (induced from G2): the Council's edit; the feature's spec and implementation; the project's other specs.
- Success (induced from G2, G6): a complete change holds the edit. Each statement the Council edited is approved,
  each unsettled statement derived from one is revised to agree with it (a settled one goes to the Council, as in
  UC2.1), the implementation follows, and the Council has the
  statements it edited and the result to judge.
- Extensions:
  - UC2.1 (induced from G7): the edit conflicts with another settled statement of the same feature. The conflict
    goes to the Council before the edit is checked against other features.
  - UC2.2 (induced from G7): the edit conflicts with a settled statement of another feature. The conflict goes to
    the Council.
  - UC2.3 (induced from K7): the edit conflicts with an unsettled statement. The agent revises that statement and
    records that it overrode it.
  - UC2.4 (approved): the edit is a conservative change (K11), such as a rewording or a split. The spec changes and
    passes its gate; the implementation does not change.
  - UC2.5 (assumed): the edit changes the purpose so far that it no longer describes this feature. The Council is
    asked whether to update this feature or create a new one (UC1).
  - UC2.6 (induced from UC1.4): a gate fails. As in UC1.4.
  - UC2.7 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC3 — Update a feature by editing its implementation (A1)

- Trigger (induced from G3): the Council has edited the feature's implementation and asks for the spec to follow.
- Entry points (approved): skill: `/feature update` (primary), the same entry as UC2.
- Inputs (induced from G3): the edited implementation; the statements last induced from it; the feature's spec.
- Success (induced from G3, G6, G8): a complete change holds the edit. Each statement newly induced from the edit is
  reconciled with the spec, and the Council has the statements that changed and the result to judge.
- Extensions:
  - UC3.1 (induced from G7): a statement induced from the edit conflicts with a settled statement. The conflict
    goes to the Council, which keeps the edit and approves the new statement, or keeps the settled statement and the
    edit is undone.
  - UC3.2 (directed): the edit induces a changed purpose or goal. It goes to the Council for approval before the
    spec gate.
  - UC3.3 (approved): the edit is a conservative change (K11), such as a refactor. No settled statement changes, and
    only the implementation gate runs.
  - UC3.4 (induced from K5): the edit conflicts only with unsettled statements. The newer induction replaces them,
    and the agent records that it did.
  - UC3.5 (directed): the Council also edited statements in the same change. Both run as in UC2 and UC3 in
    parallel, and meet in one reconciled state.
  - UC3.6 (assumed): the named feature does not exist. The Council is told, and nothing changes.
  - UC3.7 (assumed): the edit induces no statement. The Council is told, and the spec does not change.
  - UC3.8 (assumed): the feature has no spec yet. The first statements induced from its code become its spec, and its
    purpose and goals go to the Council as in UC3.2.

### UC4 — Deprecate a feature (A1)

- Trigger (induced from G4): the Council asks to deprecate a feature, naming what replaces it, if anything.
- Entry points (directed): skill: `/feature deprecate` (primary).
- Inputs (induced from G4): the feature; its replacement, if any; the project's other specs.
- Success (induced from G4, G8): a complete change in which the feature still works, its spec is marked deprecated
  and names its replacement, and a later agent (A4) reading either can tell it is going.
- Extensions:
  - UC4.1 (assumed): the named replacement does not exist. The Council is asked whether to create it first (UC1)
    or deprecate without it.
  - UC4.2 (assumed): other features depend on it. The Council is shown which, and the deprecation goes ahead.
  - UC4.3 (assumed): the feature is already deprecated. The Council is told, and nothing changes unless it names a
    different replacement.
  - UC4.4 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC5 — Delete a feature (A1)

- Trigger (induced from G5): the Council asks to delete a feature.
- Entry points (directed): skill: `/feature delete` (primary), `/feature remove` (alias).
- Inputs (induced from G5): the feature; the project's other specs and implementation.
- Success (induced from G5): a complete change in which the feature's spec, implementation, and tests are gone, and
  no other spec or implementation refers to them.
- Extensions:
  - UC5.1 (induced from G7): a settled statement of another feature depends on it. The conflict goes to the
    Council.
  - UC5.2 (assumed): an unsettled statement or an implementation of another feature depends on it. The agent
    revises it, records that it did, and it is reconciled as in UC3.
  - UC5.3 (approved): the feature was not deprecated first. The Council is warned, and the deletion goes ahead.
  - UC5.4 (assumed): part of its implementation is shared with another feature. Only the part no other feature
    uses is removed.
  - UC5.5 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC6 — Save the work on a feature (A1)

- Trigger (directed): the Council stops work on a feature before the change is complete, to continue it later in
  another session, harness, or machine.
- Entry points (approved): skill: `/feature save` (primary).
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
- Entry points (directed): skill: `/feature resume` (primary).
- Inputs (assumed): the saved work; the repository as it now stands.
- Success (induced from UC6): the work continues from its next step, every settled statement stays settled, and the
  Council is not asked again what it answered.
- Extensions:
  - UC7.1 (assumed): the repository changed since the save. Statements the changes affect are reconciled as in UC3
    before the work continues, and each gate verdict whose record no longer matches runs again (K9); if the changes
    already completed the work, the Council is told.
  - UC7.2 (assumed): work on several features is saved. The Council is asked which to resume.
  - UC7.3 (assumed): the work's branch is checked out in another checkout. The Council is told where, and nothing
    changes here.
  - UC7.4 (assumed): no work is saved. The Council is told, and nothing changes.

### UC8 — The Oracle and the Architect check a change (A2, A3)

- Trigger (assumed, G9, G10): a change reaches the design spec or the functional spec.
- Entry points (assumed): none of its own; the Oracle runs inside `/feature` across every feature the change touched,
  and the Architect at each rung it touches (R105).
- Inputs (assumed): the change's statements and implementation; what the product is for; the architecture; the
  change's base (R13).
- Success (assumed, G9, G10): every feature the change touched is checked against what the product is for (A2), and
  each rung against the architecture (A3), and is charged only with the failures it caused (R13).
- Extensions:
  - UC8.1 (assumed, G9): the change conflicts with what the product is for. The conflict goes to the Council.
  - UC8.2 (assumed, G10): a failure against the purpose or the architecture was already there before the change. It
    is reported apart and does not block the gate, as in UC1.6.

## Criteria

IDs are shared with the parent, [SDD](../README.md), whose criteria every use case also meets.

### UC1

- R6 (induced from UC1, G1): when the Council asks for a new feature and states its intent in prose, the result is a
  complete change (K9) that holds the new feature's spec and its implementation.
- R7 (induced from UC1, G6): the result of creating a feature names each unsettled statement the feature rests on
  (each one that its criteria or implementation was derived from), beside its purpose and its goals.
- R8 (induced from UC1.1): when the intent for a new feature overlaps an existing feature, the Council is asked
  whether to update that feature or create a new one.
- R9 (induced from UC1.2, G7): when the intent for a new feature conflicts with a settled statement of another
  feature, the conflict goes to the Council.
- R10 (induced from UC1.3): when the intent for a new feature is too vague to state a single purpose, the Council is
  asked to narrow it, or to split it into several features.
- R11 (induced from UC1.5, G2): when the Council restates or clarifies what it wants after a created feature missed
  its need, its words are placed as the parent's R1 says and run as an update of that feature.
- R12 (induced from UC1.5): when every criterion of a created feature passed and the result still missed the
  Council's need, the repair goes to the feature's intent or its criteria, not to the implementation alone.

### UC2

- R14 (induced from UC2, G2): when the Council edits, adds, removes, or approves a statement in a feature's spec, or
  states in prose a change to one, the result is a complete change (K9) that holds the edit, and the implementation
  follows it.
- R15 (induced from UC2, G2): after an edit of a statement, each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it; a settled derived statement goes to the Council,
  as in UC2.1.
- R16 (induced from UC2, G6): the result of an update by statement edit gives the Council the statements it edited and
  the result to judge.
- R17 (induced from UC2.1, G7): when an edit conflicts with another settled statement of the same feature, the
  conflict goes to the Council before the edit is checked against other features.
- R18 (induced from UC2.2, G7): when an edit conflicts with a settled statement of another feature, the conflict goes
  to the Council.
- R19 (induced from UC2.3, K7): when an edit conflicts with an unsettled statement, the agent revises that unsettled
  statement as K7 allows and records that it overrode it.
- R20 (induced from UC2.4, K11): when an edit to a spec is a conservative change, such as a rewording or a split, the
  spec changes and passes its gate, and the implementation does not change.
- R21 (induced from UC2.5): when an edit changes a feature's purpose so far that it no longer describes that feature,
  the Council is asked whether to update this feature or create a new one.
- R71 (assumed): when the Council names a feature to update by statement edit and the feature does not exist, the
  Council is told and nothing changes.

### UC3

- R22 (induced from UC3, G3): when the Council has edited a feature's implementation and asks for the spec to follow,
  the result is a complete change (K9) in which each statement newly induced from the edit is reconciled with the
  spec.
- R23 (induced from UC3, G6): the result of an update by implementation edit gives the Council the statements that
  changed and the result to judge.
- R24 (induced from UC3.1, G7): when a statement induced from an implementation edit conflicts with a settled
  statement, the conflict goes to the Council, and the outcome is either that the edit is kept and the new statement
  is approved, or that the settled statement is kept and the edit is undone.
- R25 (directed): A purpose or goal induced from an implementation goes to the Council for approval before the spec
  gate.
- R26 (induced from UC3.3, K11): when an implementation edit is a conservative change, such as a refactor, no settled
  statement changes, and only the implementation gate runs.
- R27 (induced from UC3.4, K5): when a statement induced from an implementation edit conflicts only with unsettled
  statements, the newer induction replaces them, and the agent records that it did.
- R28 (induced from UC3.5): when the Council edited statements and the implementation in the same change, the result
  is one reconciled state in which the spec and the implementation agree and each statement the Council edited is
  approved.
- R75 (assumed): when the Council names a feature whose implementation it edited and the feature does not exist, the
  Council is told and nothing changes.
- R76 (assumed): when an implementation edit induces no statement, the Council is told and the spec does not change.
- R77 (assumed): when a feature has no spec yet, the first statements induced from its implementation become its
  spec, and its purpose and goals go to the Council as in R25.

### UC4

- R29 (induced from UC4, G4): when the Council deprecates a feature, the feature's spec is marked deprecated and names
  its replacement, if one was named.
- R30 (induced from UC4, G4): after a feature is deprecated, the feature still works: its criteria keep the verdicts
  they had before.
- R31 (induced from UC4, G8): after a feature is deprecated, a later agent reading the feature's spec or its
  implementation can tell that the feature is going: the spec is marked deprecated and names its
  replacement.
- R32 (induced from UC4.1): when the replacement the Council names for a deprecated feature does not exist, the
  Council is asked whether to create it first or deprecate without it.
- R33 (induced from UC4.2): when other features depend on a feature being deprecated, the Council is shown which, and
  the deprecation goes ahead.
- R34 (induced from UC4.3): when the Council asks to deprecate a feature that is already deprecated, the Council is
  told and nothing changes, unless it names a different replacement.
- R72 (assumed): when the Council names a feature to deprecate and the feature does not exist, the Council is told
  and nothing changes.
- R73 (induced from UC4, G4, K9): when the Council deprecates a feature, the result is a complete change (K9).

### UC5

- R35 (induced from UC5, G5): when the Council deletes a feature, the result is a complete change (K9) in which the
  feature's spec, implementation, and tests are gone.
- R36 (induced from UC5, G5): after a feature is deleted, no other spec or implementation refers to the deleted
  feature's spec, implementation, or tests.
- R37 (induced from UC5.1, G7): when a settled statement of another feature depends on a feature being deleted, the
  conflict goes to the Council.
- R38 (induced from UC5.2, UC3): when only an unsettled statement or an implementation of another feature depends on a
  feature being deleted, the agent revises that unsettled statement as K7 allows, records that it did, and it is reconciled as an implementation edit is
  (R22).
- R39 (induced from UC5.3): when the Council deletes a feature that was not deprecated first, the Council is warned,
  and the deletion goes ahead.
- R40 (induced from UC5.4): when part of a deleted feature's implementation is shared with another feature, only the
  part no other feature uses is removed.
- R74 (assumed): when the Council names a feature to delete and the feature does not exist, the Council is told and
  nothing changes.

### UC6

- R41 (induced from UC6): after the Council saves its work on a feature, a later session, in another harness or on
  another machine, can continue the work from its next step (K12) without asking the Council again what it settled.
- R42 (induced from UC6): when the Council saves its work on a feature, it is offered an update of the feature's
  tracker item and a commit of the work.
- R43 (induced from UC6.1): when the work being saved holds uncommitted changes, the Council is offered a commit of
  each coherent unit, and what it declines is recorded as not committed.
- R44 (induced from UC6.2): when the feature being saved has no tracker item, no tracker update is offered.
- R45 (induced from UC6.3): when work on a feature is saved again, the earlier saved state is replaced, not
  duplicated.
- R46 (induced from UC6.4): when the Council declines both the tracker update and the commit, the work is saved
  anyway.

### UC7

- R47 (induced from UC7): when the Council resumes work on a feature that was saved, the work continues from its next
  step (K12).
- R48 (induced from UC7, K7): after work is resumed, every statement that was settled when it was saved is still
  settled, and the Council is not asked again a question it answered.
- R49 (induced from UC7.1, K9): when the repository changed since the work was saved, the statements the changes
  affect are reconciled as an implementation edit is (R22) before the work continues, each gate verdict whose record
  no longer matches runs again, and when the changes already completed the work, the Council is told.
- R50 (induced from UC7.2): when work on several features is saved, the Council is asked which to resume.
- R51 (induced from UC7.3): when the saved work's branch is checked out in another checkout, the Council is told
  where, and nothing changes in the current checkout.
- R52 (induced from UC7.4): when no work is saved, the Council is told, and nothing changes.

### UC8

- R100 (induced from UC8, G9; revised by an agent from the Council's decision P27, 2026-11-30): when a change touches
  features, the Oracle reviews every feature it touched, across sets (R105), against what the product is for, and a
  conflict with a settled statement goes to the Council. The Oracle writes no verdict (R116).
- R101 (induced from UC8, G10; revised by an agent from the Council's decision P27, 2026-11-30): when a change reaches
  a rung (R105), the Architect checks the structure within that rung's set against the architecture.
- R102 (induced from UC8.2, G9, G10, R13): a failure against the purpose or the architecture that was already there
  before the change is reported apart and does not block the gate.

### Every use case

- R54 (induced from UC1.4, UC1.7, UC2.6, G7): when a gate fails, the agent revises unsettled statements (as K7
  allows) or the implementation, and a fix that needs a settled statement changed goes to the Council; after two
  failed revisions of the same failure it stops revising and the failure goes to the Council (UC1.7). It revises an
  unsettled statement only with evidence that the statement, not the code, was wrong, and lists each such revision in
  the hand-off (UC1.4).
- R78 (assumed): when a gate still fails after two failed revisions of the same failure, the failure goes to the
  Council with the failing lines.
- R59 (approved): The Council's words reach this workflow's statements as the parent's R1 to R5 say, and the result
  of UC1 to UC3 lists each criterion placed from them, with its verdict ([SDD](../README.md) R5).

The criteria that hold for every child, R13, R53, R55 to R58, R60 to R62, R65, R67, and R68 to R70, are in the
parent, [SDD](../README.md).

## Open questions

- Q65 (revised by an agent, cold review 2026-11-30, F28): The assumed statements (G4, K12, A2 to A4, UC1.7, UC2.5,
  UC2.7, UC3.6 to UC3.8, UC4.1 to UC4.4, UC5.2, UC5.4, UC5.5, UC6 and UC7's inputs and extensions, UC8, R71, R72, and R74 to R78, and the criteria induced only from them, such as R100 to R102 from UC8) are kept unconfirmed by the Council's choice, to see how far the workflow
  gets with the least input (2026-11-30). The result of each change lists the ones it rests on (R7).
- Q66: Statements placed before the parent's R3 do not cite where the Council's words are. They are known-failing against
  R3, not charged to a later change (R13).
- Q67: Is the limit of two failed revisions before a gate failure goes to the Council right (UC1.7, R78)? It is
  assumed.
- Q68: Is "next step" (K12) the right name and meaning for where saved work resumes? It is assumed.
- Q69: Is telling the Council and changing nothing right when the named feature does not exist (UC2.7, UC3.6, UC4.4,
  UC5.5, R71, R72, R74, R75)? It is assumed.
- Q70: Is the Oracle's check at the workflow and the Architect's at each rung (UC8, R100 to R102) the right shape? It is assumed.
- Q76: Only `/feature create` is built (UC1, its criteria R6 to R12, and the criteria for every use case as far as they apply to it). Not
  built yet: update by statement edit or by implementation edit (UC2, UC3), deprecate (UC4), delete (UC5), save (UC6),
  and resume (UC7), and so the criteria derived from them (R14 to R52, R71 to R77). UC8 and R100 to R102 run inside
  `/feature create` only. A request for another verb changes nothing and is told so.

## References

- [spec](../spec/README.md): the skill this workflow uses for the statements, and an entry point of its own.
- [implement](../implement/README.md): the skill this workflow uses for the implementation, and an entry point of
  its own.
- `repobuddy:checkpoint`: what UC6 and UC7 save and resume the work through (directed); they add the tracker
  update and the commit on top.
- Research behind this spec: [ADR-0038](../../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  [ADR-0037](../../../../../docs/adr/0037-sdd-v2-keeps-design-spec-and-functional-spec.md),
  [design-spec-criteria](../../../../../.research/design-spec-criteria/conclusion.md),
  [pstack](../../../../../.research/pstack/conclusion.md), and
  [open-ontologies](../../../../../.research/open-ontologies/conclusion.md).
- Evidence for the `repobuddy:checkpoint` dependency: it saves and resumes per branch across checkouts, records a
  resume marker, and was used to resume the work on this very spec.
