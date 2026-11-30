---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/feature/README.md
  - ../../.agents/spec/session/README.md
---

# Feature: the workflow

`feature` is the workflow, in cyber-truss's terms. It owns the spec set and the implementation set of a feature, takes
the Council's words, and routes the change between the two sets' controllers: `spec` holds the spec set, and
`implement` holds the implementation set. It changes neither set itself, and it does not judge whether criteria are
met. (directed, Q64)

Each statement keeps the ID and state it had where it was first written, and names the outcome it serves. Its suite
is this skill's evals.

## Calls

- R83 (directed, Q62 O45; serves R70): The workflow talks to a controller through three calls, shaped like
  cyber-truss's: **Ask** (sends an intent; the controller returns what it implies for its set and whether the set
  already holds it), **Write** (sends the intent and references to the criteria above; the controller writes its set
  and returns what it wrote), and **Reconcile** (sends a change that landed; the controller returns what it kept,
  changed, and added). A call carries intent and references to criteria, never the criteria's text. Within one
  session, a call is loading the controller's skill, or briefing a subagent, with that shape.

## Procedure

- R84 (directed; serves R1, R3): The workflow lifts the Council's words: it splits them into parts, reads how firm
  each part is, and notes where the words are. It sends the parts to the spec controller through Ask and Write; the
  spec controller places them.
- R63 (directed; serves K9, UC3): A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- R66 (approved; serves K9, R20, R26): A command of one half hands off to the other unless its change is conservative (K11).
- R85 (directed; serves G7, K7): A conflict with a settled statement that a controller returns goes to the Council,
  and the workflow sends the Council's answer back as an approved statement. The workflow resolves no conflict itself.
- R86 (directed: P26, confirmed by the Council, Q77, and reworded, P31, 2026-11-30; serves R65): The workflow decides
  no criterion's verdict; the test runner does. The Oracle's review at the workflow (R121) yields findings, not
  verdicts. The workflow routes, because it alone knows how the sets connect: the references to criteria the spec
  controller returns go down to the implementation controller in a Write, and the verdicts that come back go up to
  the controller whose criteria they decide.
- R93 (induced from R83, R90): R83 limits what the workflow sends. A controller's return may carry statement text:
  the statements the implementation controller induces travel back in its Reconcile return, and the workflow sends
  them to the spec controller as the intent of a Reconcile.
- R94 (approved, Q61): Only the session that talks with the Council sends parts of the Council's words to the spec
  controller to be placed as approved, directed, or tentative. A subagent's calls place only induced or assumed
  statements.
- R104 (approved, F16; serves UC3, Q44): On `/feature update`, the workflow finds which end changed by having the
  implementation controller induce statements from the code and comparing them with the spec's.
- R106 (directed, Q75; serves R86): A change that adds or changes criteria is followed through by the workflow that is
  already running it, down to the test runner; no other workflow is notified.
- R107 (directed: Q75, confirmed by the Council, Q77, 2026-11-30; serves R86, UC3.2; revised by an agent with evidence: UC5.4 is about shared implementation, not fan-out of an induced intent, cold review 2026-11-30, F27): A change that induces a change of intent fans out upward: every feature
  whose spec the induced statements touch is reconciled, not only the one the change started from. Within one session
  the running workflow carries each such feature as its own change; a feature it cannot carry is recorded as an issue
  in the project tracker, carrying the intent and references to its criteria, standing in for cyber-truss's routed job
  until cynapse can carry it.
- R109 (induced from R86, R79, R92; revised by an agent from the Council's decision P28, 2026-11-30): The verdicts the
  implementation controller returns go to the spec controller, which rolls them up into the design criteria mapped
  to them (R113).
- R119 (directed, P28; serves R113): The workflow keeps the mapping from design criteria to functional criteria, in the
  design spec folder's `mapping.md`, and routes by it: a change to a design criterion reaches the functional specs
  mapped to it, and a change to a functional criterion reaches the design criteria it is mapped to. It adds a row
  when a criterion is added; a row it proposes is assumed (R118).
- R120 (assumed; serves R114): The workflow sends each design criterion's reference to `implement`'s Write for its
  acceptance check, and carries the check's verdict up to `spec` beside the roll-up, so that the gate of the design
  rung is decided as R112 says.
- R121 (directed, P27; serves R105, R116): After the verdicts are carried up, the workflow has the Oracle review every
  feature the change touched, across sets, and routes each finding back as reconcile work, or to the Council when a
  settled statement is involved. The Oracle writes no verdict.
- R125 (induced from R8, R10, G7; serves UC1.1, UC1.3): Before any Write for a new feature, the workflow sends its
  intent to the spec controller in an Ask. When the return names an overlapping feature, it asks the Council whether
  to update that feature or create a new one; when the return says the intent states no single purpose, it asks the
  Council to narrow it or to split it into several features. It sends no Write until the Council answers.
- R126 (induced from R12, R11; serves UC1.5): When the Council says a created feature missed its need and every
  criterion passed, the workflow sends the repair to the spec controller first, and sends the implementation
  controller only the references to the criteria the spec controller returns. It sends no Write to the implementation
  controller for that miss without a changed criterion.
- R127 (induced from R54, R78, UC1.4, UC1.7): When a gate fails, the workflow sends the failure to the controller
  whose set the evidence points at: to the spec controller, with that evidence, when an unsettled statement was
  wrong (R124), and to the implementation controller otherwise. It counts the revisions of each failure, by criterion
  ID and failing check. After two revisions that leave the same failure, it stops revising and sends the Council the
  failure with the failing lines. The hand-off lists every statement revised after a failed verdict.

## Update

- R129 (induced from R16, R23, R59; serves R16): At the end of `/feature update`, the workflow gives the Council each
  statement the Council edited, with its state, and what the result does, beside the roll-up of each criterion's
  verdict and the unsettled statements the result rests on.
- R130 (induced from R21; serves R21): On `/feature update`, before any Write, the workflow sends the edit to the spec
  controller in an Ask. When the return says the edit changes the feature's purpose so far that it no longer
  describes the feature, the workflow asks the Council whether to update this feature or create a new one, and sends
  no Write until the Council answers.
- R131 (induced from R71, R75; serves R71, R75): When the Council names a feature to update and the feature has no
  spec folder and no implementation, the workflow tells the Council and changes nothing.
- R132 (induced from R76, R104; serves R76): When the statements the implementation controller induces from the code
  agree with the spec's, so that the code induces no statement the spec lacks or contradicts, the workflow tells the
  Council and sends the spec controller nothing.

## Deprecate

- R134 (induced from R29, R31, R73; serves R29, R31): On `/feature deprecate`, the workflow sends the spec controller a
  Write naming the feature and its replacement, if one was named, so that the controller marks the feature's spec
  deprecated and names the replacement. The workflow sends the implementation controller no Write for the
  deprecation, and the result is a complete change (K9).
- R135 (induced from R30; serves R30): After the spec is marked, the workflow has the implementation controller run
  the feature's functional criteria and reports each verdict beside the verdict it had before the deprecation. A
  verdict that changed is a failure of the deprecation, handled as a failed gate is (R127).
- R136 (induced from R32; serves R32): When the spec controller's return says the replacement the Council named does
  not exist, the workflow asks the Council whether to create it first or to deprecate without it, and sends no Write
  until the Council answers.
- R137 (induced from R33; serves R33): When the spec controller's return lists other features that depend on the
  feature, the workflow shows the Council which, and goes on with the deprecation without waiting.
- R138 (induced from R34; serves R34): When the spec controller's return says the feature is already deprecated, the
  workflow tells the Council and sends no Write, unless the Council named a replacement other than the recorded one.
- R139 (induced from R72; serves R72): When the Council names a feature to deprecate and the feature does not exist,
  the workflow tells the Council and changes nothing.

## Delete

- R142 (induced from R35; serves R35): On `/feature delete`, after the Asks to both controllers and the Council's
  answers, the workflow sends the spec controller a Write that removes the feature's spec, and sends the
  implementation controller a Write that removes its implementation and tests. It removes the feature's rows from
  `mapping.md` and its verdict records, and the result is a complete change (K9).
- R143 (induced from R36; serves R36): After the removals, the workflow looks in the project's specs, code, tests,
  mapping, and verdict records for each remaining reference to the deleted feature, and sends each one to the
  controller whose set holds it, until none remains.
- R144 (induced from R37, G7; serves R37): When the spec controller's return lists a settled statement of another
  feature that depends on the feature, the workflow puts the conflict to the Council, naming the smallest set of
  statements that conflict, and sends no Write until the Council answers.
- R145 (induced from R39; serves R39): When the spec controller's return says the feature is not deprecated, the
  workflow warns the Council, in the reply, and goes on with the deletion without waiting.
- R146 (induced from R38; serves R38): When only unsettled statements or implementation of other features depend on
  the feature, the workflow has the spec controller revise those statements and record the revision, and reconciles
  the changed code of those features as an implementation edit (R90), without asking the Council.
- R147 (induced from R74; serves R74): When the Council names a feature to delete and the feature does not exist,
  the workflow tells the Council and changes nothing.
