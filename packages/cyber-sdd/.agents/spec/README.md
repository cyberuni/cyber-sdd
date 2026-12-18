# SDD

Each human in the loop gets their outcome with the least input from them, the Council's intent first. (approved, the Council 2026-12-14, Q29)

> Each child is reached through the entry point, the `sdd` skill (R221, R227), which reads the Council's request as prose and is not a router; steer, hone, init, and config keep their own skills. The plugin's use cases are below, realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (Q226 O346).

| Child | Skill | Loop |
| --- | --- | --- |
| [sdd](sdd/README.md) | `/sdd:sdd <prompt>` | the interpreter: the Council's prose or direct edits become changes for the controllers, and the lookup triggers the workflows |
| [implement](implement/README.md) | `implement-workflow`, run by the `sdd` entry point | the narrow workflow from `{spec}` to `{code, agent}`, once the spec is ready (K14) |
| [session](session/README.md) | `/sdd:sdd save`, `/sdd:sdd resume` | the Council's work on a feature survives a stop and continues later |
| [spec](spec/README.md) | `spec-controller` | the statements, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [code](code/README.md) | `code-controller` | the implementation, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [steer](steer/README.md) | `/steer` | the Council's: which features the product has (N2) |
| [hone](hone/README.md) | `/hone` | the Architect's: the architecture |
| [init](init/README.md) | `/init-sdd` | sets a repository up for SDD, at a different time from the loops |
| [config](config/README.md) | `/config-sdd` | changes the plugin's settings, across every skill |

How each skill is named is recorded in the skills' functional spec, `skills/skills.spec.md`.

## What

The purpose above and this section moved from [implement](implement/README.md) (the Council 2026-12-09, Q226 O346),
and were widened to every human in the loop (the Council 2026-12-14, Q29).

The Council directs a project through agents and has no time to read everything they produce. Without this
capability, nothing records what a change the Council asked for was meant to do. The Council reads the
implementation to learn whether a change did what it meant. An agent can quietly undo an earlier decision while
making a new one. A gap an agent filled by guessing looks the same as a choice the Council made. The other humans in
the loop, A5 to A7, lose time too.

This capability carries each change the Council makes to a feature, from either end, to a state where the spec and
the implementation agree, and asks the Council only what an agent may not decide. Each other human gets theirs with as
little input: the repository maintainer (A5) a customization (G14), the person who follows the tracker (A6) the work's
status (G15), and the plugin developer (A7) a workflow tested alone (G16).

## Key terms

Moved from [implement](implement/README.md) unchanged, with their states and IDs, because every child uses them.

- K1 (directed) Statement: one line of a spec with an ID and a state, such as a goal, a non-goal, a key term, a use
  case, an extension, or a criterion.
- K2 (approved, revised by the Council, Q131 O170, 2026-12-03, revised by the Council 2026-12-18, cyber-sdd#289 Q118 O301, "It indicates the weight of the statement", revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the Council 2026-12-18, cyber-sdd#289 Q126 O317, revised by the agent, cyber-sdd#289 round 16 J368) State: the weight a statement carries: which statements an agent may change by itself, and which it must stop and ask the Council about. Every statement has exactly one: approved (K3), directed (K4), tentative (K10),
  induced (K5), or assumed (K6). Their weight runs in that order, from approved, the heaviest, to assumed, the lightest; which unsettled statement yields in a conflict is R180's. Which of them are settled, and who may change each, is K7.
- K3 (directed) Approved: the Council wrote, edited, or approved the statement.
- K4 (approved, revised by the Council, Q131 O170, 2026-12-03) Directed: an agent wrote the statement from the Council's firm words, such as "must", "should be",
  or a plain statement, about a goal or a done check. A cause in the Council's words is never directed, however firmly
  it is worded: it is tentative, and the work tests it. So is a method that would change nothing the user sees if it
  were done differently. A method that would change it is a constraint, placed as R1 says.
- K5 (approved, revised by the Council, cyber-sdd#289 Q95 O241, 2026-12-17, revised by the Council 2026-12-17, cyber-sdd#289 Q99 O252) Induced: an agent inferred the statement from the implementation or from another statement, at any
  level, and names its source in `sdd.from`, not as `(induced from G1)`: a statement such as G1, or a file in the implementation, by its path; the symbol
  or step goes in the statement's record entry. A newer induction of a statement outweighs an older one.
- K6 (directed) Assumed: an agent wrote the statement to fill a gap, with no statement or implementation behind it.
- K7 (approved, revised by the Council 2026-12-18, cyber-sdd#289 Q118 O301, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315) Settled: approved or directed. A change that conflicts with a settled statement goes to the Council.
  An agent may override an unsettled statement and records that it did: a tentative one only with evidence, an
  induced one with a newer induction, an assumed one freely.
- K8 (directed) Middle: the statements between a feature's goals and its result: its use cases, extensions, and
  criteria.
- K9 (approved, revised by the Council, F18 and P30, 2026-11-30; revised by the Council 2026-12-13, F5; revised by the Council 2026-12-14, Q19 O50) Complete change: committed work in which every rung
  it touches passes its gate, and every statement induced from the work is reconciled with the spec. A gate is the
  check that the work beneath a rung meets that rung's criteria; it is decided from verdicts, never from the producer's
  own judgment of its work. Which verdicts each gate reads is set by R112. A rung passes its gate when every criterion of
  it that the change touches holds by those verdicts, is known-failing (already failing at the change's base), is a
  known issue the Council accepted (R173), or is declined by the Council (R177, R210). A finding from the cold judge (K16, R246) on a changed piece blocks the gate
  as a `strained` verdict (K18) does. Each
  verdict records the commit its check ran at; a verdict reads as unevaluated, not as passed, once a later commit has
  changed the criterion's inputs: its spec text, its code in the realization (R190), or its check (R196), except a `declined` or `known-issue` row, which stands until its criterion's own statement changes (R215). Publishing the change for
  review, such as opening a pull request, is outside this workflow.
- K10 (approved) Tentative: an agent wrote the statement from the Council's hedged words, such as "likely",
  "probably", or "I think", and cites those words. It is unsettled: an agent overrides it only with evidence, such as
  what building showed, research, or a conflict with a settled statement, and records the evidence. Each tentative
  statement is listed for the Council to confirm or change when it judges the result.
- K11 (approved, revised by the Council, Q153 O166, 2026-12-03) Conservative change: a change that leaves every
  settled statement as it is. An edit to the implementation is conservative when a fresh induction agrees with every
  settled statement. An edit to the spec is conservative when every settled criterion keeps its ID, so that it is the
  same statement (R61). Adding or rewording an unsettled criterion does not count against it. This is the one
  definition of "conservative" for every skill; a verdict plays no part in it.
- K13 (approved, revised by the Council, P30, 2026-11-30, and Q137 O136, 2026-12-03) Rung: a level of the work. The rungs are the design spec, the functional spec (the feature's realization and
  its pieces' functional specs, R190), and the code. Each rung above the code has one gate (K9, R112). Roll-up: deriving a design criterion's verdict over its realization
  (R190), from the edge and test verdicts beneath it, which `code-controller` does when the workflow asks it (R192); `spec-controller`
  records the verdict.
- K14 (directed, the Council 2026-12-09, Q230 O354, Q231 O357, O362, Q233; revised by the Council 2026-12-13, Q214 O11) Spec readiness: the check a design spec passes
  before any workflow builds from it, distinct from the gate of K9, which is decided from verdicts after `implement-workflow`
  has run or after a direct edit of the code (R232). It is deterministic, not a judgment of its own: it reads recorded results. A spec is ready when, for the sections the change touched, `spec-controller`'s
  validate passes, the spec judge's grade (R247) is recorded as passing, no open question is left, and no conflict with a settled statement is unresolved. A conflict that
  waits on the Council counts as an open question of the spec (R265). An open question the Council
  chose to keep open does not count. Nor does one that only asks the Council to confirm an assumed statement: assumed
  is not blocking (Q233). `spec-controller` records a passing check as a row of the design spec's `verdicts.md`
  carrying a hash of the spec's statements.
- K15 (approved, the Council 2026-12-13, plan P8: "Lift the producer and judge definitions out of the draft `criteria-governance.md` into the root design spec") Producer: the role that writes work forward against a bar (K17) and never grades its own work. The spec-producer writes the intent and criteria; the impl-producer reads the spec read-only and acts on `{code, agent}`.
- K16 (approved, the Council 2026-12-13, plan P8, P2, P3: "A cold subagent that did not write the work ... never edits, and it never sees the Write's reasoning"; serves K15) Judge: a cold reader that did not write the work and grades it backward against the same bar (K17) the producer built against. It never edits what it grades and never sees the producer's rationale. The spec-judge grades the spec (R247); the impl-judge grades each changed piece of the implementation (R246).
- K17 (approved, the Council 2026-12-13, plan P1: "One bar, two readers, per reference") Bar: the lens references a producer builds forward against and a judge grades backward against: the builder (`sdd.builder.<set>[.<variant>]`, R239), the architect (`sdd.architect`), and the oracle (`sdd.oracle`, R117). The spec's bar is the oracle and the spec criteria; the implementation's bar is the builder and the architect.
- K18 (induced, from [`src/verdicts/check.spec.md`](../../src/verdicts/check.spec.md) E9, E10) Strained: the verdict of a criterion that fails because of the change: its failure counts (R68) and was not already there at the change's base (R13, R176).
- K19 (induced, from R221, R222, R240, R242) Set: the artifacts of one kind that workflows read and own, written in braces, such as `{spec}`, `{code}`, `{agent}`, `{mockups}`, `{PRD}`, or `{docs}`.
- K20 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; revised by an agent from the Council's decision 2026-12-14, F4; from R226) Persisted set: a set that keeps work across runs: an issue, which can contain stories; an epic, which can contain a PRD; or a checkpoint. A request from a prompt is not a set.
- K21 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; from R226) Transition: a point a reader of a persisted set acts on: the work starts, is blocked, has a gate decided, has a pull request event (R272), or is done.
- K22 (induced, from [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md#hand-off)) Hand-off: what a run returns to the Council through the entry point when it ends: the purpose, the goals, what the result does, and each criterion's verdict.
- K23 (induced, from R257, UC16, [`skills/sdd/sdd.spec.md`](../../skills/sdd/sdd.spec.md) E136) Obligation: a change the plugin raises to a person instead of writing, holding the change's intent and the set it reaches; the Council receives it in the hand-off, and A6 on the persisted set that holds the work.
- K24 (induced, from R222, R226) PRD: a product requirements document, what the product must do for its users, from which specs and mockups are derived.
- K25 (induced, from R226) Story: one need of one user of the product, which an issue can contain.
- K26 (induced, from [session](session/README.md)) Checkpoint: the record of work on a feature that `/sdd:sdd save` writes and `/sdd:sdd resume` continues from.
- K27 (induced, from [ADR-0037](../../../../docs/adr/0037-sdd-v2-keeps-design-spec-and-functional-spec.md)) Truss: [cyber-truss](https://github.com/cyberuni/cyber-truss), the model of sets, workflows, and controllers that SDD instantiates, with its engine and contracts.
- K28 (induced, from R222, R268, K24) Up: from a set toward the sets it is derived from, as from `{code, agent}` to
  `{spec}`, and from `{spec}` to `{mockups}` or `{PRD}`. A change moves up when it reaches such a set.
- K29 (induced, from UC1 to UC5, R190) Feature: a capability of the product with one design spec and its
  implementation, which the Council creates, changes, deprecates, or deletes.
- K30 (induced, from K9, K18, R172, R173, R177, R253, [`src/verdicts/check.spec.md`](../../src/verdicts/check.spec.md))
  Verdict: the recorded result of a check. A criterion's verdict is `holds`, `strained` (K18), `flaky` (R172),
  `unevaluated`, or `known-failing`, as `src/verdicts/check.spec.md` defines them, or `known-issue` (R173) or
  `declined` (R177), which only the Council sets; a piece's is the impl-judge's pass or fail (R253). Which verdicts
  pass a gate is K9's.
- K31 (induced, from R105, R117, R248) Oracle: the cold reviewer at the workflow that reviews every feature a change
  touched against what the product is for, by the instructions `sdd.oracle`, and writes no verdict.

## Goals

IDs are shared with the children. G11 and G13 to G16 are this spec's own; G1 to G8 moved from implement; G9 and G10
stay in [implement](implement/README.md), and G12 is [sdd](sdd/README.md)'s.

- G11 (approved, the Council): the Council states a change in its own words, without naming which statement or
  level it touches, and each part of it reaches the level it belongs to.

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346), ordered by a feature's lifecycle,
then by review:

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
- G13 (induced, A1, from issue [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268), R245 to R253): The Council has work graded by a cold reader against the
  same bar it was built with, so a piece cannot pass while failing its own check.
- G14 (approved, the Council 2026-12-13, Q14 O32; A5, from R220, R224, R239): A repository maintainer fits the plugin to the repository by its
  settings and references, and every verdict is decided as it would be without the repository's customization.
- G15 (approved, the Council 2026-12-13, Q14 O32; A6, from R226, R257): A person who follows the work on the project's tracker sees where it
  stands, and is handed each change the plugin cannot write.
- G16 (approved, the Council 2026-12-13, O38; A7, from R213, R223, R244): A plugin developer tests a workflow apart from its controllers, and a
  workflow called the wrong way fails the repository's verify.

## Non-goals

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346).

- N1 (directed): Catching implementation bugs through induced statements. Induced statements summarize behavior for
  the Council's review; tests catch bugs.
- N2 (directed): Deciding which features the product has. That is `steer`.
- N3 (directed): Improving the architecture beyond what a change needs. That is `hone`.
- N5 (directed): Renumbering statement IDs. That is the tidy step of `steer`.
- N6 (directed): Improving the process itself. That is `repobuddy:retro`.
- N7 (directed): Publishing a change for review, such as opening a pull request. That is outside SDD.
- N8 (directed, the Council, cyber-sdd#289 Q68 O188, cyber-sdd#289 Q63 O176): Opting the plugin's skills into the annotation language (R199); the form covers spec files only. That is
  [cyber-sdd#297](https://github.com/cyberuni/cyber-sdd/issues/297).
- N9 (directed, the Council 2026-12-18, cyber-sdd#289 Q115 O290, revised by the agent, cyber-sdd#289 round 11 J317, round 13 J350, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313): Migrating any spec outside `packages/cyber-sdd`, such as another repository's (R283).
- N10 (directed, the Council, cyber-sdd#289 Q86 O216, revised by the agent, cyber-sdd#289 round 11 J328, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313): Protecting a use-case field bullet's state from an agent's change: that is [cyber-sdd#298](https://github.com/cyberuni/cyber-sdd/issues/298).

## Actors

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346); A2 and A3 stay there.

- A1 (directed): the Council, who owns the project's intent.
- A4 (assumed): a later agent on the project, who never invokes this capability but acts on its statements.
- A5 (approved, the Council 2026-12-13, Q14 O32; from R220, R224): a repository maintainer, who installs the plugin and customizes or extends it
  in a repository.
- A6 (directed, the Council 2026-12-13, Q14 O32: "for UC16, I think A6 "never invokes the plugin" is off. You can say A6 doesn't invoke the main work of the plugin (sdd create etc.), but it does interact with the plugin to get that tracking info."; from R226, R257): a person on the team who follows the work on the project's tracker. A6
  does not run the plugin's main work, such as creating or changing a feature through `/sdd:sdd`, but interacts with
  the plugin to get the tracking information.
- A7 (approved, the Council 2026-12-13, O38; from R213, R223, R244): a plugin developer, who changes the plugin's workflows and controllers and
  tests them in the plugin's repository.

## Use cases

Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (directed, the Council 2026-12-09, Q226 O346). In a
moved statement, "the parent" and [SDD](README.md) read as this spec, and "this workflow" as the plugin.

### UC1 — Create a feature (A1)

- Trigger (approved, G1): the Council asks for a new feature and states its intent in prose.
- Entry points (approved, R227): skill: `/sdd:sdd <prompt>` (primary), a
  request to add a feature.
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
  - UC1.7 (directed, revised by the Council 2026-12-14, Q26 O67): a gate cannot pass after repeated revision. Once the
    revisions reach R78's cap for a test failure, R258's for a judge finding, or R275's for any other failure, the
    failure goes to the Council with the failing lines.
  - UC1.8 (approved, renumbered from UC1.6 by the Council 2026-12-08, Q171 O199): a criterion was already failing
    before the change, and the change did not cause it. It is reported, and it does not block the gate.

### UC2 — Update a feature by editing a statement (A1)

- Trigger (induced from G2): the Council edits, adds, removes, or approves a statement in the feature's spec, or
  states in prose a change to one.
- Entry points (directed, R227): skill: `/sdd:sdd <prompt>`
  (primary), a request to change a feature or an edit of its spec.
- Inputs (induced from G2): the Council's edit; the feature's spec and implementation; the project's other specs.
- Success (induced from G2, G6): a complete change holds the edit. Each statement the Council edited is approved,
  each unsettled statement derived from one is revised to agree with it (a settled one goes to the Council, as in
  UC2.1), the implementation follows, and the Council has the
  statements it edited and the result to judge.
- Extensions:
  - UC2.1 (induced, from G7): the edit conflicts with another settled statement of the same feature. The conflict
    goes to the Council before the edit is checked against other features.
  - UC2.2 (induced, from G7): the edit conflicts with a settled statement of another feature. The conflict goes to
    the Council.
  - UC2.3 (induced, from K7): the edit conflicts with an unsettled statement. The agent revises that statement and
    records that it overrode it.
  - UC2.4 (approved): the
    edit is a conservative change (K11), such as a rewording or a split. The spec changes and is ready (K14); the
    implementation does not change.
  - UC2.5 (assumed): the edit changes the purpose so far that it no longer describes this feature. The Council is
    asked whether to update this feature or create a new one (UC1).
  - UC2.6 (induced, from UC1.4): a gate fails. As in UC1.4.
  - UC2.7 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC3 — Update a feature by editing its implementation (A1)

- Trigger (induced from G3): the Council has edited the feature's implementation and asks for the spec to follow.
- Entry points (approved, R227): skill:
  `/sdd:sdd <prompt>` (primary), the same entry as UC2.
- Inputs (induced from G3): the edited implementation; the statements last induced from it; the feature's spec.
- Success (induced from G3, G6, G8): a complete change holds the edit. Each statement newly induced from the edit is
  reconciled with the spec, and the Council has the statements that changed and the result to judge.
- Extensions:
  - UC3.1 (induced, from G7): a statement induced from the edit conflicts with a settled statement. The conflict
    goes to the Council, which keeps the edit and approves the new statement, or keeps the settled statement and the
    edit is undone.
  - UC3.2 (directed): the edit induces a changed purpose or goal. It goes to the
    Council for approval before the spec's readiness check (K14).
  - UC3.3 (approved): the edit is a conservative change (K11), such as a refactor. No settled statement changes, and
    only the implementation gate runs.
  - UC3.4 (induced, from K7, R180): the edit conflicts only with unsettled statements. Each conflict is settled as
    R180 says, and the agent records each statement it changed.
  - UC3.5 (directed): the Council also edited statements in the same change. Both run as in UC2 and UC3 in
    parallel, and meet in one reconciled state.
  - UC3.6 (assumed): the named feature does not exist. The Council is told, and nothing changes.
  - UC3.7 (assumed): the edit induces no statement. The Council is told, and the spec does not change.
  - UC3.8 (assumed): the feature has no spec yet. The first statements induced from its code become its spec, and its
    purpose and goals go to the Council as in UC3.2.
  - UC3.9 (assumed, modeled on UC3.1): the Council does not approve the changed purpose or goal of UC3.2. The edit is
    kept with the purpose or goal the Council approves, or the edit is undone.

### UC4 — Deprecate a feature (A1)

- Trigger (induced from G4): the Council asks to deprecate a feature, naming what replaces it, if anything.
- Entry points (directed, R227): skill: `/sdd:sdd <prompt>`
  (primary), a request to deprecate a feature.
- Inputs (induced from G4): the feature; its replacement, if any; the project's other specs.
- Success (induced from G4, G8, `skills/sdd/references/deprecate.md`, which sends `code-controller` no Write): a
  complete change in which the feature still works, its spec is marked deprecated and names its replacement, and a
  later agent (A4) reading the spec can tell it is going.
- Extensions:
  - UC4.1 (assumed): the named replacement does not exist. The Council is asked whether to create it first (UC1)
    or deprecate without it.
  - UC4.2 (assumed): other features depend on it. The Council is shown which, and the deprecation goes ahead.
  - UC4.3 (assumed): the feature is already deprecated. The Council is told, and nothing changes unless it names a
    different replacement.
  - UC4.4 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC5 — Delete a feature (A1)

- Trigger (induced from G5): the Council asks to delete a feature.
- Entry points (directed, R227): skill:
  `/sdd:sdd <prompt>` (primary), a request to delete or remove a feature.
- Inputs (induced from G5): the feature; the project's other specs and implementation.
- Success (induced from G5): a complete change in which the feature's spec, implementation, and tests are gone, and
  no other spec or implementation refers to them.
- Extensions:
  - UC5.1 (induced, from G7): a settled statement of another feature depends on it. The conflict goes to the
    Council.
  - UC5.2 (assumed): an unsettled statement or an implementation of another feature depends on it. The agent
    revises it, records that it did, and it is reconciled as in UC3.
  - UC5.3 (approved): the feature was not deprecated first. The Council is warned, and the deletion goes ahead.
  - UC5.4 (assumed): part of its implementation is shared with another feature. Only the part no other feature
    uses is removed.
  - UC5.5 (assumed): the named feature does not exist. The Council is told, and nothing changes.

UC6 and UC7 (save and resume) moved to [session](session/README.md), with their criteria R41 to R52.

### UC9 — Start a feature from its spec (A1)

- Trigger (directed, the Council in the session of 2026-11-29): the Council starts a new feature from
  the spec.
- Entry points (directed, the Council 2026-12-08, Q177 O211; R227): skill: `/sdd:sdd <prompt>` (primary), a request to write or review the spec.
- Inputs (assumed, from the Trigger): the spec the Council wrote or asked for, and the project's existing specs.
- Success (directed, the Council in the session of 2026-11-29; R231, R238): once the
  spec is ready (K14), the implementation follows as in the implement workflow, which picks the spec up only after it
  is ready (`skills/sdd/sdd.spec.md` E117).
- Extensions (assumed): none, because UC9 is UC1 entered at the spec: each path from its trigger that misses
  the goal is one of UC1's extensions (UC1.1 to UC1.5, UC1.7, UC1.8), and a spec that is not ready stays in its set (R231).

### UC10 — Start a feature from its implementation (A1)

- Trigger (directed, the Council in the session of 2026-11-29): the Council starts a new feature from
  the implementation.
- Entry points (directed, the Council 2026-12-08, Q177 O211; R227): skill: `/sdd:sdd <prompt>` (primary), a request to start the feature from its code.
- Inputs (assumed, from the Trigger): the implementation, and the project's existing specs.
- Success (directed, the Council in the session of 2026-11-29): the purpose and goals are induced
  from the implementation and go to the Council for approval before the spec's readiness check (K14); the Council's review of the result
  covers them too.
- Extensions (assumed): none, because UC10 is UC3 for a feature with no spec (UC3.8): each path from its
  trigger that misses the goal is one of UC3's extensions (UC3.1 to UC3.9), then UC1's once the induced spec is
  written.

### UC14 — Have work graded by a cold reader (A1)

- Trigger (induced, G13, issue [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268)): a spec or a piece of the implementation is written and not yet graded.
- Entry points (induced, from UC9, UC10): skill: `/sdd:sdd <prompt>` (primary), a request to review the spec or to
  implement it; the grading runs inside the spec's readiness check (K14) and the implementation gate (K9).
- Inputs (induced, from G13, issue [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268), source set by the Council 2026-12-18, cyber-sdd#289 Q111 O279, cyber-sdd#289 Q119 O298, revised by the agent, cyber-sdd#289 round 9 J290): the spec or the changed pieces, and the bar they were built against (K17).
- Success (induced, G13, from G13, issue [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268), source set by the Council 2026-12-18, cyber-sdd#289 Q111 O279, cyber-sdd#289 Q119 O298, revised by the agent, cyber-sdd#289 round 9 J290 J291): a judge (K16) that did not write the work has graded it
  against the bar its producer (K15) built against; a finding that counts blocks the gate (R246) or the spec's
  readiness (R247), and the work passes when a round of the judge returns none.
- Extensions (induced, G13, from G13, issue [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268), source set by the Council 2026-12-18, cyber-sdd#289 Q111 O279, cyber-sdd#289 Q119 O298, revised by the agent, cyber-sdd#289 round 9 J290):
  - UC14.2: a round of the judge returns findings that count: the producer remediates by R251's rules, and a finding it cannot clear within
    R258's cap goes to the Council.
  - UC14.3: the Council accepts a departure from a check: it is written as a directed statement and the judge does not
    fail it (R250, R252).
  - UC14.4 (directed, the Council 2026-12-14, Q27 O77): no subagent can be started for the judge: no judged pass is
    recorded and the Council is told (R278).

### UC15 — Customize or extend the plugin (A5)

- Trigger (approved, the Council 2026-12-13, Q14 O32; G14, from R224, R239): a repository maintainer changes how the plugin builds, calls, or
  delegates its parts in the repository.
- Entry points (approved, the Council 2026-12-13, Q14 O32; from R175, R224): skill: `/config-sdd` (primary), a change of a setting or a reference;
  the `reference` skill's customize, for a repository's copy of a method reference.
- Inputs (approved, the Council 2026-12-13, Q14 O32; from R175, R239): the plugin's settings and references, and the repository's and the user's copies
  of them.
- Success (approved, the Council 2026-12-13, Q14 O32; G14, from R220, R224, R239 to R241, R243): the plugin builds each kind of artifact by the method
  the maintainer's reference names, calls and delegates to its controllers as the settings say, and decides every
  verdict as it would without the repository's customization.
- Extensions (approved, the Council 2026-12-13, Q14 O32; G14):
  - UC15.1: a value is set in more than one layer: the first layer that sets it answers (R175).
  - UC15.2: an override of a method reference would change how checks run or which tests a criterion selects: it
    does not change them (R224, R239).
  - UC15.5 (induced, from R259): a layer of a reference cannot be read, such as the repository's copy of
    `sdd.controllers` or of a builder reference: it is passed over, as a bad layer is in UC15.7, and the next layer
    that loads answers, the bundled default last (R259).
  - UC15.6 (assumed): `sdd.controllers` names a skill that is not installed: the workflow calls none of its
    controllers and records no verdict, and the Council is told which name did not resolve (R260).
  - UC15.7 (induced, from [`src/verdicts/config.spec.md`](../../src/verdicts/config.spec.md) UC1, UC2.1): a
    `flakyReruns` value is outside R172's bound: setting it writes nothing and returns the reason, and a layer whose
    file holds it is passed over, so the next layer that sets a valid value answers (R261).

### UC16 — Follow the work from the tracker (A6)

- Trigger (approved, the Council 2026-12-13, Q14 O32; G15, from R226, R257): a change is under way on work a persisted set, such as an issue or
  an epic, holds, or a change reaches a set no workflow owns.
- Entry points (directed, the Council 2026-12-13, Q14 O32; from R226): the project's tracker (primary): the issue or epic that
  holds the work, which the plugin updates (R226); skill: `/sdd:sdd <prompt>`, a question about where a feature's work
  stands, such as whether its spec is ready. A6 does not run the plugin's main work, such as creating or changing a
  feature.
- Inputs (approved, the Council 2026-12-13, Q14 O32; revised by the Council 2026-12-14, Q28 O72; from R226): the persisted sets the change touches, the issue or
  epic that holds the work (R277) among them.
- Success (approved, the Council 2026-12-13, Q14 O32; G15, from R226, R257): A6 sees the work's state at each transition a reader acts on, and is
  handed, as an obligation, each change that reaches a set the plugin cannot write.
- Extensions (approved, the Council 2026-12-13, Q14 O32; G15):
  - UC16.1: the change reaches a set no workflow owns, such as the PRD or the documentation: it is raised as an
    obligation to a person and is not written (R225, R242, R257).
  - UC16.2: the change moves up (K28) between transitions: it is written, or raised as an obligation, without
    waiting for a transition (R268).
  - UC16.3 (assumed): a tracker write is refused, or the tracker cannot be reached: the work goes on, and the hand-off
    names each write not made, an obligation among them (R262).
  - UC16.4 (induced, from R277): no issue or epic holds the work, since the Council named none and no pull request of
    the change links one: no tracker write is made, and the hand-off says so (R277).

### UC17 — Test a workflow of the plugin (A7)

- Trigger (approved, the Council 2026-12-13, O38; G16, from R213, R223, R244): a plugin developer changes a workflow or a controller's operations
  (R223) and tests the workflow.
- Entry points (approved, the Council 2026-12-13, O38; from R213, R223): the eval run of the workflow's skill (primary); the plugin repository's
  verify.
- Inputs (approved, the Council 2026-12-13, O38; from R213, R244): the workflow's eval cases, with the controllers replaced by stubs, and the
  plugin's skills.
- Success (approved, the Council 2026-12-13, O38; G16, from R213, R223, R244): the workflow's evals test its calls and its handling of the replies
  without testing the controllers again, and the repository's verify passes only when no skill or spec of the plugin
  addresses a controller's operation to a workflow (R223).
- Extensions (approved, the Council 2026-12-13, O38; G16):
  - UC17.1: an eval case of a workflow replaces the controllers with stubs: it checks only which calls the workflow
    makes and in what order (R213, R244).
  - UC17.2: a skill or spec of the plugin addresses a controller's operation to a workflow: the repository's verify
    fails (R223).

## Criteria

### UC*

Every child that takes the Council's words meets these.

Moved from [implement](implement/README.md) unchanged, with their states and IDs, because they hold for every child. A
statement that names a use case (`UC*`) means a use case of the child it is applied to.

#### Placing the Council's words

- R1 (approved, G11; revised by the Council, Q131 O170, 2026-12-03; the cause row revised by the Council, O409, 2026-12-10): each part of the Council's words is placed by what it is:

  | The words are | Placed as | State |
  | --- | --- | --- |
  | a goal | the purpose or a goal | directed, or tentative when hedged |
  | a done check | a criterion | directed, or tentative when hedged |
  | the proof of a done check | how that criterion is verified | directed, or tentative when hedged |
  | a constraint | a non-goal or a criterion | directed, or tentative when hedged |
  | what the Council knows or thinks is the cause | a `W` statement under the spec's Causes section, citing the statements it explains; not a criterion | tentative |
  | a method | the implementation | tentative |

  When the words could be either intent or a statement of the middle, they are placed as intent.

  A method the Council names is a constraint when doing it differently would change what the user sees. It is placed
  as a criterion, directed, or tentative when hedged. Any other method is placed in the implementation, in the
  realization or a piece's spec (R190), tentative. "Use the date of each branch's last commit" is a directed
  criterion.
- R2 (tentative, "I assume", G11): a question from the Council starts an exchange with the Council to find the
  answer. The statements and the implementation the question is about change only from the Council's answer, placed by
  R1.
- R3 (approved, G11; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222): each statement placed from the Council's words cites where those words are in its `sdd.from`, such as a
  commit, an issue, or a session record (each a place the words are, so each a source, R287), and its record entry (R292) quotes the words that decided its state, such as
  "likely" or "must".
- R4 (approved, G11): placing a part starts the reconcile both ways: the levels below it and the implementation
  follow it, and the levels above it are checked against it.
- R5 (approved, G11): the result the Council judges lists each criterion placed from the Council's words, with its
  verdict, beside the purpose and the goals.
- R53 (induced, from UC*, G7, K7): a change that conflicts with a settled statement goes to the Council, never
  resolved by an agent alone.
- R55 (induced, from UC*, G8, K2): every statement of the child's spec has exactly one state.
- R56 (directed, from UC*, K2, K7; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, placed directed by the Council 2026-12-17, cyber-sdd#289 Q100 O253): each change an agent makes to an unsettled statement is recorded in the statement's record entry (R292, R293), and is made only
  as K7 allows for that statement's state.
- R57 (induced, from UC*, K10, G6): when the Council judges a result, each tentative statement (K10) it rests on is
  listed for the Council to confirm or change.
- R60 (tentative, "likely too strict", "I'm even thinking"; revised by an agent with evidence: it conflicted with the approved R61; wording revised by the agent to follow cyber-sdd#289 Q125 O315, retired statements removed, and cyber-sdd#289 round 14 J356, round 16 J369; from UC2, G2): A statement keeps its ID through any edit that keeps it
  the same statement by R61's test, even one that flips its verdict, and editing a key term ends no ID of the statements that use it. Through an edit, an ID ends
  only when the statement no longer passes that test, and then the edit is a new statement with a new ID; a statement that no longer holds is removed as R282 says.
- R300 (tentative, split from R60 by the agent, cyber-sdd#289 round 16 J369; from UC2, G2, R60): An edit to a criterion's text rechecks the tests derived from it.
- R61 (approved, from UC2, G2, G7): A statement stays the same one while a reader would check it against the same thing: a criterion,
  while it names the same observable outcome for the same use case; a goal, a use case, or an extension, while it names
  the same result for the same actor; a key term or a non-goal, while it names or excludes the same thing.
  When an agent cannot tell whether its edit keeps a statement the same, it treats the edit as a conflict and asks the
  Council.
- R62 (approved, revised by the Council, Q131 O170, 2026-12-03; from UC*, G8, G11): The Council's words are read for how firm they are,
  and each part takes the state R1's table gives it; words with no lean, such as "not sure", give an open question,
  not a statement.
- R67 (approved, from UC*, G7): A conflict that goes to the Council names only the smallest set of statements that conflict.
- R179 (directed, the Council 2026-12-01, Q108; serves R67): When two tentative statements conflict and nothing
  carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open questions and
  the spec is not ready until the Council answers.
- R180 (directed, the Council 2026-12-01, F36; revised by the Council, Q152 O164, 2026-12-03; revised by the Council 2026-12-14, Q18 O47; from UC2.3, UC3.4, K5, K7): When two
  induced statements conflict, or two assumed ones, the older one is changed and the newer one wins; for induced
  statements this is K5's newer induction. It does not govern two tentative statements: K7 and R179 do. When two
  unsettled statements of different states conflict, the one K7 lets an agent override more freely yields; where
  neither may override the other, the conflict goes under Open questions, as R179 says.
- R187 (directed, the Council 2026-12-01, Q126: "they can be both. The intent is what Council focus on, and the intent can be used as criteria as is if the message is clear"; the Council's follow-up: "We can recite it, and especially if we go through use cases -> decision graph -> criteria"; serves R1; from UC*, G11; the Council 2026-12-13, Q13 O28): A goal placed by R1 whose words alone let a reader decide whether a result meets it is a criterion
  as it stands: it gets a verdict as any criterion does, and the gate reads it (K9). A goal whose words do not decide
  that gets no verdict of its own; it is met through the criteria derived from it through the use cases and the
  decision graph.
- R199 (directed, agent choice accepted, Q135 D14; revised by the Council, cyber-sdd#289 Q64 O178, cyber-sdd#289 Q65 O189, cyber-sdd#289 Q86 O216, cyber-sdd#289 Q89 O222, revised by the agent, cyber-sdd#289 round 12 J337, revised by the Council 2026-12-18, cyber-sdd#289 Q117 O303, revised by the agent, cyber-sdd#289 round 13 J347, revised by the Council 2026-12-18, cyber-sdd#289 Q123 O311, revised by the agent, cyber-sdd#289 round 14 J355, round 15 J366; serves K1, R55; from UC*, G8, A4): Every statement other than a use case is a list line `- <ID> (<state>) <text>`, followed by an indented `ail` annotation on its own
  line, `<!-- ail id: <ID>; <key>: <value>; ... -->`, with `id` first and equal to the line's ID; the annotation is part of the statement. A line that carries a state and no ID, such as a use-case field bullet (`- Trigger (approved) ...`) or a spec's outcome line, is not a statement (K1), yet it carries its state and
  its provenance in the same form, with an annotation that has no `id` key (the Council, cyber-sdd#289 Q74 O203, cyber-sdd#289 Q86 O216, cyber-sdd#289 Q123 O311; N10). Such a line's state follows its field name, as in a field bullet, or opens it when it has none, as `(approved) <text>` for an outcome line or a prose paragraph, whose annotation follows its last line. A use case is a statement (K1): its heading carries its state the same way, `### UC<n> (<state>) — <title> (<actor IDs>)`, with its annotation on the line under the heading, and its record entry is `## UC<n>` (R292); the use-case heading check (V4) reads this form. The line carries its ID,
  its state, and its text; what the annotation and the record carry is R280's and R292's (R279 to R289, R291 to R295, and R299). A line that breaks the form, an annotation key R280 does not allow, and a missing opt-in line (R284) each fail the spec's validation. The form is the statement piece's
  ([`src/spec/statement.spec.md`](../../src/spec/statement.spec.md)).
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F5.
- R200 (directed, agent choice accepted, Q135 D15; serves R191; from UC*, G8, A4): A reference to a statement is a Markdown link or an ID
  citation, never a word match. [Evidence](../../../../.research/deterministic-extraction/evidence.md), F8.
- R279 (directed, the Council, cyber-sdd#289 Q65 O189, revised by the Council 2026-12-18, cyber-sdd#289 Q118 O301, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 16 J375; serves R199, K2; from UC*, G8, A4): A statement's state is always visible right after its ID, as `(approved)`, `(directed)`, `(tentative)`,
  `(assumed)`, or `(induced)`, and it is in no annotation key (R280 holds the annotation's keys). The
  state is a closed set at a fixed place, read by a fixed rule (K2).
- R280 (directed, the Council, cyber-sdd#289 Q64 O178, revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the agent, cyber-sdd#289 round 13 J350, revised by the Council 2026-12-18, cyber-sdd#289 Q123 O311, revised by the agent, cyber-sdd#289 round 14 J358; serves R199, K1; from UC*, G8, A4): Only provenance moves out of the line, into its annotation: the sources to `sdd.from`, the upward links to `sdd.serves`, and the reason to `sdd.why`. The annotation
  has these keys and no other: `sdd.from`, `sdd.serves`, and `sdd.why`, and `id` on a line that has an ID. A statement with no source has no `sdd.from` key, its `sdd.serves` follows R286, and `sdd.why` is optional on any line,
  so its annotation holds `id` and what those give it, and a line with no ID and nothing to hold has `<!-- ail -->`; an induced statement's source is K5's.
- R281 (directed, the Council, cyber-sdd#289 P25; serves R199; from UC*, G8, A4): `sdd.from` and `sdd.serves` are lists, comma-separated, and `id` and `sdd.why` hold one value each. A decision
  such as `Q230 O354` is one item. A range such as `R245 to R253` and a wildcard such as `UC*` are each one item as
  written. A reason reads back as written when each of its commas is followed by one space, and a reason whose commas had other spacing reads back with a comma and a space in their place.
- R289 (directed, the Council, cyber-sdd#289 P25, revised by the agent, cyber-sdd#289 round 5 J246, revised by the agent, cyber-sdd#289 round 12 J337, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313; serves R281; from UC*, G8, A4): A value never contains a semicolon: one fails the spec's validation, and the migration refuses to write one ([cyber-agentkit#737](https://github.com/cyber-uni/cyber-agentkit/issues/737)).
- R282 (directed, the Council, cyber-sdd#289 Q66 O183, revised by the Council 2026-12-18, cyber-sdd#289 Q104 O263, cyber-sdd#289 Q110 O276, revised by the agent, cyber-sdd#289 round 9 J289, revised by the Council 2026-12-18, cyber-sdd#289 Q114 O288, revised by the agent, cyber-sdd#289 round 10 J301, revised by the Council 2026-12-18, cyber-sdd#289 Q116 O292, revised by the agent, cyber-sdd#289 round 12 J341, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 14 J353 J358, round 15 J361 J365; serves R199, R60; from UC*, G8, A4): A statement that no longer holds is removed from its spec, with its record entry as R292 says, and its ID is not reused (V3). No statement is kept as retired. The removal drops its ID from every `sdd.from` and `sdd.serves` that cites it, and each citing statement's record entry gets a paragraph naming the removed ID.
- R283 (directed, the Council, cyber-sdd#289 Q67 O185, revised by the Council 2026-12-18, cyber-sdd#289 Q115 O290, revised by the agent, cyber-sdd#289 round 11 J317, round 13 J343, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 14 J354 J355 J359, round 15 J362 J363, from cyber-sdd#289 Q120 O304, cyber-sdd#289 Q121 O307, cyber-sdd#289 Q126 O317, round 16 J372 J373; serves R199; from UC*, G8, A4): Every spec under `packages/cyber-sdd` is rewritten into the form in one pass, by a one-time migration
  ([`src/spec/migrate.spec.md`](../../src/spec/migrate.spec.md)), which maps each old line by that file's rules, and removes every list item marked retired, with or without an ID, as R282 says, with any lead-in or subsection heading the removal leaves with nothing under it; a section heading the spec's form requires stays. A use case takes the lowest weight (K2) among its stateful field bullets, and an extension with no state of its own takes its Extensions bullet's state. A state written inside a statement's text folds into that statement: its parenthesis goes to the statement's record entry and its sources to its `sdd.from`, and when that inline state is settled and the statement's is not, the line is listed for the Council. A line with no ID that holds more than one state opens with the lowest of them (K2), and the others fold into its record the same way; when one it drops is settled, the line is listed for the Council. While any line is listed, the migration writes nothing until the Council answers (cyber-sdd#289 Q116 O292). Afterwards the tools read only the new form, with no
  backward compatibility: a spec still in the old form fails the spec's validation (R299).
- R299 (induced, from `src/spec/statement.ts`, revised by the agent, cyber-sdd#289 round 11 J329, revised by the agent, cyber-sdd#289 round 12 J338; serves R283; from UC*, G8, A4): The validation of a spec that still holds a statement in the old form, such as one in a repository the migration did not run over (N9), names each such line and says it is in the old form, the form that wrote a statement's sources after its state inside the parenthesis (`- <ID> (<state>, <sources>) <text>`).
- R284 (directed, the Council, cyber-sdd#289 Q68 O188, cyber-sdd#289 Q63 O176, revised by the agent, cyber-sdd#289 round 13 J351; serves R199; from UC*, G8, A4): Each spec
  file that holds a statement is opted in with `<!-- ail 1.0 -->` before its first heading.
- R285 (directed, the Council, cyber-sdd#289 Q69 O192; serves R199, R195; from UC*, G8, A4): A realization's edge lines (`R<n>-E<m>`) take the same form as statements: the line carries the ID, the state,
  and the edge, and an annotation under it carries the sources.
- R286 (directed, the Council, cyber-sdd#289 Q70 O195; serves R199; from UC*, G8, A4): Links that point up at what a statement exists for go to `sdd.serves`: a criterion's `serves R...`; the bare `A` ID a goal cites; and the bare `G` and `A` IDs a use case's field bullets and extension statements cite
  (`Trigger (approved, G1)`, `UC1.2` citing `G7`). An explicit `from X` is always `sdd.from`, which holds origins only, where the statement came from. The bold
  `- **serves:** parent#R6` bullets of functional specs are not statements and stay as they are.
- R287 (directed, the Council, cyber-sdd#289 Q71 P24, cyber-sdd#289 Q72 O197, revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the Council 2026-12-17, cyber-sdd#289 Q96 O243, revised by the Council 2026-12-17, cyber-sdd#289 Q99 O252, revised by the agent, cyber-sdd#289 round 8 J272, revised by the Council 2026-12-18, cyber-sdd#289 Q102 O258, cyber-sdd#289 Q103 O261, cyber-sdd#289 Q109 O273, cyber-sdd#289 Q110 O276, cyber-sdd#289 Q113 O285, cyber-sdd#289 Q114 O288, revised by the agent, cyber-sdd#289 round 10 J294 J300, revised by the Council 2026-12-18, cyber-sdd#289 Q116 O292, revised by the agent, cyber-sdd#289 round 11 J327, revised by the agent, cyber-sdd#289 round 12 J333 J335, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 15 J364, round 16 J374; serves R280; from UC*, G8, A4): `sdd.from` holds only the origins a statement cites, where its words came from: decisions and findings, the IDs of statements and other spec items, commits, files, issues or pull requests, URLs, and `Council <date>`, including the decisions that revised or confirmed the statement. Quotes, other dates, history, and free phrases are not in the annotation: they are in the statement's record entry (R292), which holds the whole old parenthesis. That a statement replaces or revises another is history, in its record entry, and the ID of the statement it replaces or revises is not an item of its `sdd.from`; how the migration reads each old source is [`src/spec/migrate.spec.md`](../../src/spec/migrate.spec.md)'s.
- R295 (directed, the Council 2026-12-18, cyber-sdd#289 Q113 O285, revised by the agent, cyber-sdd#289 round 9 J280, revised by the agent, cyber-sdd#289 round 10 J298, revised by the agent, cyber-sdd#289 round 11 J313, revised by the agent, cyber-sdd#289 round 12 J332 J339, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313, revised by the agent, cyber-sdd#289 round 16 J376; serves R287, R3; from UC*, G8, A4): Every item of `sdd.from` and of `sdd.serves` resolves to what it names: a `UC`, `G`, `K`, `A`, `N`, `R`, `E`, or `W` ID to an item of the spec, its parent, or its children; such an ID qualified by a spec or a file to an item there; a range when both its ends resolve, and a wildcard such as `UC*` as V5 expands it; a path to a file that exists. A `Q`, `O`, `P`, `D`, `F`, or `J` ID is a decision or a finding, and it, a commit, an issue or pull request reference, a URL, and `Council <date>` are checked by their form, with nothing fetched, so a commit a squash merge leaves unreachable still resolves. An item that does not resolve fails the spec's validation on every write.
- R288 (directed, the Council, cyber-sdd#289 Q73 O202, revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 15 J364; serves R280; from UC*, G8, A4): A reason written after a colon inside the parenthesis of an assumed or induced statement in the old form goes to its own key, `sdd.why`, not
  to `sdd.from`, a `was:` trail aside, which is in the record entry only. How the migration finds the reason is [`src/spec/migrate.spec.md`](../../src/spec/migrate.spec.md)'s. On any other state, the text after a colon, and any `was:` trail, is in the record entry only.
- R291 (directed, the Council, cyber-sdd#289 Q84 O210, revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the agent, cyber-sdd#289 round 5 J248, revised by the agent, cyber-sdd#289 round 6 J265, revised by the agent, cyber-sdd#289 round 10 J301, revised by the agent, cyber-sdd#289 round 11 J325 J326, revised by the agent, cyber-sdd#289 round 12 J333, confirmed by the Council 2026-12-18, cyber-sdd#289 Q124 O313, revised by the agent, cyber-sdd#289 round 13 J345, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 16 J370; serves R199, R252; from UC*, G8, A4): C4, V7: a statement that names the annotation syntax or a `sdd.*` key, the line form `- <ID> (<state>) <text>` and its states, the use-case heading form `### UC<n> (<state>) — <title> (<actor IDs>)`, the forms of a line with a state and no ID (`- <field> (<state>) <text>`, `(<state>) <text>`, and its annotation after its last line), the file names of the record, its `##` heading per ID and its `## Section: <title>` heading, the `Record before` opener (R199, R279, R292), the `Council <date>` item (R287), or the `<!-- ail 1.0 -->` opt-in line (R284), is not failed under C4 or V7.
- R292 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the agent, cyber-sdd#289 round 5 J249, revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 14 J355, revised by the agent, cyber-sdd#289 round 16 J371; serves R199, R3; from UC*, G8, A4): A statement's history, the Council's quoted words, and its evidence are in a record file beside its spec, one `##` heading per statement ID: `changes.md` beside a `README.md`, holding the entries of `README.md` and `realization.md` alike, and
  `<name>.changes.md` beside `<name>.spec.md`, as `<name>.verdicts.md` sits beside it. A use case's field bullets are under the heading `## UC<n>` of their use case, which holds one `Record before <date>: …` line per migrated field bullet, each naming its field (Trigger, Inputs, …). Any other line with a state and no ID, such as an outcome line or a prose paragraph (R199), is under a heading `## Section: <the title of the nearest heading above it>`, which no statement ID or `UC<n>` heading can share, with one such line per migrated line. There is no link key. The record holds no criteria. An entry opens with `Record before <date>: <the old parenthesis, whole>` for a migrated statement, or with the statement's placement, its source and the quote or evidence, for a statement written later, then one paragraph per later change, naming its source, the quote or evidence, and what
  changed ([an example](https://github.com/cyber-uni/cyber-agentkit/pull/735)). A statement with no entry, an entry whose heading names neither a statement nor a section of the spec, and a heading that appears twice in one record file each fail the spec's validation. A statement moved to another spec takes its entry with it. A statement removed loses its entry in the same change (cyber-sdd#289 Q94 O239, cyber-sdd#289 Q125 O315): git keeps both.
- R293 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the agent, cyber-sdd#289 round 5 J243 J245 J246, revised by the agent, cyber-sdd#289 round 7 J268, revised by the agent, cyber-sdd#289 round 8 J275, revised by the Council 2026-12-18, cyber-sdd#289 Q117 O303; serves R292, R56; from UC*, G8, A4): Each controller writes a record entry for every statement it adds and a paragraph for every revision it makes to one it writes: the spec controller for the design spec's statements, in a Write and in a Reconcile, and `code-controller` for the functional specs' statements and the realization's edges. Each also records the Council's hand additions and changes to the statements it holds: it opens the entry of each statement the Council added and adds a paragraph for each one the Council changed, citing the edit. This holds for a use case and its stateful field bullets too: the use case opens its `## UC<n>` entry; a bullet added to it adds a placement paragraph under that entry, a revision of a bullet adds a paragraph under it, and removing a stateful field bullet adds a paragraph naming the removed field. A controller that removes a statement removes its entry in the same change (R292), also when the Council's hand edit removed the statement. It likewise removes a use case's `## UC<n>` entry in the same change when the use case is removed, also when the Council's hand edit removed it. The entry of a revision of an unsettled statement from evidence holds the evidence, with its location in `sdd.from`.
- R294 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, revised by the Council 2026-12-18, cyber-sdd#289 Q109 O273, cyber-sdd#289 Q116 O292; serves R199; from UC*, G8, A4): A decision ID that a controller's Write or Reconcile cites in `sdd.from` (R293) is qualified by where it was recorded when known, such as `cyber-sdd#289 Q65 O189`.

#### Verdicts and the gate

- R13 (approved, from UC1.8, G6): A change is charged only with the failures it caused: a criterion that was already failing is
  reported apart from the change's own failures and does not block its gate (implement UC1.8). How a failure that was already there is
  found is in the implementation controller's functional spec.
- R58 (induced, from UC*, K9): every gate of a child reads each verdict by K9's rule for a verdict whose inputs changed after its commit, and by no looser rule.
- R65 (directed, P26, confirmed by the Council, Q77, 2026-11-30; its design-criterion clause from the Council's decisions P28 and O72, 2026-11-30, and O157 and O158, 2026-12-03; revised by the Council 2026-12-13, plan P2, confirmed by the Council 2026-12-13, O8; from UC*, G6, K9): Only the test runner decides whether a criterion is met, by running a test or an eval, except where the Council marks
  it `known-issue` (R173) or `declined` (R177). A judge
  model's verdict on an eval counts as the runner's verdict when the judge did not write the work and the verdict is
  recorded (R99, R111), and R68's reproducing-run requirement applies. A functional criterion is a test or an eval case (R167)
  and holds when it passes; a design criterion passes its gate as R112 says, from its roll-up over its
  realization alone (R190, R192); a criterion with nothing beneath it is
  unevaluated. A judge's grade of a piece against its builder and architect bar (R246) is not a criterion's verdict: it
  is a further verdict the implementation gate reads (R253).
- R68 (directed, from UC*, G6, K9): A failing criterion that an eval checks counts as failing only with a reproducing run attached. A
  failing deterministic test is its own evidence, unless the test is flaky (its verdict changes on an unchanged
  state); then it counts only when a rerun reproduces it.
- R69 (directed, revised by the Council, F18, 2026-11-30; from UC*, G6, K9): Each verdict a gate uses is decided by a test runner, or by
  a judge model that did not write the work, or is a mark only the Council sets, `known-issue` (R173) or `declined`
  (R177).
- R112 (directed, F18; revised by the Council, P28 and O72, 2026-11-30, and O157 and O158, 2026-12-03, and by the Council 2026-12-13, plan P2, confirmed by the Council 2026-12-13, O8; revised by an agent from the Council's decision 2026-12-14, Q19 O50, to fix J123; serves K9; from UC*, G6, K9): The gates by rung: the gate of the
  functional spec is decided by the test runner's verdicts over the code and by the judge's verdict on each changed
  piece (R246, R253). A touched design criterion passes the gate of
  the design spec when its roll-up over its realization (R190, R192) is a verdict that passes a gate (K9). Nothing else decides a design criterion's verdict (directed, O72): there is no separate
  per-design-criterion acceptance check. A design outcome that needs a black-box test is written by `code-controller` as an
  integration test on an edge of the realization (R190). A design criterion with no collaboration graph in the
  realization is unevaluated and is listed as untraced.
- R172 (directed, the Council 2026-12-01, Q92: "add a specific `flaky` state for it so that we can identify them. If we run them specifically n times and it keep passing, we can mark it out of the `flaky` state"; and Q105, Q106; from UC1.8, G6, R203): A criterion whose check gives different results on an unchanged state is `flaky`. A `flaky` criterion does not
  pass a gate. It leaves `flaky` only when its check, run on its own the configured number of times in a row, passes
  every time; any failure keeps it `flaky`. That number is the `flakyReruns` setting (R175), which has a fixed default; its value is the config piece's functional spec's. The reruns
  happen at the gate, for each criterion whose standing row reads `flaky` (directed, Q112), and `flakyReruns` is a
  whole number of at least 1 (directed, Q113).
- R173 (directed, the Council 2026-12-01, Q98: "even if the gate failed, the Council may override that and push forward ... allow other parts to fail as `known-issue`, so that they can keep the work focused on one thing. When resume working on that feature, agent should show these issues so the Council can pick them up"; and Q107; serves K9, R13): Only the Council marks a failing criterion `known-issue`, with its reason, to keep a change focused on one
  part of a feature. A `known-issue` passes the gate. Resuming work on the feature lists each of its known issues for
  the Council to pick up. It does not replace `declined`: a known issue is to be done later, a declined criterion
  never.
- R174 (directed, the Council 2026-12-01, Q98; revised by the Council 2026-12-14, D12 O82; serves R112, R173): A design
  criterion's roll-up is the worst verdict among the verdicts over its realization (R190), in this order from worst:
  `strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds`. The verdicts that pass
  the gate rank by what still needs attention.
- R176 (directed, the Council 2026-12-01, Q93 O86; serves R13; from UC1.8, G6): A base verdict that reads as unevaluated because a
  later commit changed its inputs counts as no base verdict. With no base verdict, a failure was already there when the
  change touched none of the criterion's inputs, and is charged to the change when it touched any of them.
- R177 (directed, the Council 2026-12-01, Q95; serves R173): A criterion the Council declined stays `declined` when its
  check runs again; the run's verdict is recorded beside it, and only the Council lifts the decline, until the criterion's statement is
  reworded (R215).
- R178 (directed, the Council 2026-12-01, Q94; serves R167, R196): A functional verdict row names the test or eval case
  it records; the edges it covers are read from the case.
- R181 (directed, the Council 2026-12-01, Q109; serves R174, R173): When a design criterion's failing realization verdicts
  are both `known-failing` and `known-issue`, it rolls up to `known-issue`, so it is still listed on resume.
- R182 (directed, the Council 2026-12-01, Q110; serves R173): A `known-issue` criterion whose check passes again
  becomes `holds`, and its row notes the known issue it cleared.
- R183 (directed, the Council 2026-12-01, Q111: "generally yes, and when the Council invoke the controller skill (spec, implement) directly, no workflow is involved and the controller just write"; revised by the Council 2026-12-08, Q180 O217, R216; serves R173, R229): The Council's
  `known-issue` mark is written by the controller that owns the verdict record: `code-controller` for a functional row,
  `spec-controller` for a design row. Within the workflow, the workflow takes the Council's mark and sends it to that controller.
- R184 (directed, the Council 2026-12-01, P36: "yes, and the skill should be develop with /cyber-agentkit:skill"; revised by the Council, Q134 O133, 2026-12-03; serves R167, R70, R194): These verdict rules need no judgment, so each gives the same answer on every run over the same input and is tested, as R194 says, and none is left to an agent's reading of instructions: the roll-up order (R174, R181),
  which verdicts pass a gate (K9), staleness of a row (R196, R176), whether a failure is already there at the base
  (R13), leaving `flaky` (R172), a `declined` that stands (R177), a known issue that clears (R182), and the config
  precedence (R175). The skills apply that tested rule instead of working it out; where the rule is carried out and how a skill
  reaches it are the realization's (R190). An agent keeps only the
  judgment: which criteria a change touches, and placing the Council's marks. The skills that call it are built with
  the `sdd.builder.agent.skill` setting (R128, R240), `cyber-agentkit:skill`.
- R196 (directed, agent choice accepted, Q135 D11; serves R58; from UC*, G6, K9): Each verdict row records what its inputs were when it
  was written, so that once any of them has changed the row is read as stale, never as passing, except as R215 says,
  and is recomputed; how the inputs are recorded is [`src/verdicts/hash.spec.md`](../../src/verdicts/hash.spec.md)'s. [Evidence](../../../../.research/deterministic-extraction/evidence.md), F2.
- R197 (directed, agent choice accepted, Q135 D12; serves R13; from UC1.8, G6): "Base" has three names, one for each of three
  commits: the change base is the last commit the work shares with trunk; the spec revision is the commit at which the spec
  last changed; the checkpoint commit is the commit a saved checkpoint records. A statement says which it means.
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F3.
- R198 (directed, agent choice accepted, Q135 D13; serves R196; from UC*, G6, K9): A commit that revises a spec records in itself
  which spec and which statements it revised, in a form a script reads without judgment; the form is the one the
  evidence names. [Evidence](../../../../.research/deterministic-extraction/evidence.md), F4.
- R201 (directed, agent choice accepted, Q135 D16; serves R184; from UC*, G6, K9): A verdict rule or command
  gives the same result for the same input whichever skill calls it.
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F10.
- R202 (directed, agent choice accepted, Q135 D17; serves R184, R201; from UC*, G6, K9): Each
  controller, `spec-controller` included, runs the verdict rules and commands it calls, the ones that record verdicts among them, itself,
  without calling another skill or controller; how they ship with it is
  [`skills/skills.spec.md`](../../skills/skills.spec.md) R11. [Evidence](../../../../.research/deterministic-extraction/evidence.md), F11.
- R203 (directed, the Council 2026-12-03, Q154 O168; serves R13, R172, R176; from UC1.8, G6): A `flaky` base verdict is not already
  failing. The reruns R172 sets decide, run on the change's state at the gate: a criterion that fails on every rerun is
  charged to the change, and one whose reruns both pass and fail stays `flaky`, which does not pass the gate (R172).
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F9.
- R210 (directed, the Council 2026-12-03, Q157 O175; serves R13, R176, R203): A `known-issue` or `declined` base
  verdict counts as already failing, since the Council already accepted that failure. `flaky` is the exception (R203).
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F9.
- R215 (directed, the Council 2026-12-08, Q168 O190; serves R173, R177, R196): A `declined` or `known-issue` row stands, that is, is
  not made stale, until its criterion's own statement changes; a `known-issue` row also ends when its check passes
  again (R182). A change to the criterion's code, to its check (a test or an eval), or to
  any other input does not stale it, so R58 and R196 do not read such a row as `unevaluated` for those. When the
  criterion's statement is reworded, the row no longer stands: the decline or the mark is no longer in force, and the
  workflow sends the criterion back to the Council to be asked again.
- R229 (directed, the Council 2026-12-09, Q217 O317; from UC*, G6, K9): A verdict record is a record of a check, not a statement of the
  spec set. `implement-workflow` sends each design criterion's verdict to `spec-controller`'s Write, which records it in the design spec's
  `verdicts.md`; this is not a write of `implement-workflow`'s inputs.

#### Realization and functional specs

- R113 (directed, P28 and P33; revised by the Council, O157 and O158, 2026-12-03; serves R112): Design criteria and
  functional criteria relate n-to-n, because code organization follows the architecture (layers, redux, a single
  component), so no piece's functional spec owns a design criterion. The link is the feature's realization (R190),
  the feature-level functional spec, held by `code-controller`, not a `mapping.md` kept by the workflow. The mapping
  view is generated from the citations in the pieces' functional specs (R191). The roll-up reads the realization, not the functional criteria's citations alone.
- R167 (directed, the Council 2026-11-30, Q86: "The criteria IS evals for skills, and the criteria IS vitest tests for TS/JS code (or jest or bun test or storybook stories), and the criteria IS pytest tests for python code"; revised by the Council, O157 and O158, 2026-12-03; serves R112, R113): The functional spec is not shaped like the design spec. Its criteria are its tests: for an agent skill,
  its eval cases; for code, the tests the project's own test runner runs for that code, whatever the language. A functional criterion's verdict is its test's verdict, and the realization's edges reach those tests through
  the pieces' specs (R190).
- R168 (directed, the Council 2026-11-30, P34: "the graph is very important to reduce the chance of ambiguous tests that flip-flop"; serves R167): A piece's functional spec, which the Builder writes (R189), holds its intent, its use cases, and a
  decision graph drawn from the design criteria and use cases before any test exists. Its tests are
  derived from the graph's edges, one per pair of path class and edge, where a path class is the paths into an edge
  that give it the same outcome. A decision table takes the
  graph's place when the behavior is a combination of conditions, and a state list when the behavior is a set of
  states and the moves between them. For a decision table the coverage unit is a row, and for a state list a move
  between two states; a test cites that unit as R169 says, and "edge" in R169, R190, and R254 reads as that unit
  (induced, from [`src/edges/uncovered-edges.spec.md`](../../src/edges/uncovered-edges.spec.md) E2). The design spec
  keeps its own graph.
- R169 (directed, the Council 2026-11-30, O81; serves R168): Each test or eval case names the graph edge it covers,
  and the functional spec the edge belongs to where its place does not already name it, in the one form the edge
  check's functional spec ([`src/edges/uncovered-edges.spec.md`](../../src/edges/uncovered-edges.spec.md)) gives. The
  edge check reads coverage from that name alone, without judgment and without running the test. The spec carries no
  table that links edges to tests; a check lists each edge that no test covers.
- R170 (directed, the Council 2026-11-30, O82; serves R168, R196): A spec's decision graph is a section of the spec
  file, at both rungs, so an edit to the graph makes the verdicts derived from it stale (R196). There is no separate
  `graph.md`. Decisions that one run makes and none of which branches on another's outcome get one flowchart each, so
  every edge stays a branch ([decision graph reference](../../skills/spec-controller/references/decision-graph.md)).
- R171 (directed, the Council 2026-11-30, O84; from UC*, G6): A spec carries only the diagrams its tests are derived from. A diagram
  that explains, such as a sequence, architecture, or data-flow diagram, goes to the documentation: the website for
  the product, the README for how the code is built. A design spec may keep one that helps the Council judge it.
- R189 (directed, the Council 2026-12-03, Q140, confirmed; serves R105, R190; from UC*, G6, K9): The roles around the realization are
  these. `code-controller`'s Architect splits the implementation into pieces and writes `realization.md`. Its Builder writes
  each piece's spec, its code, its tests, and the edge citations. The Oracle, at the workflow, judges once that a
  collaboration carries out all of its design criterion, when the realization is written or changed. The workflow
  routes, and never reads `realization.md`.
- R190 (directed, the Council 2026-12-03, O157 and O158; revises R112, R113, R118, R167; serves R112, K13; from UC*, G6, K9): Each
  feature gets a realization, the feature-level functional spec, in a file named `realization.md` that sits with the
  feature's design spec.
  `code-controller` holds it, and its Architect writes it, since the Architect splits the implementation into pieces (R189) and so owns the
  relations between them.
  For each design criterion it holds a collaboration graph over pieces. Each
  edge cites the intent part of a piece's functional spec (R168) or carries an integration test. It replaces `mapping.md`, and the black-box tests
  R112 named move into it. Every feature has a `realization.md` (revised by the Council 2026-12-14, Q20 O52). Evidence for the name:
  [`.research/use-case-realization/conclusion.md`](../../../../.research/use-case-realization/conclusion.md), and the
  name's rationale is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md).
- R191 (directed, the Council 2026-12-03, Q138; serves R190, R113, R168; from UC2, UC3, G6, K9): A design criterion links to the intent parts
  of the pieces' functional specs that serve it by a citation that lives in each such piece's functional spec, beside
  the intent part it links, names the criterion by its citation ID (R195), and is read without judgment; its form is [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md)'s (E18). Inside a
  piece's functional spec the chain is intent, use cases, decision graph, edges, tests (R168). The mapping view is generated
  from the citations, the same on every run. A citation proves a relation, never completeness: each judged link (a criterion to an
  intent, a graph to an intent) is judged once, and the judgment stands until one of its inputs changes (R196). Edge coverage
  and test verdicts are decided without judgment, the same on every run over the same input.
- R192 (directed, the Council 2026-12-03, Q137 O136, and its idea of 2026-12-02: "the impl controller only need to run a filtered list of check/test"; replaces R186; serves R112, K13, R184; from UC2, UC3, G6, K9): The asked rung answers. For design criteria
  the workflow forwards to `code-controller` a reference that names the feature and the design criteria asked for,
  in the form `code-controller`'s functional spec gives. `code-controller` reads the realization itself,
  runs only the tests the realization ties to the criteria asked for, chosen without judgment so that the same Ask
  runs the same tests every time, and returns one verdict per design criterion, with the edge and test verdicts as
  evidence; `spec-controller` records it. Code-first, the workflow asks `code-controller` which design criteria a change touches, and
  the answer names each design criterion whose realization stands on a file the change touched, the same answer every
  time for the same change. How the tests and the criteria are found is `code-controller`'s functional spec's (E66,
  E77). Controllers never talk to each other. The design gate is decided from these verdicts without judgment, the
  same for every caller (R184).
- R193 (directed, the Council 2026-12-03, Q151 O162; serves R190, R189; from UC*, G6, K9): `spec-controller` never writes a file named
  `realization.md`. A file is recognized as one by its name alone; no front-matter field marks it.
- R194 (directed, the Council 2026-12-03, Q134 O133; serves R184, R190; from UC*, G6, K9): Which rules need no judgment is a split decision
  of `code-controller`'s Architect. A rule that needs no judgment gives the same answer on every run over the same
  input, the project's own test runner tests it, and the realization cites where it is carried out; how such a rule is
  split out is [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md)'s (Split). `cyber-agentkit` keeps the craft of writing the script; the
  finding of its `skill` check SHP-3 (a step that applies fixed rules to data is a script, not prose, quoted in
  [evidence.md](../../../../.research/deterministic-extraction/evidence.md) E07) returns through `code-controller`'s
  [Reconcile](../../skills/code-controller/code-controller.spec.md#reconcile) as a split change. Evidence:
  [`.research/deterministic-extraction/conclusion.md`](../../../../.research/deterministic-extraction/conclusion.md).
- R195 (directed, agent choice accepted, Q135 D10; serves R192; from UC*, G6, K9): The key that joins a design criterion to its
  realization, its citations, and its verdicts is the citation ID: stable, unique to one criterion of one spec, and
  never free text. Its form is [`src/realization/select.spec.md`](../../src/realization/select.spec.md)'s (E1).
  [Evidence](../../../../.research/deterministic-extraction/evidence.md), F1.
- R208 (directed, the Council 2026-12-03, Q155 O171; revised by the Council, Q160 O178, 2026-12-04; replaces R185; serves R189, R191, R192):
  The Oracle's once-per-collaboration judgment (R189), which stands until one of its inputs changes (R191, R196), is the coverage mark.
  When it finds a collaboration thin, unable to carry out its design criterion, `code-controller` returns that criterion as
  `unevaluated` whatever its test verdicts are. The mark clears when the collaboration is revised and the Oracle no
  longer finds it thin; a mark that has gone stale (R212) still holds its criterion `unevaluated` until the Oracle
  judges the collaboration again. The Oracle still writes no verdict (R116). Where the mark lives, and how it reaches
  `code-controller`, is R212.
- R209 (directed, the Council 2026-12-03, Q156 O173; replaces R118; serves K2, R190): The edges of a realization are
  induced, since the Architect reads them off how the code is split. A newer induction overrides one; an edge the
  Council approves or directs is settled.
- R212 (directed, the Council 2026-12-04, Q160 O178; revises R208; serves R189, R191, R192, R196): The Oracle's thin
  finding, the coverage mark of R208, is recorded by `spec-controller` as a row in the design spec's `verdicts.md`, the record
  where `spec-controller` records design verdicts. When the workflow asks `code-controller` for design criterion verdicts, it sends the
  mark with the Ask: the Ask names the design criteria asked for and which of them the mark finds thin, and
  `code-controller` returns each as R208 says. The
  row is stale once the realization or the criterion changes (R196).
- R214 (directed, the Council 2026-12-08, Q169 O191, amends O79; serves R167, R169): A test the project's own test runner runs covers a functional
  spec's edge when the test decides exactly what the edge says, as when a script subcommand fully decides it, and names
  the edge as R169 says. The Builder that writes the test attests by that name that the test decides the edge; the
  judge that grades the piece (R246) grades whether it does, and the edge check does not. An eval case
  stays the coverage for an edge that needs a model's behavior.
- R254 (directed, the Council 2026-12-13, F4b: "check:edges ok, fix it"; revised by the Council 2026-12-14, D7, D8; revised by the Council 2026-12-14, Q32 O79; revised by the Council 2026-12-18, cyber-sdd#289 Q125 O315, revised by the agent, cyber-sdd#289 round 14 J357; from UC*, G6, A1; serves R112, R190, R195): In any
  repository that uses SDD, each criterion under the Criteria of each design spec either has a
  collaboration graph in that spec's realization, keyed by its citation ID (R195), or is named in that realization's
  list of untraced criteria. That list is a list of criterion IDs the check reads, not prose. No collaboration graph or
  untraced entry names an ID that is not a criterion under that design spec's Criteria, and every realization section for a criterion holds an edge.
  `code-controller`'s Write checks this before it returns and fixes what fails, and a
  repository's verify that runs the check fails on it. The form of the realization's sections and of the list is the check's functional spec's.

#### Judges and the Oracle

- R105 (approved, Q74; revised by the Council, P27 and P33, 2026-11-30; "the workflow" read by R230; from UC*, G6, G13): The Oracle sits at the workflow level and reviews
  every feature the change touched, across the spec set and the implementation set, against what the product is for;
  the Architect stays per rung, and checks the structure within one set against the architecture. What either finds
  wrong is reconciled: the Oracle's findings by the workflow (R116), the Architect's by its controller. They keep to the change's scope: it is charged only with what it caused (R13), and a wider improvement they
  see is proposed apart from the change. The Oracle never writes a verdict (R116). At the implementation rung the Architect also plans how the
  code is split (directed, P33): see R189, R190, and the implementation controller's functional spec.
- R116 (directed, P27; serves R105): The Oracle never writes a verdict. Its findings go back through the workflow as
  reconcile work, or to the Council when a settled statement is involved (R53).
- R117 (directed, P29; revised by the Council 2026-12-08, Q186 O231; serves R105): The Oracle's instructions are the reference `sdd.oracle`, which the
  workflow loads and a repository or user may add to.
- R230 (directed, the Council 2026-12-09, Q218; from UC*, G6): A workflow runs only the actors a criterion places at it: `implement-workflow` runs
  the Oracle that R105 places at the workflow, and a workflow at which no criterion places an Oracle runs none.
- R245 (approved, the Council 2026-12-13, plan P1: "One bar, two readers, per reference"; serves K17, R239; ADR-0038; from UC14): Each lens reference states one bar twice: how the producer (K15) builds forward against it, and how the judge (K16) grades backward against it. The builder references (R239), `sdd.architect`, and `sdd.oracle` each carry both halves. The default of `sdd.builder.agent.skill` shows it: its build half is the `skill` skill's create and update, which end only when its check reports no failure, warnings included; its grade half is that check, run by the judge. A repository's or user's copy of a lens reference, whether it adds to the default (R117) or replaces it, changes both halves together, so the producer and the judge read one bar.
- R246 (approved, the Council 2026-12-13, plan P2; serves K9, R112, R245; ADR-0038: "each gate judged by a cold subagent ... three lenses"; revises R65, R112; from UC14): At the implementation gate, a judge (K16) grades each changed piece against its builder and architect bar (K17). Its finding blocks the gate as K9 says. The fresh review that Reconcile asks for on the implementation set is this judge: a piece has one cold reader, not two.
- R247 (approved, the Council 2026-12-13, plan P3; the Council 2026-12-13, Q212 O6: "Findings only — the spec judge returns findings, not a verdict; R116 stands unchanged"; Q214 O11: "Gate readiness on it"; revised by the Council 2026-12-14, Q27 O77; serves K16, R245, K14; ADR-0038; from UC14): A spec's review, and the validate checks that the script leaves to a reader, are graded by a judge (K16), loading the oracle lens (K17) and the spec-quality criteria, C1 to C10 of `spec-controller`'s [criteria reference](../../skills/spec-controller/references/criteria.md) and the validate checks V7, V8, and V12. The judge returns findings, not a verdict (Q212 O6), as the Oracle, whose lens it loads, does (R116). Its pass counts toward the spec's readiness as K14 says. How readiness ends when judge rounds stop converging is settled in [cyber-sdd#280](https://github.com/cyberuni/cyber-sdd/issues/280).
- R248 (approved, the Council 2026-12-13, plan P4: "Oracle is always cold"; serves R105, R230; from UC14): The Oracle reviews as a judge (K16) does: it is never the session that wrote the work it reviews. It differs from a judge in what it reads: the whole change at the workflow, against what the product is for (R105), where a judge grades one spec or one piece against that work's bar (R246, R247), so a piece still has one cold reader of its bar. The workflow reconciles the Oracle's findings, and the Oracle writes no verdict (R116), so its findings never block the gate themselves. A thin finding blocks only because `code-controller` then returns its criterion `unevaluated` (R208).
- R278 (directed, the Council 2026-12-14, Q27 O77; serves K16, R246, R247; from UC14, G13): A judge (K16) always runs on a subagent, never in the session that wrote the work. Where no subagent can be started, no judged pass is recorded and the Council is told.
- R249 (approved, the Council 2026-12-13, plan P5; serves R246, R247; ADR-0016; from UC14): By default a judge runs on a different model from the producer's, as v1's ADR-0016 set. Each judge records its model with what it returns, its findings or its verdict, as R65 requires of an eval's judge.
- R250 (approved, the Council 2026-12-13, plan P6; serves R246; follows v1: "encode the decision in the spec"; from UC14): The Council accepts a departure from a check that is not a criterion by a directed statement in the piece's functional spec, naming the check ID and the reason, such as "SHP-3: the v1-source choice stays in prose". The judge reads the functional spec as part of its bar, so it does not fail the accepted departure. The statement stands until the Council changes it. It is not a `known-issue` mark (R173), which belongs to a criterion's row.
- R251 (approved, the Council 2026-12-13, plan P7; serves R246, R54, R258; from UC14): When a judge fails a piece, the producer remediates by four rules: it substantiates each finding or marks it `contested` (R274); it names the rule and sweeps for other instances of it; it re-derives the fix from the rule; and it stops on a regression (R274). A finding still failing at R258's cap goes to the Council as R258 says.
- R274 (assumed, from R251, R258, `skills/code-controller/references/judge.md`; from UC14.2, G13): A finding the producer marks `contested` goes to the Council with the producer's evidence, and it still blocks the gate until the Council rules on it. A regression is a check that passed in the prior round and fails after the fix; when the producer stops on one, the finding goes to the Council with the failing lines, as R258 says.
- R252 (assumed, from R250 by analogy, plan P6; from UC14): R250's acceptance applies to a check the spec judge grades, written in the design spec instead of a functional spec, and the spec judge reads it as part of its bar. It is assumed.
- R253 (induced, from R69, R246, R249, UC14): The impl-judge's grade of a piece is a verdict (R69), not findings alone: a row that passes or fails the piece, given by a judge (K16) and recorded with its model (R249). It is recorded in the piece's own verdict record and keyed to the piece, not to a criterion ID, since verdict rows of the design spec are keyed to criterion IDs; the key's form is `code-controller`'s functional spec's. The spec judge's output stays findings, not a verdict (R247).
- R256 (directed, the Council 2026-12-13, Q8 O15: "Record one directed departure from C4/V7 under R252: the root design spec of a plugin names its skills, settings, references and files, because repositories type these names to call, customize or find its work"; serves R252, R250): C4, V7: the root design spec of a plugin names its skills, settings, references and files, because repositories type these names to call, customize or find its work. The departure covers the plugin's skills and their steps, such as `spec-controller`'s Write and `code-controller`'s Architect; its settings, such as `flakyReruns`, `sdd.controllers`, and `sdd.delegation`; its references and their defaults, `sdd.builder.<set>[.<variant>]`, `sdd.oracle`, and `sdd.architect`; and its artifact files, `realization.md` and `verdicts.md`. The spec judge does not fail these names under C4 or V7.

#### Entry point and workflows

- R70 (directed, revised by the Council 2026-12-08, Q176 O209, R216; from UC*, G1, G2, G3): A controller returns the same reply whether the workflow calls it
  in-session or on a subagent (R243).
- R216 (directed, the Council 2026-12-08, Q176 O209 and P42; revised by the Council 2026-12-08, Q181 O219; revised by the Council 2026-12-09, Q221 O332; revises R70; serves R105): Of the
  skills that carry a change to a feature, the entry point, the workflows, and the controllers, only the entry point takes input from the Council. The workflows and the controllers are called by name only and are not
  user-invocable: each one's description matches no request, and none is in the Council's command list. How a skill's
  front matter does this is the skills' functional spec's. The Council's words, where design and functional criteria, intent, and
  fixes are rarely told apart, are sorted in one place, the entry point, before any controller or workflow is called. A
  controller has no mode of its own that acts as the workflow for its set.
- R221 (directed, the Council 2026-12-08, Q190, F95; revises R217; refined by R227, R231; revised by the Council 2026-12-09, Q225 O340; from UC*, G11): The plugin's main entry point is `/sdd:sdd`. A skill
  named after its plugin is that plugin's main entry point. It takes a request (a prompt) or a direct edit to any set.
  A direct edit goes to the set's controller, which checks it within the set. A lookup over the declarations, not a
  judgment, picks up every workflow that reads a set the request or edit touches. A touched input set is placed by its
  own controller (R228); only a set beyond a workflow's input sets, which it cannot write, is routed to the workflow
  that owns it, or raised as an obligation (R257) where none does. A workflow is not reached by the
  Council: it is a skill called by name only (R216), and what the lookup reads is its declaration of the sets it reads
  and the sets it owns, kept with the skill, not a description; the declaration's form is the skills' functional
  spec's. So the skills that carry a change to a feature have one entry point, `/sdd:sdd`, as R216 says.
- R222 (directed, the Council 2026-12-08, Q204 O297, Q206 O300, Q207 O302; amended by R228, R241; revised by the Council 2026-12-14, Q16, Q21 O54; serves R221; from UC2, UC3, UC9, G2, G3): Workflows are narrow: one
  workflow per input set and owned group of sets (R224). A workflow that carries one policy over a chain of sets exists only where the Council
  directs one (ADR-0039). They are:

  | Workflow | Reads | Owns |
  | --- | --- | --- |
  | `implement-workflow` | `{spec}` | `{code, agent}` |
  | Spec from PRD, unbuilt ([cyber-sdd#248](https://github.com/cyberuni/cyber-sdd/issues/248)) | `{PRD}` | `{spec}` |
  | Spec from Mockups, unbuilt ([cyber-sdd#249](https://github.com/cyberuni/cyber-sdd/issues/249)) | `{mockups}` | `{spec}` |
  | Mockups from PRD, unbuilt ([cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250)) | `{PRD}` | `{mockups}`, once cyber-sdd#250 settles it (R225) |

  Mockups from PRD is built by [cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250), which settles
  whether it can write the mockups (R225). R221's routing treats an unbuilt workflow as owning no set, so a change
  routed to a set only an unbuilt workflow would own is raised as an obligation (R257) (induced, from R225).

  A workflow never writes its inputs, so `implement-workflow` cannot rewrite the spec to fit the code. A workflow writes a
  change into the sets it owns only when the sets it reads hold the criteria the change's intent implies; otherwise it
  writes nothing in its own sets and routes the change as below. Each controller induces the statements of its own set only. No
  workflow runs backward. A change that starts in the code reaches the spec by placement: `spec-controller` places the
  statements induced from it (R228). It reaches a set above the spec, the mockups or the PRD, by routing: the workflow
  that reads that set routes the change's root intent, the intent the Council stated for it, unchanged, to the
  workflow that owns the set, or raises it as an obligation (R257) where no workflow owns it. A workflow's strain
  policy is what it does with a change whose intent its input sets do not hold; `implement-workflow`'s is spec-first: a
  code change whose intent the spec does not hold waits until the spec holds it and is ready (R228, R231). Rationale:
  [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md).
- R223 (directed, the Council 2026-12-08, Q204 O297; revises R217, R219; amended by R241; from UC17.2, G16): The repository's verify fails when a skill or spec of the plugin
  addresses to a workflow an operation that a controller's spec declares for workflows to call; a controller's own
  declaration of its operations does not count. Verify decides this without running a skill,
  and the form of its line test is the check's functional spec's. The rule covers every workflow R222's table names
  (from G16, UC17).
- R227 (directed, the Council 2026-12-09, Q219 O321; refines R221; from UC*, G11): The entry point is not a router. It reads a
  request as prose, works out its intent, and finds the sets the intent touches by asking each set's controller; it
  never picks a path by a verb or a keyword in the request. Its arguments are `save`, `resume`, or a prompt: `save` and
  `resume` are the only words it routes by, each only when it is the whole argument, and they stop and continue work on
  a feature as the session spec says. Any other argument is a prompt.
  Create, update, deprecate, and delete are kinds of intent, not commands.
- R228 (directed, the Council 2026-12-09, Q215 O313; amends R222; from UC3, G3, G7): A change that starts in the code reaches the spec:
  the statements `code-controller` induces from it are placed in the spec by `spec-controller`, each as induced, and a
  conflict with a settled statement goes to the Council. `implement-workflow` writes no statement itself; the placement is
  `spec-controller`'s, so `implement-workflow` still never writes its inputs.
- R231 (directed, the Council 2026-12-09, Q220 O330; refines R221; revised by the Council 2026-12-09, Q230 O354; from UC9, UC2.4, G1): A change to a set is checked within that set before it affects
  any other rung: a change to the spec set by its readiness (K14), and a change to the implementation set by `code-controller`'s
  Reconcile and then the gate of the functional spec it touches (K9, K13). The set's check runs first, and only a change that passes it is picked up by the workflows that read the set,
  by R221's lookup. A change that fails the check stays in its set, and its findings go to the Council. So spec work
  on a new feature runs the spec's readiness check, and `implement-workflow` picks the spec up only once it is ready.
- R232 (directed, the Council 2026-12-09, Q224 O338; refines R231; serves R221; revised by the Council 2026-12-09, Q230 O354; revised by the Council 2026-12-14, Q23; from UC*, UC3, UC9, G1, G3): The changes that run their set's check (R231)
  before any workflow lookup are `spec-controller`'s Write for a new feature, an update, a repair after a missed need,
  a deprecation, or a deletion, and a direct edit of the code. No workflow reads `{code}`, so a direct edit of the code
  reaches a workflow only this way: it passes its check (R231), `code-controller` induces statements from it, and
  `spec-controller` places them in `{spec}` (R228); when that changes `{spec}`, the spec's readiness runs, and the
  lookup runs on `{spec}`. Build-along
  ([ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md)) may run at any point,
  before the spec is ready too: an agent builds one implementation or several, outside any workflow, to inform a
  decision the spec has not made, and what it shows goes to `spec-controller`'s Write. While the spec is not ready,
  no lookup, Reconcile, or gate runs on build-along code, and none of it is carried into a workflow. Once the spec is
  ready, the agent working on the change removes the code the spec does not hold, and the rest passes the
  direct-edit check (R231).
- R238 (directed, the Council 2026-12-09, Q230 O354; refines R231, R232; serves K14, R221; revised by the Council 2026-12-13, Q214 O11; from UC9, UC10, UC2.4, G7): What R231 and R232 check on a changed spec set before any workflow runs is spec readiness as K14 defines it, not the gate
  of K9 and R112. `spec-controller` checks it by script; the judging itself stays the judge's (R247).
- R265 (directed, the Council 2026-12-09, Q231 O357; split from R238; serves K14; from UC9, UC10, G7): A conflict with a
  settled statement that `spec-controller` returns for the Council is also written as an open question of the spec,
  naming each statement in it but not writing the conflicting one, and is removed when the Council answers, so
  readiness sees it.
- R266 (directed, the Council 2026-12-09, Q232 O361; split from R238; serves K14; from UC9, UC10, G7): `spec-controller`'s
  validate passes a spec written in the house format of this project's own specs as it passes one in its standard
  format, so readiness never fails a spec for that format alone. The house format is
  [`src/spec/validate.spec.md`](../../src/spec/validate.spec.md)'s (E20 to E26).
- R267 (directed, the Council 2026-12-09, O362, Q233; split from R238; serves K14; from UC9, UC10, G7): An open question
  that K14 does not count is marked in its text, so the readiness script tells it apart without judgment. The marks
  are [`src/spec/validate.spec.md`](../../src/spec/validate.spec.md)'s (E21 to E23, E27).

#### Plugin, controllers, and settings

- R175 (directed, the Council 2026-12-01, Q106: "add a config file for deterministic values. Instructions uses references"; the reference order from R213, Q161 O185; from UC15, UC15.1, G14): A setting that is a value, such as a number or a flag, lives in layered config files:
  the repository's file, over the user's file, over the plugin's defaults, so the first layer that sets a value
  answers; a value setting has no managed layer. Where each file sits is the config piece's functional spec's. A
  setting that is instructions stays a reference, a reference setting, layered by the `reference` skill's tiers
  ([cyber-agentkit reference K1](https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/.agents/spec/reference/README.md)): a managed copy, an administrator's
  for the running harness, answers over the repository's, the repository's over the user's, and the user's over the
  plugin's default. `config-sdd` changes both.
- R188 (directed, the Council 2026-12-03, Q132 O125; from session UC6, UC7): `/sdd:sdd save` and `/sdd:sdd resume` save and resume
  the work through a checkpoint skill of a plugin that sdd declares as a plugin dependency, as it declares
  `cyber-agentkit` for building skills (R240); which plugin and skill is the [session](session/README.md) spec's. Such
  a plugin supplies a tool, not a domain, so R220's limit on domain plugins does not cover it.
- R213 (directed, the Council 2026-12-04, O181; Q161 O185, 2026-12-04: a reference setting; Q254 O410, 2026-12-11; serves R70, R128; from UC17, UC17.1, G16): `implement-workflow` resolves its controllers by the setting
  `sdd.controllers`, which defaults to `sdd:spec-controller` and `sdd:code-controller`, and calls each controller by name. An eval case can then run the workflow with the controllers' replies fixed (R244), so the implement evals
  test the call shapes and the handling of the replies, the contract, and not the controllers again. `sdd.controllers` is a reference setting, layered as R175 says.
- R220 (directed, the Council 2026-12-08, Q197 O260, Q198; revised by the Council 2026-12-14, Q21 O54; serves R105; from UC15, G14): The plugin is `sdd`, the software-development
  plugin for every member of a team, whether PM, designer, engineer, or writer. The unit a person installs is the
  domain, not the actor. The plugin holds every workflow and
  controller for building software: one controller per owned group of sets (R224) and the workflows R222 lists,
  each a skill of its own, named as [`skills/skills.spec.md`](../../skills/skills.spec.md) says. It depends on truss (K27) for the engine and
  contracts, and on no other domain plugin.
- R224 (directed, the Council 2026-12-08, Q191 O257, Q200 O267; revised by the Council 2026-12-14, Q21 O54; serves R220; from UC15, UC15.2, G14): The plugin's controllers include `spec-controller`
  and `code-controller`. There is one controller per owned group of sets, never one per technology: the sets one
  workflow owns are one group, so `{code, agent}`, which `implement-workflow` owns, has one controller. `code-controller` builds each kind of artifact by a
  method reference for that kind, generalizing `sdd.builder.agent.skill`, which a repository changes with the `reference`
  skill's customize. A repository's override of a method reference never changes how checks run or which tests a
  criterion selects. A set with criteria of its own and a check of its own (R231), rather than a share of a group's
  gate, is a group of its own and gets its own controller, as the mockups would once a workflow owns them (R225).
- R239 (directed, the Council 2026-12-09, Q234 O367, Q236 O371, Q237; refines R224; serves R220; from UC15, G14): The method
  references of R224 are the Builder's instructions, named `sdd.builder.<set>[.<variant>]`, beside the role references
  `sdd.oracle` and `sdd.architect`. The kind is the set; a variant names a craft that differs inside one set. Each
  reference says how the Builder builds or changes that kind, not only which skill to use. A stack, such as React,
  TypeScript, or Python, is no kind: the Builder reads it from the repository, and a repository's override of a
  reference may say how each part of the repository is built. How checks run and which tests a criterion selects
  stay outside every reference (R224).
- R240 (directed, the Council 2026-12-09, Q237, Q239 O378; revised by the Council 2026-12-14, Q21 O54; refines R224, R225, R257; from UC15, G14): `{agent}` is a set, the agent
  configuration: skills, `AGENTS.md`, subagents, and commands. A skill is prose, too different from code to be a
  variant of `{code}`, so its reference is `sdd.builder.agent.skill`, whose default is the `skill` skill of
  `cyber-agentkit`. `code-controller` controls `{code, agent}`, the one group of sets `implement-workflow` owns (R222,
  R224), its Builder taking each piece's reference by the piece's set and variant.
- R241 (directed, the Council 2026-12-09, Q240, Q242 O384; revises R222, R223; from UC15, G14): Tests are not a set. Each set carries
  its own tests, written by its `.test` variant: `sdd.builder.code.test` for the code's tests, and
  `sdd.builder.agent.test` for a skill's evals, whose default derives from `sdd.builder.agent.skill`: it adds no step,
  since the method that reference names writes the evals with the skill.
- R243 (directed, the Council 2026-12-11, Q258 O419; revised by the Council 2026-12-14, Q27 O77; serves R213, R70; from UC15, G14): by default (the `sdd.delegation` setting, R263), a workflow calls its controllers on a subagent
  where the harness can spawn one, and in-session otherwise. The in-session fallback is for controllers only; a judge
  never runs in-session (R278). Either way, a controller's reply returns to the workflow as data and never ends
  the workflow's run.
- R244 (directed, the Council 2026-12-11, Q259 O420; serves R213; from UC17.1, G16): a stubbed controller returns canned replies and does
  no work. A stubbed eval case checks only which calls the workflow makes and in what order, never a file effect a
  controller would have had; whether the work comes out right is tested in cases that run the real controllers.
- R255 (directed, P26, confirmed by the Council, Q77, 2026-11-30; plan P2, O8, 2026-12-13; from UC*, G2, G3): Each controller's Reconcile returns each statement of its rung that contradicts another
  statement of the rung or of another rung, with the change it made or the conflict it returns for the Council (R53);
  that is reconcile work, not the gate (K9), except that the fresh review of the implementation set is R246's judge.
  Whether the rung's use cases and criteria still serve its intent is the Oracle's lens (R105), not the controller's.
- R259 (induced, from UC15.5, G14, [cyber-agentkit reference resolve R15, E17](https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/.agents/spec/reference/resolve/README.md), its [load steps 3 and 4](https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/skills/reference/references/load.md), `skills/implement-workflow/SKILL.md`, `skills/sdd/SKILL.md`, `skills/code-controller/SKILL.md`):
  a layer of a reference that cannot be read is passed over, the next layer that loads answers, and the plugin's
  bundled default answers last; when the load itself cannot run, the skill that needs the reference reads its bundled
  default. A loaded `sdd.controllers` that names a skill not installed is R260's.
- R260 (assumed, from UC15.6, G14): when `sdd.controllers` names a skill that is not installed, the workflow calls
  none of its controllers, not even those whose names resolve, and records no verdict, and the Council is told which
  name did not resolve.
- R261 (induced, from UC15.7, G14, R172, R175, [`src/verdicts/config.spec.md`](../../src/verdicts/config.spec.md) UC1, UC2.1): a
  `flakyReruns` value outside R172's bound is never used: setting it writes nothing and returns the reason, and a
  layer whose file holds it is passed over, so the next layer that sets a valid value answers.
- R263 (induced, from `skills/sdd/SKILL.md`, `skills/sdd/references/sdd.delegation.default.md`; serves R243; from UC15,
  G14): `sdd.delegation` is a reference setting (R175), shared by every skill of the plugin, that says for each kind of
  work whether it runs in the session or on a subagent, and on which model. Its default keeps talking with the Council
  and assigning approved and directed states in the session; calls a controller as R243 says; writes a spec's middle,
  builds, and induces on a subagent on a mid-tier model; and judges an eval on a subagent with no context from the
  session, on the session's model.
- R264 (approved, the Council 2026-12-14, Q24 O61; from `skills/code-controller/SKILL.md` Write step 4, which names references only for code, its tests,
  a skill, and a skill's evals; refines R240; from UC15, G14): No method reference names how `AGENTS.md`, subagents,
  or commands are built, and none stands in for one: the Builder builds them with no method reference.

#### Sets no workflow owns, and persisted sets

- R225 (directed, the Council 2026-12-08, Q208, F98; revised by the Council 2026-12-14, Q16; from UC3, UC16.1, G3, G15): A workflow owns a set only if it can write
  it. No workflow owns `{PRD}`. Whether a workflow can write `{mockups}` is settled when
  [cyber-sdd#250](https://github.com/cyberuni/cyber-sdd/issues/250) builds Mockups from PRD (R222). Until then no
  workflow owns `{mockups}`, so a change that reaches it is raised as an obligation (R257).
- R226 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; revised by the Council 2026-12-14, Q28 O72; serves R221; from UC16, G15): A persisted set (K20) on the
  project's tracker, the issue or epic that holds the work (R277), is updated at each transition (K21). A checkpoint is not:
  only `/sdd:sdd save` writes it (K26, the [session](session/README.md) spec).
- R277 (assumed, kept as the interim rule by the Council 2026-12-14, Q28 O72, until cyber-sdd#279 settles it; the Council 2026-12-14, F2, F3; from UC16, G15): The issue or epic that holds the work is the
  one the Council names in the request; failing that, the one the change's pull request links. When neither exists, no
  tracker write is made and the hand-off says so. Which link answers when a pull request links several, what holds the
  work before a pull request exists, and whether it persists across runs are settled by the tracker set's design,
  [cyber-sdd#279](https://github.com/cyberuni/cyber-sdd/issues/279).
- R273 (assumed, from R226, R270; revised by the Council 2026-12-14, Q28 O72; from UC16, G15): An update at a transition sets the status of the issue or epic
  that holds the work (R277) and adds a comment naming the transition.
- R268 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; split from R226; revised by the Council 2026-12-14, Q28 O72, F4, F5; serves R225, R257; from UC16.2, G15): A
  change that moves up (K28) does so without waiting for a transition: a set a workflow owns is written by that
  workflow (R222, R225), and a set no one writes is raised as an obligation (R257). A change that moves up from
  `{code, agent}` to `{spec}` is not written by a workflow that owns `{spec}`: `spec-controller` places the statements
  induced from it (R228). When R277 finds an issue or epic that holds the work, the entry point (R271) updates its
  record, but a PRD the epic contains is not written.
- R269 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; split from R226; from UC16, G15): A run's tracker
  comments are approved once, at the start of the run, not at each comment.
- R270 (assumed, from R269; from UC16, G15): The Council gives R269's approval through the entry point, and it covers
  every tracker write of the run, comments and updates of a body or a status alike. When the Council declines it, the
  run writes nothing to the tracker and goes on, and the hand-off names each write not made (R262).
- R271 (assumed, from R226, R216; from UC16, G15): The entry point writes every tracker update and every obligation
  (R257), since it is the one skill that holds the run and talks with the Council.
- R272 (approved, the Council 2026-12-14, Q25 O64; revised by the Council 2026-12-14, Q28 O72, F4; from R226; from UC16, G15): The pull request events that are transitions are
  the opening, merging, or closing of a pull request that links the work's issue or epic (R277); each is written to that
  issue or epic by the first run of the plugin on the work that finds it.
- R242 (directed, the Council 2026-12-09, Q234 O367, Q238, Q241 O382; from UC16.1, G15): `{docs}` is the product's documentation:
  website content, blog posts, user guides, and manuals. JSDoc and code comments are part of `{code}`. No
  workflow owns `{docs}`, so a change that reaches it is raised as an obligation (K23).
- R257 (directed, the Council 2026-12-08, Q208, F98; from UC16.1, G15, R242): A change that reaches any set that no
  workflow owns and the entry point does not write (R271), `{PRD}` and `{docs}` included, is raised as an obligation
  to a person and is not written.
- R262 (assumed, from UC16.3, G15, R226, R257, R268): when a tracker write the run makes, an update or an obligation
  (R257), is refused, or the tracker cannot be reached, the work goes on, and the hand-off names each write not made,
  so an obligation the tracker did not receive still reaches the Council.

#### Retired

- R290 (retired, the Council 2026-12-17, cyber-sdd#289 Q87 O218): a build decision, not behavior; the decision is on cyber-sdd#289. Its ID is not reused.
- R114 (retired, O72, 2026-11-30): Retired by the Council's decision
  O72. The ID is not reused.
- R115 (retired, O72, 2026-11-30): Retired by the Council's decision O72. The ID is not reused.
- R118 (retired, the Council 2026-12-03, O157 and O158): Retired with `mapping.md`, which `realization.md` replaces (R190).
  The ID is not reused.
- R185 (retired, the Council's decision 2026-12-13, Q7 O12): R208 and R212 hold the coverage mark over the realization. Its ID is not reused.
- R186 (retired, the Council 2026-12-03, Q137 O136): Retired by the Council's decision
  Q137 O136. Replaced by R192. The ID is not reused.
- R204 (retired, the Council's decision 2026-12-13, Q7 O12): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1. Its ID is not reused.
- R205 (retired, the Council's decision 2026-12-13, Q7 O12): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D2; R168 states the functional spec and its graph. Its ID is not reused.
- R206 (retired, the Council's decision 2026-12-13, Q7 O12): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D3; R192 states the piece-level routing. Its ID is not reused.
- R207 (retired, the Council's decision 2026-12-13, Q7 O12): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D4. Its ID is not reused.
- R211 (retired, the Council's decision 2026-12-13, Q7 O12): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D5. Its ID is not reused.
- R217 (retired, the Council 2026-12-08, Q197 O260, Q204 O297, replaced by R221 and R223): Its ID is not reused.
- R218 (retired, the Council 2026-12-08, Q181 O219, replaced by R219): Its ID is not reused.
- R219 (retired, the Council's decision 2026-12-13, Q7 O12): The naming rule is [`skills/skills.spec.md`](../../skills/skills.spec.md) R5, and its history is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D6. Its ID is not reused.

### The plugin's use cases

Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (directed, the Council 2026-12-09, Q226 O346),
and read as [Use cases](#use-cases) says. Their realization is [realization.md](realization.md), keyed `parent#R<n>`
(assumed, Q226 O346).

#### UC1

- R6 (induced, from UC1, G1): when the Council asks for a new feature and states its intent in prose, the result is a
  complete change (K9) that holds the new feature's spec and its implementation.
- R7 (induced, from UC1, G6): the result of creating a feature names each unsettled statement the feature rests on
  (each one that its criteria or implementation was derived from), beside its purpose and its goals.
- R8 (induced, from UC1.1): when the intent for a new feature overlaps an existing feature, the Council is asked
  whether to update that feature or create a new one.
- R9 (induced, from UC1.2, G7): when the intent for a new feature conflicts with a settled statement of another
  feature, the conflict goes to the Council.
- R10 (induced, from UC1.3): when the intent for a new feature is too vague to state a single purpose, the Council is
  asked to narrow it, or to split it into several features.
- R11 (induced, from UC1.5, G2): when the Council restates or clarifies what it wants after a created feature missed
  its need, its words are placed as the parent's R1 says and run as an update of that feature.
- R12 (induced, from UC1.5): when every criterion of a created feature passed and the result still missed the
  Council's need, the repair goes to the feature's intent or its criteria, not to the implementation alone.

#### UC2

- R14 (induced, from UC2, G2): when the Council edits, adds, removes, or approves a statement in a feature's spec, or
  states in prose a change to one, the result is a complete change (K9) that holds the edit, and the implementation
  follows it.
- R15 (induced, from UC2, G2): after an edit of a statement, each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it; a settled derived statement goes to the Council,
  as in UC2.1.
- R16 (induced, from UC2, G6): the result of an update by statement edit gives the Council the statements it edited and
  the result to judge.
- R17 (induced, from UC2.1, G7): when an edit conflicts with another settled statement of the same feature, the
  conflict goes to the Council before the edit is checked against other features.
- R18 (induced, from UC2.2, G7): when an edit conflicts with a settled statement of another feature, the conflict goes
  to the Council.
- R19 (induced, from UC2.3, K7): when an edit conflicts with an unsettled statement, the agent revises that unsettled
  statement as K7 allows and records that it overrode it.
- R20 (induced, from UC2.4, K11): when an edit to a spec is a conservative change, such as a rewording or a split, the
  spec changes and is ready (K14), and the implementation does not change.
- R21 (induced, from UC2.5): when an edit changes a feature's purpose so far that it no longer describes that feature,
  the Council is asked whether to update this feature or create a new one.
- R71 (assumed, from UC2.7): when the Council names a feature to update by statement edit and the feature does not exist, the
  Council is told and nothing changes.

#### UC3

- R22 (induced, from UC3, G3): when the Council has edited a feature's implementation and asks for the spec to follow,
  the result is a complete change (K9) in which each statement newly induced from the edit is reconciled with the
  spec.
- R23 (induced, from UC3, G6): the result of an update by implementation edit gives the Council the statements that
  changed and the result to judge.
- R24 (induced, from UC3.1, G7): when a statement induced from an implementation edit conflicts with a settled
  statement, the conflict goes to the Council, and the outcome is either that the edit is kept and the new statement
  is approved, or that the settled statement is kept and the edit is undone.
- R25 (directed, from UC3.2, UC10, G7): A purpose or goal induced from an implementation goes to the
  Council for approval before the spec's readiness check (K14).
- R26 (induced, from UC3.3, K11): when an implementation edit is a conservative change, such as a refactor, no settled
  statement changes, and only the implementation gate runs.
- R27 (induced, from UC3.4, R180): when a statement induced from an implementation edit conflicts only with
  unsettled statements, each conflict is settled as R180 says, and the agent records each statement it changed.
- R28 (induced, from UC3.5): when the Council edited statements and the implementation in the same change, the result
  is one reconciled state in which the spec and the implementation agree and each statement the Council edited is
  approved.
- R75 (assumed, from UC3.6): when the Council names a feature whose implementation it edited and the feature does not exist, the
  Council is told and nothing changes.
- R76 (assumed, from UC3.7): when an implementation edit induces no statement, the Council is told and the spec does not change.
- R77 (assumed, from UC3.8): when a feature has no spec yet, the first statements induced from its implementation become its
  spec, and its purpose and goals go to the Council as in R25.
- R276 (assumed, from UC3.9, G7): when the Council does not approve a purpose or goal induced from an implementation
  edit, the edit is kept only with a purpose or goal the Council approves, or it is undone.

#### UC4

- R29 (induced, from UC4, G4): when the Council deprecates a feature, the feature's spec is marked deprecated and names
  its replacement, if one was named.
- R30 (induced, from UC4, G4): after a feature is deprecated, the feature still works: its criteria keep the verdicts
  they had before.
- R31 (induced, from UC4, G8, `skills/sdd/references/deprecate.md`): after a feature is deprecated, a later agent
  reading the feature's spec can tell that the feature is going.
- R32 (induced, from UC4.1): when the replacement the Council names for a deprecated feature does not exist, the
  Council is asked whether to create it first or deprecate without it.
- R33 (induced, from UC4.2): when other features depend on a feature being deprecated, the Council is shown which, and
  the deprecation goes ahead.
- R34 (induced, from UC4.3): when the Council asks to deprecate a feature that is already deprecated, the Council is
  told and nothing changes, unless it names a different replacement.
- R72 (assumed, from UC4.4): when the Council names a feature to deprecate and the feature does not exist, the Council is told
  and nothing changes.
- R73 (induced, from UC4, G4, K9): when the Council deprecates a feature, the result is a complete change (K9).

#### UC5

- R35 (induced, from UC5, G5): when the Council deletes a feature, the result is a complete change (K9) in which the
  feature's spec, implementation, and tests are gone.
- R36 (induced, from UC5, G5): after a feature is deleted, no other spec or implementation refers to the deleted
  feature's spec, implementation, or tests.
- R37 (induced, from UC5.1, G7): when a settled statement of another feature depends on a feature being deleted, the
  conflict goes to the Council.
- R38 (induced, from UC5.2, UC3): when only an unsettled statement or an implementation of another feature depends on a
  feature being deleted, the agent revises that unsettled statement as K7 allows, records that it did, and it is reconciled as an implementation edit is
  (R22).
- R39 (induced, from UC5.3): when the Council deletes a feature that was not deprecated first, the Council is warned,
  and the deletion goes ahead.
- R40 (induced, from UC5.4): when part of a deleted feature's implementation is shared with another feature, only the
  part no other feature uses is removed.
- R74 (assumed, from UC5.5): when the Council names a feature to delete and the feature does not exist, the Council is told and
  nothing changes.

#### UC*: every use case

- R54 (induced, from UC1.4, UC1.7, UC2.6, G7): when a gate fails, the agent revises unsettled statements (as K7
  allows) or the implementation, and a fix that needs a settled statement changed goes to the Council; once the
  revisions reach R78's, R258's, or R275's cap, it stops revising (UC1.7). It revises an
  unsettled statement only with evidence that the statement, not the code, was wrong, and lists each such revision in
  the hand-off (UC1.4).
- R78 (approved, the Council 2026-12-13, Q67 O13: "Keep two and three — two for test failures (R78), three for judge findings"; from UC1.7, G7): when a gate still fails after two failed revisions of the same test failure, the failure goes to the
  Council with the failing lines.
- R275 (directed, the Council 2026-12-14, Q26 O67; from UC1.7, G7): when a gate still fails after two failed revisions
  on the same criterion, for a failure that is neither a test failure (R78) nor a judge finding (R258), the failure goes
  to the Council with the failing lines.
- R258 (approved, the Council 2026-12-13, Q67 O13: "three for judge findings"; from UC14.2, G13): when a gate still fails after three failed rounds on the same judge finding (R251), the finding goes to the
  Council with the failing lines.
- R59 (approved, from UC1, UC2, UC3, G11): In a run of UC1, UC2, or UC3, each part of the Council's words becomes a
  statement placed, cited, and reconciled as the parent's R1 to R4 say, and the result lists it as R5 says.

How changes are managed, the procedure behind these outcomes, is in the functional specs beside the skills, in
cyber-truss's terms: `skills/sdd/sdd.spec.md` for the entry point, `skills/implement-workflow/implement-workflow.spec.md` for the
workflow, and `skills/spec-controller/spec-controller.spec.md` and `skills/code-controller/code-controller.spec.md` for the controllers of the spec set and the
implementation set.

## Open questions

- Q215: When the harness cannot run a judge on a different model than the producer's (R249), does the judge run on the same model and record that, or does the gate wait? Recommended: run and record it. It is assumed.
- None open of the parent's own besides Q215; Q211 was answered by R227: no verb keeps a home as a route.

These moved from [implement](implement/README.md) with the use cases (the Council 2026-12-09, Q226 O346):

- Q65: (kept open by the Council's choice, 2026-11-30, O362) The
  assumed statements (G4, A4, UC2.5, UC2.7, UC3.6 to UC3.9, UC4.1 to UC4.4, UC5.2, UC5.4, UC5.5, R71, R72, R74
  to R77, R276, R252, UC15.6, UC16.3, R260, R262, R270, R271, R273, R274, R277, the Inputs and Extensions of UC9 and UC10, and the realization key of the plugin's use cases, and the
  criteria induced only from them) are kept unconfirmed by the
  Council's choice, to see how far the plugin gets with the least input (2026-11-30). The result of each change lists
  the ones it rests on (R7).
- Q66: (kept open by the Council, O362, 2026-12-09) Statements placed before the parent's R3 do not cite where the Council's words are. They are known-failing against
  R3, not charged to a later change (R13).
- Q69: Is telling the Council and changing nothing right when the named feature does not exist (UC2.7, UC3.6, UC4.4,
  UC5.5, R71, R72, R74, R75)? It is assumed.

## References

Child specs:

- [sdd](sdd/README.md), [implement](implement/README.md), [session](session/README.md), [spec](spec/README.md), [code](code/README.md),
  [steer](steer/README.md), [hone](hone/README.md), [init](init/README.md), [config](config/README.md)

Functional specs:

- [`skills/sdd/sdd.spec.md`](../../skills/sdd/sdd.spec.md), the entry point
- [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md), the workflow
- [`skills/spec-controller/spec-controller.spec.md`](../../skills/spec-controller/spec-controller.spec.md), the spec set's controller
- [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md), the implementation set's
  controller

Realization of the plugin's use cases: [realization.md](realization.md).

Work in another repository: [cyber-agentkit#449](https://github.com/cyber-uni/cyber-agentkit/issues/449) asks that
cyber-agentkit's SHP-3 check require unit tests for the script it calls for (R194).

Research behind the plugin's use cases, moved with them from implement/:
[ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
[ADR-0037](../../../../docs/adr/0037-sdd-v2-keeps-design-spec-and-functional-spec.md),
[design-spec-criteria](../../../../.research/design-spec-criteria/conclusion.md),
[pstack](../../../../.research/pstack/conclusion.md), and
[open-ontologies](../../../../.research/open-ontologies/conclusion.md).

Research behind G8, which moved from implement: the statement form (R199, R279 to R289, R291 to R295, and R299) rests on the Council's decisions on [cyber-sdd#289](https://github.com/cyberuni/cyber-sdd/issues/289) and on the earlier
[deterministic-extraction](../../../../.research/deterministic-extraction/conclusion.md) research; the tests of the `ail` 2.29.0 behavior it uses are recorded in
[the comment that holds them](https://github.com/cyberuni/cyber-sdd/issues/289#issuecomment-7819633751).

Research behind this spec's own goals:

- G13: [ADR-0038](../../../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  [impl-judge-independence](../../../../.research/impl-judge-independence/conclusion.md), and
  [cyber-sdd#268](https://github.com/cyberuni/cyber-sdd/issues/268).
- G14: Research: skipped, the customization reuses the layering of `cyber-agentkit`'s `reference` skill and the
  plugin's config files (R175), so it adds no idea of its own to survey.
- G15: Research: skipped, the tracker transitions and obligations are the Council's decisions (Q205 O299, Q208,
  Q210 O304), and no survey of how trackers follow agent work was run.
- G16: [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md) covers the workflows a developer tests.
  Research: skipped, testing a workflow apart from its controllers is the Council's decision (O38, Q259 O420), made
  without a survey.
