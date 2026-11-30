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
- G7 (approved, A1): The Council is asked only what an agent may not decide: a conflict with a settled statement, or
  a choice of scope, such as which feature a change belongs to or how many features an intent is.
- G8 (directed, A1, A4): A reader of any statement can tell whether the Council settled it.
- G9 (directed, A2): The Oracle keeps a change true to what the product is for, without extending the workflow
  beyond what the change needs.
- G10 (directed, A3): The Architect keeps a change sound in the architecture, without extending the workflow beyond
  what the change needs.

## Non-goals

- N1 (directed): Catching implementation bugs through induced statements. Induced statements summarize behavior for
  the Council's review; tests catch bugs.
- N2 (directed): Deciding which features the product has. That is `steer`.
- N3 (directed): Improving the architecture beyond what a change needs. That is `hone`.
- N5 (directed): Renumbering statement IDs. That is the tidy step of `steer`.
- N6 (directed): Improving the process itself. That is `repobuddy:retro`.
- N7 (directed): Publishing a change for review, such as opening a pull request. That is outside SDD.

## Key terms

- K1 (directed) Statement: one line of a spec with an ID and a state, such as a goal, a non-goal, a key term, a use
  case, an extension, or a criterion.
- K2 (approved) State: where a statement came from. Every statement has exactly one: approved, directed, tentative,
  induced, or assumed. Two of them are settled (K7):

  | State | Comes from | Settled | Who may change it |
  | --- | --- | --- | --- |
  | approved | the Council wrote, edited, or approved it | yes | the Council |
  | directed | an agent, from the Council's firm words | yes | the Council |
  | tentative | an agent, from the Council's hedged words, or a cause or method it named | no | an agent, with evidence |
  | induced | an agent, from the implementation or another statement | no | an agent, by a newer induction |
  | assumed | an agent, with nothing behind it | no | an agent, freely |

  An agent records each change it makes to an unsettled statement.
- K3 (directed) Approved: the Council wrote, edited, or approved the statement.
- K4 (approved) Directed: an agent wrote the statement from the Council's firm words, such as "must", "should be",
  or a plain statement, about a goal or a done check. A cause or a method in the Council's words is never directed,
  however firmly it is worded: it is tentative, and the work tests it.
- K5 (approved) Induced: an agent inferred the statement from the implementation or from another statement, at any
  level, and names its source: a statement, `(induced from G1)`, or a place in the implementation, such as a file and
  a symbol. A newer induction of a statement outweighs an older one.
- K6 (directed) Assumed: an agent wrote the statement to fill a gap, with no statement or implementation behind it.
- K7 (approved) Settled: approved or directed. A change that conflicts with a settled statement goes to the Council.
  An agent may override an unsettled statement and records that it did: a tentative one only with evidence, an
  induced one with a newer induction, an assumed one freely.
- K8 (directed) Middle: the statements between a feature's goals and its result: its use cases, extensions, and
  criteria.
- K9 (approved) Complete change: committed work in which the spec passes the spec gate, the implementation passes the
  implementation gate, and every statement induced from the work is reconciled with the spec. Each gate verdict
  records what it judged, such as the spec's content hash or the implementation's patch-id; a verdict whose record no
  longer matches the work reads as unevaluated, not as passed. Publishing the change for review, such as opening a
  pull request, is outside this workflow.
- K10 (approved) Tentative: an agent wrote the statement from the Council's hedged words, such as "likely",
  "probably", or "I think", and cites those words. It is unsettled: an agent overrides it only with evidence, such as
  what building showed, research, or a conflict with a settled statement, and records the evidence. Each tentative
  statement is listed for the Council to confirm or change when it judges the result.
- K11 (approved) Conservative change: a change that alters the verdict of no settled statement. An edit to the
  implementation is conservative when a fresh induction agrees with every settled statement; an edit to the spec is
  conservative when every criterion keeps its ID and its verdict.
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
  - UC1.4 (approved, G7): a gate fails. The agent revises unsettled statements or the implementation until it passes; a
    fix that needs a settled statement changed goes to the Council.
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
  each statement derived from one is revised to agree with it, the implementation follows, and the Council has the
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
- Entry points (approved): skill: `/feature update` (primary), the same entry as UC2. Which end changed is found by
  comparing a fresh induction with the stored one.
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
  - UC3.8 (assumed): the feature has no stored induction yet. The first induction becomes the stored one, and its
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

## Criteria

IDs continue from the parent's R1 to R5, which every use case also meets ([SDD](../README.md)).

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
- R78 (assumed): when a gate still fails after two failed revisions of the same failure, the failure goes to the
  Council with the failing lines.

### UC2

- R14 (induced from UC2, G2): when the Council edits, adds, removes, or approves a statement in a feature's spec, or
  states in prose a change to one, the result is a complete change (K9) that holds the edit, and the implementation
  follows it.
- R15 (induced from UC2, G2): after an edit of a statement, each statement the Council edited is approved, and each
  statement derived from one is revised to agree with it.
- R16 (induced from UC2, G6): the result of an update by statement edit gives the Council the statements it edited and
  the result to judge.
- R17 (induced from UC2.1, G7): when an edit conflicts with another settled statement of the same feature, the
  conflict goes to the Council before the edit is checked against other features.
- R18 (induced from UC2.2, G7): when an edit conflicts with a settled statement of another feature, the conflict goes
  to the Council.
- R19 (induced from UC2.3, K7): when an edit conflicts with an unsettled statement, the agent revises that statement
  and records that it overrode it.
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
- R77 (assumed): when a feature has no stored induction yet, the first induction of an implementation edit becomes
  the stored one, and its purpose and goals go to the Council as in R25.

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
  feature being deleted, the agent revises it, records that it did, and it is reconciled as an implementation edit is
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

### Every use case

- R13 (approved): A change is charged only with the failures it caused: a criterion that was already failing is
  reported apart from the change's own failures and does not block its gate (UC1.6). A failure was already there when
  it also fails at the change's base: a deterministic test is run there, and an eval-checked criterion reuses the
  verdict recorded there (K9). Where no base verdict exists, it was already there when the change touched none of its
  inputs. Each failure found this way is marked known-failing with its reason, so the next change does not find it
  again.

- R53 (induced from UC*, G7, K7): a change that conflicts with a settled statement is never resolved by an agent
  alone: the conflict goes to the Council.
- R54 (induced from UC1.4, UC2.6, G7): when a gate fails, the agent revises unsettled statements or the
  implementation until it passes, and a fix that needs a settled statement changed goes to the Council.
- R55 (induced from UC*, G8, K2): every statement of the feature's spec has exactly one state, so a reader of any
  statement can tell whether the Council settled it.
- R56 (induced from UC*, K2, K7): each change an agent makes to an unsettled statement is recorded, and an agent
  overrides a tentative statement only with recorded evidence, and an induced statement only with a newer induction.
- R57 (induced from UC*, K10, G6): when the Council judges a result, each tentative statement it rests on
  (each one that its criteria or implementation was derived from) is listed for the Council to confirm or change.
- R58 (induced from UC*, K9): a gate verdict whose record of what it judged no longer matches the work reads as
  unevaluated, not as passed.
- R59 (approved): The Council's words reach this workflow's statements as the parent's R1 to R5 say, and the result
  of UC1 to UC3 lists each criterion placed from them, with its verdict ([SDD](../README.md) R5).
- R60 (tentative: "likely too strict", "I'm even thinking"; revised by an agent with evidence: it conflicted with
  the approved R61, spec gate 2026-11-30): A statement keeps its ID through any edit that keeps it
  the same statement by R61's test, even one that flips its verdict, and an edited key term retires no ID. An ID is
  retired only when the statement no longer passes that test, so that two changes made in parallel are never reconciled as
  one statement when they are about different things. An edit to a criterion's text rechecks the tests derived from
  it.
- R61 (approved): A statement stays the same one while it still serves the same use case and judges the same thing.
  When an agent cannot tell whether its edit keeps a statement the same, it treats the edit as a conflict and asks the
  Council.
- R62 (approved): The Council's words are read for how firm they are: firm words give a directed statement, except a
  cause or a method, which is tentative (K4); hedged words give a tentative one, and words with no lean, such as "not
  sure", give an open question, not a statement.
- R63 (directed): A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- R64 (directed): A changed set of statements is checked for consistency within itself before it is checked against
  the rest of the project.
- R65 (directed): The spec gate passes when the spec is complete and consistent, within itself and then against other
  specs. The implementation gate passes when the tests pass and the design criteria are met. Each half owns its gate.
- R66 (approved): A command of one half hands off to the other unless its change is conservative (K11).
- R67 (approved): A conflict that goes to the Council names only the smallest set of statements that conflict. A
  conflict an agent repairs itself is repaired by changing the lowest-ranked statement in it: assumed first, then
  induced, then tentative.
- R68 (directed): A failing criterion that an eval checks counts as failing only with a reproducing run attached. A
  failing deterministic test is its own evidence, unless the test is flaky (its verdict changes on an unchanged
  state); then it counts only when a rerun reproduces it.
- R69 (directed): Each gate is judged by an agent that did not write what it judges.
- R70 (directed): A part of the workflow gives the same outcome whether it runs inside the workflow or on its own
  skill.

## Open questions

- The assumed statements (G4, A2 to A4, UC2.5, UC4.1 to UC4.3, UC5.2, UC5.4, UC6 and UC7's inputs and extensions,
  and the criteria induced only from them) are kept unconfirmed by the Council's choice, to see how far the workflow
  gets with the least input (2026-11-30). The result of each change lists the ones it rests on (R7).
- Statements placed before the parent's R3 do not cite where the Council's words are. They are known-failing against
  R3, not charged to a later change (R13).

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
