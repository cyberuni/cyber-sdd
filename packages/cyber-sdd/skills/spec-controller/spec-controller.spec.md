---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/spec/README.md
---

# Spec: the spec set's controller

When the workflow calls it, `spec-controller` is the controller of the spec set, in cyber-truss's terms. It holds a feature's
design spec consistent: it places statements, reconciles them, and records the design criteria's verdicts the workflow
sends it, in the design spec's verdict record. The verdicts come from `code-controller`, which answers per design criterion
over the feature's realization (directed; the Council 2026-12-03, Q137 O136, parent R192); `spec-controller` records them as the
call carries them and rolls up nothing. Only the workflow calls it, by name; the Council never runs it on its own
(directed, the Council 2026-12-08, R216).

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

- A1 (induced, from `SKILL.md`) The workflow (`implement-workflow`), which calls the controller.
- A2 (retired, the Council 2026-12-08, R216) The Council running `/spec` on its own. Its ID is not reused.
- A3 (assumed, from the Council's decision Q227 O353) The entry point (`sdd`), which calls the controller, and asks it
  for the spec's readiness when a request changed no set and the spec has no standing readiness record.

## Use cases

### UC1 — Place the Council's words (A1)

- **Trigger:** an Ask or a Write that carries parts of the Council's words.
- **Entry node:** the placement table, `F` in the firmness flowchart, and `P` in the call flowchart.
- **Entry points:** the `spec-controller` skill's Ask and Write calls (primary), made by `implement-workflow`.
- **Inputs:** the parts of the Council's words, how firm each is, and where the words are.
- **Success:** each part is placed by what it is, with the state its firmness decides, citing where the words are
  and quoting the words that decided its state; a Write writes each placed part of the design spec, and an Ask writes
  nothing.
- **serves:** parent#R6, parent#R11, parent#R59
- **Extensions:**
  - UC1.1 (induced, from `SKILL.md`) A part has no lean: it becomes an open question, not a statement (E10).

### UC2 — Read a new feature's intent against the spec set (A1)

- **Trigger:** an Ask with the intent for a feature the project does not have.
- **Entry node:** `N`, `S`, and `C` in the new-intent flowcharts.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the intent, the purpose and goals of each existing spec, and the settled statements of the spec set.
- **Success:** each overlapping feature, or that none overlaps, whether the intent states a single purpose, and each
  settled statement the intent conflicts with, or that it conflicts with none, are returned, and nothing is placed or
  written.
- **serves:** parent#R8, parent#R10
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC3 — Check an edit against the feature it names (A1)

- **Trigger:** an Ask with an edit to an existing feature's statements.
- **Entry node:** `D` in the edit flowchart.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the edit and the feature it names.
- **Success:** whether the feature has a spec, and whether the edit changes the purpose so far that it no longer
  describes the feature, are returned, and nothing is placed or written.
- **serves:** parent#R21, parent#R71
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC4 — Report what deprecating or deleting a feature would reach (A1)

- **Trigger:** an Ask with a feature to deprecate or delete.
- **Entry node:** `H`, `M`, `W`, and `X` in the deprecation and deletion flowcharts.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** whether the feature has a spec, whether it is already deprecated and its recorded replacement, whether
  a named replacement has a spec, and each statement of another feature that refers to it with that statement's
  state are returned, and nothing is placed or written.
- **serves:** parent#R32, parent#R33, parent#R34, parent#R37, parent#R72, parent#R74
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC5 — Revise the spec after a missed need (A1)

- **Trigger:** a Write with a need the Council says a created feature missed while every criterion passed.
- **Entry node:** `Mn` in the missed-need flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the need and the feature.
- **Success:** the feature's intent or criteria are revised to cover the need, and references to each criterion added
  or changed are returned.
- **serves:** parent#R12
- **Extensions:**
  - UC5.1 (induced, from `SKILL.md`) The revision would change a settled statement: it is not made, and is returned as a conflict (E31).

### UC6 — Revise a statement after a failed verdict (A1)

- **Trigger:** a Write after a failed verdict on a criterion.
- **Entry node:** `Fv` in the failed-verdict flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the failed criterion, and any evidence that its statement, not the code, was wrong.
- **Success:** with evidence, the unsettled statement is revised, the evidence is written in its record entry and its location in the `sdd.from` of the statement (E151; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222), and the revision is
  returned for the hand-off.
- **serves:** parent#R54
- **Extensions:**
  - UC6.1 (induced, from `SKILL.md`) The Write carries no such evidence: nothing is revised, and the reply says so (E33).

### UC7 — Mark a feature deprecated (A1)

- **Trigger:** a Write with a deprecation.
- **Entry node:** `Dp` in the deprecation flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's design spec is marked deprecated in its front matter, naming the replacement when one was
  named, and no functional spec or criterion changes.
- **serves:** parent#R29, parent#R31, parent#R34
- **Extensions:**
  - UC7.1 (induced, from `SKILL.md`) The feature is already marked with the same replacement, or none is named: nothing changes, and the reply
    says so (E37).

### UC8 — Remove a deleted feature's spec (A1)

- **Trigger:** a Write with a deletion.
- **Entry node:** the deletion table.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's spec folder is gone, and each unsettled statement of another feature that referred to it
  is revised and the revision recorded.
- **serves:** parent#R35, parent#R36, parent#R37, parent#R38
- **Extensions:**
  - UC8.1 (induced, from `SKILL.md`) A settled statement of another feature refers to it: it is not changed, and is returned as a conflict
    (E40).

### UC9 — Reconcile a change in the spec set (A1)

- **Trigger:** a Reconcile with a change that landed in the spec set, or with statements induced from code.
- **Entry node:** `In` in the source flowchart, `O` in the order flowchart, `B` in the propagation flowchart, the
  repair table, `Rv` in the review flowchart, `Rt` in the return flowchart, and `Cv` in the conservative flowchart.
- **Entry points:** the `spec-controller` skill's Reconcile call (primary), made by `implement-workflow`.
- **Inputs:** the change, or the induced statements.
- **Success:** the spec set is consistent with the change, each conflict an agent may repair is repaired, the rung's
  structure is reviewed, and references to each criterion added or changed are returned, with whether the change is
  conservative.
- **serves:** parent#R15, parent#R19, parent#R20, parent#R27, parent#R38, parent#R77, implement#R101
- **Extensions:**
  - UC9.1 (induced, from `SKILL.md`) A changed statement conflicts with a settled statement and the resolution would need a settled statement
    changed: it goes to the Council, naming only the smallest set of statements that conflict (E46, E48).
  - UC9.2 (induced, from `SKILL.md`) It cannot be told whether an edited settled criterion is the same statement: it goes to the Council (E61).
  - UC9.3 (induced, from `SKILL.md`) Tentative statements conflict and nothing carries evidence that either is wrong: neither changes, the
    conflict is written under the spec's Open questions, and the spec is not ready until the Council answers (E52).

### UC10 — Record the design criteria's verdicts (A1)

- **Trigger:** a Write carrying the verdicts `code-controller` returned for the touched design criteria, one per design
  criterion.
- **Entry node:** `Rw` in the verdict-record flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`, beside Ask and Reconcile.
- **Inputs:** each design criterion's verdict, and the edge and test verdicts `code-controller` returned as its evidence.
- **Success:** each design criterion has one row in the design spec's `verdicts.md`, with the verdict as the call
  carried it, the edge and test verdicts named as evidence, the commit, the date, and the hashes of its inputs; the rows
  written are returned.
- **Extensions:**
  - UC10.1 (induced, from `SKILL.md`) The verdict is `unevaluated` because the criterion has no collaboration graph in the realization or the Oracle found its collaboration thin: the row
    reads `unevaluated`, as carried (E78).
  - UC10.2 (induced, from `SKILL.md`) The Write carries the Oracle's finding that a collaboration is thin, or that it is no longer thin: the
    coverage mark is recorded as a row in `verdicts.md`, or its row is removed, and no verdict row changes (E79).

### UC12 — Draft a design spec and return its open questions (A1)

- **Trigger:** a request from the workflow to write, revise, backfill, or preview a design spec, in the Council's
  words (directed, the Council 2026-12-08, Q184 O227).
- **Entry node:** `Dq` in the open-question flowchart.
- **Entry points:** the `spec-controller` skill's Write and Preview modes (primary), made by `implement-workflow`.
- **Inputs:** the Council's request, the feature or source it names, and, from the second call on, the Council's answers
  to the questions the last return held.
- **Success:** each section is drafted in order, and each section's open questions are returned to the workflow, which
  asks the Council; `spec-controller` asks the Council nothing, and the answers it receives are recorded as the Council's
  statements before the next section is drafted.
- **serves:** parent#R6, parent#R10
- **Extensions:** none, every draft ends in a return to the workflow.

### UC13 — Check and record a design spec's readiness (A1, A3)

- **Trigger:** a Write or Reconcile changed the spec set, or a caller sends `Ready:` for a spec with no standing
  readiness record (directed, the Council 2026-12-09, Q230 O354, Q227 O353).
- **Entry node:** `Rd` in the readiness flowchart.
- **Entry points:** the end of the `spec-controller` skill's Write and Reconcile calls, and its Ready call (primary).
- **Inputs:** the design spec folder, and the `##` sections the change touched.
- **Success:** the spec's readiness, decided by script: ready, with a readiness row in the design spec's `verdicts.md`
  carrying the hash of the spec's statements, or not ready, with each reason, and nothing recorded (parent K14, R238).
- **serves:** parent#R238, sdd#R237
- **Extensions:**
  - UC13.1 (directed, the Council 2026-12-09, Q230 O354) The spec is not ready: each reason is returned, no row is
    written, and the spec is not presented as ready (E84).

### UC11 — retired

Run the spec set on its own (A2) is retired (directed, the Council 2026-12-08, R216): only a caller that loads it by name
calls `spec-controller`. Its extensions UC11.1 and UC11.2 retire with it. Their IDs are not reused. Writing, revising,
backfilling, reviewing, splitting, and previewing a design spec are requests the Council makes to the entry point,
which calls `spec-controller` by name (`sdd.spec.md` E116, E117, Q177 O211); deriving tests from a spec is an intent `implement-workflow`
carries, through `code-controller` (`implement-workflow.spec.md` E137). (directed, the Council 2026-12-08, Q177 O211; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227, and from
the Council's decision Q222 O335, 2026-12-09, parent R222; was: Writing, revising, backfilling, reviewing, splitting,
and previewing a design spec, and deriving tests from one, are `implement-workflow` routes (`implement-workflow.spec.md` E116 and E117,
Q177 O211).)

## Decision graph

### Placement

One row per kind of part (parent R1). The state each row gets is in the firmness flowchart, except where the row
names it.

| Edge | The words are | Placed as |
| --- | --- | --- |
| E1 | a goal | the purpose or a goal |
| E2 | a done check | a criterion |
| E3 | the proof of a done check | how that criterion is verified |
| E4 | a constraint | a non-goal or a criterion |
| E5 | what the Council knows or thinks is the cause | a tentative `W` statement under Causes, citing the statements it explains, and returned for `code-controller`, however firmly worded |
| E6 | a method | not the design spec: returned for `code-controller` to carry into the implementation, tentative however firmly worded |
| E7 | words that could be intent or a statement of the middle | intent |

- E1 (directed, from R87, parent R1): a goal is placed as the purpose or a goal.
- E2 (directed, from R87, parent R1): a done check is placed as a criterion.
- E3 (directed, from R87, parent R1): the proof of a done check is placed as how that criterion is verified.
- E4 (directed, from R87, parent R1): a constraint is placed as a non-goal or a criterion.
- E5 (directed, from R87, parent R1, K4; the Council 2026-12-10, O409): what the Council knows or thinks is the cause is not a
  criterion. It is written as a tentative statement with a `W` ID under the spec's Causes section, citing the
  statements it explains, with the Council's session as its source, and also returned for `code-controller`; it is not written
  under Criteria or a Context section.
- E6 (directed, from R87, parent R1, K4): a method is placed as the implementation, and tentative; it is returned for
  `code-controller` to carry, and not written to the design spec.
- E7 (directed, from R87, parent R1): words that could be either intent or a statement of the middle are placed as
  intent.

A part that is a question is placed as nothing: it is answered, or a proposal is made, and the answer is waited for
before anything is placed from it (assumed; cold review 2026-12-05, from parent R2).

Words that could be a goal or a constraint are placed as a goal, even when they read as a limit; a goal clear enough to
check may also serve as a criterion as it stands, or be restated as criteria derived through the use cases and the
decision graph (assumed; cold review 2026-12-05, from parent R187).

```mermaid
flowchart TD
  F([A part placed as a goal, a done check, its proof, or a constraint])
  F -->|E8: firm words, such as must or a plain statement| dir[directed]
  F -->|E9: hedged words, such as likely or I think| ten[tentative]
  F -->|E10: words with no lean, such as not sure| q[An open question, not a statement]
```

- E8 (directed, from R87, parent R62, K4): firm words give a directed statement.
- E9 (directed, from R87, parent R62, K10): hedged words give a tentative statement.
- E10 (directed, from R87, parent R62): words with no lean give an open question, not a statement.

```mermaid
flowchart TD
  P([A placed part, on the call that carries it])
  P -->|E11: Ask| ret[Returned with its placement and state, citing where the words are and quoting the words that decided its state, and nothing written]
  P -->|E12: Write, a part of the design spec| wr[Written to the design spec as a statement with its ID and state, and its annotation citing where the words are]
  P -->|E13: Write, a part placed as the implementation| none[Not written by spec, the only writer of the design spec's statements, which writes no functional spec: the implementation controller writes those]
  P -->|E149: a statement added, or a use case's first stateful field bullet| rec[Its record entry gets an opening, under the heading that is its ID, or `## UC<n>` for the first field bullet]
  P -->|E149: a later stateful field bullet added to a use case that has the entry| pp[A placement paragraph is added under the existing `## UC<n>` entry]
  P -->|E151: a revision spec makes, in a Write or a Reconcile| rv[A paragraph is added to the record entry, under the heading that is its ID, or `## UC<n>` for a field bullet]
  P -->|E152: a statement spec removes, or a use case's stateful field bullet| rm[Its record entry is removed in the same change; a `## UC<n>` entry is removed with the use case or its last stateful field bullet, and a paragraph naming the removed field is added when the bullet is not the last]
  P -->|E153: a hand edit of the Council to a statement in the design spec| ce[Its entry is opened for an added statement, a paragraph is added for a changed one, and its entry is removed for a removed one; for a removed field bullet that is not the last, a paragraph naming the field is added]
```

- E11 (directed, from R87, and the workflow's R83): an Ask places each part, cites where its words are and quotes the
  words that decided its state, and writes nothing.
- E12 (directed, from R87, parent R3, R279, R280, R287, revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222): a Write writes each placed part of the design spec as a statement with exactly
  one state (parent R55), written only after its ID, and an annotation under it whose `sdd.from` cites where the words
  are, by what parent R287 allows it to hold, a new decision ID being qualified by where it was recorded when known (parent R294). The Council's quoted words that decided its state are not in the statement:
  they are in its record entry (E149).
- E13 (directed, O74, 2026-11-30, from R87): `spec-controller` is the only writer of the design spec's statements, and writes no
  functional spec: the implementation controller writes those.
- E149 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R292, R293, R3, R56, revised by the agent, cyber-sdd#289 round 5 J243 J247, revised by the agent, cyber-sdd#289 round 7 J268): a statement `spec-controller` writes (E13) is added only together with its record entry, `changes.md` beside the design spec's `README.md`, under the heading that is its ID: the entry opens with its placement (its source and the quote or evidence). A statement placed from the Council's words has an entry that quotes the words that decided its state. Only a use case's first stateful field bullet it adds opens that use case's `## UC<n>` entry; a bullet it adds to a use case that already has the entry adds a placement paragraph under it. The entries of the statements `code-controller` writes are its own (`code-controller.spec.md` E136).
- E151 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R292, R293, split from E149 by the agent, cyber-sdd#289 round 5 J243 J246 J247): every revision `spec-controller` makes to a statement it writes, in a Write and in a Reconcile, adds a paragraph to the record entry of the statement, under the heading that is its ID, naming the source of the change, the quote or evidence, and what changed. A revision of an unsettled statement from evidence has a paragraph that holds the evidence, its location being in the statement's `sdd.from`. A new decision ID that the revision cites in `sdd.from`, in a Write and in a Reconcile, is qualified by where it was recorded when known (parent R294). A revision of a use case's stateful field bullet adds a paragraph under that use case's `## UC<n>` entry.
- E152 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R292, R293, split from E149 by the agent, cyber-sdd#289 round 5 J247, revised by the agent, cyber-sdd#289 round 7 J268, revised by the agent, cyber-sdd#289 round 8 J275): a statement `spec-controller` removes has its record entry removed in the same change, and so does a use case's `## UC<n>` entry when `spec-controller` removes the use case or its last stateful field bullet. When it removes a stateful field bullet that is not the use case's last, it adds a paragraph to the `## UC<n>` entry naming the removed field.
- E153 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, split from E149 by the agent, cyber-sdd#289 round 5 J247, revised by the agent, cyber-sdd#289 round 7 J268, revised by the agent, cyber-sdd#289 round 8 J275): the Write or Reconcile that carries an edit the Council made by hand opens the entry of each statement the Council added, adds a paragraph, citing the edit, for each one the Council changed, and removes the entry of each statement the Council removed. For a use case's `## UC<n>` entry it does the same: it opens the entry for a use case's first stateful field bullet the Council added, adds a paragraph under an existing entry for a bullet the Council added or changed, and removes the entry of a use case the Council removed or left with no stateful field bullet; for a stateful field bullet the Council removed that is not the use case's last, it adds a paragraph under the entry naming the removed field.

On a Write, only the session that talks with the Council has approved, directed, or tentative statements written; a
Write made on a subagent's call writes only induced or assumed ones, and returns the rest for that session (assumed;
cold review 2026-12-05, from `implement-workflow.spec.md` E6, E7).

### New feature's intent

```mermaid
flowchart TD
  N([The intent for a new feature, against each existing spec's purpose and goals])
  N -->|E14: it overlaps an existing feature| ov[That feature is returned]
  N -->|E15: it overlaps none| no[Returned that no existing feature overlaps it]
  S([The purposes the intent states])
  S -->|E16: a single purpose| one[Returned as stating a single purpose]
  S -->|E17: not a single purpose| many[Returned as not stating one, listing each purpose read in it]
  C([The intent, against each settled statement of the spec set])
  C -->|E69: it conflicts with a settled statement| conf[That statement is returned as a conflict, and written as an open question]
  C -->|E73: it conflicts with none| nconf[Returned that it conflicts with no settled statement]
  C -->|E138: it runs against another feature's non-goal| ng[Not a conflict, since that non-goal limits only its own feature; the overlap may be named]
```

- E14 (induced, from R122, induced from parent R8, UC1.1): an intent that overlaps the purpose or goals
  of an existing feature returns that feature.
- E15 (induced, from R122): an intent that overlaps none returns that none does.
- E16 (induced, from R122, induced from parent R10, UC1.3): an intent that states a single purpose is
  returned as such.
- E17 (induced, from R122): an intent that does not state a single purpose returns each purpose read in it.
- E69 (directed, the Council 2026-12-01, Q102; revised by the Council 2026-12-09, Q231 O357; was: an intent that conflicts with a settled statement returns that statement as a conflict.): an intent that conflicts with a settled
  statement returns that statement as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
- E73 (directed, the Council 2026-12-01, Q102): an intent that conflicts with no settled statement returns that it
  conflicts with none.
- E138 (directed, the Council 2026-12-10, Q252 O407): a non-goal limits only the feature it belongs to, so a new
  feature's intent that runs against another feature's non-goal is not a conflict with a settled statement (E69); it
  may be an overlap worth naming (E14). The conflict is with that feature's settled purpose or goal the intent
  contradicts, if any.

On this Ask the controller places nothing and writes nothing but the question of E69 (induced, from R122; revised by an agent from the Council's decision Q231 O357, 2026-12-09; was: On this Ask the controller places nothing and writes nothing).

### Edit to an existing feature

```mermaid
flowchart TD
  D([An edit to the statements of the feature it names])
  D -->|E18: the feature has no spec| none[Returned as having no spec]
  D -->|E19: it has one, and the purpose still describes the feature| keep[Returned as keeping the feature's purpose]
  D -->|E20: it has one, and the edit changes the purpose so far that it no longer describes the feature| new[Returned as no longer describing the feature]
```

- E18 (induced, from R133, induced from parent R71, UC2.7): a named feature with no spec is returned as
  having none.
- E19 (induced, from R133): an edit that keeps the purpose describing the feature is returned as such.
- E20 (induced, from R133, induced from parent R21, UC2.5): an edit that changes the purpose so far
  that it no longer describes the feature is returned as such, so the workflow can ask the Council whether to update
  the feature or create a new one.

On this Ask the controller places nothing and writes nothing (induced; from R133).

### Feature to deprecate or delete

Four independent decisions over the feature named in the Ask.

```mermaid
flowchart TD
  H([The feature named])
  H -->|E21: it has a spec| has[Returned as having one]
  H -->|E22: it has none| hasnt[Returned as having none]
  M([The feature's front matter])
  M -->|E23: it is already deprecated| dep[Returned as deprecated, with the replacement it records]
  M -->|E24: it is not| live[Returned as not deprecated]
  W([The replacement the Ask names])
  W -->|E25: one is named, and it has a spec| rs[Returned as having one]
  W -->|E26: one is named, and it has none| rn[Returned as having none]
  W -->|E27: none is named| nr[No replacement reported]
  X([Statements of other features])
  X -->|E28: one refers to the feature| ref[Each returned with its state]
  X -->|E29: none refers to it| nref[Returned that none does]
```

- E21 (induced, from R140): the return says the feature has a spec.
- E22 (induced, from R140, induced from parent R72, R74): the return says the feature has no spec.
- E23 (induced, from R140, induced from parent R34): an already deprecated feature is returned as such,
  with the replacement its front matter records.
- E24 (induced, from R140): a feature not deprecated is returned as such.
- E25 (induced, from R140): a named replacement with a spec is returned as having one.
- E26 (induced, from R140, induced from parent R32): a named replacement with no spec is returned as
  having none.
- E27 (induced, from R140): with no replacement named, no replacement is reported.
- E28 (induced, from R140, induced from parent R33, R37): each statement of another feature that refers
  to the feature is returned with that statement's state.
- E29 (induced, from R140): when no statement of another feature refers to it, the return says so.

On this Ask the controller places nothing and writes nothing (induced; from R140).

### Missed need

```mermaid
flowchart TD
  Mn([A Write with a need the Council says a created feature missed, every criterion passed])
  Mn -->|E30: the revision changes no settled statement| rev[Intent or criteria revised, with references to each criterion added or changed returned]
  Mn -->|E31: the revision would change a settled statement| conf[Not made, returned as a conflict, and written as an open question]
```

- E30 (induced, from R123, induced from parent R12, UC1.5): the feature's intent or criteria are
  revised to cover the need, and references to each criterion added or changed are returned.
- E31 (induced, from R123; revised by the Council 2026-12-09, Q231 O357; was: a change to a settled statement is not made, and is returned as a conflict.): a change to a settled statement is not made, and is returned as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.

### Failed verdict

```mermaid
flowchart TD
  Fv([A Write after a failed verdict on a criterion whose statement is unsettled])
  Fv -->|E32: it carries evidence that the statement, not the code, was wrong| rev[The statement is revised, the evidence written in its record entry, and the revision returned for the hand-off]
  Fv -->|E33: it carries no such evidence| none[Nothing revised, and the reply says so]
```

- E32 (directed, from R124, parent R54, UC1.4; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, placed directed by the Council 2026-12-17, cyber-sdd#289 Q100 O253): with evidence, the unsettled statement is
  revised, the evidence is written in its record entry and its location is in the statement's `sdd.from` (E151), and the revision is returned for the hand-off.
- E33 (induced, from R124): without that evidence, nothing is revised, and the reply says so.

### Deprecation

```mermaid
flowchart TD
  Dp([A Write with a deprecation])
  Dp -->|E34: not yet marked, and a replacement is named| both[deprecated: true and replaced-by: the replacement, in the design spec's front matter]
  Dp -->|E35: not yet marked, and none is named| bare[deprecated: true alone]
  Dp -->|E36: already marked, and the named replacement differs| chg[replaced-by changed, and the change recorded]
  Dp -->|E37: already marked, and the same replacement or none is named| op[Nothing changes, and the reply says so]
```

- E34 (directed, Q78, 2026-11-30, from R141): the design spec's front matter gets `deprecated: true` and
  `replaced-by: <feature>`.
- E35 (directed, Q78, 2026-11-30, from R141): with no replacement named, it gets `deprecated: true` alone.
- E36 (directed, Q78, 2026-11-30, from R141): a feature already marked whose named replacement differs gets
  `replaced-by` changed, and the change recorded.
- E37 (directed, the Council 2026-12-01, Q96, as parent R34, from R141): a Write with a deprecation for
  a feature already marked, naming the same replacement or none, changes nothing, and the reply says so. `rules.mjs
  deprecate` makes the front matter edit of E34 to E37 (the piece spec is `src/spec/deprecate.spec.md`).

On every path, it marks no functional spec, since one can serve several features, and changes no criterion
(directed; Q78, 2026-11-30; from R141).

### Deletion

| Edge | What the deletion reaches | Outcome |
| --- | --- | --- |
| E38 | the feature's spec folder | removed |
| E39 | an unsettled statement of another feature that refers to the feature | revised as K7 allows, and the revision written in its record entry (E151) |
| E40 | a settled statement of another feature that refers to the feature | unchanged, and returned as a conflict |

- E38 (induced, from R148, induced from parent R35): the feature's spec folder is removed.
- E39 (directed, from R148, parent R36, R38; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222, placed directed by the Council 2026-12-17, cyber-sdd#289 Q100 O253): each unsettled statement of another feature
  that refers to the deleted feature is revised, as K7 allows, and the revision is written in its record entry (E151).
- E40 (induced, from R148, induced from parent R37): a settled statement that refers to it is not
  changed, and is returned as a conflict.

### Reconcile

Seven independent decisions over a Reconcile call.

```mermaid
flowchart TD
  In([What the Reconcile carries])
  In -->|E41: a change that landed in the spec set| sp[Reconciled by spec]
  In -->|E42: statements induced from code| code[Reconciled by spec, the only writer of the design spec's statements, by the repair order]
```

- E41 (directed, from R88): a change that landed in the spec set is reconciled by the spec controller.
- E42 (induced, from R96, revised by an agent, cold review 2026-11-30, F21): a conflict among statements induced from
  code is reconciled by the spec controller, as the only writer of the design spec's statements, in the repair order
  of E48 to E53 and E74.

```mermaid
flowchart TD
  O([A changed set of statements])
  O -->|E43: it is consistent within itself| rest[Checked against the rest of the project]
  O -->|E44: it conflicts within itself| inner[That conflict is reconciled or returned before the set is checked against the rest of the project]
```

- E43 (directed, from R64): a changed set is checked against the rest of the project after it is checked within
  itself.
- E44 (directed, from R64, and parent R17): a conflict within the changed set is dealt with before the
  set is checked against the rest of the project.

```mermaid
flowchart TD
  B([A statement below a changed one, deriving from it])
  B -->|E45: unsettled, and it no longer agrees| rev[Revised to agree, as induced from the changed one, and the revision recorded]
  B -->|E46: settled, and it no longer agrees| conf[Unchanged, returned to the workflow as a conflict, and written as an open question]
  B -->|E47: it still agrees| keep[Unchanged]
```

- E45 (directed, from R88, parent R56; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222): an unsettled statement below a changed one that no longer agrees is revised to
  agree with it, as induced from it, and the revision is written in its record entry (E151).
- E46 (directed, from R88, parent R53; revised by the Council 2026-12-09, Q231 O357; was: a settled statement that no longer agrees is returned to the workflow as a conflict.): a settled statement that no longer agrees is returned to
  the workflow as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
- E47 (directed, from R88): a statement that still agrees is not changed.

| Edge | The statements in a conflict | Changed by the agent |
| --- | --- | --- |
| E48 | one is settled and one is unsettled | the unsettled one, revised or removed; only when the resolution would need a settled one changed, none: returned as a conflict for the Council, naming only the smallest set of statements that conflict, and written as a question under the spec's Open questions until the Council answers |
| E49 | all unsettled, the lowest-ranked is assumed | that assumed one |
| E50 | all unsettled, none assumed, the lowest-ranked is induced | that induced one |
| E51 | all tentative, and the call carries evidence | a tentative one, with the evidence written in its record entry (E151) |
| E52 | all tentative, and nothing carries evidence that one is wrong | none: the conflict is written under the spec's Open questions, and the spec is not ready until the Council answers |
| E74 | two or more induced share the lowest rank | the older induction, which the newer overrides |
| E53 | two or more of another unsettled state share the lowest rank | the older one, which the newer overrides |

- E48 (approved, from R80, parent R53, R67; revised by the Council 2026-12-09, Q231 O357; was: a conflict that holds a settled statement is not repaired by an agent, and goes to the Council naming only the smallest set of statements that conflict.; revised by an agent from the Council's decision Q244 O389, 2026-12-09; was: a conflict that holds a settled statement is not repaired by an agent, and goes to the Council naming only the smallest set of statements that conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.): a conflict between an unsettled statement and a settled one is repaired by an agent, by revising or removing the unsettled statement (E45, E55); only a resolution that would need a settled statement changed goes to the Council,
  naming only the smallest set of statements that conflict, and it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
- E49 (approved, from R80): an agent repairs a conflict by changing the lowest-ranked statement, assumed first.
- E50 (approved, from R80, R96): with no assumed statement in it, the induced one is changed.
- E51 (approved, from R80, parent K7; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222): with only tentative statements in it, a tentative one is changed, and only with
  evidence, which is written in the record entry of the statement it changes (E151).
- E52 (directed, the Council 2026-12-01, Q108, parent R179, from R80, parent K7): when tentative statements conflict
  and nothing carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open
  questions, and the spec is not ready until the Council answers.
- E53 (approved, from R80, revised by the Council 2026-12-01, F36, parent R180, which leaves induced statements to E74, revised by the Council, Q152 O164, 2026-12-03, parent R180, which changes the older of two of any same unsettled state): between two of the same unsettled state other than induced, the older one is changed and the newer wins.
  `rules.mjs repair` decides which statement E48 to E53 and E74 change (the piece spec is `src/spec/repair.spec.md`).
- E74 (directed, the Council 2026-12-01, F36, parent R180, K2): between two conflicting induced statements, the newer
  induction overrides the older, so the older one is changed.

```mermaid
flowchart TD
  Rv([The rung the change touched, reviewed by a fresh subagent that did not write it, given the Architect's instructions])
  Rv -->|E54: it is consistent, and its structure fits the architecture| ok[Nothing changes for the review]
  Rv -->|E55: the change made it inconsistent, or departs from the architecture| fix[Reconciled within the change by spec, the only writer]
  Rv -->|E56: an improvement beyond the change's scope| prop[Proposed apart from the change, which is not charged with it]
```

- E54 (directed, P26, confirmed by the Council, Q77, revised by an agent, cold review 2026-11-30, F27, F21, and from the Council's decision P27, from R97): a fresh subagent that did not write the rung, given the Architect's
  instructions, reviews its consistency and its structure against the architecture, as part of reconciling it, not as
  the gate (K9).
- E55 (directed, from R97, R87, parent R105): what the change got wrong is reconciled within the change, by the spec
  controller as the only writer of the design spec's statements.
- E56 (approved, Q74, revised by the Council, P27 and P33, from parent R105, R13): a wider improvement the review sees
  is proposed apart from the change, which is charged only with what it caused.

```mermaid
flowchart TD
  Rt([A criterion, after the reconcile])
  Rt -->|E57: the reconcile added or changed it| ref[Referenced in the return, for the workflow to send down to the implementation controller]
  Rt -->|E58: the reconcile left it unchanged| unref[Not referenced]
```

- E57 (directed, P26, confirmed by the Council, Q77, and reworded, P32, 2026-11-30, from R89): the return to the
  workflow lists a reference to each criterion the reconcile added or changed, for the workflow to send down to the
  implementation controller; the spec controller sends nothing down itself.
- E58 (directed, from R89): a criterion the reconcile left unchanged is not referenced.

```mermaid
flowchart TD
  Cv([The criteria after a spec change])
  Cv -->|E59: every settled one keeps its ID and is the same statement; an unsettled one may be added or reworded| cons[Returned as conservative, so the workflow asks `code-controller` for the design criteria's verdicts again, answered from the existing verdicts without rerunning the implementation]
  Cv -->|E60: a settled one is removed or no longer the same statement| notc[Returned as not conservative]
  Cv -->|E61: it cannot be told whether a settled one is the same statement| ask[Returned as a conflict for the Council]
  Cv -->|E150: the change is the migration commit itself| mg[The check is not run, and the migration's own criteria stand in for it]
  Cv -->|E150: the range's base is older than the migration commit| pb[The check runs from the migration commit to the head, the files changed before it are listed for review, and the return is conservative or not over the part checked, as E59 and E60 say]
```

- E59 (induced, from R95, induced from K11, R66, revised by an agent with evidence, cold review 2026-11-30, F22, F21, aligned to parent K11 as the Council revised it, Q153): a spec change is conservative when every settled criterion
  keeps its ID, so that it is the same statement (parent K11, R61). Adding or rewording an unsettled criterion does not
  count against it. The workflow then asks `code-controller` for the design criteria's verdicts again, answered from the
  existing verdicts, without rerunning the implementation.
- E60 (induced, from R95, aligned to parent K11, Q153): otherwise it is not conservative: a settled criterion is
  removed, or is no longer the same statement. A criterion added, removed, or reworded while unsettled does not make it so.
- E61 (approved, from parent R61): when it cannot be told whether an edited settled criterion is the same statement,
  the edit is returned as a conflict for the Council.
- E150 (directed, the Council 2026-12-17, cyber-sdd#289 Q67 O185, cyber-sdd#289 Q93 O238, parent R283, `migrate.spec.md` E21, revised by the agent, cyber-sdd#289 round 5 J242): Reconcile skips the conservative check (`src/spec/conservative.spec.md`) only for the migration commit itself, as `migrate.spec.md` E26 finds it, and `migrate.spec.md` E21 holds why. When a Reconcile range's base is older than the migration commit, the check runs over the statements from the migration commit to the head, as `src/sdd/changes.spec.md` E3 compares them, and the files changed between the base and the migration commit are listed for review. Reconcile then returns conservative (E59) or not conservative (E60) over the part it checked, and says that the part before the migration commit was listed, not checked.

Until the Council answers that question, the reply does not judge whether the change is conservative, and changes no
statement because of it (assumed; cold review 2026-12-05, from parent R61).

### The design verdict record

```mermaid
flowchart TD
  Rw([A Write carrying the verdicts `code-controller` returned for design criteria])
  Rw -->|E77: one per touched design criterion| rec[One row per criterion written to verdicts.md, naming the edge and test verdicts it rests on, with the commit, the date, and the hashes of its inputs]
  Rw -->|E78: a verdict, whatever it is| asis[Recorded as the call carried it, with no test run, no code read, and no verdict changed or re-derived]
  Rw -->|E79: the Oracle's finding on a collaboration's coverage| mk[A coverage mark row recorded in verdicts.md when thin, or removed when no longer thin, with the commit, the date, and the hashes of its inputs]
```

- E77 (directed, the Council 2026-12-01, Q119 O102, from parent R192, R183, replaces the record of R79, revised by the Council 2026-12-03, Q137 O136): a Write from the workflow carries each touched design criterion's verdict as `code-controller`
  returned it, with the edge and test verdicts that are its evidence, and `spec-controller` writes one row per design criterion
  to the design spec folder's `verdicts.md`, naming that evidence, with the commit, the date, and the hashes of its
  inputs (parent R196), and returns the rows it wrote. `rules.mjs record design` and `record thin` write a row, with its
  columns and what they hold (the piece spec is `src/verdicts/record.spec.md`).
- E78 (directed, the Council 2026-12-01, Q119 O102, from parent R192, R112, replaces `spec-controller.spec.md` E62 to E66 and E70 to E72, which moved to `code-controller.spec.md` E68 to E76): `spec-controller` judges nothing and runs no test: it records each
  verdict as the call carries it, including `unevaluated` for a criterion with no collaboration graph or a collaboration marked thin,
  and never changes, questions, or re-derives it.
- E79 (directed, the Council 2026-12-04, Q160 O178, from parent R212, R208, R196): a Write from the workflow may carry
  the Oracle's finding that a design criterion's collaboration is thin. `spec-controller` records it as a row in the `## Coverage
  marks` section of the design spec folder's `verdicts.md`: the criterion, `thin`, what the Oracle found, the date, and
  the commit, and the hashes of its inputs, the criterion's statement in the design spec and its section in the
  realization, which is how the row goes stale (parent R196): it stands only while both still hash as recorded. When the Write carries that the collaboration is no longer thin, `spec-controller` removes the criterion's row.
  Either way `spec-controller` changes no verdict row, never opens `realization.md`, and judges nothing.

### The Council's known-issue mark

```mermaid
flowchart TD
  Km([The Council's known-issue mark for a design criterion])
  Km -->|E75: sent by the workflow, with the criterion, the mark, and the reason| wk[Written to the criterion's row in verdicts.md, with the reason]
```

- E75 (directed, the Council 2026-12-01, Q111, from parent R183, R173): a call from the workflow carries the criterion,
  the Council's `known-issue` mark, and the Council's reason, and `spec-controller` writes the mark with the reason to that
  criterion's row in the design spec folder's `verdicts.md`. `spec-controller` never marks a criterion `known-issue` itself.
### Open questions of a draft

```mermaid
flowchart TD
  Dq([A section of a design spec, drafted on a request from the workflow])
  Dq -->|E80: the section raises open questions| rq[Returned to the entry point with the section, and the Council is not asked by spec]
  Dq -->|E81: the next call carries the Council's answers| rec[Recorded as the Council's statements, then the next section is drafted]
```

- E80 (directed, the Council 2026-12-08, Q184 O227, parent R216; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: Write and Preview draft a
  design spec one section at a time and return each section's open questions to their caller, the workflow; `spec-controller`
  never asks the Council): Write and Preview draft a design spec one section at a time and return each section's open
  questions to their caller, the entry point; `spec-controller` never asks the Council.
- E81 (directed, the Council 2026-12-08, Q184 O227, `sdd.spec.md` E123; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: the Council's answers
  come back in the workflow's next call, and `spec-controller` records them as the Council's statements before it drafts the next
  section): the Council's answers come back in the entry point's next call, and `spec-controller` records them as the Council's
  statements before it drafts the next section.

### Readiness

```mermaid
flowchart TD
  Rd([A spec set changed by a Write or Reconcile, or a Ready call])
  Rd -->|E82: a Write or Reconcile changed the spec set| rs[The readiness check runs over the sections it touched, and its result is returned]
  Rd -->|E85: a Ready call| rw[The readiness check runs over the whole spec, and its result is returned]
  Rd -->|E83: the spec is ready| row[A readiness row with the hash of the spec's statements, written by script and returned]
  Rd -->|E84: the spec is not ready| no[Each reason returned, and no row written]
  Rd -->|E86: an open question the Council keeps open| kept[Listed, and not counted]
  Rd -->|E87: an open question that only asks to confirm an assumed statement| kept
  Rd -->|E139: the draft or the spec is graded| jd[A cold spec judge grades it; the writer does not]
  Rd -->|E140: the judge answers| fi[Findings, not a verdict]
  Rd -->|E141: the script passes, and a judge pass is not yet recorded| nj[Not ready, and no row written]
  Rd -->|E141: the judge passed it| jr[The row records the judge's model]
  Rd -->|E145: no subagent can be started for the judge| sj[No judged pass recorded, and the Council told]
  Rd -->|E147: the judge's brief| own[It reads the section addressed to the judge, starts no subagent, edits no file, and returns findings, no verdict]
  Rd -->|E143: the harness has a second model| dm[The judge runs on a different model, and records it]
```

- E82 (directed, the Council 2026-12-09, Q230 O354): a Write or Reconcile that changed the spec set ends with the
  readiness check over the `##` sections it touched, and returns its result.
- E83 (directed, the Council 2026-12-09, Q230 O354): when the spec is ready, `spec-controller` records it by script as a readiness
  row of the design spec's `verdicts.md`, carrying the hash of the spec's statements and the spec's path read from that record's own
  folder (`record.spec.md` E29), and returns the row.
- E84 (directed, the Council 2026-12-09, Q230 O354): when the spec is not ready, each reason is returned with its check
  and line, and no readiness row is written.
- E85 (directed, the Council 2026-12-09, Q227 O353): a Ready call, which a caller sends when the spec has no standing
  readiness record, runs the readiness check over the whole spec and returns its result; it changes no statement.
- E86 (directed, the Council 2026-12-09, O362): an open question the Council chose to keep open, marked `kept open`
  after its ID, does not count against readiness, and is listed in the return.
- E87 (directed, the Council 2026-12-09, Q233, "assumed is not blocking"): an open question that only asks to confirm an assumed
  statement, ending with `It is assumed.`, does not count against readiness, and is listed in the return.
- E139 (directed, the Council 2026-12-13, Q212 O6, parent R247, K16): a spec's review, a draft section's check, and the
  validate checks the script leaves to a reader (V7, V8, V12) are graded by a cold spec judge, a subagent that did not
  write the spec, loading `sdd.oracle` and the spec's criteria (C1 to C10); the writer does not grade its own draft.
- E140 (directed, the Council 2026-12-13, Q212 O6, parent R116, R247): the spec judge returns findings, not a verdict;
  what to do with them stays with the writer and the Council.
- E141 (directed, the Council 2026-12-13, Q214 O11, parent K14, R238): a spec is ready only when the script passes and a
  spec judge's pass is recorded: `spec-controller` records the readiness row with the judge's model after the judge's
  findings leave nothing that counts, and a spec with no recorded judge pass is not called ready. A finding counts
  until a later round no longer returns it or it is written under Open questions (directed, the Council 2026-12-15,
  Q46 O132, J228).
- E143 (approved, the Council 2026-12-13, plan P5, parent R249; Q215 assumed, recommended: run and record): the spec
  judge runs on a different model from the writer's by default, and records its model; when the harness has none other,
  it runs on the same model and records that.
- E145 (directed, the Council 2026-12-14, Q27 O77, parent R278): the spec judge, and Reconcile's review (E54), always
  run on a subagent, never in the session that wrote the spec. When no subagent can be started, the writer does not
  grade the spec itself, no judged pass and no readiness row is recorded, and the return tells the Council the spec
  was not judged. The call still goes on: a section it drafts is returned marked not judged (directed, the Council
  2026-12-15, Q47 O135).
- E147 (directed, the Council 2026-12-15, O98, J160, J167, J168, J171, parent R278, R247): the spec judge's brief points it at the
  section of the judge reference addressed to the judge, which says the reference's numbered steps are the controller's
  and carries all the judge needs: the judge starts no subagent, edits no file, does not report a departure the spec
  records as a directed statement naming the check ID (parent R252), and returns findings by criterion or check, file
  and line, and what would fix it, or none, with no verdict.

## Rules run by script

The parts of the authoring modes and of the controller that need no judgment are subcommands of this skill's
`scripts/rules.mjs` (parent R184, R194), each with its own piece spec and vitest tests:

- `validate`, the structural checks V1 to V14 of `SKILL.md` (`src/spec/validate.spec.md`).
- `ready` and `record ready`, spec readiness and its record (`src/spec/ready.spec.md`, `src/verdicts/record.spec.md`
  E26, E27), and `stale --ready`, whether that record still stands (`src/verdicts/read.spec.md` UC3).
- `statement` and `lint`, the statement line and its annotation of parent R199 (`src/spec/statement.spec.md`).
- `migrate`, the one-pass rewrite of every spec into that form (parent R283, `src/spec/migrate.spec.md`).
- `next-id`, the next free ID, counting retired and removed ones (`src/spec/ids.spec.md`).
- `facts`, the IDs, states, sections, and links of a spec (`src/spec/facts.spec.md`).
- `repair`, which statement of a conflict changes (`src/spec/repair.spec.md`).
- `deprecate`, the front matter edit of E34 to E37 (`src/spec/deprecate.spec.md`).
- `conservative`, E59 and E60 over the spec before and after the change; whether a reworded settled criterion is still
  the same statement stays with `spec-controller` (E61) (`src/spec/conservative.spec.md`).

## Accepted departures

- E144 (directed, the Council 2026-12-13, Q5 O5, parent R250): SHP-11: `spec-controller.verdicts.md` stays beside this
  functional spec, not under `references/`, because a verdict record sits beside the spec it records
  (`src/verdicts/record.spec.md` A1), where the scripts find it.
- E146 (directed, the Council 2026-12-14, J143 O86): the Grade rule of `sdd.builder.agent.test`, "each criterion has a
  case that would fail without the skill": Done-when C1, C2, C5, C7, and C8 have no outcome case, only rubric lines in
  `evals/evals.yaml`. It stands until the cases are added
  ([cyber-sdd#283](https://github.com/cyberuni/cyber-sdd/issues/283)).
- E148 (directed, the Council 2026-12-15, O111, parent R250): SHP-25: the bundled default copies of a shared reference
  (`sdd.controllers`, `sdd.oracle`) stay identical across the skills that ship them, checked by
  `src/references/copies.test.ts`, until plugin-level reference owners replace the copies.

## Retired statements

A and edges retired by the Council's decision that only the workflow takes input from the Council (directed, the
Council 2026-12-08, R216): A2, UC11 with UC11.1 and UC11.2, E67, E68, and E76, and the run-on-its-own graph section.
Their IDs are not reused. The authoring uses `/spec` served standalone now go through the workflow, which calls
`spec-controller` by name (directed, the Council 2026-12-08, Q177 O211).

Edges E62 to E66 and E70 to E72, the roll-up table, are retired: the roll-up is `code-controller`'s (parent R192, which
replaced R186), and those edges now live in `code-controller.spec.md` as E68 to E76. Their IDs are not reused here.

E142, the writer's own check returned as self-judged for the Council to ratify, is retired (directed, the Council
2026-12-14, Q27 O77, parent R278): a judge always runs on a subagent, and E145 holds what happens when none can be
started. Its ID is not reused.

R64, R79, R80, R87, R88, R89, R95, R96, R97, R122, R123, R124, R133, R140, R141, and R148 are retired as prose: each
now lives in the edges whose legend cites it. Their IDs are not reused. These parts of them moved to no edge:

- R79: "Each controller reports whether its criteria hold from the verdicts that come back from below" restates parent
  R65 for every controller; the spec controller's part is the record (E77).
- R87: "(the parent's R1)" is the table it points at, held in parent R1; the placement table keeps the rows.
- R97: "The Oracle's review of every touched feature is the workflow's" is held in parent R105.
- R141: "a reader of the code reaches the mark through the functional spec's `implements:`" explains how the workflow
  design's R31 is met; it is not a behavior of the controller.
