# SDD

A project stays true to the Council's intent. (assumed)

> Each child is reached through the entry point, the `sdd` skill (R221, R227), which reads the Council's request as prose and is not a router; steer, hone, init, and config keep their own skills. The plugin's use cases are below, realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (Q226 O346).

| Child | Skill | Loop |
| --- | --- | --- |
| [sdd](sdd/README.md) | `/sdd:sdd <prompt>` | the interpreter: the Council's prose or direct edits become changes for the controllers, and the lookup triggers the workflows |
| [implement](implement/README.md) | `implement-workflow`, run by the `sdd` entry point | the narrow workflow from `{spec}` to `{code, agent}`, once the spec is ready (K14) |
| [session](session/README.md) | `/sdd:sdd save`, `/sdd:sdd resume` | the Council's work on a feature survives a stop and continues later |
| [spec](spec/README.md) | `spec-controller` | the statements, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [code](code/README.md) | `code-controller` | the implementation, called by name by the `sdd` entry point and the `implement-workflow` workflow |
| [steer](steer/README.md) | `/steer` | the Oracle's: which features the product has |
| [hone](hone/README.md) | `/hone` | the Architect's: the architecture |
| [init](init/README.md) | `/init-sdd` | sets a repository up for SDD, at a different time from the loops |
| [config](config/README.md) | `/config-sdd` | changes the plugin's settings, across every skill |

How each skill is named is recorded in the skills' functional spec, `skills/skills.spec.md`.

## What

The Council's intent is realized with the least input from the Council. (approved; the purpose of implement/ until
it moved here, Q226 O346)

The purpose above and this section moved from [implement](implement/README.md), unchanged (the Council 2026-12-09,
Q226 O346).

The Council directs a project through agents and has no time to read everything they produce. Without this
capability, nothing records what a change the Council asked for was meant to do. The Council reads the
implementation to learn whether a change did what it meant. An agent can quietly undo an earlier decision while
making a new one. A gap an agent filled by guessing looks the same as a choice the Council made.

This capability carries each change the Council makes to a feature, from either end, to a state where the spec and
the implementation agree, and asks the Council only what an agent may not decide.

## Key terms

Moved from [implement](implement/README.md) unchanged, with their states and IDs, because every child uses them.

- K1 (directed) Statement: one line of a spec with an ID and a state, such as a goal, a non-goal, a key term, a use
  case, an extension, or a criterion.
- K2 (approved, revised by the Council, Q131 O170, 2026-12-03; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was: a table repeating where each state comes from, whether it is settled, and who may change it, and "An agent records each change it makes to an unsettled statement", which K3 to K7 and K10 state) State: where a statement came from. Every statement has exactly one: approved (K3), directed (K4), tentative (K10),
  induced (K5), or assumed (K6). Which of them are settled, and who may change each, is K7.
- K3 (directed) Approved: the Council wrote, edited, or approved the statement.
- K4 (approved, revised by the Council, Q131 O170, 2026-12-03) Directed: an agent wrote the statement from the Council's firm words, such as "must", "should be",
  or a plain statement, about a goal or a done check. A cause in the Council's words is never directed, however firmly
  it is worded: it is tentative, and the work tests it. So is a method that would change nothing the user sees if it
  were done differently. A method that would change it is a constraint, placed as R1 says.
- K5 (approved) Induced: an agent inferred the statement from the implementation or from another statement, at any
  level, and names its source: a statement, `(induced from G1)`, or a place in the implementation, such as a file and
  a symbol. A newer induction of a statement outweighs an older one.
- K6 (directed) Assumed: an agent wrote the statement to fill a gap, with no statement or implementation behind it.
- K7 (approved) Settled: approved or directed. A change that conflicts with a settled statement goes to the Council.
  An agent may override an unsettled statement and records that it did: a tentative one only with evidence, an
  induced one with a newer induction, an assumed one freely.
- K8 (directed) Middle: the statements between a feature's goals and its result: its use cases, extensions, and
  criteria.
- K9 (approved, revised by the Council, F18 and P30, 2026-11-30; revised by the Council 2026-12-13, F5: "A finding from the cold judge (K16, R246) on a changed piece blocks the gate as a `strained` verdict does."; was: K9 said nothing of the cold judge's finding) Complete change: committed work in which every rung
  it touches passes its gate, and every statement induced from the work is reconciled with the spec. A gate is the
  check that the work beneath a rung meets that rung's criteria; it is decided from verdicts, never from an agent's
  judgment of the spec. Which verdicts each gate reads is set by R112. A rung passes its gate when every criterion of
  it that the change touches holds by those verdicts, is known-failing (already failing at the change's base), or is a
  known issue the Council accepted (R173). A finding from the cold judge (K16, R246) on a changed piece blocks the gate
  as a `strained` verdict does. Each
  verdict records the commit its check ran at; a verdict reads as unevaluated, not as passed, once a later commit has
  changed the criterion's inputs: its spec text, its code in the realization (R190), or its check (R82), except a `declined` or `known-issue` row, which stands until its criterion's own statement changes (R215). Publishing the change for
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
- K13 (approved, added by an agent, cold review 2026-11-30, F29, revised by the Council, P30, 2026-11-30, and Q137 O136, 2026-12-03; state revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J12 (C7): the Council edited it twice, so it is approved by K3; was: assumed) Rung: a level of the work. The rungs are the design spec, the functional spec, and the code. Each
  rung above the code has one gate (K9, R112). Roll-up: deriving a design criterion's verdict over its realization
  (R190), from the edge and test verdicts beneath it, which `code-controller` does when the workflow asks it (R192); `spec-controller`
  records the verdict.
- K14 (directed, the Council 2026-12-09, Q230 O354, Q231 O357, O362, Q233; revised by the Council 2026-12-13, Q214 O11; was: readiness did not read a judge: "It is deterministic, not a judgment" and a spec was ready when validate passed, no open question was left, and no conflict was unresolved; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was: "A conflict that waits on the Council is held as an open question of the spec until it answers", which R238 states) Spec readiness: the check a design spec passes
  before any workflow builds from it, distinct from the gate of K9, which is decided from verdicts after `implement-workflow`
  has run. It is deterministic, not a judgment of its own: it reads recorded results. A spec is ready when, for the sections the change touched, `spec-controller`'s
  validate passes, the spec judge's grade (R247) is recorded as passing, no open question is left, and no conflict with a settled statement is unresolved. A conflict that
  waits on the Council counts as an open question of the spec (R238). An open question the Council
  chose to keep open does not count. Nor does one that only asks the Council to confirm an assumed statement: assumed
  is not blocking (Q233). `spec-controller` records a passing check as a row of the design spec's `verdicts.md`
  carrying a hash of the spec's statements.
- K15 (approved, the Council 2026-12-13, plan P8: "Lift the producer and judge definitions out of the draft `criteria-governance.md` into the root design spec"; the definition lifted from that draft's Roles row, which now points here) Producer: the role that writes work forward against a bar (K17) and never grades its own work. The spec-producer writes the intent and criteria; the impl-producer reads the spec read-only and acts on `{code, agent}`.
- K16 (approved, the Council 2026-12-13, plan P8, P2, P3: "A cold subagent that did not write the work ... never edits, and it never sees the Write's reasoning"; serves K15) Judge: a cold reader that did not write the work and grades it backward against the same bar (K17) the producer built against. It never edits what it grades and never sees the producer's rationale. The spec-judge grades the spec (R247); the impl-judge grades each changed piece of the implementation (R246).
- K17 (approved, the Council 2026-12-13, plan P1: "One bar, two readers, per reference") Bar: the lens references a producer builds forward against and a judge grades backward against: the builder (`sdd.builder.<set>[.<variant>]`, R239), the architect (`sdd.architect`), and the oracle (`sdd.oracle`, R117). The spec's bar is the oracle and the spec criteria; the implementation's bar is the builder and the architect.

## Goals

IDs are shared with the children, so the parent's start after the ones the children already use.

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
- G13 (induced, A1, from issue cyber-sdd#268, R245 to R253): The Council has work graded by a cold reader against the
  same bar it was built with, so a piece cannot pass while failing its own check.
- G14 (induced, A5, from R220, R224, R239; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): A repository maintainer fits the plugin to the repository by its
  settings and references, and every verdict is decided as it would be without the change.
- G15 (induced, A6, from R226, R257; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): A person who follows the work on the project's tracker sees where it
  stands, and is handed each change the plugin cannot write.

## Non-goals

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346).

- N1 (directed): Catching implementation bugs through induced statements. Induced statements summarize behavior for
  the Council's review; tests catch bugs.
- N2 (directed): Deciding which features the product has. That is `steer`.
- N3 (directed): Improving the architecture beyond what a change needs. That is `hone`.
- N5 (directed): Renumbering statement IDs. That is the tidy step of `steer`.
- N6 (directed): Improving the process itself. That is `repobuddy:retro`.
- N7 (directed): Publishing a change for review, such as opening a pull request. That is outside SDD.

## Actors

Moved from [implement](implement/README.md) with the plugin's use cases (Q226 O346); A2 and A3 stay there.

- A1 (directed): the Council, who owns the project's intent.
- A4 (assumed): a later agent on the project, who never invokes this capability but acts on its statements.
- A5 (induced, from R220, R224; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): a repository maintainer, who installs the plugin and customizes or extends it
  in a repository.
- A6 (induced, from R226, R257; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): a person on the team who follows the work on the project's tracker and never
  invokes the plugin.

## Use cases

Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (directed, the Council 2026-12-09, Q226 O346). In a
moved statement, "the parent" and [SDD](README.md) read as this spec, and "this workflow" as the plugin.

### UC1 — Create a feature (A1)

- Trigger (approved, G1): the Council asks for a new feature and states its intent in prose.
- Entry points (approved; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop create` (primary)): skill: `/sdd:sdd <prompt>` (primary), a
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
  - UC1.7 (assumed, revised by an agent from the Council's decision 2026-12-13, plan P7; was: only "After two failed revisions of the same failure"; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was also: it stated the revision cap, which R78 holds; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32; was: "R78's cap" alone): a gate cannot pass after repeated revision. Once the revisions reach R78's cap, or R258's for a judge finding, the
    failure goes to the Council with the failing lines.
  - UC1.8 (approved, renumbered from UC1.6 by the Council 2026-12-08, Q171 O199): a criterion was already failing
    before the change, and the change did not cause it. It is reported, and it does not block the gate.

### UC2 — Update a feature by editing a statement (A1)

- Trigger (induced from G2): the Council edits, adds, removes, or approves a statement in the feature's spec, or
  states in prose a change to one.
- Entry points (directed; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop update` (primary)): skill: `/sdd:sdd <prompt>`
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
  - UC2.4 (approved, revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: ... The spec changes and passes its gate; the implementation does not change.): the
    edit is a conservative change (K11), such as a rewording or a split. The spec changes and is ready (K14); the
    implementation does not change.
  - UC2.5 (assumed): the edit changes the purpose so far that it no longer describes this feature. The Council is
    asked whether to update this feature or create a new one (UC1).
  - UC2.6 (induced, from UC1.4): a gate fails. As in UC1.4.
  - UC2.7 (assumed): the named feature does not exist. The Council is told, and nothing changes.

### UC3 — Update a feature by editing its implementation (A1)

- Trigger (induced from G3): the Council has edited the feature's implementation and asks for the spec to follow.
- Entry points (approved; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop update` (primary), the same entry as UC2): skill:
  `/sdd:sdd <prompt>` (primary), the same entry as UC2.
- Inputs (induced from G3): the edited implementation; the statements last induced from it; the feature's spec.
- Success (induced from G3, G6, G8): a complete change holds the edit. Each statement newly induced from the edit is
  reconciled with the spec, and the Council has the statements that changed and the result to judge.
- Extensions:
  - UC3.1 (induced, from G7): a statement induced from the edit conflicts with a settled statement. The conflict
    goes to the Council, which keeps the edit and approves the new statement, or keeps the settled statement and the
    edit is undone.
  - UC3.2 (directed, revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: ... before the spec gate.): the edit induces a changed purpose or goal. It goes to the
    Council for approval before the spec's readiness check (K14).
  - UC3.3 (approved): the edit is a conservative change (K11), such as a refactor. No settled statement changes, and
    only the implementation gate runs.
  - UC3.4 (induced, from K5): the edit conflicts only with unsettled statements. The newer induction replaces them,
    and the agent records that it did.
  - UC3.5 (directed): the Council also edited statements in the same change. Both run as in UC2 and UC3 in
    parallel, and meet in one reconciled state.
  - UC3.6 (assumed): the named feature does not exist. The Council is told, and nothing changes.
  - UC3.7 (assumed): the edit induces no statement. The Council is told, and the spec does not change.
  - UC3.8 (assumed): the feature has no spec yet. The first statements induced from its code become its spec, and its
    purpose and goals go to the Council as in UC3.2.

### UC4 — Deprecate a feature (A1)

- Trigger (induced from G4): the Council asks to deprecate a feature, naming what replaces it, if anything.
- Entry points (directed; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop deprecate` (primary)): skill: `/sdd:sdd <prompt>`
  (primary), a request to deprecate a feature.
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
- Entry points (directed; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop delete` (primary), `/develop remove` (alias)): skill:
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

- Trigger (directed, the Council in the session of 2026-11-29; moved, Q185 O229): the Council starts a new feature from
  the spec.
- Entry points (directed, the Council 2026-12-08, Q177 O211; R217; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop spec`
  (primary)): skill: `/sdd:sdd <prompt>` (primary), a request to write or review the spec.
- Inputs (assumed, from the Trigger): the spec the Council wrote or asked for, and the project's existing specs.
- Success (directed, the Council in the session of 2026-11-29; moved, Q185 O229; revised by an agent from the
  Council's decision Q220 O330, 2026-12-09, parent R231; was: once the spec passes its gate, the implementation follows
  as in the implement workflow, which the Council asks for with a request to implement it and which a request for spec
  work does not start itself (`skills/implement-workflow/implement-workflow.spec.md` E117); revised by an agent from the Council's
  decision Q230 O354, 2026-12-09, R238; was: once the spec passes its gate, the implementation follows as in the
  implement workflow, which picks the spec up only after that gate passes (`skills/sdd/sdd.spec.md` E117)): once the
  spec is ready (K14), the implementation follows as in the implement workflow, which picks the spec up only after it
  is ready (`skills/sdd/sdd.spec.md` E117).
- Extensions (assumed, revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J4 (C6, C8); was: "none yet."): none, because UC9 is UC1 entered at the spec: each path from its trigger that misses
  the goal is one of UC1's extensions (UC1.1 to UC1.8), and a spec that is not ready stays in its set (R231).

### UC10 — Start a feature from its implementation (A1)

- Trigger (directed, the Council in the session of 2026-11-29; moved, Q185 O229): the Council starts a new feature from
  the implementation.
- Entry points (directed, the Council 2026-12-08, Q177 O211; R217; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: skill: `/develop code`
  (primary)): skill: `/sdd:sdd <prompt>` (primary), a request to start the feature from its code.
- Inputs (assumed, from the Trigger): the implementation, and the project's existing specs.
- Success (directed, the Council in the session of 2026-11-29; moved, Q185 O229): the purpose and goals are induced
  from the implementation and go to the Council for approval before the spec's readiness check (K14; "the spec gate"
  revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238); the Council's review of the result
  covers them too.
- Extensions (assumed, revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J4 (C6, C8); was: "none yet."): none, because UC10 is UC3 for a feature with no spec (UC3.8): each path from its
  trigger that misses the goal is one of UC3's extensions (UC3.1 to UC3.8), then UC1's once the induced spec is
  written.

### UC14 — Have work graded by a cold reader (A1)

- Trigger (induced, G13, issue cyber-sdd#268): a spec or a piece of the implementation is written and not yet graded.
- Entry points (induced, from UC9, UC10): skill: `/sdd:sdd <prompt>` (primary), a request to review the spec or to
  implement it; the grading runs inside the spec's readiness check (K14) and the implementation gate (K9).
- Inputs (induced, from the Trigger): the spec or the changed pieces, and the bar they were built against (K17).
- Success (induced, G13; serves R245 to R253, K15 to K17): a judge (K16) that did not write the work has graded it
  against the bar its producer (K15) built against; a failing grade blocks the gate (R246) or the spec's readiness
  (R247), and the work passes only when the judge's findings pass.
- Extensions (induced, G13):
  - UC14.1: no cold reader can be started: the writer's own check is returned as self-judged and the Council
    ratifies it (R247).
  - UC14.2 (revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32; was: "R78's cap"): the judge fails the work: the producer remediates by R251's rules, and a finding it cannot clear within
    R258's cap goes to the Council.
  - UC14.3: the Council accepts a departure from a check: it is written as a directed statement and the judge does not
    fail it (R250, R252).

### UC15 — Customize or extend the plugin (A5)

- Trigger (induced, G14, from R224, R239; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): a repository maintainer changes how the plugin builds, calls, or
  delegates its parts in the repository, or tests a workflow of it.
- Entry points (induced, from R175, R224): skill: `/config-sdd` (primary), a change of a setting or a reference;
  the `reference` skill's customize, for a repository's copy of a method reference.
- Inputs (induced, from R175, R239): the plugin's settings and references, and the repository's and the user's copies
  of them.
- Success (induced, G14, from R220, R224, R239 to R241, R243): the plugin builds each kind of artifact by the method
  the maintainer's reference names, calls and delegates to its controllers as the settings say, and decides every
  verdict as it would without the change.
- Extensions (induced, G14):
  - UC15.1: a value is set in more than one layer: the first layer that sets it answers (R175).
  - UC15.2: an override of a method reference would change how checks run or which tests a criterion selects: it
    does not change them (R224, R239).
  - UC15.3: an eval case of a workflow replaces the controllers with stubs: it checks only which calls the workflow
    makes and in what order (R213, R244).
  - UC15.4: a workflow is called with a controller's call shape: the repository's verify fails (R223).

### UC16 — Follow the work from the tracker (A6)

- Trigger (induced, G15, from R226, R257; added by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23): a change is under way on work a persisted set, such as an issue or
  an epic, holds, or a change reaches a set no workflow owns.
- Entry points (induced, from R226): the project's tracker (primary): the issue, epic, or checkpoint that holds the
  work. A6 never invokes the plugin.
- Inputs (induced, from R226): the persisted sets the change touches.
- Success (induced, G15, from R226, R257): A6 sees the work's state at each transition a reader acts on, and is
  handed, as an obligation, each change that reaches a set the plugin cannot write.
- Extensions (induced, G15):
  - UC16.1: the change reaches a set no workflow owns, such as the PRD or the documentation: it is raised as an
    obligation to a person and is not written (R225, R242, R257).
  - UC16.2: the change must propagate up between transitions: it is written, or raised as an obligation, without
    waiting for a transition (R226).

## Criteria

### UC*

Every child that takes the Council's words meets these.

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
- R187 (directed, the Council 2026-12-01, Q126: "they can be both. The intent is what Council focus on, and the intent can be used as criteria as is if the message is clear"; serves R1; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W10 (C7); was also: "Words that could be a goal or a constraint are placed as a goal, as R1 says.", which R1 states; from UC*, G11; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): When the words of a goal placed by R1 are clear enough to check, the goal can also serve as a
  criterion as it stands, its verdict decided as any criterion's is. It may also be restated as criteria, as when
  criteria are derived from it through the use cases and the decision graph (Q126 follow-up: "We can recite it,
  and especially if we go through use cases -> decision graph -> criteria").
- R2 (tentative, "I assume", G11): a question from the Council starts an exchange with the Council to find the
  answer. Statements and the implementation change only from the Council's answer, placed by R1.
- R3 (approved, G11): each statement placed from the Council's words cites where those words are, such as a commit,
  an issue, or a session record, and quotes the words that decided its state, such as "likely" or "must".
- R4 (approved, G11): placing a part starts the reconcile both ways: the levels below it and the implementation
  follow it, and the levels above it are checked against it.
- R5 (approved, G11): the result the Council judges lists each criterion placed from the Council's words, with its
  verdict, beside the purpose and the goals.

Moved from [implement](implement/README.md) unchanged, with their states and IDs, because they hold for every child. A
statement that names a use case (`UC*`) means a use case of the child it is applied to.

- R13 (approved; from UC1.8, G6; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): A change is charged only with the failures it caused: a criterion that was already failing is
  reported apart from the change's own failures and does not block its gate (implement UC1.8). How a failure that was already there is
  found is in the implementation controller's functional spec.
- R53 (induced, from UC*, G7, K7): a change that conflicts with a settled statement goes to the Council, never
  resolved by an agent alone.
- R55 (induced, from UC*, G8, K2): every statement of the child's spec has exactly one state.
- R56 (induced, from UC*, K2, K7): each change an agent makes to an unsettled statement is recorded, and is made only
  as K7 allows for that statement's state.
- R57 (induced, from UC*, K10, G6): when the Council judges a result, each tentative statement (K10) it rests on is
  listed for the Council to confirm or change.
- R58 (induced, from UC*, K9; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was: it restated K9's rule on when a verdict reads as unevaluated, with R215's exception): every gate of a child reads each verdict by K9's rule for a verdict whose inputs changed after its commit, and by no looser rule.
- R60 (tentative, "likely too strict", "I'm even thinking", revised by an agent with evidence: it conflicted with the approved R61, spec gate 2026-11-30; from UC2, G2: an edit of a statement keeps or retires its ID, so the Council's edit reaches the right statement; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): A statement keeps its ID through any edit that keeps it
  the same statement by R61's test, even one that flips its verdict, and an edited key term retires no ID. An ID is
  retired only when the statement no longer passes that test, so that two changes made in parallel are never reconciled as
  one statement when they are about different things. An edit to a criterion's text rechecks the tests derived from
  it.
- R61 (approved; from UC2, G2, G7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): A statement stays the same one while it still serves the same use case and judges the same thing.
  When an agent cannot tell whether its edit keeps a statement the same, it treats the edit as a conflict and asks the
  Council.
- R62 (approved, revised by the Council, Q131 O170, 2026-12-03; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W10 (C7); was also: it restated which state firm and hedged words give, which R1's table, K4, and K10 state; from UC*, G8, G11; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): The Council's words are read for how firm they are,
  and each part takes the state R1's table gives it; words with no lean, such as "not sure", give an open question,
  not a statement.
- R65 (directed, P26, confirmed by the Council, Q77, 2026-11-30, revised by an agent with evidence: it disagreed with R69, cold review 2026-11-30, F25; revised by the Council 2026-12-13, plan P2, confirmed by the Council 2026-12-13, O8; was: the statement said nothing of a judge's grade of a piece and ended its last sentence at "not the gate (K9)"; its design-criterion clause revised by an agent from the Council's decisions P28 and O72, 2026-11-30, and O157 and O158, 2026-12-03; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W6 (C5), two behaviors in one line; was also: it ended with the reconcile duty now R255; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): Only the test runner decides whether a criterion is met, by running a test or an eval. A judge
  model's verdict on an eval counts as the runner's verdict when the judge did not write the work and the verdict is
  recorded (R99, R111), and R68's reproducing-run requirement applies. A functional criterion is a test or an eval case (R167)
  and holds when it passes; a design criterion passes its gate as R112 says, from its roll-up over its
  realization alone (R190, R192); a criterion with nothing beneath it is
  unevaluated. A judge's grade of a piece against its builder and architect bar (R246) is not a criterion's verdict: it
  is a further verdict the implementation gate reads (R253).
- R255 (directed, split from R65 by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W6 (C5); R65's state and sources: P26, confirmed by the Council, Q77, 2026-11-30; plan P2, O8, 2026-12-13; from UC*, G2, G3: the spec and the implementation agree once each rung is reconciled; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): Each controller keeps its rung consistent, within itself and against the rest, and keeps
  the rung's use cases and criteria serving its intent, as part of reconciling it; that is reconcile work, not the gate
  (K9), except that the fresh review of the implementation set is R246's judge.
- R67 (approved; from UC*, G7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): A conflict that goes to the Council names only the smallest set of statements that conflict.
- R68 (directed; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): A failing criterion that an eval checks counts as failing only with a reproducing run attached. A
  failing deterministic test is its own evidence, unless the test is flaky (its verdict changes on an unchanged
  state); then it counts only when a rerun reproduces it.
- R69 (directed, revised by the Council, F18, 2026-11-30; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): Each verdict a gate uses is decided by a test runner, or by
  a judge model that did not write the work.
- R112 (directed, F18; revised by the Council, P28 and O72, 2026-11-30, and O157 and O158, 2026-12-03, and by the Council 2026-12-13, plan P2, confirmed by the Council 2026-12-13, O8; was: the gate of the functional spec was decided by the test runner's verdicts over the code alone; serves K9; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): The gates by rung: the gate of the
  functional spec is decided by the test runner's verdicts over the code and by the judge's verdict on each changed
  piece (R246, R253). A touched design criterion passes the gate of
  the design spec when its roll-up over its realization (R190, R192) holds, known-failing counting as it does for any
  verdict. Nothing else decides a design criterion's verdict (directed, O72): there is no separate
  per-design-criterion acceptance check. A design outcome that needs a black-box test is written by `code-controller` as an
  integration test on an edge of the realization (R190). A design criterion with no collaboration graph in the
  realization is unevaluated and is listed as untraced.
- R254 (directed, the Council 2026-12-13, F4b: "check:edges ok, fix it"; from UC*, G6, A1: the Council judges each use case's result without reading the middle, so a criterion that nothing carries out must show as untraced; serves R112, R190, R195; traced by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J13 (C3); was: no use case cited): The repository's
  verify fails unless each criterion in force (not retired) under this spec's Criteria either has a collaboration
  graph in this spec's realization, keyed by its citation ID (R195), or is named in the realization's list of
  untraced criteria. That list is a list of criterion IDs the check reads, not prose. Verify also fails when a
  collaboration graph or an untraced entry names no criterion in force. The form of the realization's sections and of
  the list is the check's functional spec's.
- R113 (directed, P28 and P33; revised by the Council, O157 and O158, 2026-12-03; serves R112): Design criteria and
  functional criteria relate n-to-n, because code organization follows the architecture (layers, redux, a single
  component), so no functional spec owns a design criterion. The link is the feature's realization (R190), held by
  `code-controller`, not a `mapping.md` kept by the workflow. The mapping view is generated from the functional specs'
  citations (R191). The roll-up reads the realization, not the functional criteria's citations alone.
- R167 (directed, the Council 2026-11-30, Q86: "The criteria IS evals for skills, and the criteria IS vitest tests for TS/JS code (or jest or bun test or storybook stories), and the criteria IS pytest tests for python code"; serves R112, R113; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J17 (C4, V7); was: "its vitest, jest, or bun tests or its Storybook stories; for Python, its pytest tests"): The functional spec is not shaped like the design spec. Its criteria are its tests: for an agent skill,
  its eval cases; for code, the tests the project's own test runner runs for that code, whatever the language. A functional criterion's verdict is its test's verdict, and the realization's edges reach those tests through
  the pieces' specs (R190). (Revised by the Council, O157 and O158, 2026-12-03: it said a mapping row names the tests.)
- R168 (directed, the Council 2026-11-30, P34: "the graph is very important to reduce the chance of ambiguous tests that flip-flop"; serves R167; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J26; was: "A decision table or a state list takes the graph's place when it fits the behavior better"): A functional spec holds its intent, its use cases, and a decision graph that
  `code-controller`'s Architect draws from the design criteria and use cases before any test exists (R163). Its tests are
  derived from the graph's edges, one per pair of path class and edge. A decision table takes the
  graph's place when the behavior is a combination of conditions, and a state list when the behavior is a set of
  states and the moves between them. The design spec keeps its own graph.
- R169 (directed, the Council 2026-11-30, O81; serves R168): Each test or eval case names the graph edge it covers.
  The spec carries no table that links edges to tests; a check lists each edge that no test covers.
- R170 (directed, the Council 2026-11-30, O82; serves R168, R82): A spec's decision graph is a section of the spec
  file, at both rungs, so an edit to the graph makes the verdicts derived from it stale (R82). There is no separate
  `graph.md`. A feature has one flowchart for each independent decision.
- R171 (directed, the Council 2026-11-30, O84; from UC*, G6: the Council judges a result without reading what the tests do not need; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): A spec carries only the diagrams its tests are derived from. A diagram
  that explains, such as a sequence, architecture, or data-flow diagram, goes to the documentation: the website for
  the product, the README for how the code is built. A design spec may keep one that helps the Council judge it.
- R172 (directed, the Council 2026-12-01, Q92: "add a specific `flaky` state for it so that we can identify them. If we run them specifically n times and it keep passing, we can mark it out of the `flaky` state"; and Q105, Q106; serves R82; from UC1.8, G6, with R203: a `flaky` base verdict is not already failing, and its reruns decide; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J31; was: "5 by default", now [`src/verdicts/config.spec.md`](../../src/verdicts/config.spec.md) R3): A criterion whose check gives different results on an unchanged state is `flaky`. A `flaky` criterion does not
  pass a gate. It leaves `flaky` only when its check, run on its own the configured number of times in a row, passes
  every time; any failure keeps it `flaky`. That number is the `flakyReruns` setting (R175), which has a fixed default; its value is the config piece's functional spec's. The reruns
  happen at the gate, for each criterion whose standing row reads `flaky` (directed, Q112), and `flakyReruns` is a
  whole number of at least 1 (directed, Q113).
- R173 (directed, the Council 2026-12-01, Q98: "even if the gate failed, the Council may override that and push forward ... allow other parts to fail as `known-issue`, so that they can keep the work focused on one thing. When resume working on that feature, agent should show these issues so the Council can pick them up"; and Q107; serves K9, R13): Only the Council marks a failing criterion `known-issue`, with its reason, to keep a change focused on one
  part of a feature. A `known-issue` passes the gate. Resuming work on the feature lists each of its known issues for
  the Council to pick up. It does not replace `declined`: a known issue is to be done later, a declined criterion
  never.
- R174 (directed, the Council 2026-12-01, Q98; serves R112, R173): A design criterion's roll-up is the worst verdict
  among the verdicts over its realization (R190), in this order from worst: `strained`, `flaky`, `unevaluated`,
  `declined`, then `known-failing` and `known-issue`, then `holds`.
- R175 (directed, the Council 2026-12-01, Q106: "add a config file for deterministic values. Instructions uses references"; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was: it named the two files, `.agents/cyber-sdd/config.json` and `~/.agents/cyber-sdd/config.json`, now in [`src/verdicts/config.spec.md`](../../src/verdicts/config.spec.md); from UC15, UC15.1, G14; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): A setting that is a value, such as a number or a flag, lives in layered config files:
  the repository's file, over the user's file, over the plugin's defaults, so the first layer that sets a value
  answers. Where each file sits is the config piece's functional spec's. A setting that is instructions stays a
  reference. `config-sdd` changes both.
- R176 (directed, the Council 2026-12-01, Q93 O86; serves R103; from UC1.8, G6; its "serves R103" names no statement in force; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): A base verdict that reads as unevaluated because a
  later commit changed its inputs counts as no base verdict, so a failure is already there only when the change
  touched none of the criterion's inputs.
- R177 (directed, the Council 2026-12-01, Q95; serves R173): A criterion the Council declined stays `declined` when its
  check runs again; the run's verdict is recorded beside it, and only the Council lifts the decline, until the criterion's statement is
  reworded (R215).
- R178 (directed, the Council 2026-12-01, Q94; serves R167, R82): A functional verdict row names the test or eval case
  it records; the edges it covers are read from the case.
- R179 (directed, the Council 2026-12-01, Q108; serves R67): When two tentative statements conflict and nothing
  carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open questions and
  the spec is not ready until the Council answers.
- R180 (directed, the Council 2026-12-01, F36; revised by the Council, Q152 O164, 2026-12-03; serves K2; citation revised by an agent 2026-12-13, since K2 no longer repeats K5 (cold spec judge's finding J5); was: "K2's newer induction"; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J14 (C7), which found it contradicted R179 and K7 for tentative statements; was: "for every state"; from UC2.3, UC3.4, K5, K7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): When two
  induced statements conflict, or two assumed ones, the older one is changed and the newer one wins; for induced
  statements this is K5's newer induction. It does not govern two tentative statements: K7 and R179 do.
- R181 (directed, the Council 2026-12-01, Q109; serves R174, R173): When a design criterion's failing realization verdicts
  are both `known-failing` and `known-issue`, it rolls up to `known-issue`, so it is still listed on resume.
- R182 (directed, the Council 2026-12-01, Q110; serves R173): A `known-issue` criterion whose check passes again
  becomes `holds`, and its row notes the known issue it cleared.
- R183 (directed, the Council 2026-12-01, Q111: "generally yes, and when the Council invoke the controller skill (spec, implement) directly, no workflow is involved and the controller just write"; revised by the Council 2026-12-08, Q180 O217, R216; serves R173, R82): The Council's
  `known-issue` mark is written by the controller that owns the verdict record: `code-controller` for a functional row,
  `spec-controller` for a design row. Within the workflow, the workflow takes the Council's mark and sends it to that controller.
- R184 (directed, the Council 2026-12-01, P36: "yes, and the skill should be develop with /cyber-agentkit:skill"; revised by the Council, Q134 O133, 2026-12-03; revised by an agent from the Council's decision Q239 O378, 2026-12-09, parent R240; was: the `sdd.skill-method` setting; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J1 (V7, V8); was: "Each is TS under the package's `src/`, its criteria are its vitest tests (R167), and the skills call it as a skill script or a `cyber-sdd-2` subcommand"; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J11 (C7), one home per fact; was: "A verdict rule that needs no judgment is code, not instructions", "Each is a piece of code whose criteria are its tests (R167, R194)", and "This list is a set of instances of R194, not a closed list", which R194 holds; serves R167, R70, R194; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "so each is code by R194, not instructions", "The skills call that code instead of working the rule out", and "where the code lives and how a skill calls it"): These verdict rules need no judgment, so each gives the same answer on every run over the same input and is tested, as R194 says, and none is left to an agent's reading of instructions: the roll-up order (R174, R181),
  which verdicts pass a gate (K9), staleness of a row (R82, R176), whether a failure is already there at the base
  (R103), leaving `flaky` (R172), a `declined` that stands (R177), a known issue that clears (R182), and the config
  precedence (R175). The skills apply that tested rule instead of working it out; where the rule is carried out and how a skill
  reaches it are the realization's (R190). An agent keeps only the
  judgment: which criteria a change touches, and placing the Council's marks. The skills that call it are built with
  the `sdd.builder.agent.skill` setting (R128, R240), `cyber-agentkit:skill`.
- R188 (directed, the Council 2026-12-03, Q132 O125; revised by an agent from the Council's decision Q219 O321,
  2026-12-09, parent R227; was: /develop save and /develop resume; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W3 (V7, C4); was also: "(`dependencies` in `plugin.json`)", the manifest's own form; from session UC6, UC7; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): sdd declares `repobuddy` as a plugin dependency, as it
  declares `cyber-agentkit`: `/sdd:sdd save` and `/sdd:sdd resume` save and resume
  through `repobuddy:checkpoint`.
- R185 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W5 (C7), one home per fact; replaced by R208 and R212, which the Council directed; was: (directed, the Council 2026-12-01, Q118 O99; revises R112 and O72; serves R113, R105; superseded in part, Q138, O157, O158, and Q140, 2026-12-03) a mapping row the Oracle finds thin carries a coverage mark in `mapping.md`, and the roll-up reads a marked row as `unevaluated`; the mark clears when the Oracle no longer finds the row thin): R208 and R212 hold the coverage mark over the realization. Its ID is not reused.
- R186 (retired, the Council 2026-12-03, Q137 O136; was: the roll-up is the workflow's work, run by script over the verdicts `code-controller` returned and the mapping, then sent to `spec-controller` as a Write): Retired by the Council's decision
  Q137 O136. Replaced by R192. The ID is not reused.
- R114 (retired, O72, 2026-11-30; was: each design criterion has an acceptance check): Retired by the Council's decision
  O72. The ID is not reused.
- R115 (retired, O72, 2026-11-30; was: the Oracle reads a disagreement between a design criterion's acceptance check and its roll-up as a finding): Retired by the Council's decision O72. The ID is not reused.
- R189 (directed, the Council 2026-12-03, Q140, confirmed; serves R105, R190; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The roles around the realization are
  these. `code-controller`'s Architect splits the implementation into pieces and writes `realization.md`. Its Builder writes
  each piece's spec, its code, its tests, and the edge citations. The Oracle, at the workflow, judges once that a
  collaboration carries out all of its design criterion, when the realization is written or changed. The workflow
  routes, and never reads `realization.md`.
- R190 (directed, the Council 2026-12-03, O157 and O158; revises R112, R113, R118, R167; serves R112, K13; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J18 (C4, V7); was: "at `.agents/spec/<feature>/realization.md`", the path [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md) holds; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix N26; was also: "(R1 is itself an edge of the design graph)"): Each
  feature gets a realization, the functional spec of the feature, in a file named `realization.md` that sits with the
  feature's design spec.
  `code-controller` holds it, and its Architect writes it (the motive model's Architect owns the relations between parts).
  For each design criterion it holds a collaboration graph over pieces. Each
  edge cites a piece's intent part or carries an integration test. It replaces `mapping.md`, and the black-box tests
  R112 named move into it. A feature of one piece may inline it. Evidence for the name:
  [`.research/use-case-realization/conclusion.md`](../../../../.research/use-case-realization/conclusion.md), and the
  name's rationale is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) (retired R204;
  the citation revised by an agent from the Council's decision 2026-12-13, Q7 O12; was: "(R204)").
- R191 (directed, the Council 2026-12-03, Q138; serves R190, R113, R168; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "by an import-like `serves:` citation", "by script", "is cached by the hashes of its inputs", and "are scripts"; from UC2, UC3, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A design criterion links to the intent parts
  of the functional specs that serve it by a citation written in the functional spec, which names the criterion by its citation ID (R195) and is read
  without judgment; its form is [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md)'s (E18). Inside a
  functional spec the chain is intent, use cases, decision graph, edges, tests (R168). The mapping view is generated
  from the citations, the same on every run. A citation proves a relation, never completeness: each judged link (a criterion to an
  intent, a graph to an intent) is judged once, and the judgment stands until one of its inputs changes (R196). Edge coverage
  and test verdicts are decided without judgment, the same on every run over the same input.
- R192 (directed, the Council 2026-12-03, Q137 O136, and its idea of 2026-12-02: "the impl controller only need to run a filtered list of check/test"; replaces R186; serves R112, K13, R184; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was: "a reference such as `feature-a#R1, R2?`", whose form `code-controller`'s functional spec holds; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "selects the tests involved by script", "by the reverse index of the realizations", and "by script (R184)"; from UC2, UC3, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The asked rung answers. For design criteria
  the workflow forwards to `code-controller` a reference that names the feature and the design criteria asked for,
  in the form `code-controller`'s functional spec gives. `code-controller` reads the realization itself,
  runs only the tests the realization ties to the criteria asked for, chosen without judgment so that the same Ask
  runs the same tests every time, and returns one verdict per design criterion, with the edge and test verdicts as
  evidence; `spec-controller` records it. Code-first, the workflow asks `code-controller` which design criteria a change touches, and
  the answer names each design criterion whose realization stands on a file the change touched, the same answer every
  time for the same change. How the tests and the criteria are found is `code-controller`'s functional spec's (E66,
  E77). Controllers never talk to each other. The design gate is decided from these verdicts without judgment, the
  same for every caller (R184).
- R193 (directed, the Council 2026-12-03, Q151 O162; serves R190, R189; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): `spec-controller` never writes a file named
  `realization.md`. A file is recognized as one by its name alone; no front-matter field marks it.
- R194 (directed, the Council 2026-12-03, Q134 O133; serves R184, R190; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J17 (C4, V7); was: "vitest tests"; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "Which rules become scripts" and "becomes its own piece, with its code, a functional spec, and tests the project's own test runner runs, and the realization cites it"; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J33; was also: "[cyber-agentkit#449] asks that SHP-3 require unit tests for the script.", a task for another repository, now under References): Which rules need no judgment is a split decision
  of `code-controller`'s Architect. A rule that needs no judgment gives the same answer on every run over the same
  input, the project's own test runner tests it, and the realization cites where it is carried out; how such a rule is
  split out is [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md)'s (Split). `cyber-agentkit` keeps the craft of writing the script; its SHP-3
  finding (a step that applies fixed rules to data is a script, not prose) returns through Reconcile as a split change. Evidence:
  [`.research/deterministic-extraction/conclusion.md`](../../../../.research/deterministic-extraction/conclusion.md).
- R195 (directed, agent choice accepted, Q135 D10; serves R192; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J18 (C4, V7); was: "such as `implement#R1`", the form [`src/realization/select.spec.md`](../../src/realization/select.spec.md) E1 holds; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The key that joins a design criterion to its
  realization, its citations, and its verdicts is the citation ID: stable, unique to one criterion of one spec, and
  never free text. Its form is the realization selector's functional spec's.
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F1.
- R196 (directed, agent choice accepted, Q135 D11; serves R82, R58; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "records the hashes of its inputs, so that a stale row is recomputed from them"; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Each verdict row records what its inputs were when it
  was written, so that once any of them has changed the row is read as stale, never as passing, except as R215 says,
  and is recomputed; how the inputs are recorded is [`src/verdicts/hash.spec.md`](../../src/verdicts/hash.spec.md)'s. [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F2.
- R197 (directed, agent choice accepted, Q135 D12; serves R13, R82; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J18 (C4, V7); was: "the merge-base of the work with trunk", a git command's term; from UC1.8, G6; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): "Base" has three names, one for each of three
  commits: the change base is the last commit the work shares with trunk; the spec revision is the commit at which the spec
  last changed; the checkpoint commit is the commit a saved checkpoint records. A statement says which it means.
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F3.
- R198 (directed, agent choice accepted, Q135 D13; serves R82; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J1 (V7, V8); was: "carries a trailer such as `Spec-Revision: feature-a R12`"; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A commit that revises a spec records in itself
  which spec and which statements it revised, in a form a script reads without judgment; the form is the one the
  evidence names. [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F4.
- R199 (directed, agent choice accepted, Q135 D14; serves K1, R55; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J1 (V7, V8); was: the line's form spelled out; from UC*, G8, A4; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Every statement line carries its ID, its
  state, its sources, and its text in one fixed form, and a validator checks it. The form is the statement piece's
  ([`src/spec/statement.spec.md`](../../src/spec/statement.spec.md)).
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F5.
- R200 (directed, agent choice accepted, Q135 D15; serves R191; from UC*, G8, A4; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A reference to a statement is a Markdown link or an ID
  citation, never a word match. [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F8.
- R201 (directed, agent choice accepted, Q135 D16; serves R184; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J1 (V7, V8); was: it named the shared source file; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J19 (V8); was: "share one source, not one per skill, so", how the code is packaged, now [`skills/skills.spec.md`](../../skills/skills.spec.md) R11; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A verdict rule or command
  gives the same result for the same input whichever skill calls it.
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F10.
- R202 (directed, agent choice accepted, Q135 D17; serves R184, R201; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J1 (V7, V8); was: it named each controller's `scripts/` folder; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J19 (V8); was: "Each controller ships, with itself, the scripts it calls, built from that shared source", how the code is packaged, now [`skills/skills.spec.md`](../../skills/skills.spec.md) R11; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "the scripts it calls" and "from its own installed skill"; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Each
  controller, `spec-controller` included, runs the verdict rules and commands it calls, the ones that record verdicts among them, itself,
  without calling another skill or controller; how they ship with it is
  [`skills/skills.spec.md`](../../skills/skills.spec.md) R11. [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F11.
- R203 (directed, the Council 2026-12-03, Q154 O168; serves R13, R172, R176; from UC1.8, G6; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A `flaky` base verdict is not already
  failing. The reruns R172 sets decide: a criterion that fails on every rerun is charged to the change.
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F9.
- R204 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J9 (V8, C3, C5); was: (directed, the Council 2026-12-03, RUP; serves R190) "Realization" cites the Rational Unified Process, and the name stays; the doc that defines it says once how it differs from RUP's use-case realization and that a realization shows how parts carry out a criterion, not that it is met): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1. Its ID is not reused.
- R205 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J9 (V8, C3, C5); was: (directed, the Council 2026-12-03, Q142; serves R168, R191) The functional spec stays. Its decision graph is what makes completeness decidable.): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D2; R168 states the functional spec and its graph. Its ID is not reused.
- R206 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J9 (V8, C3, C5); was: (directed, the Council 2026-12-03, Q145 O147; serves R190, R192) pieces are parts of one implementation set; a cyber-truss Connection is set-level and does not route a feature to pieces, so routing at the piece level is still needed): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D3; R192 states the piece-level routing. Its ID is not reused.
- R207 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J9 (V8), a task for another repository; was: (directed, the Council 2026-12-03, Q147 O153) The Motive Model moves from cyberplace to civitas. Cyberplace's agent-configuration pages move to their owner too.): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D4. Its ID is not reused.
- R208 (directed, the Council 2026-12-03, Q155 O171; revised by the Council, Q160 O178, 2026-12-04; replaces R185's mark on a mapping row; serves R189, R191, R192; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J22; was: "cached by the hashes of its inputs (R191)"):
  The Oracle's once-per-collaboration judgment (R189), which stands until one of its inputs changes (R191, R196), is the coverage mark.
  When it finds a collaboration thin, unable to carry out its design criterion, `code-controller` returns that criterion as
  `unevaluated` whatever its test verdicts are. The mark clears when the collaboration is revised and the Oracle no
  longer finds it thin. The Oracle still writes no verdict (R116). Where the mark lives, and how it reaches
  `code-controller`, is R212.
- R209 (directed, the Council 2026-12-03, Q156 O173; replaces R118; serves K2, R190): The edges of a realization are
  induced, since the Architect reads them off how the code is split. A newer induction overrides one; an edge the
  Council approves or directs is settled.
- R210 (directed, the Council 2026-12-03, Q157 O175; serves R13, R176, R203): A `known-issue` or `declined` base
  verdict counts as already failing, since the Council already accepted that failure. `flaky` is the exception (R203).
  [Evidence](../../../../.research/deterministic-extraction/conclusion.md), F9.
- R211 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J9 (V8, C3, C5), definitions with no use case; was: (directed, the Council 2026-12-04, Q158 O177 amended; answers Q144 with [cyber-truss#101](https://github.com/cyberuni/cyber-truss/issues/101)) Workflow and controller get no collective name, and a connection is a relation that must hold, never a place an actor sits; where an actor works is not part of its definition, and a statement names the place where it matters): Its content is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D5. Its ID is not reused.
- R212 (directed, the Council 2026-12-04, Q160 O178; revises R208; serves R189, R191, R192, R196; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W13 (C7); was also: "The workflow still never reads `realization.md` (R189), and controllers still never talk to each other (R192).", which R189 and R192 state; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was: "such as `feature-a#R1, R2? thin: R1`", whose form `code-controller`'s functional spec holds; revised by an agent from the Council's decision 2026-12-13, Q11 O22, in the sweep for J22; was: "The row records the hashes of its inputs (R196), so it is stale"): The Oracle's thin
  finding, the coverage mark of R208, is recorded by `spec-controller` as a row in the design spec's `verdicts.md`, the record
  where `spec-controller` records design verdicts. When the workflow asks `code-controller` for design criterion verdicts, it sends the
  mark with the Ask: the Ask names the design criteria asked for and which of them the mark finds thin, and
  `code-controller` returns a thin criterion `unevaluated`. The
  row is stale once the realization or the criterion changes (R196).
- R213 (directed, the Council 2026-12-04, O181; Q161 O185, 2026-12-04: a reference setting; revised by an agent from the Council's decision Q239 O378, 2026-12-09, parent R240; was: layered like `sdd.skill-method`; revised by an agent from the Council's decision Q254 O410, 2026-12-11; was: an eval case can then point the setting at stub controller skills in its fixture; serves R70, R128; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W3 (V7, C4); was: "calls each controller by name with the Skill tool" and "not a `config.json` value", the first now in [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md); revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J20 (V8); was also: ", which cuts tokens", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D12): `implement-workflow` resolves its controllers by the setting
  `sdd.controllers`, which defaults to `sdd:spec-controller` and `sdd:code-controller`, and calls each controller by name. An eval case can then replace the controllers with the test runner's built-in stubs, so the implement evals
  test the call shapes and the handling of the replies, the contract, and not the controllers again. `sdd.controllers` is a reference setting, layered plugin, user, repo, and managed like `sdd.builder.agent.skill`,
  not a value setting (R175).
- R214 (directed, the Council 2026-12-08, Q169 O191, amends O79; serves R167, R169; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was: "Its title names the spec and the edge, as `spec E57: ...`", whose form [`src/edges/uncovered-edges.spec.md`](../../src/edges/uncovered-edges.spec.md) holds; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J17 (C4, V7); was: "A vitest test", the runner the edge check's functional spec names): A test the project's own test runner runs covers a functional
  spec's edge when the test decides exactly what the edge says, as when a script subcommand fully decides it. Its title
  names the spec and the edge it covers, so that the edge check reads the coverage from the title alone. An eval case
  stays the coverage for an edge that needs a model's behavior.
- R215 (directed, the Council 2026-12-08, Q168 O190; serves R173, R177, R196): A `declined` or `known-issue` row stands
  until its criterion's own statement changes. A change to the criterion's code, to its check (a test or an eval), or to
  any other input does not stale it, so R58 and R196 do not read such a row as `unevaluated` for those. When the
  criterion's statement is reworded, the row no longer stands: the decline or the mark is no longer in force, and the
  workflow sends the criterion back to the Council to be asked again.
- R216 (directed, the Council 2026-12-08, Q176 O209 and P42; revised by the Council 2026-12-08, Q181 O219, R219; revised by the Council 2026-12-09, Q221 O332; revises R70; serves R105; was: Only the workflow takes input from the Council. The controllers, `spec-controller` and `code-controller`, are called by name by the workflow and never by the Council: each skill's description is `By name only`, so no request matches it, and it is `user-invocable: false`, so it is not in the Council's command list. The Council's words, where design and functional criteria, intent, and fixes are rarely told apart, are sorted in one place, the workflow, before any controller is called. A controller has no mode of its own that acts as the workflow for its set.; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was also: "each one's description is `By name only`, so no request matches it, and it is `user-invocable: false`", now [`skills/skills.spec.md`](../../skills/skills.spec.md) R10; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J28; was: "Only the entry point takes input from the Council."): Of the
  skills that carry a change to a feature, the entry point, the workflows, and the controllers, only the entry point takes input from the Council. The workflows and the controllers are called by name only and are not
  user-invocable: each one's description matches no request, and none is in the Council's command list. How a skill's
  front matter does this is the skills' functional spec's. The Council's words, where design and functional criteria, intent, and
  fixes are rarely told apart, are sorted in one place, the entry point, before any controller or workflow is called. A
  controller has no mode of its own that acts as the workflow for its set.
- R217 (retired, the Council 2026-12-08, Q197 O260, Q204 O297, replaced by R221 and R223; was: the workflow skill is named `develop`, not `feature`; its verbs stay routes of it: create, update, deprecate, delete, save, and resume, plus `spec-controller` and `code-controller`): Its ID is not reused.
- R218 (retired, the Council 2026-12-08, Q181 O219, replaced by R219; was: the controllers keep their names, `spec-controller` and `implement-workflow`, for now; a rename after R216 is a separate decision): Its ID is not reused.
- R219 (retired, an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8), naming and its history; was: (directed, the Council 2026-12-08, Q181 O219, Q182 O223; revises R218; its verb sentence superseded by R227, 2026-12-09) a controller is named with a noun for the set it holds and a workflow with a verb for its act; the controllers are `spec` and `code`, `code` once `implement`): The naming rule is [`skills/skills.spec.md`](../../skills/skills.spec.md) R5, and its history is [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D6. Its ID is not reused.
- R220 (directed, the Council 2026-12-08, Q197 O260, Q198; serves R105; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8); was also: "With AI, each person works outside their own expertise, so", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D8; from UC15, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The plugin is `sdd`, the software-development
  plugin for every member of a team, whether PM, designer, engineer, or writer. The unit a person installs is the
  domain, not the actor. The plugin holds every workflow and
  controller for building software, in one folder per set and per workflow. It depends on truss for the engine and
  contracts, and on no other domain plugin.
- R221 (directed, the Council 2026-12-08, Q190, F95; revises R217; refined by R227, R231; revised by the Council
  2026-12-09, Q225 O340; was: The plugin's main entry point is `/sdd:sdd`. A skill named after its plugin is that plugin's main entry point. It takes a request (a prompt) or a direct edit to any set. A direct edit goes to the set's controller, which checks it within the set. Every workflow that declares a role for a set the request or edit touches picks it up, by a lookup over the declarations and not by a judgment, and an affected set a workflow cannot write is routed to the workflows that own it. A workflow is a declaration, not a skill, so the plugin ships a few entry points, and the workflows and controllers carry no description of their own.; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was also: "its declaration, `metadata.reads` and `metadata.owns` in its `SKILL.md` front matter", now [`skills/skills.spec.md`](../../skills/skills.spec.md) R9; from UC*, G11; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The plugin's main entry point is `/sdd:sdd`. A skill
  named after its plugin is that plugin's main entry point. It takes a request (a prompt) or a direct edit to any set.
  A direct edit goes to the set's controller, which checks it within the set. Every workflow that declares a role for
  a set the request or edit touches picks it up, by a lookup over the declarations and not by a judgment, and an
  affected set a workflow cannot write is routed to the workflows that own it. A workflow is not reached by the
  Council: it is a skill called by name only (R216), and what the lookup reads is its declaration of the sets it reads
  and the sets it owns, kept with the skill, not a description; the declaration's form is the skills' functional
  spec's. So the plugin ships a few entry points, and
  the workflows and controllers carry no description the Council's requests could match.
- R222 (directed, the Council 2026-12-08, Q204 O297, Q206 O300, Q207 O302; amended by R228; serves R221; revised by an
  agent from the Council's decision Q240 O384, 2026-12-09, parent R241; was, in the table: `implement-workflow` reads `{spec}`
  and owns `{code, test}`; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J2 (V8); was: it ended with a design note giving the reason and a future alternative, now [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md); revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8); was also: "The three other workflows keep these descriptive labels until each is built.", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D11; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J21 (C5); was also: "Each workflow distills a change's intent within its own span, or abstains."; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J26; was: ", unless a policy needs a chain"; from UC2, UC3, UC9, G2, G3; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Workflows are narrow: one per
  directed edge between sets. A workflow that carries one policy over a chain of sets exists only where the Council
  directs one (ADR-0039). They are:

  | Workflow | Reads | Owns |
  | --- | --- | --- |
  | `implement-workflow` | `{spec}` | `{code, agent}` |
  | Spec from PRD | `{PRD}` | `{spec}` |
  | Spec from Mockups | `{mockups}` | `{spec}` |
  | Mockups from PRD, only where the mockups can be written | `{PRD}` | `{mockups}` |

  A workflow never writes its inputs, so `implement-workflow` cannot rewrite the spec to fit the code. A workflow writes a
  change into the sets it owns only when the sets it reads hold the criteria the change's intent implies; otherwise it
  writes nothing in its own sets and routes the change as below. Each controller induces the statements of its own set only. No
  workflow runs backward. A change that starts in the code reaches the spec, the mockups, and the PRD by routing: each
  workflow routes the root intent, unchanged, to the owners of an input set that does not hold the criteria the intent
  implies. Spec-first is `implement-workflow`'s strain policy: a code change whose intent the spec does not hold waits on the
  spec's owners. Rationale:
  [ADR-0039](../../../../docs/adr/0039-sdd-v2-workflows-are-narrow.md).
- R223 (directed, the Council 2026-12-08, Q204 O297; revises R217, R219; revised by an agent from the Council's
  decision Q240 O384, 2026-12-09, parent R241; was, in the first sentence: The workflow from `{spec}` to
  `{code, test}`; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J2 (V8); was: "The reuse is made safe this way. The rename and the reuse ship in one release, whose changeset states both. `skills/skills.spec.md` records the name's history. The eval records that carry the controller's old ID are refreshed before the workflow has any. A check in `pnpm verify` flags ...", release tasks dropped; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8); was also: "which `develop` was. The name was the controller's until it became `code` (9ea62b95). Reusing the name confuses no reader: the name's history is recorded with the skills' names", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D7 and `skills/skills.spec.md` R8; from UC15.4, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The workflow from `{spec}` to
  `{code, agent}` is named `implement-workflow`. The repository's verify fails when `implement-workflow` is called
  with a controller's call shape, such as a Write.
- R224 (directed, the Council 2026-12-08, Q191 O257, Q200 O267; serves R220; revised by an agent from the Council's decision Q239 O378, 2026-12-09, parent R240; was: generalizing `sdd.skill-method`; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J19 (V8); was: "The parts no reference can change, how checks run and which tests a criterion selects, are runner adapters in code.", now [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md) Runner adapters; from UC15, UC15.2, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J29; was: "such as end-to-end tests", which R241 says are no set): The plugin's controllers include `spec-controller`
  and `code-controller`. There is one controller per set, never one per technology. `code-controller` builds each kind of artifact by a
  method reference for that kind, generalizing `sdd.builder.agent.skill`, which a repository changes with the `reference`
  skill's customize. A repository's override of a method reference never changes how checks run or which tests a
  criterion selects. A set with its own criteria and its own clock, such as the mockups (R222), gets its own controller.
- R225 (directed, the Council 2026-12-08, Q208, F98; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J20 (V8, C5); was also: "and owning a set is a choice about how much autonomy agents have there", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D15, and its last sentence, now R257; from UC3, UC16.1, G3, G15; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A workflow owns a set only if it can write
  it. No workflow owns `{PRD}`.
- R257 (directed, split from R225 by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec
  judge's finding J20 (C5); R225's state and sources: the Council 2026-12-08, Q208, F98; from UC16.1, G15; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case or goal cited): A change that reaches a set
  no workflow owns, from below, is raised as an obligation to a person and is not written.
- R226 (directed, the Council 2026-12-08, Q205 O299, Q210 O304; serves R221; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J7 (C5); was: "written" and "raised" each carried an adverb of speed with no measure; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J10 (C5); was: "is kept up to date like any other artifact. As a guideline, it is updated at the transitions a reader acts on"; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J20 (V8); was also: "A tracker comment notifies people and cannot be unread, so it", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D13, and the obligation cited R225, now R257; from UC16, UC16.2, G15; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Issues and epics are persisted sets: an
  epic can hold a PRD, and an issue can hold stories. A request from a prompt is not a set. A persisted set, such as an
  issue, an epic, or a checkpoint, is updated at each transition a reader acts on: when the work starts, when it is
  blocked, at each gate and each pull request, and when it is done. A change that must propagate up is
  written, or raised as an obligation (R257), without waiting for a transition. A tracker comment is approved once
  at the start of the run, not at each comment.
- R227 (directed, the Council 2026-12-09, Q219 O321; refines R221; from UC*, G11; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The entry point is not a router. It reads a
  request as prose, works out its intent, and finds the sets the intent touches by asking each set's controller; it
  never picks a path by a verb or a keyword in the request. Its arguments are `save`, `resume`, or a prompt: `save` and
  `resume` are the only words it routes by, and they stop and continue work on a feature as the session spec says.
  Create, update, deprecate, and delete are kinds of intent, not commands.
- R228 (directed, the Council 2026-12-09, Q215 O313; amends R222; from UC3, G3, G7; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A change that starts in the code reaches the spec
  as it did before R222: the statements `code-controller` induces from it are placed in the spec by `spec-controller`, each as induced, and a
  conflict with a settled statement goes to the Council. `implement-workflow` writes no statement itself; the placement is
  `spec-controller`'s, so `implement-workflow` still never writes its inputs.
- R229 (directed, the Council 2026-12-09, Q217 O317; from UC*, G6, K9: each use case ends in a complete change, whose gate reads these verdicts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A verdict record is a record of a check, not a statement of the
  spec set. `implement-workflow` sends each design criterion's verdict to `spec-controller`'s Write, which records it in the design spec's
  `verdicts.md`; this is not a write of `implement-workflow`'s inputs.
- R230 (directed, the Council 2026-12-09, Q218; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W7 (C3); was: "Each workflow decides which actors it needs. 'The workflow' that R105 places the Oracle at is `implement-workflow`; ...", a definition; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J21 (C5); was: "only the actors it needs" and "a workflow that needs no Oracle"; from UC*, G6; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A workflow runs only the actors a criterion places at it: `implement-workflow` runs
  the Oracle that R105 places at the workflow, and a workflow at which no criterion places an Oracle runs none.
- R231 (directed, the Council 2026-12-09, Q220 O330; refines R221; revised by the Council 2026-12-09, Q230 O354; was: A change to a set is gated within that set before it affects any other rung. The set's gate runs first, and only a change that passes it is picked up by the workflows that read the set, by R221's lookup. A change that fails the gate stays in its set, and its findings go to the Council. So spec work on a new feature runs the spec gate, and `implement-workflow` picks the spec up only once it passes.; from UC9, UC2.4, G1: implementation follows only once the spec is ready; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J24 and J23; was: no use case or goal cited): A change to a set is checked within that set before it affects
  any other rung: a change to the spec set by its readiness (K14), and a change to the implementation set by its gate
  (K9). The set's check runs first, and only a change that passes it is picked up by the workflows that read the set,
  by R221's lookup. A change that fails the check stays in its set, and its findings go to the Council. So spec work
  on a new feature runs the spec's readiness check, and `implement-workflow` picks the spec up only once it is ready.
- R232 (directed, the Council 2026-12-09, Q224 O338; refines R231; serves R221; revised by the Council 2026-12-09, Q230 O354; was: Every workflow lookup runs only after the gate of each set the change touched has passed: after `spec-controller`'s Write for a new feature, an update, a repair after a missed need, a deprecation, or a deletion, the spec set's gate; after a direct edit of the code, `code-controller`'s Reconcile and then its gate, before `implement-workflow` carries the change up. A set whose gate fails runs no workflow, and its findings go to the Council. A spike is fine, especially to resolve a conflict in the spec: throwaway code, built outside any workflow to test something out, whose findings feed the spec, which then passes its gate before any workflow runs.; from UC*, UC3, UC9, G1, G3; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): Every workflow lookup runs only after each set
  the change touched has passed its check: after `spec-controller`'s Write for a new feature, an update, a repair after a missed
  need, a deprecation, or a deletion, the spec's readiness (K14); after a direct edit of the code, `code-controller`'s Reconcile
  and then its gate, before `implement-workflow` carries the change up. A set that fails its check runs no workflow, and its
  findings go to the Council. A spike is fine, especially to resolve a conflict in the spec: throwaway code, built
  outside any workflow to test something out, whose findings feed the spec, which is then ready before any workflow
  runs.
- R238 (directed, the Council 2026-12-09, Q230 O354, Q231 O357, Q232 O361, O362, Q233; refines R231, R232; serves K14, R221; revised by the Council 2026-12-13, Q214 O11; was: readiness was checked by script alone, with no judge's grade in it; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was also: it restated K14's distinction from the gate, the recorded row with its hash, and that a question kept open or one confirming an assumed statement does not count; from UC9, UC10, UC2.4, G7; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): What R231 and R232 check on a changed spec set before any workflow runs is spec readiness as K14 defines it, not the gate
  of K9 and R112. `spec-controller` checks it by script; the judging itself stays the judge's (R247). A conflict with a settled statement that `spec-controller` returns for the Council is also written as an
  open question of the spec, naming each statement in it but not writing the conflicting one, and is removed when the
  Council answers, so readiness sees it (Q231 O357). The spec rules' validate reads the house format of the project's
  own specs (Q232 O361). An open question that K14 does not count (O362, Q233) is marked in its text, so the script
  tells it apart without judgment.
- R239 (directed, the Council 2026-12-09, Q234 O367, Q236 O371, Q237; refines R224; serves R220; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J19 (V8); was: "stay runner adapters in code (R224)"; from UC15, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): The method
  references of R224 are the Builder's instructions, named `sdd.builder.<set>[.<variant>]`, beside the role references
  `sdd.oracle` and `sdd.architect`. The kind is the set; a variant names a craft that differs inside one set. Each
  reference says how the Builder builds or changes that kind, not only which skill to use. A stack, such as React,
  TypeScript, or Python, is no kind: the Builder reads it from the repository, and a repository's override of a
  reference may say how each part of the repository is built. How checks run and which tests a criterion selects
  stay outside every reference (R224).
- R240 (directed, the Council 2026-12-09, Q237, Q239 O378; refines R224, R225, R257; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8); was also: "(was `sdd.skill-method`)" and "ACED may later become `{agent}`'s controller.", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D9; from UC15, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): `{agent}` is a set, the agent
  configuration: skills, `AGENTS.md`, subagents, and commands. A skill is prose, too different from code to be a
  variant of `{code}`, so its reference is `sdd.builder.agent.skill`, whose default is the `skill` skill of
  `cyber-agentkit`. `implement-workflow` owns `{agent}` with `{code}`, and the `code` controller builds
  both, its Builder taking each piece's reference by the piece's set and variant.
- R241 (directed, the Council 2026-12-09, Q240, Q242 O384; revises R222, R223; from UC15, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix N28; was also: "; R222's table, R223, and the text that says `{code, test}` are revised to match"): Tests are not a set. Each set carries
  its own tests, written by its `.test` variant: `sdd.builder.code.test` for the code's tests, and
  `sdd.builder.agent.test` for a skill's evals, whose default follows `sdd.builder.agent.skill`, since that method
  writes the evals with the skill. `implement-workflow` reads `{spec}` and owns `{code, agent}`.
- R242 (directed, the Council 2026-12-09, Q234 O367, Q238, Q241 O382; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W4 (V8); was: "`{docs}` is owned by the Docs update workflow once it is built ([cyber-sdd#246](https://github.com/cyberuni/cyber-sdd/issues/246)), and `sdd.builder.docs`, whose default is `unional-skills:technical-writer`, ships with that workflow.", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D10; its citation of the obligation revised by an agent from the Council's decision 2026-12-13, Q10 O18, J20; was: "(R225)"; from UC16.1, G15; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): `{docs}` is the product's documentation:
  website content, blog posts, user guides, and manuals. JSDoc and code comments are part of `{code}`. No built
  workflow owns `{docs}`, so a change that reaches it is raised as an obligation (R257).
- R243 (directed, the Council 2026-12-11, Q258 O419; serves R213, R70; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W12 (V7, V8); was: "..., briefed with the call's intent and references, and in-session otherwise (the `sdd.delegation` default says so)"; the brief is [`skills/implement-workflow/implement-workflow.spec.md`](../../skills/implement-workflow/implement-workflow.spec.md)'s; from UC15, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): by default (the `sdd.delegation` setting), a workflow calls its controllers on a subagent
  where the harness can spawn one, and in-session otherwise. Either way, a controller's reply returns to the workflow as data and never ends
  the workflow's run.
- R244 (directed, the Council 2026-12-11, Q259 O420; serves R213; from UC15.3, G14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): a stubbed controller returns canned replies and does
  no work. A stubbed eval case checks only which calls the workflow makes and in what order, never a file effect a
  controller would have had; whether the work comes out right is tested in cases that run the real controllers.
- R245 (approved, the Council 2026-12-13, plan P1: "One bar, two readers, per reference"; serves K17, R239; ADR-0038; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J20 (V8); was also: ", so the producer and the judge cannot drift apart", now [ADR-0040](../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D14; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): Each lens reference states one bar twice: how the producer (K15) builds forward against it, and how the judge (K16) grades backward against it. The builder references (R239), `sdd.architect`, and `sdd.oracle` each carry both halves. The default of `sdd.builder.agent.skill` shows it: its build half is the `skill` skill's create and update, which end only when its check reports no failure, warnings included; its grade half is that check, run by the judge. A repository that overrides a reference overrides both halves together.
- R246 (approved, the Council 2026-12-13, plan P2; serves K9, R112, R245; ADR-0038: "each gate judged by a cold subagent ... three lenses"; revises R65, R112; revised by an agent from the Council's decision 2026-12-13, F5, which put "A finding ... blocks the gate as a `strained` verdict does" in K9, so the fact has one home; was: "A finding blocks the gate as a `strained` verdict does."; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J15 (C7), one home per fact; was also: "that did not write the work" and "It never edits the piece and never sees the reasoning of the work that produced it.", which K16 states; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): At the implementation gate, a judge (K16) grades each changed piece against its builder and architect bar (K17). Its finding blocks the gate as K9 says. The fresh review that Reconcile asks for on the implementation set is this judge: a piece has one cold reader, not two.
- R247 (approved, the Council 2026-12-13, plan P3; the Council 2026-12-13, Q212 O6: "Findings only — the spec judge returns findings, not a verdict; R116 stands unchanged"; Q214 O11: "Gate readiness on it"; serves K16, R245, K14; ADR-0038; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W11 (C7); was: "The spec is ready only when the judge's findings pass, and the pass is recorded for the readiness check to read (K14, R238).", which K14 states; revised by an agent from the Council's decision 2026-12-13, Q10 O18, in the sweep for the cold spec judge's finding J15 (C7), one home per fact; was also: "that did not write the spec" and "The writer does not grade its own draft.", which K16 states; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): A spec's review, and the validate checks that the script leaves to a reader, are graded by a judge (K16), loading the oracle lens and the spec's criteria. When no cold reader can be started, the writer's own check is returned as self-judged, and the Council ratifies it. The judge returns findings, not a verdict (R116). Its pass counts toward the spec's readiness as K14 says.
- R248 (approved, the Council 2026-12-13, plan P4: "Oracle is always cold"; serves R105, R230; was, in `implement-workflow`'s skill, the Oracle could be "this session"; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold spec judge's finding J15 (C7), one home per fact; was: "a cold reader that did not write the work it reviews", which K16 states; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): The Oracle reviews as a judge (K16) does: it is never the session that wrote the work it reviews.
- R249 (approved, the Council 2026-12-13, plan P5; serves R246, R247; ADR-0016; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J25; was: "Each verdict a judge gives records the judge's model"; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): By default a judge runs on a different model from the producer's, as v1's ADR-0016 set. Each judge records its model with what it returns, its findings or its verdict, as R65 requires of an eval's judge.
- R250 (approved, the Council 2026-12-13, plan P6; serves R246; follows v1: "encode the decision in the spec"; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): The Council accepts a departure from a check that is not a criterion by a directed statement in the piece's functional spec, naming the check ID and the reason, such as "SHP-3: the v1-source choice stays in prose". The judge reads the functional spec as part of its bar, so it does not fail the accepted departure. The statement stands until the Council changes it. It is not a `known-issue` mark (R173), which belongs to a criterion's row.
- R251 (approved, the Council 2026-12-13, plan P7; serves R246, R54, R258 (revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32; was: R78, here and twice in its last sentence); revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was: "After three failed rounds on the same finding, the finding goes to the Council with the failing lines.", which R78 holds; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): When a judge fails a piece, the producer remediates by four rules: it substantiates each finding or marks it `contested`; it names the rule and sweeps for other instances of it; it re-derives the fix from the rule; and it stops on a regression. A finding still failing at R258's cap goes to the Council as R258 says.
- R252 (assumed, from R250 by analogy, plan P6; from UC14; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N17; was: no use case cited): R250's acceptance applies to a check the spec judge grades, written in the design spec instead of a functional spec, and the spec judge reads it as part of its bar. It is assumed.
- R256 (directed, the Council 2026-12-13, Q8 O15: "Record one directed departure from C4/V7 under R252: the root design spec of a plugin names its skills, settings, references and files, because repositories type these names to call, customize or find its work"; serves R252, R250; covers predicted findings W3, W8, W12): C4, V7: the root design spec of a plugin names its skills, settings, references and files, because repositories type these names to call, customize or find its work. The departure covers the plugin's skills and their steps, such as `spec-controller`'s Write and `code-controller`'s Architect; its settings, such as `flakyReruns`, `sdd.controllers`, and `sdd.delegation`; its references and their defaults, `sdd.builder.<set>[.<variant>]`, `sdd.oracle`, and `sdd.architect`; and its artifact files, `realization.md`, `verdicts.md`, and `mapping.md`. The spec judge does not fail these names under C4 or V7.
- R253 (induced, from R69, R246, R249, UC14; closes Q213; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the cold spec judge's finding J8 (V7, C4); was: "a `holds` or `strained` row", and "keyed to the piece's spec file as `record functional --criterion <spec file> --judge <model>`", now [`skills/code-controller/code-controller.spec.md`](../../skills/code-controller/code-controller.spec.md) E129; revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W1 (C7); was also: it ended "It is assumed.", which contradicted its induced state; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix N25; was: "a judge model that did not write the work and recorded with that model"): The impl-judge's grade of a piece is a verdict (R69), not findings alone: a row that passes or fails the piece, given by a judge (K16) and recorded with its model (R249). It is recorded in the piece's own verdict record and keyed to the piece, not to a criterion ID, since verdict rows of the design spec are keyed to criterion IDs; the key's form is `code-controller`'s functional spec's. The spec judge's output stays findings, not a verdict (R116, R247).
- R116 (directed, P27; serves R105): The Oracle never writes a verdict. Its findings go back through the workflow as
  reconcile work, or to the Council when a settled statement is involved (R53).
- R117 (directed, P29; revised by the Council 2026-12-08, Q186 O231; was: the reference was named `sdd2.feature-oracle`; serves R105): The Oracle's instructions are the reference `sdd.oracle`, which the
  workflow loads and a repository or user may add to.
- R118 (retired, the Council 2026-12-03, O157 and O158; was: the rows of `mapping.md` carry their own state, assumed until the Council or a later induction settles them): Retired with `mapping.md`, which `realization.md` replaces (R190).
  The ID is not reused.
- R70 (directed, revised by the Council 2026-12-08, Q176 O209, R216; was: a part of the workflow gives the same outcome whether it runs inside the workflow or on its own skill; from UC*, G1, G2, G3: each use case reaches the same result however the workflow calls its parts; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J23; was: no use case or goal cited): A part of the workflow gives the same outcome however the
  workflow calls it.
- R105 (approved, Q74; revised by the Council, P27 and P33, 2026-11-30; "the workflow" read by R230; from UC*, G6, G13: the Council judges each result against its intent, and a cold reader reviews it; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J30; was: no use case or goal cited): The Oracle sits at the workflow level and reviews
  every feature the change touched, across the spec set and the implementation set, against what the product is for;
  the Architect stays per rung, and checks the structure within one set against the architecture. Both reconcile what
  is wrong. They keep to the change's scope: it is charged only with what it caused (R13), and a wider improvement they
  see is proposed apart from the change. The Oracle never writes a verdict (R116). At the implementation rung the Architect also plans how the
  code is split (directed, P33): see R189, R190, and the implementation controller's functional spec.

### The plugin's use cases

Moved from [implement](implement/README.md) with their states, IDs, and history, as the plugin's use cases, realized
by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller` (directed, the Council 2026-12-09, Q226 O346). In a
moved statement, "the parent" and [SDD](README.md) read as this spec, and "this workflow" as the plugin. Their
realization is [realization.md](realization.md), keyed `parent#R<n>` (assumed, Q226 O346).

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
  spec changes and is ready (K14), and the implementation does not change. ("passes its gate" revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238.)
- R21 (induced, from UC2.5): when an edit changes a feature's purpose so far that it no longer describes that feature,
  the Council is asked whether to update this feature or create a new one.
- R71 (assumed, from UC2.7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when the Council names a feature to update by statement edit and the feature does not exist, the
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
- R25 (directed, revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: ... before the spec gate.; from UC3.2, UC10, G7; revised by an agent from the Council's decision 2026-12-13, Q11 O22, to fix J24; was: no use case cited): A purpose or goal induced from an implementation goes to the
  Council for approval before the spec's readiness check (K14).
- R26 (induced, from UC3.3, K11): when an implementation edit is a conservative change, such as a refactor, no settled
  statement changes, and only the implementation gate runs.
- R27 (induced, from UC3.4, K5): when a statement induced from an implementation edit conflicts only with unsettled
  statements, the newer induction replaces them, and the agent records that it did.
- R28 (induced, from UC3.5): when the Council edited statements and the implementation in the same change, the result
  is one reconciled state in which the spec and the implementation agree and each statement the Council edited is
  approved.
- R75 (assumed, from UC3.6; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when the Council names a feature whose implementation it edited and the feature does not exist, the
  Council is told and nothing changes.
- R76 (assumed, from UC3.7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when an implementation edit induces no statement, the Council is told and the spec does not change.
- R77 (assumed, from UC3.8; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when a feature has no spec yet, the first statements induced from its implementation become its
  spec, and its purpose and goals go to the Council as in R25.

#### UC4

- R29 (induced, from UC4, G4): when the Council deprecates a feature, the feature's spec is marked deprecated and names
  its replacement, if one was named.
- R30 (induced, from UC4, G4): after a feature is deprecated, the feature still works: its criteria keep the verdicts
  they had before.
- R31 (induced, from UC4, G8): after a feature is deprecated, a later agent reading the feature's spec or its
  implementation can tell that the feature is going: the spec is marked deprecated and names its
  replacement.
- R32 (induced, from UC4.1): when the replacement the Council names for a deprecated feature does not exist, the
  Council is asked whether to create it first or deprecate without it.
- R33 (induced, from UC4.2): when other features depend on a feature being deprecated, the Council is shown which, and
  the deprecation goes ahead.
- R34 (induced, from UC4.3): when the Council asks to deprecate a feature that is already deprecated, the Council is
  told and nothing changes, unless it names a different replacement.
- R72 (assumed, from UC4.4; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when the Council names a feature to deprecate and the feature does not exist, the Council is told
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
- R74 (assumed, from UC5.5; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading): when the Council names a feature to delete and the feature does not exist, the Council is told and
  nothing changes.

#### UC*: every use case

- R54 (induced, from UC1.4, UC1.7, UC2.6, G7; revised by an agent from the Council's decision 2026-12-13, plan P7; was: two failed revisions for every failure; revised by an agent from the Council's decision 2026-12-13 to fix the cold spec judge's finding J5, one home per fact; was also: it stated the revision cap, which R78 holds; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32; was: "R78's cap" alone): when a gate fails, the agent revises unsettled statements (as K7
  allows) or the implementation, and a fix that needs a settled statement changed goes to the Council; once the
  revisions reach R78's cap, or R258's for a judge finding, it stops revising (UC1.7). It revises an
  unsettled statement only with evidence that the statement, not the code, was wrong, and lists each such revision in
  the hand-off (UC1.4).
- R78 (approved, the Council 2026-12-13, Q67 O13: "Keep two and three — two for test failures (R78), three for judge findings"; was: assumed, with no judge finding and no cap of three; from UC1.7, G7; revised by an agent from the Council's decision 2026-12-13, Q12 O25, in the sweep for J30; was: no use case cited beyond its heading; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32 (C5), two behaviors in one line; was: "the same failure, or after three failed rounds on the same judge finding (R251)", now R258): when a gate still fails after two failed revisions of the same test failure, the failure goes to the
  Council with the failing lines.
- R258 (approved, split from R78 by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32 (C5); R78's state and sources: the Council 2026-12-13, Q67 O13: "three for judge findings"; from UC14.2, G13): when a gate still fails after three failed rounds on the same judge finding (R251), the finding goes to the
  Council with the failing lines.
- R59 (approved; revised by an agent from the Council's decision 2026-12-13, Q8 O15 and Q7 O12, to fix the predicted finding W10 (C7); was also: ", and the result of UC1 to UC3 lists each criterion placed from them, with its verdict", which R5 states): The Council's words reach the statements of UC1 to UC3 as the parent's R1 to R5 say.

How changes are managed, the procedure behind these outcomes, is in the functional specs beside the skills, in
cyber-truss's terms: `skills/sdd/sdd.spec.md` for the entry point, `skills/implement-workflow/implement-workflow.spec.md` for the
workflow, and `skills/spec-controller/spec-controller.spec.md` and `skills/code-controller/code-controller.spec.md` for the controllers of the spec set and the
implementation set.

## Open questions

- Q215: When the harness cannot run a judge on a different model than the producer's (R249), does the judge run on the same model and record that, or does the gate wait? Recommended: run and record it. It is assumed.
- None open of the parent's own besides Q215; Q211 was answered by R227: no verb keeps a home as a route. (revised by an agent from the Council's decision 2026-12-13, Q7 O12, to fix the predicted finding W2 (C7, C8); was: "None open of the parent's own.", beside Q215)

These moved from [implement](implement/README.md) with the use cases (the Council 2026-12-09, Q226 O346):

- Q65: (kept open by the Council's choice, 2026-11-30, O362; revised by an agent, cold review 2026-11-30, F28; revised by an agent from the Council's decision Q226 O346,
  2026-12-09: A2, A3, UC8, and R100 to R102 stayed in implement, whose Q70 covers them; was: the list also named A2,
  A3, UC8, and R100 to R102; revised by an agent from the Council's decision 2026-12-13, Q10 O18, to fix the cold
  spec judge's finding J16 (C7, C8): R78 is approved, and R252 is assumed; was: "R74 to R78", without R252; revised by
  an agent from the Council's decision 2026-12-13, Q11 O22, to fix N21; was: the list left out the Inputs and Extensions
  of UC9 and UC10 and the realization key; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J27; was: the list left out the outcome under the title) The
  assumed statements (the outcome under the title, G4, A4, UC1.7, UC2.5, UC2.7, UC3.6 to UC3.8, UC4.1 to UC4.4, UC5.2, UC5.4, UC5.5, R71, R72, R74
  to R77, R252, the Inputs and Extensions of UC9 and UC10, and the realization key of the plugin's use cases, and the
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
