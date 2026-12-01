---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/spec/README.md
---

# Spec: the spec set's controller

When the workflow calls it, `spec` is the controller of the spec set, in cyber-truss's terms. It holds a feature's
design spec consistent: it places statements, reconciles them, and rolls up the verdicts that decide the spec's gate,
over the mapping the workflow keeps. Run on its own, it also acts as the workflow for the spec set. (directed, Q64)

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

- A1 The workflow (`feature`), which calls the controller.
- A2 The Council, which runs `/spec` on its own.

## Use cases

### UC1 — Place the Council's words (A1, A2)

- **Trigger:** an Ask or a Write that carries parts of the Council's words.
- **Entry node:** the placement table, `F` in the firmness flowchart, and `P` in the call flowchart.
- **Entry points:** the `spec` skill's Ask and Write calls (primary), made by `feature`; `/spec` run on its own.
- **Inputs:** the parts of the Council's words, how firm each is, and where the words are.
- **Success:** each part is placed by what it is, with the state its firmness decides, citing where the words are
  and quoting the words that decided its state; a Write writes each placed part of the design spec, and an Ask writes
  nothing.
- **Extensions:**
  - UC1.1 A part has no lean: it becomes an open question, not a statement (E10).

### UC2 — Read a new feature's intent against the spec set (A1)

- **Trigger:** an Ask with the intent for a feature the project does not have.
- **Entry node:** `N`, `S`, and `C` in the new-intent flowcharts.
- **Entry points:** the `spec` skill's Ask call (primary), made by `feature`.
- **Inputs:** the intent, the purpose and goals of each existing spec, and the settled statements of the spec set.
- **Success:** each overlapping feature, or that none overlaps, whether the intent states a single purpose, and each
  settled statement the intent conflicts with, or that it conflicts with none, are returned, and nothing is placed or
  written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC3 — Check an edit against the feature it names (A1)

- **Trigger:** an Ask with an edit to an existing feature's statements.
- **Entry node:** `D` in the edit flowchart.
- **Entry points:** the `spec` skill's Ask call (primary), made by `feature`.
- **Inputs:** the edit and the feature it names.
- **Success:** whether the feature has a spec, and whether the edit changes the purpose so far that it no longer
  describes the feature, are returned, and nothing is placed or written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC4 — Report what deprecating or deleting a feature would reach (A1)

- **Trigger:** an Ask with a feature to deprecate or delete.
- **Entry node:** `H`, `M`, `W`, and `X` in the deprecation and deletion flowcharts.
- **Entry points:** the `spec` skill's Ask call (primary), made by `feature`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** whether the feature has a spec, whether it is already deprecated and its recorded replacement, whether
  a named replacement has a spec, and each statement of another feature that refers to it with that statement's
  state are returned, and nothing is placed or written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC5 — Revise the spec after a missed need (A1)

- **Trigger:** a Write with a need the Council says a created feature missed while every criterion passed.
- **Entry node:** `Mn` in the missed-need flowchart.
- **Entry points:** the `spec` skill's Write call (primary), made by `feature`.
- **Inputs:** the need and the feature.
- **Success:** the feature's intent or criteria are revised to cover the need, and references to each criterion added
  or changed are returned.
- **Extensions:**
  - UC5.1 The revision would change a settled statement: it is not made, and is returned as a conflict (E31).

### UC6 — Revise a statement after a failed verdict (A1)

- **Trigger:** a Write after a failed verdict on a criterion.
- **Entry node:** `Fv` in the failed-verdict flowchart.
- **Entry points:** the `spec` skill's Write call (primary), made by `feature`.
- **Inputs:** the failed criterion, and any evidence that its statement, not the code, was wrong.
- **Success:** with evidence, the unsettled statement is revised, the evidence is recorded on it, and the revision is
  returned for the hand-off.
- **Extensions:**
  - UC6.1 The Write carries no such evidence: nothing is revised, and the reply says so (E33).

### UC7 — Mark a feature deprecated (A1)

- **Trigger:** a Write with a deprecation.
- **Entry node:** `Dp` in the deprecation flowchart.
- **Entry points:** the `spec` skill's Write call (primary), made by `feature`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's design spec is marked deprecated in its front matter, naming the replacement when one was
  named, and no functional spec or criterion changes.
- **Extensions:**
  - UC7.1 The feature is already marked with the same replacement, or none is named: nothing changes, and the reply
    says so (E37).

### UC8 — Remove a deleted feature's spec (A1)

- **Trigger:** a Write with a deletion.
- **Entry node:** the deletion table.
- **Entry points:** the `spec` skill's Write call (primary), made by `feature`.
- **Inputs:** the feature to delete.
- **Success:** the feature's spec folder is gone, and each unsettled statement of another feature that referred to it
  is revised and the revision recorded.
- **Extensions:**
  - UC8.1 A settled statement of another feature refers to it: it is not changed, and is returned as a conflict
    (E40).

### UC9 — Reconcile a change in the spec set (A1, A2)

- **Trigger:** a Reconcile with a change that landed in the spec set, or with statements induced from code.
- **Entry node:** `In` in the source flowchart, `O` in the order flowchart, `B` in the propagation flowchart, the
  repair table, `Rv` in the review flowchart, `Rt` in the return flowchart, and `Cv` in the conservative flowchart.
- **Entry points:** the `spec` skill's Reconcile call (primary), made by `feature`; `/spec` run on its own.
- **Inputs:** the change, or the induced statements.
- **Success:** the spec set is consistent with the change, each conflict an agent may repair is repaired, the rung's
  structure is reviewed, and references to each criterion added or changed are returned, with whether the change is
  conservative.
- **Extensions:**
  - UC9.1 A changed statement conflicts with a settled statement: it goes to the Council, naming only the smallest set
    of statements that conflict (E46, E48).
  - UC9.2 It cannot be told whether an edited criterion is the same statement: it goes to the Council (E61).
  - UC9.3 Tentative statements conflict and nothing carries evidence that either is wrong: neither changes, the
    conflict is written under the spec's Open questions, and the spec is not ready until the Council answers (E52).

### UC10 — Roll up the design criteria's verdicts (A1)

- **Trigger:** a Roll-up call carrying the verdicts the workflow carries up from `implement`, one per functional
  criterion.
- **Entry node:** the roll-up table.
- **Entry points:** the `spec` skill's Roll-up call (primary), made by `feature`, beside Ask, Write, and Reconcile.
- **Inputs:** the functional verdicts, and references to the mapping in the design spec folder.
- **Success:** each touched design criterion has a verdict from its roll-up over the mapping, recorded with the gate
  result in the design spec's verdict record, and each design criterion's verdict and the gate result are returned.
- **Extensions:**
  - UC10.1 A design criterion has no row in the mapping: it is unevaluated and listed as untraced (E62).
  - UC10.2 A mapped functional criterion is strained: the design criterion is strained, and the gate does not pass
    (E64).
  - UC10.3 A mapped functional criterion is unevaluated or declined, and none is strained or flaky: the design
    criterion is `unevaluated` when one is, otherwise `declined`, and the gate does not pass (E66).
  - UC10.4 A mapped functional criterion is flaky, and none is strained: the design criterion is flaky, and the gate
    does not pass (E70).
  - UC10.5 The failing mapped functional criteria are both `known-failing` and `known-issue`, and the rest hold: the
    design criterion is `known-issue`, so it is still listed on resume, and the gate passes (E72).

### UC11 — Run the spec set on its own (A2)

- **Trigger:** the Council runs `/spec` without the workflow.
- **Entry node:** `Ow` in the run-on-its-own flowchart.
- **Entry points:** `/spec` (primary).
- **Inputs:** what the Council asks: words to place, a change to reconcile, or a new feature to start from the spec.
- **Success:** the same outcome the workflow's calls give (parent R70).
- **Extensions:**
  - UC11.1 The Council starts a new feature from the spec: once the spec passes its gate, the references to send to
    `implement` are returned, and `implement` is not started (E68).
  - UC11.2 Those of UC1 and UC9, on the parts it runs.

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
| E5 | what the Council knows or thinks is the cause | context for the work, tentative however firmly worded |
| E6 | a method | the implementation, tentative however firmly worded |
| E7 | words that could be intent or a statement of the middle | intent |

- E1 (directed; from R87, parent R1): a goal is placed as the purpose or a goal.
- E2 (directed; from R87, parent R1): a done check is placed as a criterion.
- E3 (directed; from R87, parent R1): the proof of a done check is placed as how that criterion is verified.
- E4 (directed; from R87, parent R1): a constraint is placed as a non-goal or a criterion.
- E5 (directed; from R87, parent R1, K4): what the Council knows or thinks is the cause is context for the work, and
  tentative.
- E6 (directed; from R87, parent R1, K4): a method is placed as the implementation, and tentative.
- E7 (directed; from R87, parent R1): words that could be either intent or a statement of the middle are placed as
  intent.

```mermaid
flowchart TD
  F([A part placed as a goal, a done check, its proof, or a constraint])
  F -->|E8: firm words, such as must or a plain statement| dir[directed]
  F -->|E9: hedged words, such as likely or I think| ten[tentative]
  F -->|E10: words with no lean, such as not sure| q[An open question, not a statement]
```

- E8 (directed; from R87, parent R62, K4): firm words give a directed statement.
- E9 (directed; from R87, parent R62, K10): hedged words give a tentative statement.
- E10 (directed; from R87, parent R62): words with no lean give an open question, not a statement.

```mermaid
flowchart TD
  P([A placed part, on the call that carries it])
  P -->|E11: Ask| ret[Returned with its placement and state, citing where the words are and quoting the words that decided its state, and nothing written]
  P -->|E12: Write, a part of the design spec| wr[Written to the design spec as a statement with its ID and state, citing where the words are and quoting the words that decided its state]
  P -->|E13: Write, a part placed as the implementation| none[Not written by spec, which writes no functional spec]
```

- E11 (directed; from R87, and the workflow's R83): an Ask places each part, cites where its words are and quotes the
  words that decided its state, and writes nothing.
- E12 (directed; from R87, parent R3): a Write writes each placed part of the design spec as a statement with exactly
  one state (parent R55), citing where the words are and quoting the words that decided its state.
- E13 (directed; O74, 2026-11-30; from R87): `spec` is the only writer of the design spec's statements, and writes no
  functional spec: the implementation controller writes those.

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
  C -->|E69: it conflicts with a settled statement| conf[That statement is returned as a conflict]
  C -->|E73: it conflicts with none| nconf[Returned that it conflicts with no settled statement]
```

- E14 (induced; from R122, induced from the workflow design's R8, UC1.1): an intent that overlaps the purpose or goals
  of an existing feature returns that feature.
- E15 (induced; from R122): an intent that overlaps none returns that none does.
- E16 (induced; from R122, induced from the workflow design's R10, UC1.3): an intent that states a single purpose is
  returned as such.
- E17 (induced; from R122): an intent that does not state a single purpose returns each purpose read in it.
- E69 (directed; the Council 2026-12-01, Q102): an intent that conflicts with a settled statement returns that
  statement as a conflict.
- E73 (directed; the Council 2026-12-01, Q102): an intent that conflicts with no settled statement returns that it
  conflicts with none.

On this Ask the controller places nothing and writes nothing (induced; from R122).

### Edit to an existing feature

```mermaid
flowchart TD
  D([An edit to the statements of the feature it names])
  D -->|E18: the feature has no spec| none[Returned as having no spec]
  D -->|E19: it has one, and the purpose still describes the feature| keep[Returned as keeping the feature's purpose]
  D -->|E20: it has one, and the edit changes the purpose so far that it no longer describes the feature| new[Returned as no longer describing the feature]
```

- E18 (induced; from R133, induced from the workflow design's R71, UC2.7): a named feature with no spec is returned as
  having none.
- E19 (induced; from R133): an edit that keeps the purpose describing the feature is returned as such.
- E20 (induced; from R133, induced from the workflow design's R21, UC2.5): an edit that changes the purpose so far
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

- E21 (induced; from R140): the return says the feature has a spec.
- E22 (induced; from R140, induced from the workflow design's R72, R74): the return says the feature has no spec.
- E23 (induced; from R140, induced from the workflow design's R34): an already deprecated feature is returned as such,
  with the replacement its front matter records.
- E24 (induced; from R140): a feature not deprecated is returned as such.
- E25 (induced; from R140): a named replacement with a spec is returned as having one.
- E26 (induced; from R140, induced from the workflow design's R32): a named replacement with no spec is returned as
  having none.
- E27 (induced; from R140): with no replacement named, no replacement is reported.
- E28 (induced; from R140, induced from the workflow design's R33, R37): each statement of another feature that refers
  to the feature is returned with that statement's state.
- E29 (induced; from R140): when no statement of another feature refers to it, the return says so.

On this Ask the controller places nothing and writes nothing (induced; from R140).

### Missed need

```mermaid
flowchart TD
  Mn([A Write with a need the Council says a created feature missed, every criterion passed])
  Mn -->|E30: the revision changes no settled statement| rev[Intent or criteria revised, with references to each criterion added or changed returned]
  Mn -->|E31: the revision would change a settled statement| conf[Not made, and returned as a conflict]
```

- E30 (induced; from R123, induced from the workflow design's R12, UC1.5): the feature's intent or criteria are
  revised to cover the need, and references to each criterion added or changed are returned.
- E31 (induced; from R123): a change to a settled statement is not made, and is returned as a conflict.

### Failed verdict

```mermaid
flowchart TD
  Fv([A Write after a failed verdict on a criterion whose statement is unsettled])
  Fv -->|E32: it carries evidence that the statement, not the code, was wrong| rev[The statement is revised, the evidence recorded on it, and the revision returned for the hand-off]
  Fv -->|E33: it carries no such evidence| none[Nothing revised, and the reply says so]
```

- E32 (induced; from R124, induced from the workflow design's R54, UC1.4): with evidence, the unsettled statement is
  revised, the evidence is recorded on it, and the revision is returned for the hand-off.
- E33 (induced; from R124): without that evidence, nothing is revised, and the reply says so.

### Deprecation

```mermaid
flowchart TD
  Dp([A Write with a deprecation])
  Dp -->|E34: not yet marked, and a replacement is named| both[deprecated: true and replaced-by: the replacement, in the design spec's front matter]
  Dp -->|E35: not yet marked, and none is named| bare[deprecated: true alone]
  Dp -->|E36: already marked, and the named replacement differs| chg[replaced-by changed, and the change recorded]
  Dp -->|E37: already marked, and the same replacement or none is named| op[Nothing changes, and the reply says so]
```

- E34 (directed; Q78, 2026-11-30; from R141): the design spec's front matter gets `deprecated: true` and
  `replaced-by: <feature>`.
- E35 (directed; Q78, 2026-11-30; from R141): with no replacement named, it gets `deprecated: true` alone.
- E36 (directed; Q78, 2026-11-30; from R141): a feature already marked whose named replacement differs gets
  `replaced-by` changed, and the change recorded.
- E37 (directed; the Council 2026-12-01, Q96, as the workflow design's R34; from R141): a Write with a deprecation for
  a feature already marked, naming the same replacement or none, changes nothing, and the reply says so.

On every path, it marks no functional spec, since one can serve several features, and changes no criterion
(directed; Q78, 2026-11-30; from R141).

### Deletion

| Edge | What the deletion reaches | Outcome |
| --- | --- | --- |
| E38 | the feature's spec folder | removed |
| E39 | an unsettled statement of another feature that refers to the feature | revised as K7 allows, and the revision recorded |
| E40 | a settled statement of another feature that refers to the feature | unchanged, and returned as a conflict |

- E38 (induced; from R148, induced from the workflow design's R35): the feature's spec folder is removed.
- E39 (induced; from R148, induced from the workflow design's R36, R38): each unsettled statement of another feature
  that refers to the deleted feature is revised, as K7 allows, and the revision is recorded.
- E40 (induced; from R148, induced from the workflow design's R37): a settled statement that refers to it is not
  changed, and is returned as a conflict.

### Reconcile

Seven independent decisions over a Reconcile call.

```mermaid
flowchart TD
  In([What the Reconcile carries])
  In -->|E41: a change that landed in the spec set| sp[Reconciled by spec]
  In -->|E42: statements induced from code| code[Reconciled by spec, the only writer of the design spec's statements, by the repair order]
```

- E41 (directed; from R88): a change that landed in the spec set is reconciled by the spec controller.
- E42 (induced; from R96, revised by an agent, cold review 2026-11-30, F21): a conflict among statements induced from
  code is reconciled by the spec controller, as the only writer of the design spec's statements, in the repair order
  of E48 to E53 and E74.

```mermaid
flowchart TD
  O([A changed set of statements])
  O -->|E43: it is consistent within itself| rest[Checked against the rest of the project]
  O -->|E44: it conflicts within itself| inner[That conflict is reconciled or returned before the set is checked against the rest of the project]
```

- E43 (directed; from R64): a changed set is checked against the rest of the project after it is checked within
  itself.
- E44 (directed; from R64, and the workflow design's R17): a conflict within the changed set is dealt with before the
  set is checked against the rest of the project.

```mermaid
flowchart TD
  B([A statement below a changed one, deriving from it])
  B -->|E45: unsettled, and it no longer agrees| rev[Revised to agree, as induced from the changed one, and the revision recorded]
  B -->|E46: settled, and it no longer agrees| conf[Unchanged, and returned to the workflow as a conflict]
  B -->|E47: it still agrees| keep[Unchanged]
```

- E45 (directed; from R88, parent R56): an unsettled statement below a changed one that no longer agrees is revised to
  agree with it, as induced from it, and the revision is recorded.
- E46 (directed; from R88, parent R53): a settled statement that no longer agrees is returned to the workflow as a
  conflict.
- E47 (directed; from R88): a statement that still agrees is not changed.

| Edge | The statements in a conflict | Changed by the agent |
| --- | --- | --- |
| E48 | one is settled | none: returned as a conflict for the Council, naming only the smallest set of statements that conflict |
| E49 | all unsettled, the lowest-ranked is assumed | that assumed one |
| E50 | all unsettled, none assumed, the lowest-ranked is induced | that induced one |
| E51 | all tentative, and the call carries evidence | a tentative one, with the evidence recorded |
| E52 | all tentative, and nothing carries evidence that one is wrong | none: the conflict is written under the spec's Open questions, and the spec is not ready until the Council answers |
| E74 | two or more induced share the lowest rank | the older induction, which the newer overrides |
| E53 | two or more of another unsettled state share the lowest rank | the one written most recently |

- E48 (approved; from R80, parent R53, R67): a conflict that holds a settled statement is not repaired by an agent,
  and goes to the Council naming only the smallest set of statements that conflict.
- E49 (approved; from R80): an agent repairs a conflict by changing the lowest-ranked statement, assumed first.
- E50 (approved; from R80, R96): with no assumed statement in it, the induced one is changed.
- E51 (approved; from R80, parent K7): with only tentative statements in it, a tentative one is changed, and only with
  evidence, which is recorded.
- E52 (directed; the Council 2026-12-01, Q108, parent R179; from R80, parent K7): when tentative statements conflict
  and nothing carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open
  questions, and the spec is not ready until the Council answers.
- E53 (approved; from R80; revised by the Council 2026-12-01, F36, parent R180, which leaves induced statements to
  E74): between two of the same unsettled state other than induced, the one written most recently is changed.
- E74 (directed; the Council 2026-12-01, F36, parent R180, K2): between two conflicting induced statements, the newer
  induction overrides the older, so the older one is changed.

```mermaid
flowchart TD
  Rv([The rung the change touched, reviewed by a fresh subagent that did not write it, given the Architect's instructions])
  Rv -->|E54: it is consistent, and its structure fits the architecture| ok[Nothing changes for the review]
  Rv -->|E55: the change made it inconsistent, or departs from the architecture| fix[Reconciled within the change by spec, the only writer]
  Rv -->|E56: an improvement beyond the change's scope| prop[Proposed apart from the change, which is not charged with it]
```

- E54 (directed; P26, confirmed by the Council, Q77; revised by an agent, cold review 2026-11-30, F27, F21, and from
  the Council's decision P27; from R97): a fresh subagent that did not write the rung, given the Architect's
  instructions, reviews its consistency and its structure against the architecture, as part of reconciling it, not as
  the gate (K9).
- E55 (directed; from R97, R87, parent R105): what the change got wrong is reconciled within the change, by the spec
  controller as the only writer of the design spec's statements.
- E56 (approved; Q74, revised by the Council, P27 and P33; from parent R105, R13): a wider improvement the review sees
  is proposed apart from the change, which is charged only with what it caused.

```mermaid
flowchart TD
  Rt([A criterion, after the reconcile])
  Rt -->|E57: the reconcile added or changed it| ref[Referenced in the return, for the workflow to send down to the implementation controller]
  Rt -->|E58: the reconcile left it unchanged| unref[Not referenced]
```

- E57 (directed; P26, confirmed by the Council, Q77, and reworded, P32, 2026-11-30; from R89): the return to the
  workflow lists a reference to each criterion the reconcile added or changed, for the workflow to send down to the
  implementation controller; the spec controller sends nothing down itself.
- E58 (directed; from R89): a criterion the reconcile left unchanged is not referenced.

```mermaid
flowchart TD
  Cv([The criteria after a spec change])
  Cv -->|E59: every one keeps its ID and is the same statement| cons[Returned as conservative, and the roll-up re-computed from the existing functional verdicts without rerunning the implementation]
  Cv -->|E60: one is added, removed, or no longer the same statement| notc[Returned as not conservative]
  Cv -->|E61: it cannot be told whether one is the same statement| ask[Returned as a conflict for the Council]
```

- E59 (induced; from R95, induced from K11, R66; revised by an agent with evidence, cold review 2026-11-30, F22, F21):
  a spec change is conservative when every criterion keeps its ID and the same statement (parent R61), and its roll-up
  is re-computed over the mapping from the existing functional verdicts, without rerunning the implementation.
- E60 (induced; from R95): otherwise it is not conservative.
- E61 (approved; from parent R61): when it cannot be told whether an edited criterion is the same statement, the edit
  is returned as a conflict for the Council.

### Roll-up

One row per touched design criterion, over the mapping in the design spec folder, not over the functional criteria's
own citations (parent R113). The roll-up alone decides a design criterion's verdict (directed, O72): the worst verdict
among the functional criteria mapped to it, in this order from worst: `strained`, `flaky`, `unevaluated`, `declined`,
then `known-failing` and `known-issue`, then `holds` (directed; the Council 2026-12-01, Q98, parent R174).

| Edge | Its row in the mapping | The mapped functional verdicts | Its verdict | The gate |
| --- | --- | --- | --- | --- |
| E62 | none | any | `unevaluated`, listed as untraced | does not pass |
| E63 | one | each `holds` | `holds` | passes |
| E64 | one | one is `strained` | `strained` | does not pass |
| E65 | one | each failing one is `known-failing`, and the rest hold | `known-failing` | passes |
| E66 | one | one is `unevaluated` or `declined`, and none is `strained` or `flaky` | `unevaluated` when one is, otherwise `declined` | does not pass |
| E70 | one | one is `flaky`, and none is `strained` | `flaky` | does not pass |
| E71 | one | each failing one is `known-issue`, and the rest hold | `known-issue` | passes |
| E72 | one | the failing ones are both `known-failing` and `known-issue`, and the rest hold `known-issue` | passes |

- E62 (directed; from R79, parent R112): a design criterion with no row in the mapping is unevaluated and listed as
  untraced.
- E63 (directed; P26, confirmed by the Council, Q77; revised by an agent from the Council's decisions P28 and O72;
  from R79): a design criterion holds when every functional criterion mapped to it holds.
- E64 (directed; from R79, parent R112): it is strained when one mapped functional criterion is strained, and does not
  pass the gate.
- E65 (directed; from R79, parent R13, R112): it is known-failing, not strained, when its only failing mapped criteria
  are known-failing, and passes the gate as a known-failing verdict does.
- E66 (directed; the Council 2026-12-01, Q98, parent R174; from R79, parent R65, K9): when a mapped functional
  criterion is unevaluated or declined and none is strained or flaky, the design criterion is `unevaluated` when one
  is, otherwise `declined`, and the gate does not pass.
- E70 (directed; the Council 2026-12-01, Q92 and Q98, parent R172, R174): when a mapped functional criterion is flaky
  and none is strained, the design criterion is `flaky`, and the gate does not pass.
- E71 (directed; the Council 2026-12-01, Q98, parent R173, R174): when each failing mapped functional criterion is a
  known issue the Council accepted and the rest hold, the design criterion is `known-issue`, and passes the gate.
- E72 (directed; the Council 2026-12-01, Q109; from parent R181): when its failing mapped criteria are both
  `known-failing` and `known-issue`, and the rest hold, the design criterion is `known-issue`, so it is still listed
  on resume, and the gate passes (parent K9).

The record (directed; from R79): each design criterion's roll-up and the gate result are recorded in the spec folder's
verdict record, one row per criterion naming the mapping rows and the functional rows it rolled up, and the reply says
whether the spec's criteria hold. The Roll-up call returns each design criterion's verdict and the gate result
(directed; the Council 2026-12-01, O89).

### The Council's known-issue mark

```mermaid
flowchart TD
  Km([The Council's known-issue mark for a design criterion])
  Km -->|E75: sent by the workflow, with the criterion, the mark, and the reason| wk[Written to the criterion's row in verdicts.md, with the reason]
  Km -->|E76: the Council runs /spec on its own| own[Taken from the Council and written to the criterion's row in verdicts.md, with the reason]
```

- E75 (directed; the Council 2026-12-01, Q111; from parent R183, R173): a call from the workflow carries the criterion,
  the Council's `known-issue` mark, and the Council's reason, and `spec` writes the mark with the reason to that
  criterion's row in the design spec folder's `verdicts.md`. `spec` never marks a criterion `known-issue` itself.
- E76 (directed; the Council 2026-12-01, Q111; from parent R183, R173): run on its own by the Council, `spec` takes the
  mark and the reason from the Council and writes them to the same row.

### Run on its own

```mermaid
flowchart TD
  Ow(["/spec, run by the Council on its own"])
  Ow -->|E67: it is asked to place words or reconcile a change| all[Placed, written, and reconciled as the workflow's calls do, with the same outcome]
  Ow -->|E68: the Council starts a new feature from the spec| nf[Once the spec passes its gate, the references to send to implement are returned, and implement is not started]
```

- E67 (directed; Q64, and parent R70; from the intent): run on its own, it acts as the workflow for the spec set and
  gives the same outcome the workflow's calls give.
- E68 (directed; the Council 2026-12-01, Q99; from the spec design spec's use case, the Council 2026-11-29): once the
  spec of a new feature passes its gate, `/spec` returns the references to send to `implement`, and does not start it.

## Retired statements

R64, R79, R80, R87, R88, R89, R95, R96, R97, R122, R123, R124, R133, R140, R141, and R148 are retired as prose: each
now lives in the edges whose legend cites it. Their IDs are not reused. These parts of them moved to no edge:

- R79: "Each controller reports whether its criteria hold from the verdicts that come back from below" restates parent
  R65 for every controller; the spec controller's part is the roll-up table and the record.
- R87: "(the parent's R1)" is the table it points at, held in parent R1; the placement table keeps the rows.
- R97: "The Oracle's review of every touched feature is the workflow's" is held in parent R105.
- R141: "a reader of the code reaches the mark through the functional spec's `implements:`" explains how the workflow
  design's R31 is met; it is not a behavior of the controller.
