---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/code/README.md
---

# Code: the implementation set's controller

When the workflow calls it, `code-controller` is the controller of the implementation set, in cyber-truss's terms. It holds
a feature's code and tests consistent with the criteria referenced from above: it writes code, reconciles a change
to the code into statements for the spec, and runs the tests that judge whether the criteria are met. It reconciles in
its own way, not the spec controller's. Only the workflow calls it, by name; the Council never runs it on its own
(directed, the Council 2026-12-08, R216).

It also holds the feature's realization, `.agents/spec/<feature>/realization.md`: for each design criterion, a
collaboration graph over the pieces that carry it out (parent R190). Its Architect splits the implementation into
pieces and writes the realization; its Builder writes each piece's spec, code, tests, and the edge citations. The
workflow never reads the realization (parent R189), so when it asks about design criteria, `code-controller` reads the
realization itself and answers per design criterion (parent R192).

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

- A1 (induced, from `SKILL.md`) The workflow (`implement-workflow`), which calls the controller.
- A2 (retired, the Council 2026-12-08, R216) The Council running `/implement` (now `code-controller`) on its own. Its ID is not reused.

## Use cases

### UC1 — Report what deleting a feature would reach (A1)

- **Trigger:** an Ask with a feature to delete.
- **Entry node:** the Ask rows of the deletion table.
- **Entry points:** the `code-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's own code and tests, each part another feature also uses, and each place in other
  features' code, tests, or documents that refers to it are returned, and nothing changed.
- **serves:** parent#R36, parent#R40
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### UC2 — Write the code that meets design criteria (A1)

- **Trigger:** a Write with intent and references to design criteria.
- **Entry node:** `plan` in the split flowchart, `D` in the black-box flowchart, and `W` in the record-entries flowchart.
- **Entry points:** the `code-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the intent, and the design criteria's IDs and spec file.
- **Success:** each piece's functional spec is updated before its code, the code and tests meet it, and the realization
  holds one collaboration graph per referenced design criterion and passes the trace check (E133).
- **Extensions:** none, a criterion the code does not meet shows at the gate (UC5).

### UC3 — Delete a feature's implementation (A1)

- **Trigger:** a Write with a deletion.
- **Entry node:** the Write rows of the deletion table.
- **Entry points:** the `code-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's own code and tests are gone, the parts other features use remain, and the changes to
  other features are returned for reconcile.
- **serves:** parent#R35, parent#R36, parent#R38, parent#R40
- **Extensions:** none, every part the deletion reaches is removed, kept, or updated and returned (E4 to E7).

### UC4 — Reconcile changed code into statements (A1)

- **Trigger:** the code changed, or a feature starts from existing code.
- **Entry node:** `S`, `M`, `C`, `I`, and `A` in the reconcile flowcharts, and `W` in the record-entries flowchart.
- **Entry points:** the `code-controller` skill's Reconcile call (primary), made by `implement-workflow`.
- **Inputs:** the code that changed.
- **Success:** the induced statements are returned with their sources, the code's interfaces are consistent, and the
  change is returned as conservative or not.
- **serves:** parent#R22, parent#R23, parent#R25, parent#R26, parent#R38, parent#R77, implement#R101
- **Extensions:**
  - UC4.1 (induced, from `SKILL.md`) An induced statement conflicts with a settled statement: it goes to the Council, and the change is not
    conservative.
  - UC4.2 (induced, from `SKILL.md`) It cannot be told whether an induced statement is one already in the spec: it goes to the Council.

### UC5 — Decide the criteria's verdicts (A1)

- **Trigger:** the gate call, with references to functional criteria.
- **Entry node:** `V` in the verdict flowchart, `J` in the judge flowchart, `P` in the piece-judge flowchart, and the gate table.
- **Entry points:** the `code-controller` skill's gate call (primary), made by `implement-workflow`.
- **Inputs:** the functional criteria referenced from above.
- **Success:** each criterion has a verdict, recorded beside its functional spec, and the gate passes.
- **serves:** parent#R7, implement#R102
- **Extensions:**
  - UC5.1 (induced, from `SKILL.md`) A criterion has no test or eval: it is unevaluated, and the gate does not pass.
  - UC5.2 (induced, from `SKILL.md`) The change caused a failure: the criterion is strained, and the gate does not pass.
  - UC5.3 (induced, from `SKILL.md`) A failure that must be reproduced is not: the criterion is `flaky`, and the gate does not pass (E36, E59).
  - UC5.4 (induced, from `SKILL.md`; revised by the Council 2026-12-14, Q19 O50, from parent K9) The project's script fails: the gate does not pass. A criterion the Council declined does not block it (E49).
  - UC5.5 (induced, from `SKILL.md`) A `flaky` criterion's check, run on its own `flakyReruns` times in a row, fails once: it stays `flaky`, and
    the gate does not pass (E56).
  - UC5.6 (induced, from parent R246) The judge finds a departure of a changed piece from its builder or architect reference: the piece is `strained`, and the gate does not pass (E124, E130).
  - UC5.7 (directed, the Council 2026-12-14, O96, J150, parent R278) No subagent can be started for the judge: no piece is graded, the piece is `unevaluated`, the gate does not pass, and the Council is told (E134).

### UC7 — Decide the design criteria's verdicts (A1)

- **Trigger:** a gate call with references to design criteria, such as `feature-a#R1, R2?`, or, when the change began
  in the code, an Ask for the design criteria it touches.
- **Entry node:** `G` in the design-verdict flowchart and the roll-up table.
- **Entry points:** the `code-controller` skill's gate call (primary) and Ask, made by `implement-workflow`.
- **Inputs:** the references to design criteria, with the Oracle's thin mark when the workflow holds one, or the change.
- **Success:** each referenced design criterion has one verdict, with the edge and test verdicts that decide it as
  evidence, read from the realization by `code-controller` itself; for the Ask, the design criteria the change touches.
- **serves:** parent#R7, implement#R102
- **Extensions:**
  - UC7.1 (induced, from `SKILL.md`) A design criterion has no collaboration graph in the realization, or the Ask carries the Oracle's thin mark
    for it (`thin: R1`): it is `unevaluated`, and the gate does not pass (E68, E69).

### UC8 — Derive tests from a spec (A1)

- **Trigger:** a Write from `implement-workflow` that asks for the tests of referenced criteria, derived from their spec
  (directed, the Council 2026-12-09, Q222 O335: deriving tests belongs to `implement-workflow`, which owns `{test}`, and is
  carried out by `code`; revised by an agent from the Council's decision Q240 O384, 2026-12-09, parent R241; was: `implement-workflow` owns `{test}`; now each set carries its own tests, and `implement-workflow` owns `{code, agent}`).
- **Entry node:** `Dt` in the derive-tests flowchart.
- **Entry points:** the `code-controller` skill's Write with a request to derive tests (primary), made by `implement-workflow`.
- **Inputs:** the references to the criteria, and the spec they are in.
- **Success:** each referenced criterion has a native, deterministic test or group of the project's own test stack,
  named with its ID, or, for a criterion of a skill-instruction use case, an eval case; no `.feature` file was added
  for an agent to run. (induced, from `references/derive-tests.md`, moved from the `spec-controller` skill, Q222 O335)
- **serves:** parent#R6, parent#R14
- **Extensions:**
  - UC8.1 (induced, from `references/derive-tests.md`) A criterion cannot become such a test: it goes back to the
    caller for `spec-controller`'s Write, and no test is guessed (E117).
  - UC8.2 (induced, from `references/derive-tests.md`) Deriving would change what an existing test asserts: it goes
    back to the caller for the owner, and the test is left as it is (E118).

### UC6 — retired

Run the implementation set on its own (A2) is retired (directed, the Council 2026-12-08, R216): only the workflow
calls `code-controller`. Its ID is not reused. Implementing a criterion, starting a feature from existing code, and fixing
a failing check reach `implement-workflow` through the entry point (`implement-workflow.spec.md` E118 to E120). (directed, the Council
2026-12-08, Q177 O211; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: Implementing a criterion, starting a feature from existing code, and
fixing a failing check are `implement-workflow` routes)

## Decision graph

### Deletion

One row per kind of part the deletion reaches. Every Ask row changes nothing.

| Edge | Call | The part | Outcome |
| --- | --- | --- | --- |
| E1 | Ask | the feature's code or test that no other feature uses | returned as the feature's own |
| E2 | Ask | a part of the feature's code another feature also uses | returned as shared |
| E3 | Ask | a place in another feature's code, tests, or documents that refers to the feature | returned as a reference |
| E4 | Write with a deletion | the feature's code or test that no other feature uses | removed |
| E5 | Write with a deletion | a part of the feature's code another feature also uses | kept |
| E6 | Write with a deletion | another feature's code or test that refers to what was removed | updated, and returned for reconcile as a change to the code |
| E7 | Write with a deletion | another feature's document that refers to the feature | updated, and returned for reconcile |

- E1 (induced, from R149, induced from parent R36, R40): an Ask returns the feature's own code and tests.
- E2 (induced, from R149): an Ask returns each part of that code another feature also uses.
- E3 (induced, from R149): an Ask returns each place in other features' code, tests, or documents that refers to it.
- E4 (induced, from R150, induced from parent R35, R36, R38, R40): a deletion removes the code and tests no other
  feature uses.
- E5 (induced, from R150): a deletion keeps each part another feature uses.
- E6 (induced, from R150): a deletion updates other features' code and tests that referred to what it removed, and
  returns those changes so the workflow reconciles them as a change to the code.
- E7 (directed, the Council 2026-12-01, Q91, from R150, R149): a deletion updates other features' documents that
  refer to the deleted feature, as it does their code and tests, and returns those changes so the workflow reconciles
  them. What still refers to the feature in the realizations and verdict records is found by `scripts/rules.mjs
  leftovers`, specified in `src/delete/leftovers.spec.md` (parent R194).

### Split

```mermaid
flowchart TD
  plan[The Architect plans the split from the design criteria and the architecture concerns, and writes the realization]
  plan -->|E8: the piece has a functional spec| upd[Its functional spec is updated: intent, then criteria]
  plan -->|E9: the piece has none| add[Its functional spec is written: intent, then criteria]
  upd -->|E119: each piece's reference is picked by its set, code or agent, and variant, skill or test| kind{Is the piece's code an agent skill?}
  add --> kind
  kind -->|E10: no| code[Its code and tests change to meet its criteria]
  code -->|E120: its code| bcode[Written by the method sdd.builder.code names]
  code -->|E120: its tests| btest[Written by the method sdd.builder.code.test names]
  kind -->|E11: yes| method{What does sdd.builder.agent.skill name?}
  method -->|E12: the shipped default| agentkit[Built or changed by the skill skill of cyber-agentkit]
  method -->|E13: a repository or a user replaced it| custom[Built or changed by the method it names]
  bcode --> ret[Returns the files and symbols changed; the realization holds the collaboration graphs]
  btest --> ret
  agentkit -->|E121: the skill's evals| ev[Written by the method sdd.builder.agent.test names, which by default follows sdd.builder.agent.skill]
  custom -->|E121: the skill's evals| ev
  agentkit --> ret
  custom --> ret
  ev --> ret
```

- E8 (directed, the Council 2026-11-30, P33, from R163, R164): the Architect decides which pieces change or are
  added, each with its own functional spec; a piece that has one gets it updated, intent derived from the design
  criteria and then its criteria, before its code changes.
- E9 (directed, the Council 2026-11-30, P33, from R163, R164): a piece with no functional spec gets one written,
  intent then criteria, before its code is written.
- E10 (directed, the Council 2026-11-30, P33, from R164): code that is not an agent skill is changed so each of the
  piece's criteria, its tests or eval cases (parent R167), is met.
- E11 (directed, the Council 2026-11-30: "user can customize how to implement skills", from R128; revised by an agent
  from the Council's decision Q239 O378, 2026-12-09, parent R240; was: the reference `sdd.skill-method`): code that is
  an agent skill is built or changed by the method the reference `sdd.builder.agent.skill` names, never by hand.
- E12 (directed, the Council 2026-11-30: "We default to use /cyber-agentkit:skill", from R128; revised by an agent from
  the Council's decision Q239 O378, 2026-12-09, parent R240; was: the reference `sdd.skill-method`'s default; revised
  by the Council 2026-12-14, O96, J156): with no override of `sdd.builder.agent.skill`,
  that method is the `skill` skill of `cyber-agentkit`. When that skill is installed but makes no change, the Builder
  stops and returns that to the caller, and edits nothing by hand; only when it is not installed is the skill written
  by the Agent Skills specification.
- E13 (directed, the Council 2026-11-30, from R128; revised by an agent from the Council's decision Q239 O378,
  2026-12-09, parent R240; was: the reference `sdd.skill-method`): a repository or a user that replaced the reference through
  `config-sdd` gets the method it names.
- E119 (directed, the Council 2026-12-09, from parent R239, R240, R241): the Builder takes each piece's reference by the
  piece's set, `code` or `agent`, and its variant, `skill` or `test`, as `sdd.builder.<set>[.<variant>]`; a stack, such
  as a language or a framework, is no set, and the Builder reads it from the repository. The reference for a kind a
  repository has not replaced is the plugin's default.
- E120 (directed, the Council 2026-12-09, from parent R239, R241): code that is not an agent skill is written by the
  method the reference `sdd.builder.code` names, and its tests by the method `sdd.builder.code.test` names. A
  repository's copy of either may say how each part of the repository is built or tested, by path.
- E121 (directed, the Council 2026-12-09, from parent R241): the evals of an agent skill are written by the method the
  reference `sdd.builder.agent.test` names, whose default follows `sdd.builder.agent.skill`: the `skill` skill of
  `cyber-agentkit` writes the evals along with the skill.

A rule that needs no judgment is split out as its own piece, with its code, a functional spec, and tests the
project's own test runner runs, and the realization cites it (directed, the Council 2026-12-03, Q134 O133, parent
R194; moved here from parent R194 by an agent from the Council's decision 2026-12-13, Q11 O22, to fix the cold spec
judge's finding J22, so the design spec states the outcome and this spec the split).

### Runner adapters

The parts no reference can change, how checks run and which tests a criterion selects, are runner adapters in code
(directed, the Council 2026-12-09, parent R224, R239). A reference says how the Builder builds; an adapter decides how a
test is found and run, and no repository override changes it. Two adapters exist, each named by the form an edge of the
realization ends in (`src/realization/select.spec.md` E3, E12):

| Adapter | An edge ends in | How a test is selected and run |
| --- | --- | --- |
| Vitest test titles | `Tests: <owner> tests `<id>`, ...` | a vitest test is selected by its title, which opens with the spec's name and the edge, `<spec> E<n>: ...`, found in the files the edge's owner lists; `select.mjs` lists it as `<file>#<edge ID of its spec>` and `code-controller` runs the filtered list |
| Skill eval cases | `Tests: <owner> cases `<id>`, ...` | an eval case of a skill is selected by its `id`, listed as `<skill> cases`, and run by the skill's own eval run |

No adapter is written or changed by this section: it records the two that exist. A third kind of test needs a new
adapter in code, not a reference.

### Black-box outcome

```mermaid
flowchart TD
  D([A design criterion the Write references])
  D -->|E14: its outcome needs a black-box test| bb[The Builder writes it as an integration test on an edge of the realization]
  D -->|E15: it needs none| fc[It is carried out by the pieces' functional criteria, cited by the edges]
  bb --> row[The realization holds a collaboration graph for the design criterion, each edge citing a piece's intent part or carrying an integration test]
  fc --> row
  row -->|E132: the criterion was listed under Untraced| un[The Architect removes its entry from the realization's Untraced list]
  row -->|E133: before the Write returns| tr[The trace check runs over the feature, and each problem it lists is fixed]
```

- E14 (directed, the Council 2026-11-30, O72, revised by the Council 2026-12-03, O157 and O158, from R166, R165, parent R112, R190): a design outcome that needs a black-box test is written by the Builder as an integration test on
  an edge of the realization.
- E15 (directed, the Council 2026-11-30, P33, revised by the Council 2026-12-03, O157 and O158, from R165, parent R189, R190, R209): every referenced design criterion gets a collaboration graph in `realization.md`, written by the
  Architect, its edges citing a piece's intent part or carrying an integration test. The edges are induced from how the
  code is split; a newer induction overrides one, and an edge the Council approves or directs is settled.
- E132 (directed, the Council 2026-12-14, Q31, from parent R254): writing a design criterion's collaboration graph
  removes that criterion's entry from the realization's `## Untraced` list, so no criterion is both graphed and listed.
- E133 (directed, the Council 2026-12-14, Q32 O79, from parent R254; revised by the Council 2026-12-14, O96, J151):
  before it returns, the Write runs `scripts/select.mjs --trace <feature>` beside its `--check` and fixes each problem
  it lists, as part of the Write. The check covers every criterion in force in the feature, including ones the call did
  not name. A criterion in force with neither a graph nor an entry gets a graph when the call named it, and otherwise
  an `## Untraced` entry, not a graph; an entry or section that names no criterion in force is removed, and a section
  with no edge gets its edges or is removed. The form is `src/realization/trace.spec.md`'s (E3).

### Record entries

```mermaid
flowchart TD
  W([A statement the implementation set writes or revises])
  W -->|E136: a statement added, or a use case's first stateful field bullet| rc[An opening in the statement's record entry, under the heading that is its ID, or `## UC<n>` for the first field bullet]
  W -->|E136: a later stateful field bullet added to a use case that has the entry| pp[A placement paragraph under the existing `## UC<n>` entry]
  W -->|E137: a revision| rv[A paragraph in the record entry, under the heading that is its ID, or `## UC<n>` for a field bullet]
  W -->|E138: a statement removed, or a use case's stateful field bullet| rm[Its record entry removed in the same change; a `## UC<n>` entry removed with the use case or its last stateful field bullet, and a paragraph naming the removed field added when the bullet is not the last]
  W -->|E139: a hand edit of the Council to a statement it holds| ce[An entry opened for an added statement, a paragraph added for a changed one, an entry removed for a removed one; for a removed field bullet that is not the last, a paragraph naming the field added]
  W -->|E140: a functional spec written or revised, or an edge written| vl[rules.mjs validate runs, and the work stops on a failure]
```

- E136 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, R292, R189, revised by the agent, cyber-sdd#289 round 5 J243 J247, revised by the agent, cyber-sdd#289 round 7 J268): the statements `code-controller` writes, the functional specs' that the Builder writes (parent R189) and the realization's edge lines that the Architect writes (parent R285), are added only together with a record entry: every statement it adds gets an entry that opens with its placement (its source and the quote or evidence). The record entry is in `<name>.changes.md` beside the functional spec `<name>.spec.md`, or `changes.md` beside the design spec's `realization.md`, under the heading that is its ID. Only a use case's first stateful field bullet it adds opens that use case's `## UC<n>` entry; a bullet it adds to a use case that already has the entry adds a placement paragraph under it. The entries of the design spec's own statements are `spec-controller`'s (`spec-controller.spec.md` E149).
- E137 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, R292, split from E136 by the agent, cyber-sdd#289 round 5 J243 J247): every revision `code-controller` makes to a statement it writes adds a paragraph to the record entry of the statement, naming the source of the change, the quote or evidence, and what changed, a new decision ID in its `sdd.from` being qualified by where it was recorded when known (parent R294). A revision of a use case's stateful field bullet adds a paragraph under that use case's `## UC<n>` entry.
- E138 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, R292, split from E136 by the agent, cyber-sdd#289 round 5 J247, revised by the agent, cyber-sdd#289 round 7 J268, revised by the agent, cyber-sdd#289 round 8 J275): a statement `code-controller` removes has its record entry removed in the same change, and so does a use case's `## UC<n>` entry when `code-controller` removes the use case or its last stateful field bullet. When it removes a stateful field bullet that is not the use case's last, it adds a paragraph to the `## UC<n>` entry naming the removed field.
- E139 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, split from E136 by the agent, cyber-sdd#289 round 5 J245 J247, revised by the agent, cyber-sdd#289 round 7 J268, revised by the agent, cyber-sdd#289 round 8 J275): an edit the Council made by hand to a statement `code-controller` holds is recorded as `spec-controller.spec.md` E153 gives for the design spec: the entry of each statement the Council added is opened, a paragraph citing the edit is added for each one the Council changed, and the entry of each one the Council removed is removed in the same change; a use case's `## UC<n>` entry follows the same rules as there (opened by the first stateful field bullet, a paragraph for a later or changed bullet, removed with the use case or its last stateful field bullet, and a paragraph naming the removed field added when a bullet that is not the last is removed).
- E140 (directed, the Council 2026-12-17, cyber-sdd#289 Q89 O222, parent R293, split from E136 by the agent, cyber-sdd#289 round 5 J247): `code-controller` runs `rules.mjs validate` on each functional spec it writes or revises, and on the design folder after it writes an edge, which runs the record check (`src/spec/validate.spec.md` E32), and stops on a failure.

### Reconcile

Four independent decisions over the changed code.

```mermaid
flowchart TD
  S([A statement induced from the changed code, naming a file and a symbol])
  S -->|E16: a purpose or a goal| council[Returned marked for the Council's approval before the spec's readiness check]
  S -->|E17: any other statement| induced[Returned as induced, for spec]
```

- E16 (directed, from R90; the spec gate renamed the spec's readiness check by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238): an induced purpose or goal is marked for the Council's approval before the spec's readiness check.
- E17 (directed, from R90): every induced statement is returned to the workflow for the spec controller, naming its
  source as a file and a symbol, and none is written to a spec.

```mermaid
flowchart TD
  M([An induced statement against the spec's statements])
  M -->|E18: it serves the same use case and judges the same thing as one| same[Returned as a newer induction of that statement]
  M -->|E19: no statement in the spec is the same| new[Returned as a new statement]
  M -->|E20: it cannot be told| ask[Returned as a conflict for the Council]
```

- E18 (approved, from parent R61): an induced statement that serves the same use case and judges the same thing as a
  spec statement is that statement.
- E19 (approved, from parent R61): an induced statement no spec statement matches is a new one.
- E20 (approved, from parent R61): when it cannot be told whether they are the same, it is returned as a conflict
  for the Council.

```mermaid
flowchart TD
  C([The change's induced statements against the settled statements])
  C -->|E21: they agree with every settled statement| cons[The change is returned as conservative]
  C -->|E22: one conflicts with a settled statement| notc[The change is returned as not conservative, with the conflict for the Council]
```

- E21 (directed, from R91): the change is conservative when the induced statements agree with every settled
  statement.
- E22 (directed, from R91, parent R53, R67): otherwise it is not, and the conflict goes to the Council naming only the
  smallest set of statements that conflict.

```mermaid
flowchart TD
  I([An interface the change altered])
  I -->|E23: other code uses it| upd[That code is updated to it and returned with the change]
  I -->|E24: no other code uses it| none[No other code changes]
  A([The changed code, checked by a fresh subagent given the Architect's instructions])
  A -->|E25: its structure fits the architecture| ok[Nothing changes for the architecture]
  A -->|E26: the change departs from the architecture| fix[Reconciled within the change]
  A -->|E27: an improvement beyond the change's scope| prop[Proposed apart from the change, which is not charged with it]
```

- E23 (directed, from R108): code that uses a changed interface is updated to it, so the code's interfaces stay
  consistent.
- E24 (directed, from R108): an interface no other code uses changes no other code.
- E25 (induced, revised by an agent, cold review 2026-11-30, F21, and from the Council's decision P27, from R110; revised by an agent 2026-12-13 from parent R246, plan P2: the fresh review is the judge's, E125): a
  fresh subagent given the Architect's instructions checks the changed code's structure against the architecture as
  part of reconciling it; that subagent is the judge of E123, so the changed pieces are read cold once.
- E26 (approved, Q74, revised by the Council, P27 and P33, from R110, parent R105): what the change got wrong
  against the architecture is reconciled.
- E27 (approved, Q74, revised by the Council, P27 and P33, from parent R105, R13): a wider improvement it sees is
  proposed apart from the change, which is charged only with what it caused.

### Verdicts

```mermaid
flowchart TD
  V([A functional criterion referenced from above])
  V -->|E54: its standing row reads flaky| rr{Its check, run on its own flakyReruns times in a row}
  rr -->|E55: every run passes| holds
  rr -->|E56: a run fails| fl
  V -->|E57: the Council declined it| dec[declined, with the run's verdict recorded beside it]
  V -->|E58: it fails, and the Council marked it known-issue| ki[known-issue, with the Council's reason]
  V -->|E62: its standing row reads known-issue, and its check passes| holds
  V -->|E63: the workflow sends the Council's known-issue mark, with the criterion and the reason| ki
  V -->|E115: its standing row reads declined or known-issue, and the criterion's own statement changed| ask[The row no longer stands, and the Council is asked again]
  V -->|E28: it has no test or eval| unev[unevaluated]
  V -->|E29: its test or eval passes| holds{Does the holds rest on unsettled statements?}
  holds -->|E30: yes| named[holds, naming those statements]
  holds -->|E31: no| plain[holds]
  V -->|E32: a test fails, and its verdict does not change on an unchanged state| base{Did it already fail at the change's base?}
  V -->|E33: a test's verdict changes on an unchanged state| repro{Does a rerun reproduce the failure?}
  V -->|E34: an eval fails| repro
  repro -->|E35: yes, with the reproducing run attached| base
  repro -->|E36: no| fl[flaky]
  base -->|E37: the test fails when run at the base| kf[known-failing, with its reason, reported apart]
  base -->|E38: the test passes when run at the base| own[strained, of a kind per C22 of the criteria governance]
  base -->|E39: the eval's standing row at the base reads failing| kf
  base -->|E40: the eval's standing row at the base reads holds| own
  base -->|E41: the eval's row at the base reads unevaluated| nob{Did the change touch one of its inputs?}
  base -->|E61: no base verdict| nob
  nob -->|E42: no| kf
  nob -->|E43: yes| own
  unev --> rec[One row per criterion in the record beside the functional spec, with the commit the check ran at and the hashes of its inputs]
  named --> rec
  plain --> rec
  kf --> rec
  own --> rec
  fl --> rec
  dec --> rec
  ki --> rec
```

E54, E57, E58, E62, and E115 are decided before the other edges from `V`.

- E28 (induced, from R65, R92, revised by an agent, cold review 2026-11-30, F20): a criterion with no test or eval
  is unevaluated.
- E29 (directed, P26, confirmed by the Council, Q77, from R92): the runner runs the project's tests and evals over
  each functional criterion, and a criterion holds when its test or eval passes; no subagent judges one.
- E30 (approved, Q59, revised by the Council, F17 and O55): a `holds` that rests on unsettled
  statements names them in its row.
- E31 (approved, Q59, revised by the Council, F17 and O55): a `holds` on settled statements alone names
  none.
- E32 (directed, P26, confirmed by the Council, Q77, from R92, parent R68): a failing deterministic test is its own
  evidence.
- E33 (directed, P26, confirmed by the Council, Q77, from R92, parent R68): a flaky test's failure counts only when a
  rerun reproduces it.
- E34 (directed, P26, confirmed by the Council, Q77, from R92, parent R68): a failing eval counts only with a
  reproducing run attached.
- E35 (directed, P26, confirmed by the Council, Q77, from R92): a reproduced failure is counted and goes on to the
  base check.
- E36 (directed, the Council 2026-12-01, Q92, from R92, parent R172): a failure a rerun does not reproduce is a
  check giving different results on an unchanged state, so the criterion is `flaky`.
- E37 (approved, F16, from R13): a test that also fails when run at the base was already there, and is marked
  known-failing with its reason, apart from the change's own failures.
- E38 (approved, F16, from R13, K9): a test that passes at the base failed by the change, and is strained.
- E39 (approved, F16, and Q59 revised by the Council, F17 and O55, from R13, R196): an eval reuses the verdict
  recorded at the base, a row that still stands there; a failing one makes the criterion known-failing.
- E40 (approved, F16, from R13, R196): a base row that holds makes the criterion strained.
- E41 (directed, the Council 2026-12-01, Q93 O86, from R196, parent R176): an eval whose base row reads as
  unevaluated, because one of its inputs no longer hashes as the row recorded (parent R196), or because the row records no
  hashes, counts as having no base verdict, and E42 and E43 decide
  it.
- E42 (approved, F16, from R176): with no base verdict, a failure is already there when the change touched none of
  the criterion's inputs: the statements and the implementation it was derived from.
- E43 (approved, F16, from R176): with no base verdict, a change that touched one of those inputs caused it.
- E54 (directed, the Council 2026-12-01, Q92, Q105, Q106, from parent R172, R175): a criterion whose standing row
  reads `flaky` has its check run on its own `flakyReruns` times in a row, a value read from the config file (5 by
  default).
- E55 (directed, the Council 2026-12-01, Q92, from parent R172): when every one of those runs passes, the criterion
  leaves `flaky` and is decided as a passing check.
- E56 (directed, the Council 2026-12-01, Q92, from parent R172): when any of those runs fails, it stays `flaky`.
- E57 (directed, the Council 2026-12-01, Q95, from parent R177, R173): a criterion the Council declined stays
  `declined` when its check runs again, and when its code or its check changes; the run's verdict is recorded beside
  it, and only the Council lifts the decline, until the criterion's own statement changes (E115).
- E58 (directed, the Council 2026-12-01, Q98, Q107, from parent R173): a failing criterion the Council marked
  `known-issue`, with its reason, stays `known-issue`, and stays through a change to its code or its check, until the
  criterion's own statement changes (E115); the runner never gives that verdict itself.
- E62 (directed, the Council 2026-12-01, Q110, from parent R182): a criterion whose standing row reads `known-issue`
  and whose check now passes becomes `holds`, and its row notes the known issue it cleared.
- E63 (directed, the Council 2026-12-01, Q111, from parent R183, R173): a call from the workflow carries the criterion,
  the Council's `known-issue` mark, and the Council's reason, and `code-controller` writes the mark with the reason to that
  criterion's row in `<name>.verdicts.md`. `code-controller` never marks a criterion `known-issue` itself (E58).
- E115 (directed, the Council 2026-12-08, Q168 O190; from parent R215): a `declined` or `known-issue` row stands until
  its criterion's own statement changes; a change to its code, its check, or its other inputs does not stale it. When
  the statement changed, the row no longer stands: the decline or the mark is no longer in force, `code-controller` returns
  the criterion to the caller as needing the Council's decision again, and does not carry the old verdict forward.
- E61 (induced, split by an agent 2026-12-01 out of E42 and E43, approved in F16, from R176): a failure with no base verdict goes to whether the change
  touched one of the criterion's inputs.

The record (approved, Q59, revised by the Council, F17 and O55, from R229; and directed, the Council 2026-12-01, Q94,
from parent R178): one row per criterion beside the functional spec, holding its ID, the test or eval case it records
(the edges it covers are read from the case), its verdict, the commit its check ran at, the date, the unsettled
statements a `holds` rests on, and the hashes of its inputs (parent R196). The inputs are the criterion's spec file, its
mapped code, and its check; `rules.mjs hash` computes the `Inputs` cell, the last column, and `rules.mjs stale
--recorded` compares it with the files now (the piece spec is `src/verdicts/hash.spec.md`). `rules.mjs record functional` writes the row, with its columns, the commit, the date, and the hashes (the piece spec is `src/verdicts/record.spec.md`). A row stands only while
every input still hashes as recorded, whatever commits came since; otherwise the row reads as unevaluated, and so does
a row that records no hashes, as a row written by commit only did. A `declined` or `known-issue` row is the exception
(directed, the Council 2026-12-08, Q168 O190, from parent R215): it stands until its criterion's own statement changes,
whatever happens to its code, its check, or its other inputs, so the row records the criterion's statement as an input
of its own, `<spec file>#<ID>`, and `stale` reads that input alone (E115). E39 to E41 read it at the base.

```mermaid
flowchart TD
  J([An eval's check])
  J -->|E44: a script or another deterministic check decides it| det[The runner's verdict, with no judge model]
  J -->|E45: a model decides it| judge[A judge model that did not write the work decides it, and the row records that model]
```

- E44 (directed, P26, confirmed by the Council, Q77, from R92, R99): a deterministic check is decided by the runner.
- E45 (directed, P26, confirmed by the Council, Q77, from R99, R111): a verdict a model decides uses a judge model
  that did not write the work, and records the judge model, so a judge that wrote the work can be found.

### Design criteria's verdicts

```mermaid
flowchart TD
  G(["A call with references to design criteria, such as feature-a#R1, R2?"])
  G -->|E65: it names them| rd[code reads the realization itself, and the workflow never does]
  rd -->|E66: which tests are involved| sel[Chosen by scripts/select.mjs from the realization's edges, never by judgment, and run]
  sel -->|E67: one verdict per design criterion| ret[Returned with the edge and test verdicts as evidence, for the workflow to send to spec]
  Ix([An Ask for the design criteria a change touches])
  Ix -->|E77: the change began in the code| rev[Answered from the reverse index of the realizations, from the changed files to the design criteria they carry out]
```

- E65 (directed, the Council 2026-12-03, Q137 O136, from parent R192, R189): given references to design criteria,
  `code-controller` reads the realization itself; the workflow forwards only the references and opens no realization.
- E66 (directed, the Council 2026-12-03, Q137 O136, and its idea of 2026-12-02: "the impl controller only need to run a filtered list of check/test", from parent R192, R184): the tests involved are selected by `scripts/select.mjs`, which
  reads them off the realization's edges and prints them per criterion as JSON. It is its own piece, specified in
  `src/realization/select.spec.md` (parent R194), and it fails on a realization line its grammar does not accept.
- E67 (directed, the Council 2026-12-03, Q137 O136, from parent R192, R195): `code-controller` returns one verdict per
  design criterion, keyed by its citation ID, with the edge and test verdicts as evidence; it never returns a verdict
  per functional criterion for a design reference.
- E77 (directed, the Council 2026-12-03, Q137 O136, from parent R192): when the change began in the code, `code-controller`
  answers an Ask for the design criteria it touches from the reverse index of the realizations (`scripts/select.mjs
  --touches`), and the workflow then asks for those criteria's verdicts.

The answer to that Ask also names each changed file that no edge stands on as unmatched, so the workflow can ask the
Architect whether the realization lacks an edge (assumed; cold review 2026-12-05, from
`src/realization/select.spec.md` E11).

A design criterion's verdict is the worst verdict among the verdicts over its realization, in this order from worst:
`strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds` (parent R174, R181).
It takes each edge and test verdict exactly as the functional verdicts above decide it.
`scripts/rules.mjs roll-up` decides it, and `scripts/rules.mjs gate` the gate column; their piece spec is
[`src/verdicts/verdicts.spec.md`](../../src/verdicts/verdicts.spec.md) (parent R184, R194).

| Edge | Its realization | The verdicts over it | Its verdict | The gate |
| --- | --- | --- | --- | --- |
| E68 | no collaboration graph | any | `unevaluated`, listed as untraced | does not pass |
| E69 | the Ask carries a thin mark for it (parent R208, R212) | any | `unevaluated`, listed as marked thin | does not pass |
| E70 | one | each `holds` | `holds` | passes |
| E71 | one | one is `strained` | `strained` | does not pass |
| E72 | one | each failing one is `known-failing`, and the rest hold | `known-failing` | passes |
| E73 | one | one is `unevaluated` or `declined`, and none is `strained` or `flaky` | `unevaluated` when one is, otherwise the worst of the rest, in the order `known-issue`, `known-failing`, `declined` | does not pass when `unevaluated`, passes otherwise |
| E74 | one | one is `flaky`, and none is `strained` | `flaky` | does not pass |
| E75 | one | each failing one is `known-issue`, and the rest hold | `known-issue` | passes |
| E76 | one | the failing ones are both `known-failing` and `known-issue`, and the rest hold | `known-issue` | passes |

- E68 (directed, from `implement-workflow.spec.md` E100, parent R112): a design criterion with no collaboration graph in the
  realization is `unevaluated` and listed as untraced.
- E69 (directed, the Council 2026-12-03, Q155 O171, and 2026-12-04, Q160 O178, from `implement-workflow.spec.md` E108, E114, parent R208, R212): an Ask for design criteria may carry the Oracle's thin mark after the references, such as
  `feature-a#R1, R2? thin: R1`. A design criterion the mark names is `unevaluated` whatever its test verdicts are, and
  is listed as marked thin; one the mark does not name is decided from its verdicts as usual, so a mark that is
  gone from the Ask has cleared. `code-controller` takes the mark from the Ask alone: it never reads `verdicts.md` for it,
  and it writes no mark.
- E70 (directed, from `implement-workflow.spec.md` E101): a design criterion holds when every verdict over its realization holds.
- E71 (directed, from `implement-workflow.spec.md` E102, parent R112): it is strained when one verdict over its realization is
  strained.
- E72 (directed, from `implement-workflow.spec.md` E103, parent R13, R112): it is known-failing, not strained, when its only
  failing verdicts are known-failing.
- E73 (directed, the Council 2026-12-01, Q98, parent R174, from `implement-workflow.spec.md` E104, parent K9; revised by the Council 2026-12-14, Q19 O50, from parent K9; revised by the Council 2026-12-14, D12 O82, from parent R174): when a verdict is
  unevaluated or declined and none is strained or flaky, the design criterion is `unevaluated` when one is; otherwise
  a `known-issue` or `known-failing` verdict outranks `declined`, so it reads `known-issue`, then `known-failing`,
  then `declined`. An `unevaluated` one does not pass the gate, and the others pass it.
- E74 (directed, the Council 2026-12-01, Q92 and Q98, parent R172, R174, from `implement-workflow.spec.md` E105): when a verdict
  is flaky and none is strained, the design criterion is `flaky`.
- E75 (directed, the Council 2026-12-01, Q98, parent R173, R174, from `implement-workflow.spec.md` E106): when each failing verdict
  is a known issue the Council accepted and the rest hold, the design criterion is `known-issue`.
- E76 (directed, the Council 2026-12-01, Q109, from `implement-workflow.spec.md` E107, parent R181): when its failing verdicts are
  both `known-failing` and `known-issue`, and the rest hold, the design criterion is `known-issue`, so it is still
  listed on resume.

### Gate

| Edge | The project's script | The referenced functional criteria | The gate |
| --- | --- | --- | --- |
| E46 | passes | each `holds` or `known-failing` | passes |
| E47 | passes | one is `strained` | does not pass |
| E48 | passes | one is `unevaluated` | does not pass |
| E49 | passes | one is `declined`, a verdict only the Council gives (C24 of the criteria governance), and the rest as in E46 | passes |
| E50 | fails | any | does not pass |
| E59 | passes | one is `flaky` | does not pass |
| E60 | passes | one is `known-issue`, a verdict only the Council gives, and the rest as in E46 | passes |
| E130 | passes | each `holds`, and the judge's verdict on a changed piece is `strained` (E124) | does not pass |

- E46 (induced, from K9, R112, R13, C26 of the criteria governance, revised by an agent with evidence, F20, and by an agent 2026-12-01 from parent R173; revised by the Council 2026-12-14, Q19 O50, from parent K9): only `holds`, `known-failing`, `known-issue` (E60), and `declined` (E49) pass a gate (parent
  K9).
- E47 (induced, from K9): a `strained` criterion, an unmet one of a kind per C22 of the criteria governance, does not pass.
- E48 (induced, from K9): an `unevaluated` criterion does not pass.
- E49 (directed, the Council 2026-12-14, Q19 O50, from parent K9, R69, R177, R210): a `declined` criterion passes the gate, as a `known-issue` one does, and the runner never gives that verdict.
- E50 (directed, P26, confirmed by the Council, Q77, from R92): the gate passes only when the project's verify or test
  script passes.
- E59 (directed, the Council 2026-12-01, Q92, from parent R172): a `flaky` criterion does not pass.
- E60 (directed, the Council 2026-12-01, Q98, from parent R173, K9): a `known-issue` criterion passes the gate.
- E130 (induced, from parent R112, R246, R253): the gate passes only when the judge's verdict on each changed piece
  holds as well (E124); the piece's `strained` verdict is read as a criterion's is (E47).

### Judge

After the runner decides the functional criteria, a judge grades each changed piece against the bar the producer built
it against (parent K15 to K17, R245, R246). The judge's grade is a further verdict of the piece, not a criterion's
(parent R65, R253).

```mermaid
flowchart TD
  Ref([A lens reference default: a builder, the architect, or the oracle])
  Ref -->|E122: it states one bar twice| halves[A Build half for the producer, a Grade half for the judge]
  P([A piece the change changed, once the runner has decided the criteria])
  P -->|E123: a subagent that did not write it grades it, and never edits| g{Does it depart from its builder or architect reference?}
  g -->|E124: no, or only an accepted departure| holds[holds]
  g -->|E127: a departure the Council accepted in the piece's functional spec| holds
  g -->|E124: a finding| strained[strained, and the gate does not pass]
  P -->|E125: Reconcile's fresh architecture review| g
  P -->|E126: the judge's model is not the producer's, or the same one, recorded as such| model[The verdict records the judge's model]
  P -->|E134: no subagent can be started for the judge| nj[No grade and no row; the piece is unevaluated, and the Council is told]
  P -->|E135: the judge's brief| own[It reads the section addressed to the judge, starts no subagent, edits no file, and returns findings, no verdict]
  strained -->|E128: the producer remediates by four rules| again[Graded again, up to three rounds per finding]
  again -->|E128: three failed rounds on one finding| council[The Council gets the finding]
  holds --> row[E129: one row keyed by the piece's spec, in the record beside it]
  strained --> row
```

- E122 (induced, from parent R245; ADR-0038): each lens reference's default, the builders, `sdd.architect`, and
  `sdd.oracle`, carries a Build half, how the producer builds forward against it, and a Grade half, how the judge grades
  backward against it. A repository's copy replaces both halves together. The default `sdd.builder.agent.skill`: build is
  `skill`'s `create` or `update`, finished only when `skill check` reports no failure, warnings included; grade is the
  judge running `skill check`.
- E123 (induced, from parent R246, K16; ADR-0038): the gate has each changed piece graded by a subagent that did not
  write it, loading the piece's builder reference (E119) and `sdd.architect`. It reads the piece, its functional spec, and
  those references; it never edits the piece and is never shown the Write's reasoning.
- E124 (induced, from parent R246, R253): a finding on a piece is that piece's verdict `strained`, and the gate does
  not pass while it stands, as for a criterion's `strained` verdict (E47); a piece with no finding holds.
- E125 (induced, from parent R246; revises E25): the fresh review of the changed code's structure that Reconcile asks is
  this judge: one cold reader of the implementation set, not two.
- E126 (induced, from parent R249; Q215 recommended: run and record): by default the judge runs on a model other than
  the producer's, and its verdict records its model. When the harness has no second model, the judge runs on the
  producer's model and the record says so.
- E127 (induced, from parent R250): a departure from a check that is not a criterion, which the Council accepted, is a
  directed statement in the piece's functional spec naming the check ID and the reason, such as `SHP-3: the v1-source
  choice stays in prose`. The judge reads it and does not report that departure; it stands until the Council changes it,
  and it is not a `known-issue` mark (parent R173), which belongs to a criterion's row.
- E128 (induced, from parent R251, R258; revised by an agent from the Council's decision 2026-12-13, Q12 O25, to fix J32, which split R78's judge cap into R258; was: parent R78; Q67 O13): when the judge fails a piece, the producer remediates by four rules:
  it substantiates the finding or marks it `contested`; it names the rule behind the finding and sweeps the other
  instances of it; it re-derives the fix from the rule; and it stops on a regression. After three failed rounds on one
  finding, the finding goes to the Council with the failing lines.
- E129 (induced, from parent R253; Q213 recommended: a row keyed by the piece's spec): the piece's verdict is one row in
  `<name>.verdicts.md` beside the piece's functional spec, its criterion column the spec file's path relative to the
  package (the Council, F1 O1; the form moved here from parent R253 by an agent from the Council's decision
  2026-12-13, Q7 O12), written by
  `rules.mjs record functional --criterion <spec file> --verdict holds|strained --judge <model>`, with the finding in
  `--reason` for `strained`.
- E134 (directed, the Council 2026-12-14, O96, J150, parent R278): the judge, at the gate and in Reconcile's review
  (E125), always runs on a subagent, never in the session that built the piece. When no subagent can be started,
  `code-controller` grades nothing itself and records no judge row; at the gate the piece is `unevaluated`, so the gate
  does not pass (E48), and the return tells the Council the piece was not judged.
- E135 (directed, the Council 2026-12-15, O98, J160, J167, J168, J171, parent R278, R246): the judge's brief points it at the section of
  the judge reference addressed to the judge, which says the reference's numbered steps are the controller's and carries
  all the judge needs: the judge starts no subagent, edits no file, does not report a departure the piece's functional
  spec accepts (E127), and returns findings by check or rule, file, and line, or none, with no verdict.

### Derive tests

Moved from the `spec-controller` skill's Derive tests mode (directed, the Council 2026-12-09, Q222 O335).

```mermaid
flowchart TD
  Dt([A referenced criterion, on a Write that asks to derive tests])
  Dt -->|E116: it can be checked by a test of the project's stack, or is of a skill-instruction use case| t[A native, deterministic test or group named with its ID, or an eval case, and no .feature file]
  Dt -->|E117: it cannot become such a test| back[Returned to the caller for spec's Write, and no test is guessed]
  Dt -->|E118: deriving it would change what an existing test asserts| own[Returned to the caller for the owner, and the test is left as it is]
```

- E116 (induced, from `references/derive-tests.md`, moved from `spec-controller`, Q222 O335): each referenced criterion gets one
  native, deterministic test or group of the project's own test stack, with the criterion ID in its name; a criterion of
  a skill-instruction use case gets an eval case instead; no `.feature` file is written for an agent to run. A test that
  pins an encoding the spec leaves open is added freely.
- E117 (induced, from `references/derive-tests.md`, moved from `spec-controller`, Q222 O335): a criterion that cannot become such
  a test is returned to the caller, to go to `spec-controller`'s Write, and no test is guessed for it.
- E118 (induced, from `references/derive-tests.md`, moved from `spec-controller`, Q222 O335): deriving may add tests, never change
  them: a change to what an existing test asserts is returned to the caller for the owner, and the test is left as it
  is.

## Accepted departures

- E131 (directed, the Council 2026-12-13, Q5 O5, parent R250): SHP-11: `code-controller.verdicts.md` stays beside this
  functional spec, not under `references/`, because a verdict record sits beside the spec it records
  (`src/verdicts/record.spec.md` A1), where the scripts find it.

## Retired statements

A2, UC6, E51, E52, E53, and E64, and the run-on-its-own graph section, are retired by the Council's decision that only
the workflow takes input from the Council (directed, the Council 2026-12-08, R216, Q177 O211). Their IDs are not
reused. E51's sentence on a design criterion the Council names (P41 O201) goes with E51; `implement-workflow.spec.md` E118 to E120 route them now. E64, the mark the Council made when it ran the controller on its own, is not carried by E118 to E120: the Council's mark is taken by the workflow and carried to this controller by parent R183 and E63 (`implement-workflow.spec.md` E96, E127).

R82, R90, R91, R92, R98, R99, R103, R108, R110, R111, R128, R149, R150, R163, R164, R165, and R166 are retired as
prose: each now lives in the edges whose legend cites it. Their IDs are not reused. These parts of them moved to no
edge:

- R82: "`spec-controller` writes the design-level roll-ups in the design spec folder" is the spec controller's, held in parent
  R112 and R113.
- R92: "the implementation controller's set holds the code and its tests" is a fact of the rung, held in parent K13.
- R110: "the Oracle's review of every touched feature is the workflow's" is held in parent R105.
- R128: "the reference's name is the agent's choice" records how the name was picked; it is not a behavior.
