---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/implement/README.md
  - ../../.agents/spec/session/README.md
---

# Implement: the workflow

`implement` is the workflow, in cyber-truss's terms. It owns the spec set and the implementation set of a feature, takes
the Council's words, and routes the change between the two sets' controllers: `spec` holds the spec set, and
`code` holds the implementation set. It changes neither set itself, and it does not judge whether criteria are
met. (directed, Q64)

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

- A1 (induced, from `SKILL.md`) The Council, which runs `/implement` and owns the project's intent.

## Use cases

### UC1 — Create a feature (A1)

- **Trigger:** the Council runs `/implement create` with what the feature is for.
- **Entry node:** `V` in the verb flowchart, then `Cr` in the create flowchart.
- **Entry points:** `/implement create` (primary).
- **Inputs:** the Council's intent, and the project's specs and implementation.
- **Success:** the feature's spec and implementation agree in a complete change, and the Council has the purpose, the
  goals, what the result does, and each unsettled statement it rests on.
- **serves:** implement#R6, implement#R7, implement#R8, implement#R9, implement#R10, implement#R11, implement#R12, implement#R54, implement#R59, implement#R78, implement#R100
- **Extensions:**
  - UC1.1 (induced, from `SKILL.md`) The intent overlaps a feature, conflicts with a settled statement, or states no single purpose: the
    Council is asked, and nothing is written (E35, E36, E37).
  - UC1.2 (induced, from `SKILL.md`) The result misses the Council's need: the repair goes to the spec first when every criterion passed (E39),
    and runs as an update otherwise (E42).
  - UC1.3 (induced, from `SKILL.md`) A gate fails twice on the same failure: it goes to the Council with the failing lines (E30).

### UC2 — Update a feature (A1)

- **Trigger:** the Council runs `/implement update` after editing the feature's statements or its code, or states a
  change to it.
- **Entry node:** `Uf` in the update flowcharts.
- **Entry points:** `/implement update` (primary).
- **Inputs:** the feature, the Council's edit or words, and the project's specs and implementation.
- **Success:** the edit is held in a complete change in which the spec and the implementation agree, and the Council
  has the statements that changed, with their states, and the result. An update of a feature with a spec folder lists
  the feature's known issues for the Council to pick up (E98, E99).
- **serves:** implement#R14, implement#R15, implement#R16, implement#R17, implement#R18, implement#R19, implement#R20, implement#R21, implement#R22, implement#R23, implement#R24, implement#R25, implement#R26, implement#R27, implement#R28, implement#R71, implement#R75, implement#R76, implement#R77, implement#R100, implement#R102
- **Extensions:**
  - UC2.1 (induced, from `SKILL.md`) The feature has no spec and no implementation: the Council is told, and nothing changes (E43).
  - UC2.2 (induced, from `SKILL.md`) The edit induces nothing the spec lacks: the Council is told, and the spec does not change (E46).
  - UC2.3 (induced, from `SKILL.md`) The edit conflicts with a settled statement, or changes the purpose: the Council is asked (E50, E51, E52,
    E54).
  - UC2.4 (induced, from `SKILL.md`) Those of UC1.3, on a gate that fails.

### UC3 — Deprecate a feature (A1)

- **Trigger:** the Council runs `/implement deprecate`, naming the feature and its replacement, if any.
- **Entry node:** the deprecation table, `Dd`, and `Dv` in the deprecation flowcharts.
- **Entry points:** `/implement deprecate` (primary).
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's spec is marked deprecated and names its replacement, its code is unchanged, and every
  criterion keeps its verdict.
- **serves:** implement#R29, implement#R30, implement#R31, implement#R32, implement#R33, implement#R34, implement#R72, implement#R73
- **Extensions:**
  - UC3.1 (induced, from `SKILL.md`) The feature has no spec, is already deprecated, or its replacement has none: the Council is told or asked,
    and nothing is written (E57, E58, E59).
  - UC3.2 (induced, from `SKILL.md`) A verdict changed after the mark: it is a failed gate (E65).

### UC4 — Delete a feature (A1)

- **Trigger:** the Council runs `/implement delete` or `/implement remove`, naming the feature.
- **Entry node:** `Dl`, `Dn`, `Dp`, and `Dr` in the deletion flowcharts.
- **Entry points:** `/implement delete` (primary), `/implement remove` (alias).
- **Inputs:** the feature, and the project's specs and implementation.
- **Success:** the feature's spec, implementation, and tests are gone in a complete change, and nothing in the project
  refers to them.
- **serves:** implement#R35, implement#R36, implement#R37, implement#R38, implement#R39, implement#R40, implement#R74
- **Extensions:**
  - UC4.1 (induced, from `SKILL.md`) The feature does not exist: the Council is told, and nothing changes (E66).
  - UC4.2 (induced, from `SKILL.md`) A settled statement of another feature depends on it: the Council is asked, and nothing is deleted (E67).

### UC5 — Save the work on a feature (A1)

- **Trigger:** the Council runs `/implement save`.
- **Entry node:** `So`, `St`, `Sa`, and `Sk` in the save flowcharts.
- **Entry points:** `/implement save` (primary).
- **Inputs:** the session's work on the feature, its statements and their states, and its tracker item, if any.
- **Success:** one checkpoint holds the next step and what the Council settled, after the Council was offered a commit
  and a tracker update.
- **serves:** session#R41, session#R42, session#R43, session#R44, session#R45, session#R46
- **Extensions:**
  - UC5.1 (induced, from `SKILL.md`) The work holds nothing uncommitted: no commit is offered, and the checkpoint records that nothing is
    uncommitted (E77).

### UC6 — Resume the work on a feature (A1)

- **Trigger:** the Council runs `/implement resume`.
- **Entry node:** `Rf` and `Rc` in the resume flowcharts.
- **Entry points:** `/implement resume` (primary).
- **Inputs:** the saved checkpoints, and the repository as it now stands.
- **Success:** the work continues from its next step, with every settled statement still settled, no answered
  question asked again, and each of the feature's known issues listed for the Council to pick up (E98, E99).
- **serves:** session#R47, session#R48, session#R49, session#R50, session#R51, session#R52
- **Extensions:**
  - UC6.1 (induced, from `SKILL.md`) No work is saved, its branch is checked out elsewhere, or several features are saved: the Council is told
    or asked, and nothing changes (E84, E85, E86).
  - UC6.2 (induced, from `SKILL.md`) The changes since the save already did the next step: the Council is told, and it is not redone (E90).

### UC7 — Ask for a verb the workflow does not have (A1)

- **Trigger:** the Council runs `/implement` with a verb the Commands table does not list.
- **Entry node:** `V` in the verb flowchart.
- **Entry points:** `/implement` (primary).
- **Inputs:** the verb.
- **Success:** the reply says the verb is not available, and nothing changes.
- **Extensions:** none, the reply is the goal on every path.

### UC8 — Author or review a design spec (A1)

- **Trigger:** the Council runs `/implement spec`, or asks to write, revise, backfill, review, split, or preview a design
  spec, or to derive tests from one (directed, the Council 2026-12-08, Q177 O211).
- **Entry node:** `V` in the verb flowchart, then `Sp` in the spec-route flowchart.
- **Entry points:** `/implement spec` (primary).
- **Inputs:** the feature, spec folder, or source document, and what the Council asks of the spec.
- **Success:** the workflow called `spec` by name with the request, wrote no statement itself, and the Council has what
  `spec` returned.
- **Extensions:**
  - UC8.1 (assumed, from `references/spec.md` step 1; F80) The request needs a feature, spec folder, or source and names none: the Council
    is asked which, `spec` is not called, and nothing changes (E121).
  - UC8.2 (directed, the Council 2026-12-08, Q184 O227) `spec` returns a section's open questions: the Council is asked each
    one, and the answers go back to `spec` in the workflow's next call (E122, E123).

### UC9 — Implement criteria, start from code, or fix a failing check (A1)

- **Trigger:** the Council runs `/implement code`, or asks to implement a criterion, to start a feature from existing
  code, or to fix a failing check (directed, the Council 2026-12-08, Q177 O211).
- **Entry node:** `V` in the verb flowchart, then `Im` in the code-route flowchart.
- **Entry points:** `/implement code` (primary).
- **Inputs:** the criteria, the feature whose code to start from, or the failing check.
- **Success:** the workflow called `code` by name, handed the statements it induced to `spec`, wrote no statement
  itself, and the Council has the result, with each purpose or goal induced from code put to the Council before the
  spec gate.
- **Extensions:**
  - UC9.1 (induced, from retired code.spec.md E52) The feature starts from existing code: only Reconcile runs, and the purpose and goals it
    induced go to the Council before the spec gate (E16, E119).
  - UC9.2 (assumed, from `references/code.md` step 1 of Before the loop; F80) The request names no criteria, feature, or failing check: the
    Council is asked which, `code` is not called, and nothing changes (E124).
  - UC9.3 (assumed, from `references/code.md` step 2 of Before the loop; F80) The feature named has neither a spec folder nor an implementation: the
    Council is told, `code` is not called, and nothing changes (E125).
  - UC9.4 (induced, from `references/create.md` When a gate fails, the Council 2026-12-08, F79) A gate fails: the failure is routed as any failed
    gate is (E126), the Council's `known-issue` mark goes to the controller that owns the record (E127), and a
    failure two revisions left stops with the Council (E128).

## Decision graph

### Verb

```mermaid
flowchart TD
  V(["/implement, with a verb"])
  V -->|E1: create, update, deprecate, delete or its alias remove, save, resume, spec, or code| run[That verb's steps run]
  V -->|E2: any other verb| no[The reply says the verb is not available, and nothing changes]
```

- E1 (directed, from the implement design spec's entry points of UC1 to UC5, and the session spec's of UC6 and UC7;
  `spec` and `code` added by the Council 2026-12-08, Q177 O211): each listed verb runs its own steps, `remove` as
  `delete`.
- E2 (induced, from the implement design spec's Q76): a verb the workflow does not list changes nothing, and the reply
  says so.

### Routes the controllers no longer take from the Council

Only the workflow takes input from the Council; `spec` and `code` are called by name (parent R216). These routes
carry the uses each served standalone (directed, the Council 2026-12-08, Q177 O211).

```mermaid
flowchart TD
  Sp(["/implement spec, or a request to write, revise, backfill, review, split, or preview a design spec, or to derive tests"])
  Sp -->|E121: nothing is named for a request that needs a feature, spec folder, or source| na[The Council is asked which, spec is not called, and nothing changes]
  Sp -->|E116: the request| sc[spec is called by name with the request, and what it returns goes to the Council]
  sc -->|E122: spec returns a section's open questions| oq[The Council is asked each one, and the workflow writes no statement]
  oq -->|E123: the Council answers| an[The answers go to spec in the workflow's next call, in the Council's words]
  Sp -->|E117: a new feature's spec passes its gate| rf[The references to its criteria are returned, and code is not called]
  Im(["/implement code, or a request to implement criteria, start a feature from code, or fix a failing check"])
  Im -->|E124: nothing is named| nn[The Council is asked which, code is not called, and nothing changes]
  Im -->|E125: the feature has neither a spec folder nor an implementation| ne[The Council is told, code is not called, and nothing changes]
  Im -->|E118: criteria to implement| ic[code Write, then Reconcile, then its gate over the touched design criteria, with the statements Reconcile induced handed to spec]
  Im -->|E119: a feature starts from existing code| fc[code Reconcile only, with the induced purpose and goals put to the Council before the spec gate]
  Im -->|E120: a check fails after the workflow handed off| fx[code Write of the fix, then Reconcile, with its statements sent up through spec, then its gate]
  Im -->|E126: a gate fails| gf[The failure is routed as any failed gate is, to spec, the Council, or code, and revised while fewer than two revisions have left it]
  Im -->|E127: the Council marks a failing criterion known-issue, with its reason| km[The mark goes to the controller that owns the verdict record, and the criterion passes the gate]
  Im -->|E128: two revisions left the same failure| st[Revising stops, and the Council gets the failure with the failing lines]
```

- E116 (directed, the Council 2026-12-08, Q177 O211, from parent R216, R70; replaces retired `spec.spec.md` E67): a
  request to write, revise, backfill, review, split, or preview a design spec, or to derive tests from one, runs the
  workflow's `spec` verb, which calls `spec` by name with the request, writes no statement itself, and gives the
  Council what `spec` returned.
- E117 (induced, from retired `spec.spec.md` E68, directed by the Council 2026-12-01, Q99): once the spec of a new
  feature passes its gate in the `spec` verb, the references to send to `code` are returned, and `code` is not
  called.
- E118 (directed, the Council 2026-12-08, Q177 O211, from parent R216, R70; replaces retired `code.spec.md` E51):
  a request to implement criteria, a design criterion the Council names included, runs the workflow's `code`
  verb: `code` Write for them, Reconcile of the changed code, then its gate over the touched design criteria,
  with the verdicts carried up as the loop's step 5 does. The workflow hands the statements Reconcile induced to
  `spec` for placement and writes none itself.
- E119 (directed, the Council 2026-12-08, Q177 O211, from retired `code.spec.md` E52, directed by the Council
  2026-11-29): a feature that starts from existing code runs `code` Reconcile only; the purpose and goals it
  induces go to the Council for approval before the spec gate (E16).
- E120 (directed, the Council 2026-12-08, Q177 O211, from retired `code.spec.md` E53, directed by the Council
  2026-11-29): a failure found after handoff, such as a failing CI check, is fixed through SDD: `code` Write of the
  fix, Reconcile induces its statements and returns them for `spec`, then the gate runs.
- E121 (assumed, from `references/spec.md` step 1; F80): a request of the `spec` verb that needs a feature, spec folder,
  or source and names none goes to the Council as a question, and `spec` is not called.
- E122 (directed, the Council 2026-12-08, Q184 O227, parent R216): `spec` asks the Council nothing: it returns each
  section's open questions to its caller, and the workflow puts each to the Council and writes no statement itself.
- E123 (directed, the Council 2026-12-08, Q184 O227): the Council's answers go back to `spec` in the workflow's next
  call, in the Council's words, and `spec` records them (`spec.spec.md` E81).
- E124 (assumed, from `references/code.md` step 1 of Before the loop; F80): a request of the `code` verb that names no
  criteria, feature, or failing check goes to the Council as a question, and `code` is not called.
- E125 (assumed, from `references/code.md` step 2 of Before the loop, and `update.md` step 2; F80): a feature that has
  neither a spec folder nor an implementation is told to the Council, and `code` is not called.
- E126 (induced, from E26 to E29 and `references/create.md` When a gate fails; F79): a gate that fails in the `code`
  verb is handled as any failed gate is: by its evidence, to `spec`, the Council, or `code`, and revised again while
  fewer than two revisions have left it.
- E127 (induced, from E96, parent R183; F79): the Council's `known-issue` mark of a criterion that fails in the `code`
  verb, with its reason, goes to the controller that owns the verdict record, which writes it; the criterion passes the
  gate, and no agent marks one itself.
- E128 (induced, from E30; F79): after two revisions leave the same failure in the `code` verb, revising stops, and the
  Council gets the failure with the failing lines.

### Calls

One row per call the workflow makes to a controller.

| Edge | Call | The workflow sends | The controller returns |
| --- | --- | --- | --- |
| E3 | Ask | an intent | what it implies for its set, and whether the set already holds it |
| E4 | Write | the intent and references to the criteria above, or for a design criterion its verdict as `code` returned it (E111) | what it wrote |
| E5 | Reconcile | a change that landed | what it kept, changed, and added |

- E3 (directed, Q62 O45, from R83, parent R70): an Ask sends an intent and returns what it implies for the set.
- E4 (directed, Q62 O45, from R83, R119): a Write sends the intent and references to the criteria above, and returns
  what was written. A Write may also carry a design criterion's verdict as `code` returned it, which `spec` records (E111).
- E5 (directed, Q62 O45, from R83): a Reconcile sends a change that landed, and returns what was kept, changed, and
  added.

A call carries intent and references to criteria, never the criteria's text; within one session, a call is loading
the controller's skill, or briefing a subagent, with that shape (directed; Q62 O45; from R83); the call's text starts
with its shape and a colon, `Ask:`, `Write:`, or `Reconcile:` (induced; from R83). A return may carry
statement text, as E15 routes it (induced; from R93).

- E115 (directed, the Council, O181, from R213, parent R70, R128): the controller each call goes to is the skill the
  setting `sdd.controllers` names, `sdd:spec` and `sdd:code` by default, loaded by that name with the Skill
  tool; a subagent that does a controller's work loads it by the same name, and no call is made to a controller
  the setting does not name.

### The Council's words

```mermaid
flowchart TD
  W([The Council's words, sent to spec for placement])
  W -->|E6: sent by the session that talks with the Council| main[Split into parts, firmness read, where noted, and placed by spec as approved, directed, or tentative]
  W -->|E7: sent on a subagent's call| sub[Placed only as induced or assumed]
```

- E6 (directed, and approved, Q61, from R84 and R94, parent R1, R3): the session that talks with the Council lifts
  its words, splits them into parts, reads how firm each part is, notes where the words are, and sends the parts to
  `spec` through Ask and Write; `spec` places them, and only this session's calls place a statement as approved,
  directed, or tentative.
- E7 (approved, Q61, from R94): a subagent's calls place only induced or assumed statements.

### The two halves

A change runs two ways in parallel: down from intent through use cases and criteria, and through the implementation,
which is then induced again. The two meet and are reconciled into one consistent state (directed; from R63).

```mermaid
flowchart TD
  H([A change one half made, after its Reconcile])
  H -->|E8: it is not conservative| other[Handed off to the other half]
  H -->|E9: a conservative change of the spec| sp[code is asked for the design criteria's verdicts again and answers from the existing verdicts, the code does not change, and nothing is routed down]
  H -->|E10: a conservative change of the code| cd[No settled statement changes, and only the implementation gate runs]
```

- E8 (approved, from R66, R63): a command of one half that is not conservative (parent K11) hands off to the other.
- E9 (approved, from R66, and the implement design spec's R20): a conservative spec change is not handed off: the
  design criteria's verdicts are asked of `code` again, which answers from the existing verdicts, and the
  implementation does not change.
- E10 (approved, from R66, and the implement design spec's R26): a conservative code change is not handed off: no
  settled statement changes, and only the implementation gate runs.

### Routing a controller's return

```mermaid
flowchart TD
  Rt([What a controller returns to the workflow])
  Rt -->|E11: a conflict with a settled statement| council[To the Council, and its answer sent back to spec's Write as an approved statement]
  Rt -->|E12: references to criteria spec added or changed| down[To code's Write, followed through by this workflow down to the test runner]
  Rt -->|E14: verdicts from code's gate, one per design criterion| up[Carried up as returned, never rolled up by the workflow]
  Rt -->|E15: statements code induced| rec[To spec, as the intent of a Reconcile]
  Rt -->|E16: a purpose or goal code induced| goal[To the Council for approval before the spec gate]
```

- E11 (directed, from R85, parent R53, R67): a conflict with a settled statement that a controller returns goes to
  the Council, naming only the smallest set of statements that conflict, and the workflow sends the Council's answer
  back as an approved statement. The workflow resolves no conflict itself.
- E12 (directed, P26, confirmed by the Council, Q77, and reworded, P31, from R86, R106): the references to criteria
  `spec` returns go down to `code` in a Write, and a change that adds or changes criteria is followed through by
  the workflow already running it, down to the test runner; no other workflow is notified.
- E14 (directed, P26, confirmed by the Council, Q77, revised by the Council 2026-12-03, Q137 O136, which moved the roll-up from the workflow to `code`, from R86, R109, parent R192): the verdicts `code` returns, one per
  design criterion, go up as returned, as the Design criteria's verdicts section below says (E109 to E112).
- E15 (induced, from R93): the statements `code` induces travel back in its Reconcile return, and the workflow
  sends them to `spec` as the intent of a Reconcile.
- E16 (directed, from the implement design spec's R25): a purpose or goal induced from code goes to the Council for
  approval before the spec gate.

The workflow decides no criterion's verdict; the test runner does (directed; P26, confirmed by the Council, Q77; from
R86).

### Routing a change to the criteria it reaches

```mermaid
flowchart TD
  Mp([A changed criterion])
  Mp -->|E17: a design criterion| fs[Forwarded to code by its key, such as feature-a#R1, which reads the realization and selects the tests involved]
  Mp -->|E18: a functional criterion| dc[It reaches the design criteria that cite it by serves:, read from the mapping view generated by script]
  Mp -->|E113: the change began in the code| ri[code is asked which design criteria it touches, by the reverse index of the realizations]
  Mp -->|E19: a design criterion with no collaboration graph in the realization| un[Untraced: code returns it unevaluated, and the hand-off lists it as untraced]
```

- E17 (directed, the Council 2026-12-03, Q137 O136, from R119, parent R192, R195): a change to a design criterion goes
  to `code` as its key, such as `feature-a#R1`, and `code` reads the realization to find the pieces and tests
  it reaches; the workflow never opens `realization.md` (parent R189).
- E18 (directed, the Council 2026-12-03, Q138, from R119, parent R191): a change to a functional criterion reaches the
  design criteria whose intent it serves, by the `serves:` citations in the functional specs, through the mapping view
  generated from them by script.
- E19 (directed, the Council 2026-12-03, Q137 O136, from R119, parent R112, R190): a design criterion with no
  collaboration graph in the realization is untraced: `code` returns it `unevaluated`, and the hand-off lists it as
  untraced.
- E113 (directed, the Council 2026-12-03, Q137 O136, from parent R192): when a change began in the code, the workflow
  asks `code` which design criteria it touches, by the reverse index of the realizations, and then asks for their
  verdicts; the workflow reads no realization itself.

The workflow decides no split itself (directed; P28 and P33; from R119).

### Fan-out

```mermaid
flowchart TD
  Fo([A feature whose spec the statements of an induced change of intent touch])
  Fo -->|E20: it lives in the current repository, and the Council has not put it out of the session's scope| carry[Carried as its own change through the same loop]
  Fo -->|E21: it lives outside the current repository, or the Council put it out of the session's scope| issue[Recorded as an issue in the project tracker, with the intent and references to its criteria, and listed in the hand-off]
```

- E20 (directed, Q75, confirmed by the Council, Q77, revised by an agent with evidence, F27, sharpened by the Council 2026-12-01, Q104, from R107): every feature whose spec the induced statements touch is reconciled, not only the one
  the change started from, each as its own change, when it lives in the current repository and the Council has not
  put it out of the session's scope.
- E21 (directed, Q75, confirmed by the Council, Q77, sharpened by the Council 2026-12-01, Q104, from R107): the
  workflow cannot carry a feature that lives outside the current repository, or that the Council put out of the
  session's scope; it is recorded as an issue in the project tracker, carrying the intent and references to its
  criteria, standing in for cyber-truss's routed job until cynapse can carry it.

### The Oracle's review

After the verdicts are carried up, the Oracle reviews every feature the change touched, across sets. It yields
findings, not verdicts, and writes no verdict (directed; P27; from R121, R86, parent R116).

```mermaid
flowchart TD
  Or([A finding of the Oracle's review])
  Or -->|E22: it involves no settled statement, and is no thin collaboration| rec[Routed back as reconcile work]
  Or -->|E23: it involves a settled statement| council[To the Council]
  Ob([Where the finding started])
  Ob -->|E24: it was already there at the change's base| apart[Reported apart, and it does not block the gate]
  Ob -->|E25: the change caused it| own[Charged to the change]
```

- E22 (directed, P27, from R121): a finding is routed back as reconcile work, except a thin collaboration (E109).
- E23 (directed, P27, from R121, parent R53): a finding that involves a settled statement goes to the Council.
- E24 (induced, from the implement design spec's R102, parent R13): a failure against the purpose that was already
  there before the change is reported apart and does not block the gate.
- E25 (approved, from parent R13, R105): the change is charged only with the failures it caused.

### Gate verdicts

A gate reads the verdict of each criterion the change touched; the workflow decides none of them.

```mermaid
flowchart TD
  Gv([A touched criterion's verdict at a gate])
  Gv -->|E91: holds, known-failing, or known-issue| pass[It passes the gate]
  Gv -->|E92: flaky| fl[It does not pass, and the gate fails]
  Gv -->|E93: strained, unevaluated, or declined| fail[It does not pass, and the gate fails]
```

- E91 (directed, the Council 2026-12-01, Q98, from parent K9, R173): a criterion that holds, is known-failing, or is a
  known issue the Council accepted passes the gate.
- E92 (directed, the Council 2026-12-01, Q92, from parent R172): a `flaky` criterion, whose check gives different
  results on an unchanged state, does not pass the gate.
- E93 (induced, from parent K9): a criterion of any other verdict does not pass the gate.

A design criterion's verdict at its gate is the verdict `code` returns for it (E14): the worst verdict over its realization, in this order
from worst: `strained`, `flaky`, `unevaluated`, `declined`, then `known-failing` and `known-issue`, then `holds`
(directed; the Council 2026-12-01, Q98; from parent R174, R192). `code` decides it (`code.spec.md` E68 to
E76); the workflow only reads whether it passes.

### Design criteria's verdicts

The workflow rolls nothing up. It forwards a reference such as `feature-a#R1, R2?` to `code`, which reads the
realization itself, selects the tests involved by script, and returns one verdict per design criterion, with the edge
and test verdicts as evidence (directed; the Council 2026-12-03, Q137 O136; from parent R192, which replaced R186). The
roll-up rules, the worst verdict over a design criterion's realization in the order of parent R174 and R181, are
`code`'s (`code.spec.md` E68 to E76), and the workflow never opens `realization.md` (parent R189). It takes
each verdict exactly as `code` returned it, and runs no test.

```mermaid
flowchart TD
  Th([The Oracle's finding on a collaboration's coverage])
  Th -->|E109: the collaboration is thin| mk[Sent to spec as a Write, which records the coverage mark as a row in verdicts.md, cached by the hashes of its inputs]
  Th -->|E110: a revised collaboration is no longer found thin| cl[Sent to spec as a Write, which removes the mark's row, and code answers from the verdicts again]
  Ak([The workflow asks code for design criteria's verdicts])
  Ak -->|E114: verdicts.md holds a mark row that is not stale| fw[The mark goes with the Ask, such as feature-a#R1, R2? thin: R1, and code returns that design criterion unevaluated]
  Ru([A design criterion's verdict, as code returned it])
  Ru -->|E111: every touched design criterion| wr[Sent to spec as a Write, which records one row in verdicts.md naming the edge and test verdicts it rests on]
  Ru -->|E112: whether it passes the gate| sc[Decided by scripts/rules.mjs gate, never worked out from the text]
```

- E109 (directed, the Council 2026-12-03, Q155 O171, and 2026-12-04, Q160 O178, from parent R208, R212, R116, revised from the Council 2026-12-01, Q118 O99, parent R185): when the Oracle, once per collaboration (parent R189), finds a
  collaboration thin, unable to carry out its design criterion, the workflow sends the finding to `spec` as a Write,
  and `spec` records it as the coverage mark, a row in the design spec's `verdicts.md` (`spec.spec.md` E79), cached
  by the hashes of its inputs (parent R191, R196). The workflow writes no mark and the Oracle writes no verdict.
- E110 (directed, the Council 2026-12-03, Q155 O171, and 2026-12-04, Q160 O178, from parent R208, R212): the mark clears
  when the collaboration is revised and the Oracle no longer finds it thin: the workflow sends that to `spec` as a
  Write, which removes the mark's row (`spec.spec.md` E79).
- E114 (directed, the Council 2026-12-04, Q160 O178, from parent R212, R189, R192): when the workflow asks `code`
  for design criteria's verdicts, it reads the mark rows of the design spec's `verdicts.md`, drops each row that
  `scripts/rules.mjs stale --recorded` reports as stale (the hashes of the design spec and the realization its row
  records, so the workflow never opens the realization),
  and sends the rest with the Ask, such as `feature-a#R1, R2? thin: R1`.
  `code` returns a thin criterion `unevaluated` (`code.spec.md` E69). The workflow never opens
  `realization.md`, and sends nothing to `code` but the Ask.
- E111 (directed, the Council 2026-12-01, Q119 O102, from parent R192, R183): the workflow sends each design
  criterion's verdict, as `code` returned it, to `spec` as a Write, and `spec` records it in the design spec's
  `verdicts.md` (`spec.spec.md` E77), naming the edge and test verdicts it rests on.
- E112 (directed, the Council 2026-12-01, P36, from parent R184, R192): whether a verdict passes the gate is decided
  by `scripts/rules.mjs gate`; the workflow never works it out itself.

### Known issues

```mermaid
flowchart TD
  Ki([A criterion that failed at a gate])
  Ki -->|E96: the Council marks it known-issue, with its reason| ki[The workflow sends the mark and the reason to the controller that owns the verdict record, it passes the gate, and the change goes on without it]
  Ki -->|E97: the Council has not marked it| gf[No agent marks it, and it is a failed gate]
  Kl([The feature's known issues, when work on it resumes: on /implement resume, or on /implement update of a feature with a spec folder])
  Kl -->|E98: one or more| ls[Each is listed with its reason, for the Council to pick up]
  Kl -->|E99: none| nols[No known issue is listed]
```

- E96 (directed, the Council 2026-12-01, Q98, from parent R173): only the Council marks a failing criterion
  `known-issue`, with its reason, to keep a change focused on one part of a feature; the workflow is where the mark is
  taken, and it sends the mark and the reason to the controller that owns the verdict record (`code` for a
  functional row, `spec` for a design row), which writes it (parent R183); the workflow writes no record itself, and
  the criterion then passes the gate.
- E97 (directed, the Council 2026-12-01, Q98, from parent R173): without the Council's mark, no agent marks a criterion
  `known-issue`, and its failure is handled as a failed gate (E26 to E30).
- E98 (directed, the Council 2026-12-01, Q98, from parent R173): when work on a feature resumes, by `/implement resume` or
  by `/implement update` of a feature that has a spec folder, each of its known issues is listed, with its reason, for
  the Council to pick up.
- E99 (induced, from parent R173): a feature with no known issue has none listed.

### Failed gate

```mermaid
flowchart TD
  Gf([A failed gate, by what its evidence points at])
  Gf -->|E26: an unsettled statement was wrong, not the code| spec[To spec's Write, with that evidence]
  Gf -->|E27: the fix needs a settled statement changed| council[To the Council]
  Gf -->|E28: otherwise| impl[To code's Write]
  Rv([The same failure, by criterion ID and failing check, after a revision ran again])
  Rv -->|E29: fewer than two revisions have left it| again[Revised again]
  Rv -->|E30: two revisions left it| stop[Revising stops, and the Council gets the failure with the failing lines]
```

- E26 (induced, from R127, the implement design spec's R54, and `spec.spec.md` E32 and E33, which replaced its R124):
  when the evidence shows an unsettled statement was wrong, the failure goes to the spec controller with that
  evidence.
- E27 (induced, from the implement design spec's R54, UC1.4): a fix that needs a settled statement changed goes to the
  Council.
- E28 (induced, from R127): otherwise the failure goes to the implementation controller.
- E29 (induced, from R127, revised by the Council 2026-12-02, Q130 O120): the workflow counts the revisions of each
  failure, by criterion ID and failing check, and revises again while fewer than two have left it. Each revision is
  committed with the criterion ID, the failing check, and its number in the message, so a later session counts the
  revisions already made from the history.
- E30 (induced, from R127, the implement design spec's R78): after two revisions that leave the same failure, it stops
  revising and sends the Council the failure with the failing lines.

### Hand-off

Every verb but `save` and `resume` hands the Council the purpose, the goals, what the result does, and
each criterion's verdict (induced; from the implement design spec's G6, R16, R23). One row per run that adds to it.

| Edge | The run | The hand-off also gives |
| --- | --- | --- |
| E31 | `create` | each unsettled statement the feature rests on, tentative first, and each criterion placed from the Council's words, with its verdict |
| E32 | `update` by an edit of statements | each statement the Council edited, with its state, and the unsettled statements the result rests on |
| E33 | `update` by an edit of the code | the statements that changed |
| E34 | any run that revised a statement after a failed verdict | each such statement, with its evidence |
| E94 | any run whose gate read a known issue | each known issue, with the Council's reason, as passing the gate |
| E95 | any run whose gate read a flaky criterion | each flaky criterion, as not passing the gate |

- E31 (induced, from the implement design spec's R7, R59, parent R5, R57): the result of creating a feature names each
  unsettled statement it rests on, and each criterion placed from the Council's words with its verdict.
- E32 (induced, from R129, the implement design spec's R16): at the end of an update, the Council gets each statement it
  edited, with its state, beside the criteria's verdicts and the unsettled statements the result rests on.
- E33 (induced, from the implement design spec's R23): the result of an update by code edit gives the statements that
  changed.
- E34 (induced, from R127, the implement design spec's R54): the hand-off lists every statement revised after a failed
  verdict.
- E94 (induced, from parent R173, and the implement design spec's G6): the hand-off lists each known issue with the
  Council's reason, as passing the gate.
- E95 (induced, from parent R172, and the implement design spec's G6): the hand-off names each flaky criterion as not
  passing the gate, never as holding.

### Create

```mermaid
flowchart TD
  Cr([spec's return on the Ask with a new feature's intent, before any Write])
  Cr -->|E35: it names an overlapping feature| ov[The Council is asked whether to update that feature or create a new one, and nothing is written]
  Cr -->|E36: the intent conflicts with a settled statement of another spec| cf[The Council is asked which holds, and nothing is written]
  Cr -->|E37: the intent states no single purpose| np[The Council is asked to narrow it or split it, and nothing is written]
  Cr -->|E38: none of these| wr[spec's Write places the words and writes the spec, and the loop runs]
```

- E35 (induced, from R125, the implement design spec's R8, G7): before any Write for a new feature, the intent goes to
  `spec` in an Ask, and an overlapping feature it names is put to the Council: update it, or create a new one.
- E36 (directed, from R85, the implement design spec's R9): an intent that conflicts with a settled statement of another
  feature goes to the Council.
- E37 (induced, from R125, the implement design spec's R10): an intent that states no single purpose goes to the
  Council, to narrow it or split it into several features.
- E38 (induced, from R125, the implement design spec's R6): with none of these, the Write follows, and the loop runs to
  a complete change.

```mermaid
flowchart TD
  Mn([The Council says a created feature missed its need])
  Mn -->|E39: every criterion passed| sp[The repair goes to spec's Write first]
  sp -->|E40: spec returns criteria added or changed| refs[code's Write gets only their references]
  sp -->|E41: spec returns none| none[code gets no Write for the miss]
  Mn -->|E42: a criterion did not pass| upd[The Council's words are placed as parent R1 says, and run as an update of the feature]
```

- E39 (induced, from R126, the implement design spec's R12): when every criterion passed and the result still missed,
  the repair goes to the spec controller first.
- E40 (induced, from R126): the implementation controller gets only the references to the criteria the spec controller
  returns.
- E41 (induced, from R126): it gets no Write for the miss without a changed criterion.
- E42 (induced, from the implement design spec's R11, UC1.5): otherwise the Council's words, and each statement it
  edited as approved, run as an update of the feature.

### Update

```mermaid
flowchart TD
  Uf(["The feature named on /implement update"])
  Uf -->|E43: it has no spec folder and no implementation| none[The Council is told, and nothing changes]
  Uf -->|E44: it has an implementation and no spec folder| ind[Its first statements are induced from the code, and its purpose and goals go to the Council]
  Uf -->|E45: it has a spec folder| end1[Which end changed is found]
```

- E43 (induced, from R131, the implement design spec's R71, R75): a feature with no spec folder and no implementation is
  reported to the Council, and nothing changes.
- E44 (induced, from the implement design spec's R77): a feature with code and no spec gets its first statements from
  its code, and its purpose and goals go to the Council (E16).
- E45 (approved, F16, from R104): a feature with a spec goes on to find which end changed.

```mermaid
flowchart TD
  Ue([code's induction from the code changed since the spec last changed, against the spec, and the Council's edits])
  Ue -->|E46: no statement edited, and the code induces none the spec lacks or contradicts| same[The Council is told, and spec is sent nothing]
  Ue -->|E47: statements edited, and the code induces none new| spec[The spec end runs]
  Ue -->|E48: no statement edited, and the code induces one the spec lacks or contradicts| code[The implementation end runs, its statements sent to spec]
  Ue -->|E49: both| both[Both ends run in parallel and meet in one reconciled state]
```

- E46 (induced, from R132, R104, the implement design spec's R76): when the induced statements agree with the spec's and
  no statement was edited, the Council is told, and the spec controller is sent nothing.
- E47 (approved, F16, from R104, the implement design spec's R14): an edit of statements runs down from the spec.
- E48 (approved, F16, from R104, the implement design spec's R22): an edit of the code runs up through the induced
  statements (E15).
- E49 (directed, from R63, the implement design spec's R28): when both ends changed, both run, and the result is one
  reconciled state in which each statement the Council edited is approved.

```mermaid
flowchart TD
  Ua([spec's return on the Ask with the edit, before any Write])
  Ua -->|E50: it conflicts with another settled statement of the same feature| same[The Council is asked, and other features are checked only after its answer]
  Ua -->|E51: it conflicts with a settled statement of another feature| other[The Council is asked which holds]
  Ua -->|E52: it changes the purpose so far that it no longer describes the feature| purp[The Council is asked whether to update this feature or create a new one, and nothing is written]
  Ua -->|E53: none of these| wr[spec's Write: each edited statement approved, and each unsettled statement derived from one revised, with the revision recorded]
```

- E50 (induced, from the implement design spec's R17, G7): the conflict goes to the Council before the edit is checked
  against other features.
- E51 (induced, from R85, the implement design spec's R18): the conflict goes to the Council.
- E52 (induced, from R130, the implement design spec's R21): before any Write, the edit goes to `spec` in an Ask, and an
  edit that changes the purpose so far that it no longer describes the feature is put to the Council; `create` runs
  when it picks a new feature.
- E53 (induced, from the implement design spec's R15, R19): each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it, as K7 allows, with the revision recorded.

```mermaid
flowchart TD
  Ui([A statement induced from the edited code, against the spec's statements])
  Ui -->|E54: it conflicts with a settled statement| council[The Council keeps the edit and approves the new statement, or keeps the settled one and the edit is undone]
  Ui -->|E55: it conflicts only with unsettled statements| newer[The newer induction replaces them, and the replacement is recorded]
  Ui -->|E56: it conflicts with none| placed[spec places it as induced]
```

- E54 (induced, from the implement design spec's R24): a conflict with a settled statement goes to the Council, which
  keeps the edit and approves the new statement, or keeps the settled statement and the edit is undone.
- E55 (induced, from the implement design spec's R27, parent K5): the newer induction replaces unsettled statements it
  conflicts with, and the agent records that it did.
- E56 (induced, from R93, the implement design spec's R22): a new induced statement is reconciled into the spec as
  induced.

### Deprecate

One row per state of the Ask's return, before any Write.

| Edge | The feature | Already deprecated | The replacement named | Outcome |
| --- | --- | --- | --- | --- |
| E57 | has no spec folder | any | any | the Council is told, and nothing changes |
| E58 | has a spec | yes | none, or the one recorded | the Council is told, and nothing changes |
| E59 | has a spec | any | one with no spec | the Council is asked whether to create it first or deprecate without it, and nothing is written |
| E60 | has a spec | yes | another, with a spec | spec's Write changes the recorded replacement |
| E61 | has a spec | no | one with a spec, or none | spec's Write marks it deprecated, naming the replacement |

- E57 (induced, from R139, the implement design spec's R72): a feature that does not exist is reported, and nothing
  changes.
- E58 (induced, from R138, the implement design spec's R34): a feature already deprecated is reported, and no Write is
  sent, when the Council named no other replacement.
- E59 (induced, from R136, the implement design spec's R32): when the replacement does not exist, the Council is asked
  whether to create it first or to deprecate without it, and no Write is sent until it answers.
- E60 (induced, from R138, R134): a different replacement goes on to the Write.
- E61 (induced, from R134, the implement design spec's R29, R31, R73): `spec`'s Write names the feature and its
  replacement, if one was named, so the spec is marked deprecated; the result is a complete change (parent K9).

On every Write path, `code` gets no Write for the deprecation (induced; from R134).

```mermaid
flowchart TD
  Dd([The features spec's return lists as depending on the feature])
  Dd -->|E62: one or more| shown[Shown to the Council, and the deprecation goes on without waiting]
  Dd -->|E63: none| no[No dependent is shown]
  Dv([Each functional criterion's verdict after the mark, beside its verdict before])
  Dv -->|E64: it is the same| rep[Reported beside the verdict before]
  Dv -->|E65: it changed| fail[A failure of the deprecation, handled as a failed gate]
```

- E62 (induced, from R137, the implement design spec's R33): dependents are shown to the Council, and the deprecation
  goes on.
- E63 (induced, from R137): with none, nothing about dependents is shown.
- E64 (induced, from R135, the implement design spec's R30): after the mark, the implementation controller runs the
  feature's functional criteria, and each verdict is reported beside the verdict it had before.
- E65 (induced, from R135): a verdict that changed is a failure of the deprecation, handled as a failed gate is
  (E26 to E30).

### Delete

```mermaid
flowchart TD
  Dl([spec's and code's returns on the Ask with the feature, before any Write])
  Dl -->|E66: no spec folder and no implementation| none[The Council is told, and nothing changes]
  Dl -->|E67: a settled statement of another feature depends on it| council[The Council is asked, naming the smallest set of statements that conflict, and nothing is written]
  Dl -->|E68: otherwise| wr[spec's Write removes its spec, code's Write removes its implementation and tests, and its realization and verdict records are removed]
  Dn([Whether spec's return says the feature was deprecated])
  Dn -->|E69: it was not| warn[The Council is warned in the reply, and the deletion goes on]
  Dn -->|E70: it was| nowarn[No warning]
```

- E66 (induced, from R147, the implement design spec's R74): a feature that does not exist is reported, and nothing
  changes.
- E67 (induced, from R144, the implement design spec's R37, G7): a settled statement of another feature that depends on
  it goes to the Council, naming the smallest set of statements that conflict, and no Write is sent until it answers.
- E68 (induced, from R142, the implement design spec's R35): after the Asks and the Council's answers, the spec, the
  implementation, and the tests are removed, with the feature's `realization.md` and its verdict records, in a
  complete change (parent K9).
- E69 (induced, from R145, the implement design spec's R39): a feature not deprecated first draws a warning in the
  reply, and the deletion goes on without waiting.
- E70 (induced, from R145): a deprecated feature draws no warning.

```mermaid
flowchart TD
  Dp([A part of another feature that depends on the deleted feature])
  Dp -->|E71: an unsettled statement| st[spec revises it and records the revision, without asking the Council]
  Dp -->|E72: its code| cd[Reconciled as an implementation edit, without asking the Council]
  Dp -->|E73: a part of the deleted feature's implementation it uses| kept[Kept, with its tests]
  Dr([A search of the project's specs, code, tests, realization, and verdict records for the deleted feature])
  Dr -->|E74: a reference remains| send[Sent to the controller whose set holds it, and the search repeated]
  Dr -->|E75: none remains| gate[The gate runs over the criteria of the other features the change touched]
```

- E71 (induced, from R146, the implement design spec's R38): an unsettled statement of another feature is revised by
  the spec controller, and the revision recorded.
- E72 (induced, from R146, the implement design spec's R38): the changed code of another feature is reconciled as an
  implementation edit (E48).
- E73 (induced, from the implement design spec's R40): a part another feature uses goes to `code`'s Write as
  shared, and is kept.
- E74 (induced, from R143, the implement design spec's R36): each remaining reference goes to the controller whose set
  holds it, until none remains. The references are found by `scripts/rules.mjs leftovers`, specified in
  `src/delete/leftovers.spec.md` (parent R194).
- E75 (induced, from R143): with none left, the loop goes on.

### Save

`/implement save` saves through `repobuddy:checkpoint` and adds the commit and the tracker update on top; it runs no
loop. The checkpoint names the next step (K12), each settled statement and its state, each question the Council
answered with its answer, each open question, and each change not committed, so a later session continues without
asking the Council again what it settled (induced; from R151, the session spec's R41).

```mermaid
flowchart TD
  So([The work's uncommitted changes, before the checkpoint])
  So -->|E76: some| offer[A commit of each coherent unit is offered apart]
  So -->|E77: none| none[No commit is offered, and the checkpoint records that nothing is uncommitted]
  St([The tracker item the feature's spec names])
  St -->|E78: one| tr[An update of it is offered, apart from the commit]
  St -->|E79: none| notr[No tracker update is offered]
  Sa([The Council's answer to an offer])
  Sa -->|E80: it accepts| made[The commit or the update is made]
  Sa -->|E81: it declines| dec[It is not made, a declined change is recorded as not committed, and the checkpoint is still written]
  Sk([A checkpoint of the feature saved before])
  Sk -->|E82: one exists| rep[The new state replaces it, under its slug]
  Sk -->|E83: none exists| newc[A new checkpoint is written]
```

- E76 (induced, from R152, R153, the session spec's R42, R43): before the checkpoint, a commit of each coherent unit
  is offered apart.
- E77 (directed, the Council 2026-12-01, Q101, from R152): when the work holds nothing uncommitted, no commit is
  offered, and the checkpoint records that nothing is uncommitted.
- E78 (induced, from R152, the session spec's R42): an update of the tracker item is offered, as a separate offer.
- E79 (induced, from R154, the session spec's R44): with no tracker item, no tracker update is offered.
- E80 (induced, from R152): an accepted offer is carried out before the checkpoint is written.
- E81 (induced, from R153, R156, the session spec's R43, R46): a declined change is recorded in the checkpoint as not
  committed, and the checkpoint is written whatever the answers.
- E82 (induced, from R155, the session spec's R45): saved work is written to the earlier checkpoint's slug, so it is
  replaced, not duplicated.
- E83 (induced, from R151, the session spec's R41): with no earlier checkpoint, one is written.

### Resume

`/implement resume` reads the checkpoint through `repobuddy:checkpoint` and continues the work; it runs no loop of its
own (induced; from R157).

```mermaid
flowchart TD
  Rf([repobuddy:checkpoint's resume])
  Rf -->|E84: no work is saved| none[The Council is told, and nothing changes]
  Rf -->|E85: the saved work's branch is checked out in another checkout| elsewhere[The Council is told where, and nothing changes here]
  Rf -->|E86: several features are saved, and none was named| which[The Council is asked which, and none is resumed before its answer]
  Rf -->|E87: one checkpoint| one[Each statement it records as settled stays settled, and no question it records as answered is asked again]
  Rc([The repository since the checkpoint's commit])
  Rc -->|E88: it is unchanged| cont[The work continues from the next step]
  Rc -->|E89: it changed, and the next step is not done| recon[The changed code is induced and reconciled, each verdict whose record no longer matches runs again, and the work continues]
  Rc -->|E90: the changes already did the next step| done[Reconciled the same way, the Council is told, and the step is not redone]
```

- E84 (induced, from R162, the session spec's R52): with no saved work, the Council is told, and nothing changes.
- E85 (induced, from R161, the session spec's R51): a branch checked out in another checkout is reported with where,
  and nothing changes in this checkout.
- E86 (induced, from R160, the session spec's R50): with several features saved, the Council is asked which to
  resume, and none is resumed before the answer.
- E87 (induced, from R157, R158, the session spec's R47, R48, parent K7): after a resume, each statement the
  checkpoint records as settled is still settled, and the Council is asked nothing the checkpoint records as answered.
- E88 (induced, from R157, the session spec's R47): the work continues from the checkpoint's next step.
- E89 (induced, from R159, the session spec's R49, parent K9): the implementation controller induces statements from
  the changed code, which are reconciled with the spec as an edit of the implementation before the work continues, and
  each verdict whose record no longer matches (parent R58) runs again.
- E90 (induced, from R159): when the changes already completed the next step, the Council is told, and the step is
  not redone.

## Retired statements

The skills `spec` and `code` no longer run on their own for the Council (parent R216): their run-on-its-own edges
(`spec.spec.md` E67, E68, E76, `code.spec.md` E51 to E53, E64) are retired there, and their uses are E116 to E120
here (the Council 2026-12-08, Q177 O211).

Edges E13 and E100 to E108 are retired. E13 recorded mapping rows the workflow no longer keeps: `realization.md`
replaces `mapping.md` and the workflow never opens it (parent R189, R190). E100 to E108, the roll-up table, moved to
`code` as `code.spec.md` E68 to E76 (parent R192, which replaced R186), with E100 as E68, E108 as E69, and E101
to E107 as E70 to E76. Their IDs are not reused here.

R63, R66, R83 to R86, R93, R94, R104, R106, R107, R109, R119, R121, R125 to R127, R129 to R132, R134 to R139, R142 to
R147, and R151 to R162 are retired as prose: each now lives in the edges whose legend cites it, or in the paragraph
that keeps its state. Their IDs are not reused. R120 was already retired by the Council's decision O72, and stays
retired. These parts of them moved to no edge:

- R83: "shaped like cyber-truss's" names where the three calls come from; the calls table keeps their shape.
- R86: "because it alone knows how the sets connect" is the reason the workflow routes; E12 and E14 keep the routes.
- R109: "R79" pointed at the spec controller's retired statement; E14 now points at E109 to E112; the roll-up that moved here from `spec.spec.md` E62 to E66 moved on to `code.spec.md` E68 to E76.
- R127: "R124" pointed at the spec controller's retired statement; E26 now points at `spec.spec.md` E32 and E33.
