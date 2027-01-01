---
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec: ../../.agents/spec/spec/README.md
  ail.imports.spec-controller: ./SKILL.md
  ail.imports.sdd: ../sdd/sdd.spec.md
  ail.imports.code-controller: ../code-controller/code-controller.spec.md
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.controller: ./references/controller.md
  ail.imports.sdd-design: ../../.agents/spec/sdd/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Spec: the spec set's controller

(decided) When the workflow calls it, `spec-controller` is the controller of the spec set, in cyber-truss's terms. It holds a feature's spec consistent: it places statements, reconciles them, and records the project criteria's verdicts the workflow sends it, in the spec's verdict record. The verdicts come from `code-controller`, which answers per project criterion over the feature's realization; `spec-controller` records them as the call carries them and rolls up nothing. Only the workflow calls it, by name; the Council never runs it on its own.
<!-- ail sdd.from: project-spec#{R192, R216}; sdd.decided-by: Council 2026-12-03 {Q137, O136}, Council 2026-12-08 -->

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

- **A1** (derived) The workflow (`implement-workflow`), which calls the controller.
  <!-- ail sdd.from: spec-controller -->
- **A3** (assumed) The entry point (`sdd`), which calls the controller, and asks it
  for the spec's readiness when a request changed no set and the spec has no standing readiness record.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

## Use cases

### **UC1** — Place the Council's words (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R6, R11, R59} -->

(derived)

- **Trigger:** an Ask or a Write that carries parts of the Council's words.
- **Entry node:** the placement table, `F` in the firmness flowchart, and `P` in the call flowchart.
- **Entry points:** the `spec-controller` skill's Ask and Write calls (primary), made by `implement-workflow`.
- **Inputs:** the parts of the Council's words, how firm each is, and where the words are.
- **Success:** each part is placed by what it is, with the state its firmness decides, citing where the words are
  and quoting the words that decided its state; a Write writes each placed part of the spec, and an Ask writes
  nothing.
- **Extensions:**
  - **UC1.1** (derived) A part has no lean: it becomes an open question, not a statement (E10).
    <!-- ail sdd.from: spec-controller -->

### **UC2** — Read a new feature's intent against the spec set (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R8, R10} -->

(derived)

- **Trigger:** an Ask with the intent for a feature the project does not have.
- **Entry node:** `N`, `S`, and `C` in the new-intent flowcharts.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the intent, the purpose and goals of each existing spec, and the settled statements of the spec set.
- **Success:** each overlapping feature, or that none overlaps, whether the intent states a single purpose, and each
  settled statement the intent conflicts with, or that it conflicts with none, are returned, and nothing is placed or
  written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### **UC3** — Check an edit against the feature it names (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R21, R71} -->

(derived)

- **Trigger:** an Ask with an edit to an existing feature's statements.
- **Entry node:** `D` in the edit flowchart.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the edit and the feature it names.
- **Success:** whether the feature has a spec, and whether the edit changes the purpose so far that it no longer
  describes the feature, are returned, and nothing is placed or written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### **UC4** — Report what deprecating or deleting a feature would reach (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R32, R33, R34, R37, R72, R74} -->

(derived)

- **Trigger:** an Ask with a feature to deprecate or delete.
- **Entry node:** `H`, `M`, `W`, and `X` in the deprecation and deletion flowcharts.
- **Entry points:** the `spec-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** whether the feature has a spec, whether it is already deprecated and its recorded replacement, whether
  a named replacement has a spec, and each statement of another feature that refers to it with that statement's
  state are returned, and nothing is placed or written.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### **UC5** — Revise the spec after a missed need (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#R12 -->

(derived)

- **Trigger:** a Write with a need the Council says a created feature missed while every criterion passed.
- **Entry node:** `Mn` in the missed-need flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the need and the feature.
- **Success:** the feature's intent or criteria are revised to cover the need, and references to each criterion added
  or changed are returned.
- **Extensions:**
  - **UC5.1** (derived) The revision would change a settled statement: it is not made, and is returned as a conflict (E31).
    <!-- ail sdd.from: spec-controller -->

### **UC6** — Revise a statement after a failed verdict (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#R54 -->

(derived)

- **Trigger:** a Write after a failed verdict on a criterion.
- **Entry node:** `Fv` in the failed-verdict flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the failed criterion, and any evidence that its statement, not the code, was wrong.
- **Success:** with evidence, the unsettled statement is revised, the evidence is written in its record entry and its location in the `sdd.from` of the statement (E151; revised by the Council 2026-12-17, cyber-sdd#289 Q89 O222), and the revision is
  returned for the hand-off.
- **Extensions:**
  - **UC6.1** (derived) The Write carries no such evidence: nothing is revised, and the reply says so (E33).
    <!-- ail sdd.from: spec-controller -->

### **UC7** — Mark a feature deprecated (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R29, R31, R34} -->

(derived)

- **Trigger:** a Write with a deprecation.
- **Entry node:** `Dp` in the deprecation flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's spec is marked deprecated in its front matter, naming the replacement when one was
  named, and no code spec or criterion changes.
- **Extensions:**
  - **UC7.1** (derived) The feature is already marked with the same replacement, or none is named: nothing changes, and the reply
    says so (E37).
    <!-- ail sdd.from: spec-controller -->

### **UC8** — Remove a deleted feature's spec (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R35, R36, R37, R38} -->

(derived)

- **Trigger:** a Write with a deletion.
- **Entry node:** the deletion table.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's spec folder is gone, and each unsettled statement of another feature that referred to it
  is revised and the revision recorded.
- **Extensions:**
  - **UC8.1** (derived) A settled statement of another feature refers to it: it is not changed, and is returned as a conflict
    (E40).
    <!-- ail sdd.from: spec-controller -->
  - **UC8.2** (derived) An item still cites the spec: it is left marked to be removed, and each citer is returned (E163).
    <!-- ail sdd.from: spec-controller -->

### **UC9** — Reconcile a change in the spec set (A1)

<!-- ail sdd.from: spec-controller; sdd.serves: project-spec#{R15, R19, R20, R27, R38, R77}, implement#R101 -->

(derived)

- **Trigger:** a Reconcile with a change that landed in the spec set, or with statements derived from code.
- **Entry node:** `In` in the source flowchart, `O` in the order flowchart, `B` in the propagation flowchart, the
  repair table, `Rv` in the review flowchart, `Rt` in the return flowchart, and `Cv` in the conservative flowchart.
- **Entry points:** the `spec-controller` skill's Reconcile call (primary), made by `implement-workflow`.
- **Inputs:** the change, or the derived statements.
- **Success:** the spec set is consistent with the change, each conflict an agent may repair is repaired, the rung's
  structure is reviewed, and references to each criterion added or changed are returned, with whether the change is
  conservative.
- **Extensions:**
  - **UC9.1** (derived) A changed statement conflicts with a settled statement and the resolution would need a settled statement
    changed: it goes to the Council, naming only the smallest set of statements that conflict (E46, E48).
    <!-- ail sdd.from: spec-controller -->
  - **UC9.2** (derived) It cannot be told whether an edited settled criterion is the same statement: it goes to the Council (E61).
    <!-- ail sdd.from: spec-controller -->
  - **UC9.3** (derived) Tentative statements conflict and nothing carries evidence that either is wrong: neither changes, the
    conflict is written under the spec's Open questions, and the spec is not ready until the Council answers (E52).
    <!-- ail sdd.from: spec-controller -->

### **UC10** — Record the project criteria's verdicts (A1)

<!-- ail sdd.from: spec-controller -->

(derived)

- **Trigger:** a Write carrying the verdicts `code-controller` returned for the touched project criteria, one per project
  criterion.
- **Entry node:** `Rw` in the verdict-record flowchart.
- **Entry points:** the `spec-controller` skill's Write call (primary), made by `implement-workflow`, beside Ask and Reconcile.
- **Inputs:** each project criterion's verdict, and the edge and test verdicts `code-controller` returned as its evidence.
- **Success:** each project criterion has one row in the spec's `verdicts.md`, with the verdict as the call
  carried it, the edge and test verdicts named as evidence, the commit, the date, and the hashes of its inputs; the rows
  written are returned.
- **Extensions:**
  - **UC10.1** (derived) The verdict is `unevaluated` because the criterion has no collaboration graph in the realization or the Oracle found its collaboration thin: the row
    reads `unevaluated`, as carried (E78).
    <!-- ail sdd.from: spec-controller -->
  - **UC10.2** (derived) The Write carries the Oracle's finding that a collaboration is thin, or that it is no longer thin: the
    coverage mark is recorded as a row in `verdicts.md`, or its row is removed, and no verdict row changes (E79).
    <!-- ail sdd.from: spec-controller -->

### **UC12** — Draft a spec and return its open questions (A1)

<!-- ail sdd.from: spec-controller; sdd.decided-by: Council 2026-12-08 {Q184, O227}; sdd.serves: project-spec#{R6, R10} -->

(decided)

- Trigger (decided) a request from the workflow to write, revise, backfill, or preview a spec, in the Council's
  words.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q184, O227} -->
- **Entry node:** `Dq` in the open-question flowchart.
- **Entry points:** the `spec-controller` skill's Write and Preview modes (primary), made by `implement-workflow`.
- **Inputs:** the Council's request, the feature or source it names, and, from the second call on, the Council's answers
  to the questions the last return held.
- **Success:** the spec is drafted, and the questions that are protected or that `spec-controller` is not confident of
  are returned once to the workflow, which asks the Council; every other question takes the recommendation, recorded
  `assumed`; `spec-controller` asks the Council nothing, and the answers it receives are recorded as the Council's
  statements, and what they change is redrafted.
- **Extensions:** none, every draft ends in a return to the workflow.

### **UC13** — Check and record a spec's readiness (A1, A3)

<!-- ail sdd.from: spec-controller; sdd.decided-by: Council 2026-12-09 {Q230, O354, Q227, O353}; sdd.serves: project-spec#R238, sdd-design#R237 -->

(decided)

- Trigger (decided) a caller sends `Ready:` for a spec with no standing readiness record.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354, Q227, O353}, Council 2026-12-25 -->
- **Entry node:** `Rd` in the readiness flowchart, and `Fg` in the finding flowchart.
- **Entry points:** the `spec-controller` skill's Ready call (primary).
- **Inputs:** the spec folder, and the `##` sections the change touched.
- **Success:** the spec's readiness, decided by script: ready, with a readiness row in the spec's `verdicts.md`
  carrying the hash of the spec's statements, or not ready, with each reason, and nothing recorded (parent K14, R238).
- **Extensions:**
  - **UC13.1** (decided) The spec is not ready: each reason is returned, no row is
    written, and the spec is not presented as ready (E84).
    <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->

## Decision graph

- **E169** (approved) a settled statement that the judge labels as inside moves only with the Council's approval: `spec-controller` asks, with the statement and why no actor would notice, and `rules.mjs hold` refuses it without `--approved-by`.
  <!-- ail sdd.from: project-spec#{R334, R343}, cyber-sdd#413; sdd.decided-by: Council 2026-12-26, cyber-sdd#445 {Q210, O456} -->
- **E170** (approved) after statements move, the judge of the next round is given them and also reports each one an actor would notice a different outcome of, which was moved out by mistake.
  <!-- ail sdd.from: project-spec#R335, cyber-sdd#413; sdd.decided-by: Council 2026-12-26 -->
- **E171** (decided) a statement moves by `rules.mjs hold`, which takes it out of the spec and keeps it in `for-code.md` beside it. `spec-controller` writes no code spec: its return names what it held, and `code-controller`'s Write writes each into a code spec, writing that spec when the piece has none, then drops it with `rules.mjs release`.
  <!-- ail sdd.from: project-spec#R336, cyber-sdd#413; sdd.decided-by: Council 2026-12-26 Q216; sdd.why: the Council, asked where a moved statement waits: "yes, use for-code.md and merge 416" -->
- **E172** (accepted) a statement derived from the Council's own edit of the code that no goal or use case pays for is kept, as derived, with an open question asking the Council who needs it, holding a recommendation and a reason; while that question is open it is not cut for want of a goal, by a Write, a Reconcile, or on a judge's finding.
  <!-- ail sdd.from: project-spec#R228; sdd.decided-by: Council 2026-12-26 {Q114, O269}; sdd.why: An eval run of a hand edit removed the derived statement, so the spec and the code disagreed and the Council was never asked. -->
- **E173** (accepted) when the Council answers that nobody needs the behavior of a statement kept under such a question, the statement is removed and the behavior is taken out of the code in the same change, by the agent that carries the answer (project K38).
  <!-- ail sdd.from: project-spec#R228; sdd.decided-by: Council 2026-12-26 {Q114, O269}, Council 2026-12-27 {Q180, O400} -->
- **E174** (derived) a Reconcile whose change removed a settled statement returns the removal for the Council to confirm, unless the call or the change's own words say the Council removed it.
  <!-- ail sdd.from: E60; sdd.why: An eval run read a commit that names no author as the Council's own removal and put nothing to it. -->
- **E175** (derived) a Ready call adds nothing to a spec but a line under its Open questions, for a matter that needs a decision the Council has not made, and writes it before it records the round, so the next round is refused until the spec changes again.
  <!-- ail sdd.from: E82, E85 -->
- **E177** (derived) a gap the independent reader found is a finding of the round, and the judge labels it as it does its own: the reader runs first, and the judge's brief carries its gaps. A gap the judge did not label is recorded as a case with data at risk.
  <!-- ail sdd.from: project-spec#R343, E165 -->
- **E178** (derived) while a finding waits for the Council, `spec-controller` does not stop for the answer: it goes on with the review, and each return of a round, of a review that passed, and of one that stopped names that finding again, with its two results and its recommendation, until the spec holds the answer, or the Council chose to keep the question open.
  <!-- ail sdd.from: project-spec#{R309, R345}, E160 -->
- **E179** (derived) when the agent or the Council answers a finding, the statement leaves the spec only when the finding says that no goal needs its outcome, when another statement keeps it, or when the Council said that this statement goes, in a rethink (E159) too, and the return names each one that left. Any other finding, such as that the statement is vague, is answered by making the statement exact.
  <!-- ail sdd.from: project-spec#{R311, R343, R314}, E159 -->
- **E188** (derived) that a statement is settled is not by itself a sign: `spec-controller` decides or asks about a case on it as for any other case, and a further statement that narrows or excepts the settled one is a conflict (E31), which is the Council's.
  <!-- ail from: project-spec#{R314, R343} -->
- **E189** (assumed) a Ready call runs the independent reader only when `rounds` prints `readerDue`, and then over what E165 says, a removed item counting as changed. A test about a non-goal that no one settled, and that a goal calls for, is a finding, and it is the Council's. A gap the judge labels inside or wording follows its label. Any other gap gets a criterion only when a goal needs the behavior. One that could be filled only by adding behavior no goal needs is the sign of a test the agent cannot fill, and all such gaps go to the Council as one open question that proposes them as non-goals, each recorded under that question's ID. No finding or gap is answered by a new or widened non-goal without the Council.
  <!-- ail from: cyber-sdd#492, project-spec#R313; sdd.serves: project-spec#K14 -->

### Placement

- **E1** (decided) a goal is placed as the purpose or a goal.
  <!-- ail sdd.from: project-spec#R1 -->
- **E2** (decided) a done check is placed as a criterion.
  <!-- ail sdd.from: project-spec#R1 -->
- **E3** (decided) the proof of a done check is placed as how that criterion is verified.
  <!-- ail sdd.from: project-spec#R1 -->
- **E4** (decided) a constraint is placed as a non-goal or a criterion.
  <!-- ail sdd.from: project-spec#R1 -->
- **E5** (decided) what the Council knows or thinks is the cause is not a criterion. It is written as a tentative statement, however firmly worded, with a `W` ID under the spec's Causes section, citing the statements it explains, with the Council's session as its source, and also returned for `code-controller`; it is not written under Criteria or a Context section.
  <!-- ail sdd.from: project-spec#{R1, K4}; sdd.decided-by: Council 2026-12-10 O409 -->
- **E6** (decided) a method that would change nothing the user sees if done differently is placed as the implementation, and tentative however firmly worded: it is returned for `code-controller` to carry into the implementation, and not written to the spec. A method that would change what the user sees is a constraint, placed as a criterion, decided, or tentative when hedged.
  <!-- ail sdd.from: project-spec#{R1, K4}; sdd.decided-by: Council 2026-12-03 {Q131, O170} -->
- **E7** (accepted) words that could be either intent or a statement of the middle or a criterion are placed as intent.
  <!-- ail sdd.from: project-spec#R1; sdd.decided-by: Council 2026-12-25 -->

(assumed) A part that is a question is placed as nothing: it is answered, or a proposal is made, and the answer is waited for
before anything is placed from it.
<!-- ail sdd.from: project-spec#R2 -->

(assumed) Words that could be a goal or a constraint are placed as a goal, even when they read as a limit; a goal clear enough to
check may also serve as a criterion as it stands, or be restated as criteria derived through the use cases and the
decision graph.
<!-- ail sdd.from: project-spec#R187 -->

```mermaid
flowchart TD
  Pl([The words Council gave are placed])
  F([A part placed as a goal, a done check, its proof, or a constraint])
  F -->|E8: firm words, such as must or a plain statement| dir[decided]
  F -->|E9: hedged words, such as likely or I think| ten[tentative]
  F -->|E10: words with no lean, such as not sure| q[An open question, not a statement]
  F -->|E157: carried over from a spec that gives it no state| nos[assumed, and one question asks the Council to approve them as a group]
  Pl -->|E1: a goal| oE1[Placed as the purpose or a goal]
  Pl -->|E2: a done check| oE2[Placed as a criterion]
  Pl -->|E3: the proof of a done check| oE3[Placed as how the criterion is verified]
  Pl -->|E4: a constraint| oE4[Placed as a non-goal or a criterion]
  Pl -->|E5: the Council knows or thinks a cause| oE5[Written as a tentative statement under Causes and returned for code-controller]
  Pl -->|E6: a method| oE6[Returned for the implementation unless the user would see the change, then a criterion]
  Pl -->|E7: words that could be intent or a middle statement or criterion| oE7[Placed as intent]
```

- **E8** (decided) firm words give a decided statement.
  <!-- ail sdd.from: project-spec#{R62, K4} -->
- **E9** (decided) hedged words give a tentative statement.
  <!-- ail sdd.from: project-spec#{R62, K10} -->
- **E10** (decided) words with no lean give an open question, not a statement.
  <!-- ail sdd.from: project-spec#R62 -->

```mermaid
flowchart TD
  P([A placed part, on the call that carries it])
  P -->|E11: Ask| ret[Returned with its placement and state, citing where the words are and quoting the words that decided its state, and nothing written]
  P -->|E12: Write, a part of the spec| wr[Written to the spec as a statement with its ID and state, and its annotation citing where the words are]
  P -->|E13: Write, a part placed as the implementation| none[Not written by spec, the only writer of the spec's statements, which writes no code spec: the implementation controller writes those]
  P -->|E149: a statement added, or a use case's first stateful field bullet| rec[Its record entry gets an opening, under the heading that is its ID, or `## UC<n>` for the first field bullet]
  P -->|E149: a later stateful field bullet added to a use case that has the entry| pp[A placement paragraph is added under the existing `## UC<n>` entry]
  P -->|E151: a revision spec makes, in a Write or a Reconcile| rv[A paragraph is added to the record entry, under the heading that is its ID, or `## UC<n>` for a field bullet]
  P -->|E152: a statement spec removes, or a use case's stateful field bullet| rm[Its record entry is removed in the same change; a `## UC<n>` entry is removed with the use case or its last stateful field bullet, and a paragraph naming the removed field is added when the bullet is not the last]
  P -->|E156: a statement spec removes that other statements cite| cit[With a successor, each citing `sdd.from` and `sdd.serves` item cites the successor; with none, the statement is marked to be removed and no citing item is dropped; each citing statement's entry gets a paragraph naming the removal]
  P -->|E153: a hand edit of the Council to a statement in the spec| ce[Its entry is opened for an added statement, a paragraph is added for a changed one, and its entry is removed for a removed one, with its citers handled as E156 says; for a removed field bullet that is not the last, a paragraph naming the field is added]
```

- **E11** (decided) an Ask places each part, cites where its words are and quotes the
  words that decided its state, and writes nothing.
  <!-- ail sdd.from: project-spec#{R1, R3} -->
- **E12** (decided) a Write writes each placed part of the spec as a statement with exactly one state (parent R55), written only after its ID, and an annotation under it whose `from` cites where the words are, by what parent R287 allows it to hold, a new decision ID being qualified by where it was recorded when known (parent R294). The Council's quoted words that decided its state are not in the statement: they are in its record entry (E149).
  <!-- ail from: project-spec#{R3, R279, R280, R287}; sdd.decided-by: cyber-sdd#289 {Q89, O222}, Council 2026-12-28 -->
- **E13** (decided) `spec-controller` is the only writer of the spec's statements, and writes no code spec: the implementation controller writes those.
  <!-- ail sdd.decided-by: Council 2026-11-30 O74 -->
- **E149** (decided) a statement `spec-controller` writes (E13) is added only together with its record entry, `changes.md` beside the spec's `README.md`, under the heading that is its ID: the entry opens with its placement (its source and the quote or evidence). A statement placed from the Council's words has an entry that quotes the words that decided its state. Only a use case's first stateful field bullet it adds opens that use case's `## UC<n>` entry; a bullet it adds to a use case that already has the entry adds a placement paragraph under it. The entries of the statements `code-controller` writes are its own (`code-controller.spec.md` E136).
  <!-- ail sdd.from: project-spec#{R292, R293, R3, R56}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J243, J247, J268} -->
- **E151** (decided) every revision `spec-controller` makes to a statement it writes, in a Write and in a Reconcile, adds a paragraph, where parent R292 asks one, to the record entry of the statement, under the heading that is its ID, naming the source of the change, the quote or evidence, and what changed. A revision of an unsettled statement from evidence has a paragraph that holds the evidence, its location being in the statement's `from`. A new decision ID that the revision cites in `from`, in a Write and in a Reconcile, is qualified by where it was recorded when known (parent R294). A revision of a use case's stateful field bullet adds a paragraph under that use case's `## UC<n>` entry.
  <!-- ail from: project-spec#{R292, R293}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J243, J246, J247}, cyber-sdd#345 {Q24, O44}, Council 2026-12-28 -->
- **E152** (decided) a statement `spec-controller` removes has its record entry removed in the same change, and so does a use case's `## UC<n>` entry when `spec-controller` removes the use case or its last stateful field bullet. When it removes a stateful field bullet that is not the use case's last, it adds a paragraph to the `## UC<n>` entry naming the removed field.
  <!-- ail sdd.from: project-spec#{R292, R293}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J247, J268, J275} -->
- **E153** (decided) the Write or Reconcile that carries an edit the Council made by hand opens the entry of each statement the Council added, adds a paragraph, citing the edit, where parent R292 asks one, for each one the Council changed, and removes the entry of each statement the Council removed. For a use case's `## UC<n>` entry it does the same: it opens the entry for a use case's first stateful field bullet the Council added, adds a paragraph under an existing entry for a bullet the Council added or changed, and removes the entry of a use case the Council removed or left with no stateful field bullet; for a stateful field bullet the Council removed that is not the use case's last, it adds a paragraph under the entry naming the removed field. The statements that cited a statement the Council removed are handled as E156 says.
  <!-- ail sdd.from: project-spec#R293; sdd.decided-by: cyber-sdd#289 {Q89, O222, J247, J268, J275}, cyber-sdd#345 {Q24, O44} -->
- **E157** (accepted) a statement carried over from a spec that gives it no state is assumed, even when a person wrote it by hand, and one open question asks the Council to approve the statements placed so as a group.
  <!-- ail sdd.from: project-spec#R1; sdd.decided-by: cyber-sdd#315 {Q23, O20} -->

(assumed) On a Write, only the session that talks with the Council has approved, decided, accepted, or tentative statements written; a Write made on a subagent's call writes only derived, borrowed, or assumed ones, and returns the rest for that session.
  <!-- ail -->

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

- **E14** (derived) an intent that overlaps the purpose or goals
  of an existing feature returns that feature.
  <!-- ail sdd.from: project-spec#{R8, UC1.1} -->
- **E15** (derived) an intent that overlaps none returns that none does.
  <!-- ail sdd.from: spec -->
- **E16** (derived) an intent that states a single purpose is
  returned as such.
  <!-- ail sdd.from: project-spec#{R10, UC1.3} -->
- **E17** (derived) an intent that does not state a single purpose returns each purpose read in it.
  <!-- ail sdd.from: spec -->
- **E69** (decided) an intent that conflicts with a settled
  statement returns that statement as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q102, Council 2026-12-09 {Q231, O357} -->
- **E73** (decided) an intent that conflicts with no settled statement returns that it
  conflicts with none.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q102 -->
- **E138** (decided) a non-goal limits only the feature it belongs to, so a new
  feature's intent that runs against another feature's non-goal is not a conflict with a settled statement (E69); it
  may be an overlap worth naming (E14). The conflict is with that feature's settled purpose or goal the intent
  contradicts, if any.
  <!-- ail sdd.decided-by: Council 2026-12-10 {Q252, O407} -->

(derived) On this Ask the controller places nothing and writes nothing but the question of E69.
<!-- ail sdd.decided-by: Council 2026-12-09 {Q231, O357} -->

### Edit to an existing feature

```mermaid
flowchart TD
  D([An edit to the statements of the feature it names])
  D -->|E18: the feature has no spec| none[Returned as having no spec]
  D -->|E19: it has one, and the purpose still describes the feature| keep[Returned as keeping the feature's purpose]
  D -->|E20: it has one, and the edit changes the purpose so far that it no longer describes the feature| new[Returned as no longer describing the feature]
```

- **E18** (derived) a named feature with no spec is returned as
  having none.
  <!-- ail sdd.from: project-spec#{R71, UC2.7} -->
- **E19** (derived) an edit that keeps the purpose describing the feature is returned as such.
  <!-- ail sdd.from: spec -->
- **E20** (derived) an edit that changes the purpose so far
  that it no longer describes the feature is returned as such, so the workflow can ask the Council whether to update
  the feature or create a new one.
  <!-- ail sdd.from: project-spec#{R21, UC2.5} -->

(derived) On this Ask the controller places nothing and writes nothing.
<!-- ail sdd.from: spec -->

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

- **E21** (derived) the return says the feature has a spec.
  <!-- ail sdd.from: spec -->
- **E22** (derived) the return says the feature has no spec.
  <!-- ail sdd.from: project-spec#{R72, R74} -->
- **E23** (derived) an already deprecated feature is returned as such,
  with the replacement its front matter records.
  <!-- ail sdd.from: project-spec#R34 -->
- **E24** (derived) a feature not deprecated is returned as such.
  <!-- ail sdd.from: spec -->
- **E25** (derived) a named replacement with a spec is returned as having one.
  <!-- ail sdd.from: spec -->
- **E26** (derived) a named replacement with no spec is returned as
  having none.
  <!-- ail sdd.from: project-spec#R32 -->
- **E27** (derived) with no replacement named, no replacement is reported.
  <!-- ail sdd.from: spec -->
- **E28** (derived) each statement of another feature that refers
  to the feature is returned with that statement's state.
  <!-- ail sdd.from: project-spec#{R33, R37} -->
- **E29** (derived) when no statement of another feature refers to it, the return says so.
  <!-- ail sdd.from: spec -->

(derived) On this Ask the controller places nothing and writes nothing.
<!-- ail sdd.from: spec -->

### Missed need

```mermaid
flowchart TD
  Mn([A Write with a need the Council says a created feature missed, every criterion passed])
  Mn -->|E30: the revision changes no settled statement| rev[Intent or criteria revised, with references to each criterion added or changed returned]
  Mn -->|E31: the revision would change a settled statement| conf[Not made, returned as a conflict, and written as an open question]
```

- **E30** (derived) the feature's intent or criteria are
  revised to cover the need, and references to each criterion added or changed are returned.
  <!-- ail sdd.from: project-spec#{R12, UC1.5} -->
- **E31** (derived) a change to a settled statement is not made, and is returned as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q231, O357} -->

### Failed verdict

```mermaid
flowchart TD
  Fv([A Write after a failed verdict on a criterion whose statement is unsettled])
  Fv -->|E32: it carries evidence that the statement, not the code, was wrong| rev[The statement is revised, the evidence written in its record entry, and the revision returned for the hand-off]
  Fv -->|E33: it carries no such evidence| none[Nothing revised, and the reply says so]
```

- **E32** (decided) with evidence, the unsettled statement is revised, the evidence is written in its record entry and its location is in the statement's `from` (E151), and the revision is returned for the hand-off.
  <!-- ail from: project-spec#{R54, UC1.4}; sdd.decided-by: cyber-sdd#289 {Q89, O222, Q100, O253}, Council 2026-12-28 -->
- **E33** (derived) without that evidence, nothing is revised, and the reply says so.
  <!-- ail sdd.from: spec -->

### Deprecation

```mermaid
flowchart TD
  Dp([A Write with a deprecation])
  Dp -->|E34: not yet marked, and a replacement is named| both[deprecated: true and replaced-by: the replacement, in the spec's front matter]
  Dp -->|E35: not yet marked, and none is named| bare[deprecated: true alone]
  Dp -->|E36: already marked, and the named replacement differs| chg[replaced-by changed, and the change recorded]
  Dp -->|E37: already marked, and the same replacement or none is named| op[Nothing changes, and the reply says so]
```

- **E34** (decided) the spec's front matter gets `deprecated: true` and `replaced-by: <feature>`; a spec opted in by the `<!-- ail 0.1 -->` comment, which has no front matter to hold it, also gets `metadata.ail: "0.1"` in it and loses the comment (parent R284, R301; `src/spec/deprecate.spec.md` E6).
  <!-- ail sdd.from: project-spec#R301; sdd.decided-by: Council 2026-11-30 Q78, cyber-sdd#289 {Q133, O334}, Council 2026-12-28 -->
- **E35** (decided) with no replacement named, it gets `deprecated: true` alone, and the same opt-in key as E34 when it was opted in by the comment.
  <!-- ail sdd.from: project-spec#R301; sdd.decided-by: Council 2026-11-30 Q78, cyber-sdd#289 {Q133, O334} -->
- **E36** (decided) a feature already marked whose named replacement differs gets
  `replaced-by` changed, and the change recorded.
  <!-- ail sdd.from: project-spec#{R29, R31}; sdd.decided-by: Council 2026-11-30 Q78 -->
- **E37** (decided) a Write with a deprecation for
  a feature already marked, naming the same replacement or none, changes nothing, and the reply says so. `rules.mjs
  deprecate` makes the front matter edit of E34 to E37 (the piece spec is `src/spec/deprecate.spec.md`).
  <!-- ail sdd.from: project-spec#R34; sdd.decided-by: Council 2026-12-01 Q96 -->

(decided) On every path, it marks no code spec, since one can serve several features, and changes no criterion.
<!-- ail sdd.from: project-spec#{R29, R31}; sdd.decided-by: Council 2026-11-30 Q78 -->

### Deletion

```mermaid
flowchart TD
  Dd([A Write with a deletion])
  Dd -->|E38: nothing but entries names the spec| gone[Its folder is removed, by a second run when the first only marked it]
  Dd -->|E39: an unsettled statement of another feature refers to it| rev[Revised, and the revision recorded]
  Dd -->|E40: a settled statement refers to it| cf[Not changed, and returned as a conflict]
  Dd -->|E163: an item still cites the spec, so the second run is refused| mk[Left marked, each citer returned, and the removal said to be finished once they are gone]
```

- **E38** (derived) the feature's spec folder is removed with `remove-spec`; when the first run only marked the spec, since another file's `implements:` or `imports:` names it, a second run removes it (spec-integrity UC27.9, UC27.10).
  <!-- ail sdd.from: project-spec#R35 -->
- **E39** (decided) each unsettled statement of another feature
  that refers to the deleted feature is revised, as K7 allows, and the revision is written in its record entry (E151).
  <!-- ail sdd.from: project-spec#{R36, R38}; sdd.decided-by: cyber-sdd#289 {Q89, O222, Q100, O253} -->
- **E40** (derived) a settled statement that refers to it is not
  changed, and is returned as a conflict.
  <!-- ail sdd.from: project-spec#R37 -->
- **E163** (derived) a second run refused because an item still cites the spec leaves it marked to be removed: each citer is returned, no citer outside `spec-controller`'s set is changed, and the reply says the removal is to be finished, by the same Write sent again, once they are gone (spec-integrity UC27.10).
  <!-- ail sdd.from: project-spec#R35, E38 -->

### Reconcile

Seven independent decisions over a Reconcile call.

```mermaid
flowchart TD
  In([What the Reconcile carries])
  In -->|E41: a change that landed in the spec set| sp[Reconciled by spec]
  In -->|E42: statements derived from code| code[Reconciled by spec, the only writer of the spec's statements, by the repair order]
  code -->|E172: no goal pays for one from the Council's edit| kept[Kept as derived, with an open question asking who needs it]
  kept -->|E173: the Council answers that nobody does| gone[The statement and the behavior in the code are both removed]
  code -->|E176: what a change of the code, other than a direct edit, means| topdown[Compared from the top down]
```

- **E41** (decided) a change that landed in the spec set is reconciled by the spec controller.
  <!-- ail -->
- **E42** (derived) a conflict among statements derived from code is reconciled by the spec controller, as the only writer of the spec's statements, in the repair order of E48 to E53 and E74.
  <!-- ail sdd.from: controller -->

```mermaid
flowchart TD
  O([A changed set of statements])
  O -->|E43: it is consistent within itself| rest[Checked against the rest of the project]
  O -->|E44: it conflicts within itself| inner[That conflict is reconciled or returned before the set is checked against the rest of the project]
```

- **E43** (decided) a changed set is checked against the rest of the project after it is checked within
  itself.
  <!-- ail -->
- **E44** (decided) a conflict within the changed set is dealt with before the
  set is checked against the rest of the project.
  <!-- ail sdd.from: project-spec#R17 -->

```mermaid
flowchart TD
  B([A statement below a changed one, deriving from it])
  B -->|E45: unsettled, and it no longer agrees| rev[Revised to agree, as derived from the changed one, and the revision recorded]
  B -->|E46: settled, and it no longer agrees| conf[Unchanged, returned to the workflow as a conflict, and written as an open question]
  B -->|E47: it still agrees| keep[Unchanged]
```

- **E45** (decided) an unsettled statement below a changed one that no longer agrees is revised to
  agree with it, as derived from it, and the revision is written in its record entry (E151).
  <!-- ail sdd.from: project-spec#R56; sdd.decided-by: cyber-sdd#289 {Q89, O222} -->
- **E46** (decided) a settled statement that no longer agrees is returned to
  the workflow as a conflict; it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
  <!-- ail sdd.from: project-spec#R53; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
- **E47** (decided) a statement that still agrees is not changed.
  <!-- ail -->

```mermaid
flowchart TD
  Cf([Statements in the set conflict])
  Cf -->|E48: an unsettled statement against a settled one| oE48[Unsettled one revised or removed, and only a settled change goes to the Council]
  Cf -->|E49: an agent repairs a conflict| oE49[Lowest-ranked statement changed, assumed first]
  Cf -->|E50: no assumed statement in it| oE50[The derived one is changed]
  Cf -->|E51: only tentative statements in it| oE51[One is changed only with evidence]
  Cf -->|E52: tentative statements and no evidence| oE52[Neither changes, written under Open questions, not ready]
  Cf -->|E53: two of the same unsettled state other than derived| oE53[The older one is changed and the newer wins]
  Cf -->|E74: two conflicting derived statements| oE74[The older one is changed]
```

- **E48** (approved) a conflict between an unsettled statement and a settled one is repaired by an agent, by revising or removing the unsettled statement (E45, E55); only a resolution that would need a settled statement changed goes to the Council,
  naming only the smallest set of statements that conflict, and it is also written as a question under the Open questions of the spec the change is for (or, while that spec does not exist yet, of the spec that holds the settled statement), naming each statement in the conflict and not writing the conflicting statement itself, and the question is removed when the Council answers.
  <!-- ail sdd.from: project-spec#{R53, R67}; sdd.decided-by: Council 2026-12-09 {Q231, O357, Q244, O389} -->
- **E49** (approved) an agent repairs a conflict by changing the lowest-ranked statement, assumed first, except that what is derived from a change of the code meets a tentative statement as parent R340 says.
  <!-- ail sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E50** (approved) with no assumed statement in it, the derived one is changed, except that what is derived from a change of the code meets a tentative statement as parent R340 says.
  <!-- ail sdd.decided-by: Council 2026-12-26 D9 -->
- **E51** (approved) with only tentative statements in it, a tentative one is changed, and only with
  evidence, which is written in the record entry of the statement it changes (E151).
  <!-- ail sdd.from: project-spec#K7; sdd.decided-by: cyber-sdd#289 {Q89, O222} -->
- **E52** (decided) when tentative statements conflict
  and nothing carries evidence that either is wrong, neither changes; the conflict is written under the spec's Open
  questions, and the spec is not ready until the Council answers.
  <!-- ail sdd.from: project-spec#{R179, K7}; sdd.decided-by: Council 2026-12-01 Q108 -->
- **E53** (approved) between two of the same unsettled state other than derived, the older one is changed and the newer wins.
  `rules.mjs repair` decides which statement E48 to E53 and E74 change (the piece spec is `src/spec/repair.spec.md`).
  <!-- ail sdd.from: project-spec#R180; sdd.decided-by: Council 2026-12-01 F36, Council 2026-12-03 {Q152, O164} -->
- **E74** (decided) between two conflicting derived statements, the newer
  induction overrides the older, so the older one is changed.
  <!-- ail sdd.from: project-spec#{R180, K2}; sdd.decided-by: Council 2026-12-01 F36 -->

```mermaid
flowchart TD
  Rv([The rung the change touched, reviewed by a fresh subagent that did not write it, given the Architect's instructions])
  Rv -->|E54: it is consistent, and its structure fits the architecture| ok[Nothing changes for the review]
  Rv -->|E55: the change made it inconsistent, or departs from the architecture| fix[Reconciled within the change by spec, the only writer]
  Rv -->|E56: an improvement beyond the change's scope| prop[Proposed apart from the change, which is not charged with it]
```

- **E54** (decided) a fresh subagent that did not write the rung, given the Architect's
  instructions, reviews its consistency and its structure against the architecture, as part of reconciling it, not as
  the gate (K9).
  <!-- ail sdd.from: project-spec#{R65, R105}; sdd.decided-by: Council 2026-11-30 {P27, P26, Q77} -->
- **E55** (decided) what the change got wrong is reconciled within the change, by the spec controller as the only writer of the spec's statements.
  <!-- ail sdd.from: project-spec#R105 -->
- **E56** (approved) a wider improvement the review sees
  is proposed apart from the change, which is charged only with what it caused.
  <!-- ail sdd.from: project-spec#{R105, R13}; sdd.decided-by: Council 2026-11-30 {P27, P33, Q74} -->

```mermaid
flowchart TD
  Rt([A criterion, after the reconcile])
  Rt -->|E57: the reconcile added or changed it| ref[Referenced in the return, for the workflow to send down to the implementation controller]
  Rt -->|E58: the reconcile left it unchanged| unref[Not referenced]
```

- **E57** (decided) the return to the
  workflow lists a reference to each criterion the reconcile added or changed, for the workflow to send down to the
  implementation controller; the spec controller sends nothing down itself.
  <!-- ail sdd.decided-by: Council 2026-11-30 {Q77, P32, P26} -->
- **E58** (decided) a criterion the reconcile left unchanged is not referenced.
  <!-- ail -->

```mermaid
flowchart TD
  Cv([The criteria after a spec change])
  Cv -->|E59: every settled one keeps its ID and is the same statement; an unsettled one may be added or reworded| cons[Returned as conservative, so the workflow asks `code-controller` for the project criteria's verdicts again, answered from the existing verdicts without rerunning the implementation]
  Cv -->|E60: a settled one is removed or no longer the same statement| notc[Returned as not conservative]
  Cv -->|E61: it cannot be told whether a settled one is the same statement| ask[Returned as a conflict for the Council]
  Cv -->|E174: a settled one is gone and nothing says the Council removed it| ask[Returned for the Council to confirm]
```

- **E59** (derived) a spec change is conservative when every settled criterion
  keeps its ID, so that it is the same statement (parent K11, R61). Adding or rewording an unsettled criterion does not
  count against it. The workflow then asks `code-controller` for the project criteria's verdicts again, answered from the
  existing verdicts, without rerunning the implementation.
  <!-- ail sdd.from: project-spec#K11; sdd.decided-by: Council 2026-12-03 Q153 -->
- **E60** (derived) otherwise it is not conservative: a settled criterion is
  removed, or is no longer the same statement. A criterion added, removed, or reworded while unsettled does not make it so.
  <!-- ail sdd.from: project-spec#K11; sdd.decided-by: Council 2026-12-03 Q153 -->
- **E61** (approved) when it cannot be told whether an edited settled criterion is the same statement,
  the edit is returned as a conflict for the Council.
  <!-- ail sdd.from: project-spec#R61 -->
- **E176** (derived) a Reconcile of what a change of the code, other than a direct edit (parent K38), means compares it with the spec as parent R338 to R341 and R342 give: from the top down, with one question for each contradiction the Council must settle at the highest level. For the statement taken from the code it passes `--from-code` to `rules.mjs repair`, and against a tentative one it also passes what the level above allows of the old behavior and of the new, as two yes or no answers.
  <!-- ail sdd.from: project-spec#{R338, R340}; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->

(assumed) Until the Council answers that question, the reply does not judge whether the change is conservative, and changes no
statement because of it.
<!-- ail sdd.from: project-spec#R61 -->

### The project verdict record

```mermaid
flowchart TD
  Rw([A Write carrying the verdicts `code-controller` returned for project criteria])
  Rw -->|E77: one per touched project criterion| rec[One row per criterion written to verdicts.md, naming the edge and test verdicts it rests on, with the commit, the date, and the hashes of its inputs]
  Rw -->|E78: a verdict, whatever it is| asis[Recorded as the call carried it, with no test run, no code read, and no verdict changed or re-derived]
  Rw -->|E79: the Oracle's finding on a collaboration's coverage| mk[A coverage mark row recorded in verdicts.md when thin, or removed when no longer thin, with the commit, the date, and the hashes of its inputs]
```

- **E77** (decided) a Write from the workflow carries each touched project criterion's verdict as `code-controller` returned it, with the edge and test verdicts that are its evidence, and `spec-controller` writes one row per project criterion to the spec folder's `verdicts.md`, naming that evidence, with the commit, the date, and the hashes of its inputs (parent R196), and returns the rows it wrote. `rules.mjs record project` and `record thin` write a row, with its columns and what they hold (the piece spec is `src/verdicts/record.spec.md`).
  <!-- ail sdd.from: project-spec#{R192, R183}; sdd.decided-by: Council 2026-12-01 {Q119, O102}, Council 2026-12-03 {Q137, O136} -->
- **E78** (decided) `spec-controller` judges nothing and runs no test: it records each
  verdict as the call carries it, including `unevaluated` for a criterion with no collaboration graph or a collaboration marked thin,
  and never changes, questions, or re-derives it.
  <!-- ail sdd.from: project-spec#{R192, R112}, code-controller#{E68..E76}; sdd.decided-by: Council 2026-12-01 {Q119, O102} -->
- **E79** (decided) a Write from the workflow may carry the Oracle's finding that a project criterion's collaboration is thin. `spec-controller` records it as a row in the `## Coverage marks` section of the spec folder's `verdicts.md`: the criterion, `thin`, what the Oracle found, the date, and the commit, and the hashes of its inputs, the criterion's statement in the spec and its section in the realization, which is how the row goes stale (parent R196): it stands only while both still hash as recorded. When the Write carries that the collaboration is no longer thin, `spec-controller` removes the criterion's row. Either way `spec-controller` changes no verdict row, never opens `realization.md`, and judges nothing.
  <!-- ail sdd.from: project-spec#{R212, R208, R196}; sdd.decided-by: Council 2026-12-04 {Q160, O178} -->

### The Council's known-issue mark

```mermaid
flowchart TD
  Km([The Council's known-issue mark for a project criterion])
  Km -->|E75: sent by the workflow, with the criterion, the mark, and the reason| wk[Written to the criterion's row in verdicts.md, with the reason]
```

- **E75** (decided) a call from the workflow carries the criterion, the Council's `known-issue` mark, and the Council's reason, and `spec-controller` writes the mark with the reason to that criterion's row in the spec folder's `verdicts.md`. `spec-controller` never marks a criterion `known-issue` itself.
  <!-- ail sdd.from: project-spec#{R183, R173}; sdd.decided-by: Council 2026-12-01 Q111 -->
### Open questions of a draft

```mermaid
flowchart TD
  Dq([A section of a spec, drafted on a request from the workflow])
  Dq -->|E80: the draft raises a protected question, or one it is not confident of| rq[Returned to the entry point once, and the Council is not asked by spec]
  Dq -->|E81: the next call carries the Council's answers| rec[Recorded as the Council's statements, and what they change is redrafted]
  Dq -->|E154: each change the draft makes| lv[Made at its level of abstraction: the general rule it is a case of, or narrowed to its evidence, and the return says which way and why]
  Dq -->|E155: the cold spec judge grades the draft| lj[A change at the wrong level is a finding, by the Oracle's Level check]
  Dq -->|E164: the agent answers a question itself| as[Recorded assumed, with the options, the reason, and what made it confident]
  Dq -->|E165: the criteria are drafted| ir[A second agent writes the tests it expects, and each unanswered one is a gap]
  Dq -->|E166: the cold spec judge grades the draft| ja[A missing actor or use case is a finding]
  Dq -->|E167: the draft reads more into the words than they say| own[A separate statement, never a settled one]
  Dq -->|E168: a settled statement says more than its quoted words| more[A finding of the judge]
```

- **E80** (accepted) Write and Preview draft a spec and return, once, the questions that are protected or that it is not confident of to the caller, the entry point; every other question takes the recommendation, recorded `assumed`; `spec-controller` never asks the Council.
  <!-- ail sdd.from: project-spec#{R216, R227}; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321}, cyber-sdd#347 {O62, O133} -->
- **E81** (accepted) the Council's answers come back in the entry point's next call, and `spec-controller` records them as the Council's statements, and what they change is redrafted.
  <!-- ail sdd.from: sdd#E123, project-spec#R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321}, cyber-sdd#347 {O62, O133} -->
- **E154** (decided) Write steps back from each change a draft makes to a spec and makes it at its level of abstraction: when the change is one case of a more general rule, the rule changes instead; when it reaches further than its evidence, it is narrowed. The return says which way each change went, or that it stayed, and why.
  <!-- ail sdd.decided-by: Council 2026-12-20 -->
- **E155** (decided) the cold spec judge reports, by the Level check of `cyber-sdd.oracle`, a change that sits at the wrong level of abstraction, with the level it belongs at; moving a change up to the rule it is a case of is not widening.
  <!-- ail sdd.decided-by: Council 2026-12-20 -->
- **E156** (accepted) when `spec-controller` removes a statement that other statements cite, it follows parent R282 and drops no citing item. With a successor, each `from`, `sdd.serves`, and `sdd.decided-by` item that cited the removed ID cites the successor. With none, it marks the statement to be removed (spec-integrity R405, R406, R407, UC21.12) and repairs each citer before a second removal completes it. Each citing statement's record entry gets a paragraph naming the removed ID and what replaced it, or the repair.
  <!-- ail from: project-spec#R282; sdd.decided-by: Council 2026-12-20, Council 2026-12-25, Council 2026-12-28 -->
- **E164** (accepted) an answer the agent gives itself is recorded as the statement as `assumed`; a paragraph in its record entry with the options, the reason, and what made the agent confident; an open question ending `It is assumed.`; and the statement listed in the hand-off.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 {Q33, O70} -->
- **E165** (accepted) a second agent gets the purpose, goals, and non-goals, without the draft, and writes the black-box tests it would expect; a test the criteria do not answer is a gap. Its first run covers them all; when it is called for again, it writes tests only for the intent items, which are the purpose or outcome, the What, each goal, and each non-goal, that changed since its last recorded run.
  <!-- ail from: cyber-sdd#347, cyber-sdd#492; sdd.decided-by: cyber-sdd#347 O79, Council 2026-12-31 Q6 -->
- **E166** (accepted) the cold spec judge checks for an actor or a use case that is missing: each use case yields a criterion, and each actor has a use case or a non-goal.
  <!-- ail sdd.from: cyber-sdd#347; sdd.decided-by: cyber-sdd#347 O76 -->
- **E167** (accepted) a statement the draft takes from the Council's words may reword them to fit the project's vocabulary, but may not add to what the Council decided: when the Council could mean exactly what it said and still say no to the statement, it adds. What `spec-controller` adds is a separate statement, `assumed`, or `derived` when a statement or the implementation gives it, never `approved`, `decided`, or `accepted`.
  <!-- ail sdd.from: project-spec#K4; sdd.decided-by: Council 2026-12-25 {Q73, O193, Q75, O199} -->
- **E168** (derived) the cold spec judge reports each statement recorded `approved`, `decided`, or `accepted` that adds to the words its record entry quotes, as E167 says what adds, and not one that only rewords them. Among the text a round grades, it also reports one whose record entry quotes no words of the Council to compare with, except an entry that holds only a `Record before <date>:` line.
  <!-- ail sdd.from: project-spec#K4 -->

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
  Rd -->|E158: a round of the review| rn[Counted by script; the first grades everything the change touched, a later one the text changed since the last and the conflicts it causes]
  Rd -->|E159: a second failed round since the last rethink, while more may fail| rk[No next round until the rethink is recorded]
  Rd -->|E161: the Council accepts the spec as is| ac[Each finding left to answer becomes an open question it keeps open, and the row names them and the decision]
  Rd -->|E162: an approval the Council gave before it was told of the stop| pa[It is no answer of the Council's, and the review stays stopped]
  Rd -->|E170: a round after a move| jm[The judge also looks for an outcome moved out by mistake]
  Rd -->|E175: a matter needs a decision| oq[Written under Open questions before the round is recorded]
  Rd -->|E177: the independent reader found a gap| gl[The judge labels it with its own findings]
  Rd -->|E189: rounds prints that no reader run is due| nr[No independent reader is run]
  Rd -->|E190: a question a build could answer| bq[Returned with what to build]
  Rd -->|E191: the call has Built lines| jb[The judge reads the text with what the build showed]
  Rd -->|E192: a closing read is due| cr[Made at once, with no question to the Council]
```

- **E82** (decided) a Write or Reconcile that changed the spec set returns the `##` sections it changed and does not check readiness; the caller sends `Ready:` once the draft is complete.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-25 -->
- **E83** (decided) when the spec is ready, `spec-controller` records it by script as a readiness row of the spec's `verdicts.md`, carrying the hash of the spec's statements and the spec's path read from that record's own folder (`record.spec.md` E29), and returns the row.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E84** (decided) when the spec is not ready, each reason is returned with its check
  and line, and no readiness row is written.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E85** (decided) a Ready call, which a caller sends when the spec has no standing readiness record, runs the readiness check over the statements the change added or reworded and any they conflict with, or over the whole spec when there is no change to carry, and returns its result; it changes no statement.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q227, O353}, Council 2026-12-26 -->
- **E86** (decided) an open question the Council chose to keep open, marked `kept open`
  after its ID, does not count against readiness, and is listed in the return.
  <!-- ail sdd.decided-by: Council 2026-12-09 O362 -->
- **E87** (decided) an open question that only asks to confirm an assumed
  statement, ending with `It is assumed.`, does not count against readiness, and is listed in the return.
  <!-- ail sdd.decided-by: Council 2026-12-09 Q233 -->
- **E139** (decided) a spec's review, a draft section's check, and the structural checks the script leaves to a reader (V7, V8, V12) are graded by a cold spec judge, a subagent that did not write the spec, loading `cyber-sdd.oracle` and the spec's criteria (C1 to C10); the writer does not grade its own draft.
  <!-- ail sdd.from: project-spec#{R247, K16}; sdd.decided-by: Council 2026-12-13 {Q212, O6}, Council 2026-12-25 -->
- **E140** (decided) the spec judge returns findings, not a verdict;
  what to do with them stays with the writer and the Council.
  <!-- ail sdd.from: project-spec#{R116, R247}; sdd.decided-by: Council 2026-12-13 {Q212, O6} -->
- **E141** (accepted) a spec is ready only when the script passes, the independent reader's result is recorded where E165 calls for it, and the spec judge's pass is recorded, or the Council accepted it with the findings left; once its review has stopped at least once since its count began, the Council's acceptance needs nothing left to answer and no reader run (parent R310): `spec-controller` records the readiness row with the judge's model after a reading that left nothing to answer (parent R343), with no text changed since, and a spec with neither is not called ready. What is to answer counts until a later reading no longer returns it, or, for a program fault or a contested finding, the answer that the text stands is recorded. What waits for the Council is written under Open questions and fails no round, and the spec is not ready while it waits (parent R309).
  <!-- ail from: project-spec#{K14, R238}, cyber-sdd#492; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-15 {Q46, O132, J228}, cyber-sdd#314 {Q33, O45}, Council 2026-12-25, cyber-sdd#445 {Q210, O456}, Council 2026-12-28 Q204, Council 2026-12-31 Q9 -->
- **E143** (approved) the spec
  judge runs on a different model from the writer's by default, and records its model; when the harness has none other,
  it runs on the same model and records that.
  <!-- ail sdd.from: project-spec#R249; sdd.decided-by: Council 2026-12-09 Q215, Council 2026-12-13 P5 -->
- **E145** (decided) the spec judge, and Reconcile's review (E54), always run on a subagent, never in the session that wrote the spec. When no subagent can be started, the writer does not grade the spec itself, no judged pass and no readiness row is recorded, and the return tells the Council the spec was not judged. The call still goes on, and records nothing.
  <!-- ail sdd.from: project-spec#R278; sdd.decided-by: Council 2026-12-14 {Q27, O77}, Council 2026-12-15 {Q47, O135}, Council 2026-12-25 -->
- **E147** (decided) the spec judge's brief points it at the
  section of the judge reference addressed to the judge, which says the reference's numbered steps are the controller's
  and carries all the judge needs: the judge starts no subagent, edits no file, does not report a departure the spec
  records as a decided statement naming the check ID (parent R252), and returns findings by criterion or check, file
  and line, and what would fix it, or none, with no verdict.
  <!-- ail sdd.from: project-spec#{R278, R247}; sdd.decided-by: Council 2026-12-15 {O98, J160, J167, J168, J171} -->
- **E158** (decided) each round of a spec's review is counted by script: `rules.mjs rounds` before it says whether it may start and what it grades, and `record round` after it records the findings that count. The first grades everything the change touched; each later one only the text changed since the last, plus any conflict that text causes, and says of each finding the last round left whether it is gone. A read-only review is one round and records nothing.
  <!-- ail sdd.from: project-spec#R309; sdd.decided-by: cyber-sdd#314 {Q29, O41} -->
- **E159** (approved) after each second failed round, while more may fail, `spec-controller` writes down the assumption its fixes shared, tests it, and records both with `record round` before the next round, which the script refuses until then. The findings of a review differ from round to round, so the assumption is about the approach, such as that patching each finding will converge, and the rethink may restructure or cut a section instead of patching it.
  <!-- ail sdd.from: project-spec#R308, cyber-sdd#413; sdd.decided-by: cyber-sdd#314 {Q29, O41}, Council 2026-12-26, cyber-sdd#445 {Q210, O456, Q211, O451} -->
- **E160** (approved) when a round returns something to answer, `spec-controller` returns to the Council what R311 to R314 give to it, at once, and goes on with the rest. When the review ends with something left (parent R345), it returns that, with what the rethink found, and records no readiness row. It accepts nothing by itself; when the Council asks for more rounds or changes direction, `record round --council` starts a new count.
  <!-- ail sdd.from: project-spec#{R309, R345}, cyber-sdd#413; sdd.decided-by: cyber-sdd#314 {Q29, O41}, Council 2026-12-26, cyber-sdd#445 {Q210, O456, Q213, O458} -->
- **E161** (derived) when the Council accepts the spec, `spec-controller` writes each finding left to answer as an open question kept open by the Council's choice, then records readiness with `record ready --accepted-by <where the Council said so> --left <those questions>`, with no `--left` when nothing is left, which it does only once the review has stopped (parent R310), and says in its return that the spec is ready on the Council's word.
  <!-- ail from: project-spec#{R310, R314}, cyber-sdd#492 -->
- **E162** (derived) the Council's word on a review that stopped, which is its answers, more rounds, a change of direction, or its acceptance, counts only when given after it was told of the stop and what is left: an approval given before, such as one in the request, is none of them, so `record round --council` and `record ready --accepted-by` never cite it.
  <!-- ail sdd.from: project-spec#{R309, R345} -->
- **E190** (derived) a question a build could answer or sharpen is returned with what to build, so the caller builds along before it asks the Council; a question of fact a build settled, sent back with its evidence, is recorded `assumed`; and what should happen where data is at risk still goes to the Council.
  <!-- ail from: project-spec#{R313, R348, R364, R371} -->
- **E191** (derived) the judge is given what a build-along showed of the draft, the `Built:` lines of the Ready call, and a rethink includes a build when a build could test its assumption.
  <!-- ail from: project-spec#{R308, R363} -->
- **E192** (assumed) a closing read that is due is made at once: the Council is not asked whether to make it, since the review calls for it.
  <!-- ail from: cyber-sdd#492; sdd.why: the Council asked whether a closing read can be made without asking it -->

### A finding of a review

The path of one finding, from its label to what happens to its statement. The questions are asked in this order, and the
branches of each exclude one another, so a finding has one outcome. `rounds.spec.md` says when a reading is a closing read.

```mermaid
flowchart TD
  Rq([A request to act on what a review recorded]) -->|E187: each finding of the record| Fg
  Fg([A finding of a reading, with the label the judge gave it])
  an{Is it from a closing read that stops the review, after the last round or the last read of the answers that may fail?}
  who{Do parents R311 to R314 give the answer to the Council?}
  ans{What is the answer?}
  ot{Is it from a closing read that stops the review, or from any other that left the agent nothing to answer?}
  Fg -->|E180: a case, or a program fault against a statement that is not settled| an
  Fg -->|E181: a program fault against a settled statement| un[Returned for the build as a criterion that is not met, and the statement stays]
  Fg -->|E185: inside, or wording| ot
  Fg -->|E188: a case on a settled statement, with no data at risk| stl[The agent answers it beside the settled words, which only a conflict changes]
  an -->|E160: yes| end1[With all that is left, the Council's to answer, in one message, and no readiness row]
  an -->|E180: no| who
  who -->|E160: yes| wt[Returned to the Council at once, as an open question]
  wt -->|E178: until the spec holds the answer| wa[Each return names it again]
  who -->|E182: no| ans
  ans -->|E183: the text is right, and the program is not| st[Recorded as standing, and the statement stays]
  ans -->|E179: the finding says that no goal needs the outcome, another statement keeps it, or the Council said that the statement goes| out[The statement leaves the spec, and the return names it]
  ans -->|E179: any other| ex[The statement is made exact]
  ex -->|E186: a removal is tried in its place, and gives no ground of E179| no[Refused by the script, and the statement stays]
  ot -->|E185: yes| li[Listed in the return, and left]
  ot -->|E184: no, and it is wording| re[The statement is reworded]
  ot -->|E171: no, and it is inside, of a statement that is not settled| hd[Held beside the spec until a code spec holds it]
  ot -->|E169: no, and it is inside, of a settled statement| sm[The Council is asked, and it moves only once the Council approves]
```

- **E180** (derived) a case, and a program fault against a statement that is not settled, is to answer (parent R343). Which reading returned it is asked first. When it is a closing read that stops the review, which is the one after the last round that may fail or the last that may fail after the Council's answers (`rounds.spec.md` E16), all that is left is the Council's to answer (parent R345). After any other reading, the other closing reads of the Council's answers too, parents R311 to R314 say who answers; there, what is the Council's stops the review again, for that alone (`rounds.spec.md` E5, E16).
  <!-- ail from: project-spec#{R343, R345, R311}, cyber-sdd#492 -->
- **E181** (derived) a program fault against a settled statement is returned for the build, as a criterion that is not met, and the statement stays as it is.
  <!-- ail sdd.from: project-spec#R343 -->
- **E182** (derived) when E180 comes to who answers, a finding that parents R311 to R314 leave to the agent asks the Council nothing: the agent answers it once the round is recorded, also when the same reading left something for the Council. One that it cannot answer is the Council's, by those same rules, and is written as a question before the round is recorded. A Ready call changes no statement, so it returns the finding for Write to answer.
  <!-- ail sdd.from: project-spec#{R311, R343}, E175 -->
- **E183** (derived) when the text is right and the program is not, the answer to a program fault is recorded as the text standing, with the reason, and the statement is not changed.
  <!-- ail sdd.from: project-spec#R309 -->
- **E184** (derived) the statement of a wording finding is reworded, unless E185 leaves it.
  <!-- ail sdd.from: project-spec#R343 -->
- **E185** (derived) a finding labeled inside or wording is not to answer. It is listed in the return and left when it comes from a closing read that stops the review (E180), or from another closing read that left the agent nothing to answer, since a change would call for another read. After any other reading, an inside one moves (E169, E171) and a wording one is reworded (E184).
  <!-- ail from: project-spec#{R343, R345}, cyber-sdd#492 -->
- **E186** (derived) a removal gives the script the ground E179 asks for: the statement that keeps the outcome, the words of the finding that say no goal needs it, or where the Council said that the statement goes. `rules.mjs remove` refuses a removal that gives none of them, of a statement that a finding to answer is on, so the statement stays until it is made exact (`statement-remove.spec.md` E26). The script checks that the finding holds the words; that they say so is for the agent to judge, as is that the Council spoke of that statement: a general approval, or a request to fix the spec, is no such word.
  <!-- ail sdd.from: E179; sdd.serves: project-spec#R343 -->
- **E187** (derived) a request to act on what the record of a review holds, which is its findings, a rethink that is due, or the answers of the Council, follows the rounds and this path as the review itself does, and is not taken as a Write alone. What `rounds` prints in `todo` for each finding is this path, as far as the record decides it (`rounds.spec.md` E20).
  <!-- ail sdd.from: E179, E182, E159 -->

## Rules run by script

The parts of the authoring modes and of the controller that need no judgment are subcommands of this skill's
`scripts/rules.mjs` (parent R184, R194), each with its own piece spec and vitest tests:

- `check`, the structural checks V1 to V16 of `SKILL.md` (`src/spec/folder-check.spec.md`).
- `ready` and `record ready`, spec readiness and its record (`src/spec/ready.spec.md`, `src/verdicts/record.spec.md`
  E26, E27), `rounds` and `record round`, the rounds of a spec's review (`src/verdicts/rounds.spec.md`), and `stale --ready`, whether that record still stands (`src/verdicts/read.spec.md` UC3).
- `statement` and `lint`, the statement line and its annotation of parent R199 (`src/spec/statement.spec.md`).
- `next-id`, the next free ID, counting retired and removed ones (`src/spec/ids.spec.md`).
- `facts`, the IDs, states, sections, and links of a spec (`src/spec/facts.spec.md`).
- `repair`, which statement of a conflict changes (`src/spec/repair.spec.md`).
- `deprecate`, the front matter edit of E34 to E37 (`src/spec/deprecate.spec.md`).
- `conservative`, E59 and E60 over the spec before and after the change; whether a reworded settled criterion is still
  the same statement stays with `spec-controller` (E61) (`src/spec/conservative.spec.md`).

## Accepted departures

- **E144** (decided) SHP-11: `spec-controller.verdicts.md` and `spec-controller.changes.md` stay beside
  this code spec, not under `references/`, because a verdict record and a statement record each sit beside
  the spec they record (`src/verdicts/record.spec.md` A1, `src/spec/record.spec.md` E4), where the scripts find
  them.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-13 {Q5, O5}, cyber-sdd#289 {Q140, O351} -->
- **E148** (decided) SHP-25: each bundled default copy of a shared reference (`cyber-sdd.controllers`, `cyber-sdd.oracle`) is generated from the plugin's own copy in `references/`, and `check:references` fails when one differs. `skill check` still counts the generated copies as repeats.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-15 O111 -->
