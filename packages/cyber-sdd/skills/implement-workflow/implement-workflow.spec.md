---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/implement/README.md
metadata:
  ail: "1.0"
---

# Implement: the workflow from the spec to the code

(assumed) `implement-workflow` is the workflow from `{spec}` to `{code, agent}`, in cyber-truss's terms. It reads the spec set and owns the implementation set: it routes a change between the two sets'
controllers, `spec`, which holds the spec set, and `code`, which holds the implementation set. It writes neither set
itself, never writes its inputs, and does not judge whether criteria are met. The statements `code-controller` induces from code
reach the spec through `spec-controller`, which places them as induced (parent R228), and each design criterion's verdict goes to
`spec-controller`'s Write as a record of a check (parent R229). It runs the Oracle (parent R230). It is called by name only, by
the entry point `sdd` (parent R221), and never by the Council.
  <!-- ail sdd.from: Council 2026-12-08, parent R222, parent R223, Q240 O384, parent R241, parent R216, R221 to R223, R228 to R230 -->

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

- A2 (induced) The entry point, `sdd`, which runs `implement-workflow` by name with an intent and the
  references to criteria, and puts to the Council what `implement-workflow` returns for it.
  <!-- ail id: A2; sdd.from: skills/implement-workflow/SKILL.md -->

A1, the Council running `/develop`, is retired here: the Council reaches the workflow through the entry point (the
Council 2026-12-09, parent R221, R227). It is A1 of `sdd.spec.md`. Its ID is not reused.

## Use cases

### UC10 — Carry a change of the spec down to the code (A2)

- **Trigger:** the entry point runs `implement-workflow` after a change to the spec set, such as a new feature's spec or an
  edit of its statements.
- **Entry node:** `H` in the two-halves flowchart, then `Mp` in the routing flowchart.
- **Entry points:** `sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the intent, and the references to the design criteria `spec-controller` returned as added or changed.
- **Success:** `code-controller` wrote the code and tests the criteria need, the gate ran, each design criterion's verdict went to
  `spec-controller`'s Write, the Oracle reviewed every touched feature, and the hand-off went back to the entry point.
- **serves:** parent#R6, parent#R7, parent#R14, parent#R15, parent#R16, parent#R19, parent#R20, parent#R54, parent#R78, parent#R258, implement#R100, implement#R101, implement#R102
- **Extensions:**
  - UC10.1 (induced) A gate fails twice on the same test failure, or three rounds on the same judge finding: it goes back with the failing lines (E30, E154).
    <!-- ail id: UC10.1; sdd.from: skills/implement-workflow/SKILL.md -->
  - UC10.2 (induced) The spec change is conservative: `code-controller` answers from the existing verdicts, and the code does not change (E9).
    <!-- ail id: UC10.2; sdd.from: skills/implement-workflow/SKILL.md -->

### UC11 — Carry a change of the code up to the spec (A2)

- **Trigger:** the entry point runs `implement-workflow` after the Council edited the code, or a change began in the code.
- **Entry node:** `Ui` in the induced-statements flowchart.
- **Entry points:** `sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the intent, and the code that changed.
- (assumed) **Success:** `code-controller` induced the statements of the change, `spec-controller` placed each as induced, a conflict with a settled
  statement went back for the Council, and the gate ran.
  <!-- ail sdd.from: parent R228 -->
- **serves:** parent#R22, parent#R23, parent#R24, parent#R26, parent#R27
- **Extensions:**
  - UC11.1 (induced) The code change is conservative: no settled statement changes, and only the implementation gate runs (E10).
    <!-- ail id: UC11.1; sdd.from: skills/implement-workflow/SKILL.md -->

### UC12 — Keep a deprecated feature's verdicts (A2)

- **Trigger:** the entry point runs `implement-workflow` after `spec-controller` marked a feature deprecated.
- **Entry node:** `Dv` in the deprecation flowchart.
- **Entry points:** `sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the deprecated feature and its verdict records.
- **Success:** `code-controller` got no Write, and each functional criterion's verdict is the one it had before the mark.
- **serves:** parent#R30, parent#R73
- **Extensions:**
  - UC12.1 (induced) A verdict changed after the mark: it is a failed gate (E65).
    <!-- ail id: UC12.1; sdd.from: skills/implement-workflow/SKILL.md -->

### UC13 — Remove a deleted feature's implementation (A2)

- **Trigger:** the entry point runs `implement-workflow` after `spec-controller` removed a feature's spec.
- **Entry node:** `Dl`, `Dp`, and `Dr` in the deletion flowcharts.
- **Entry points:** `sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the deleted feature, and the parts `code-controller`'s Ask returned as shared.
- **Success:** the feature's implementation and tests are gone, the parts another feature uses are kept, and nothing in
  the project refers to the deleted feature.
- **serves:** parent#R35, parent#R36, parent#R38, parent#R40
- **Extensions:**
  - UC13.1 (induced) Another feature's unsettled statement or code depends on it: it is revised or
    reconciled without asking the Council (E72); its unsettled statements were revised before the call (E71).
    <!-- ail id: UC13.1; sdd.from: skills/implement-workflow/SKILL.md -->

### UC9 — Implement criteria, start from code, fix a failing check, or derive tests (A2)

- (directed) **Trigger:** the entry point runs `implement-workflow` for a request to implement a criterion, to start a feature from
  existing code, to fix a failing check, or to derive tests from a spec.
  <!-- ail sdd.from: Q177 O211, parent R222, Q240 O384, parent R241 -->
- **Entry node:** `Im` in the code-route flowchart.
- **Entry points:** `sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the criteria, the feature whose code to start from, or the failing check.
- **Success:** the workflow called `code-controller` by name, handed the statements it induced to `spec-controller`, wrote no statement
  itself, and the entry point has the result, with each purpose or goal induced from code returned for the Council
  before the spec's readiness check.
- **Extensions:**
  - UC9.1 (induced) The feature starts from existing code: only Reconcile runs, and the purpose and goals it
    induced go back for the Council before the spec's readiness check (E119, E129).
    <!-- ail id: UC9.1; sdd.from: Q230 O354, parent R238 -->
  - UC9.4 (induced) A gate fails: the failure is routed as any failed
    gate is (E126), the Council's `known-issue` mark goes to the controller that owns the record (E127), and a
    failure two revisions left stops with the Council (E128).
    <!-- ail id: UC9.4; sdd.from: F79 -->

UC1 to UC6 and UC8, the Council's requests, moved to `sdd.spec.md` with their IDs, since the entry point now reads
the Council's requests (the Council 2026-12-09, parent R221, R227). UC7, a verb the workflow did not have, is retired
there. UC9.2 and UC9.3, a request that names nothing and a feature that does not exist, moved with E124 and E125 to
`sdd.spec.md` as UC14.1 and UC14.2. Their IDs are not reused here.

## Decision graph

### Running the workflow

```mermaid
flowchart TD
  Rn([The entry point runs implement by name])
  Rn -->|E130: with an intent and references to criteria| go[It routes the change between the controllers, writes no set itself, and hands off to the entry point]
  Rq([A return only the Council can answer: a conflict with a settled statement, a question, or a purpose or goal induced from code])
  Rq -->|E129: any of these| back[Returned to the entry point, which asks the Council, and the answer comes back on the next call; implement resolves none itself]
```

- E130 (assumed): `implement-workflow` is loaded by name by the entry point, never by the
  Council, with an intent and the references to the criteria it touches. It writes neither set, writes no statement,
  and never writes its inputs: what it changes in the spec set, `spec` places (parent R228, R229).
  <!-- ail id: E130; sdd.from: parent R216, parent R221, parent R222, parent R223 -->
- E129 (assumed):
  a conflict with a settled statement, a question only the Council can answer, and a purpose or goal induced from code
  go back to the entry point, which puts them to the Council; `implement-workflow` resolves none of them itself and asks the
  Council nothing directly.
  <!-- ail id: E129; sdd.from: parent R216, parent R227 -->
- E138 (assumed): a controller's reply is what the call returns to the workflow, never the workflow's
  reply to its caller: the workflow reads it and goes on with the next step until the hand-off.
  <!-- ail id: E138; sdd.from: E130, F166 -->

### The code route

(directed) The Council's requests to implement criteria, start a feature from its code, fix a failing check, or derive tests
reach this workflow through the entry point.
  <!-- ail sdd.from: Q177 O211, parent R221, parent R227 -->

```mermaid
flowchart TD
  Im(["A request to implement criteria, start a feature from code, fix a failing check, or derive tests, from the entry point"])
  Im -->|E118: criteria to implement| ic[code Write, then Reconcile, then its gate over the touched design criteria, with the statements Reconcile induced handed to spec]
  Im -->|E119: a feature starts from existing code| fc[code Reconcile only, with the induced purpose and goals returned for the Council before the spec's readiness check]
  Im -->|E120: a check fails after the workflow handed off| fx[code Write of the fix, then Reconcile, with its statements sent up through spec, then its gate]
  Im -->|E137: tests to derive from a spec| dt[code's Write asks for the tests, as its Derive tests part says, then the gate]
  Im -->|E126: a gate fails| gf[The failure is routed as any failed gate is, to spec, the Council, or code, and revised while fewer than two revisions have left it]
  Im -->|E127: the Council marks a failing criterion known-issue, with its reason| km[The mark goes to the controller that owns the verdict record, and the criterion passes the gate]
  Im -->|E128: two revisions left the same failure| st[Revising stops, and the Council gets the failure with the failing lines]
```

- E118 (directed):
  a request to implement criteria, a design criterion the Council names included, runs this workflow: `code-controller` Write for them, Reconcile of the changed code, then its gate over the touched design criteria,
  with the verdicts carried up as the loop's step 5 does. The workflow hands the statements Reconcile induced to
  `spec-controller` for placement and writes none itself.
  <!-- ail id: E118; sdd.from: Q177 O211, parent R216, parent R70, Q219 O321, parent R227 -->
- E119 (directed): a feature that starts from existing code runs `code-controller` Reconcile only; the purpose and goals it
  induces go to the Council for approval before the spec's readiness check, through the entry point (E129).
  <!-- ail id: E119; sdd.from: Q177 O211, Council 2026-11-29, Q219 O321, parent R227, Q230 O354, parent R238 -->
- E120 (directed): a failure found after handoff, such as a failing CI check, is fixed through SDD: `code-controller` Write of the
  fix, Reconcile induces its statements and returns them for `spec-controller`, then the gate runs.
  <!-- ail id: E120; sdd.from: Q177 O211, Council 2026-11-29 -->
- E139 (directed): when a failing check traces to code that contradicts a settled
  statement, the workflow looks for evidence of which side is wrong: the Council's words, linked issues or pull
  requests, the feature's purpose and goals, tests changed along with the code, and other statements. The code is
  wrong by default. A commit, whatever its message, is not by itself evidence against a settled statement. The report
  names the evidence checked and gives its verdict with confidence. Only evidence that shows the settled statement
  wrong sends the failure to the caller for the Council.
  <!-- ail id: E139; sdd.from: Q257 O414 -->
- E137 (directed): a request to derive tests from a spec reaches this workflow, whose
  sets `{code, agent}` each carry their own tests (parent R241); it sends
  `code-controller` a Write that asks for the tests of the referenced criteria, which `code-controller` writes as its Derive tests part says
  (`code-controller.spec.md` E116 to E118), and then runs the gate. A criterion `code-controller` returns as unable to become a test goes to
  `spec-controller`'s Write. The workflow writes no test itself.
  <!-- ail id: E137; sdd.from: Q222 O335 -->
- E126 (induced): a gate that fails in this route is handled as any failed gate is: by its evidence, to `spec-controller`, the Council, or `code-controller`, and revised again while
  fewer than two revisions have left it.
  <!-- ail id: E126; sdd.from: E26 to E29, F79 -->
- E127 (induced): the Council's `known-issue` mark of a criterion that fails in this route, with its reason, goes to the controller that owns the verdict record, which writes it; the criterion passes the
  gate, and no agent marks one itself.
  <!-- ail id: E127; sdd.from: E96, parent R183, F79 -->
- E128 (induced): after two revisions leave the same failure in this route, revising stops, and the
  Council gets the failure with the failing lines.
  <!-- ail id: E128; sdd.from: E30, F79 -->

### Calls

One row per call the workflow makes to a controller.

| Edge | Call | The workflow sends | The controller returns |
| --- | --- | --- | --- |
| E3 | Ask | an intent | what it implies for its set, and whether the set already holds it |
| E4 | Write | the intent and references to the criteria above, or for a design criterion its verdict as `code-controller` returned it (E111) | what it wrote |
| E5 | Reconcile | a change that landed | what it kept, changed, and added |

- E3 (directed): an Ask sends an intent and returns what it implies for the set.
  <!-- ail id: E3; sdd.from: Q62 O45, R83, parent R70 -->
- E4 (directed): a Write sends the intent and references to the criteria above, and returns
  what was written. A Write may also carry a design criterion's verdict as `code-controller` returned it, which `spec-controller` records (E111).
  <!-- ail id: E4; sdd.from: Q62 O45, R83 -->
- E5 (directed): a Reconcile sends a change that landed, and returns what was kept, changed, and
  added.
  <!-- ail id: E5; sdd.from: Q62 O45, R83 -->

(induced) A call carries intent and references to criteria, never the criteria's text; within one session, a call is loading
the controller's skill, or briefing a subagent, with that shape; the call's text starts
with its shape and a colon, `Ask:`, `Write:`, or `Reconcile:`. A return may carry
statement text, as E15 routes it.
  <!-- ail sdd.from: Q62 O45, R83 -->

- E115 (directed): the controller each call goes to is the skill the
  setting `sdd.controllers` names, `sdd:spec-controller` and `sdd:code-controller` by default, loaded by that name with the Skill
  tool; a subagent that does a controller's work loads it by the same name, and no call is made to a controller
  the setting does not name.
  <!-- ail id: E115; sdd.from: O181, R213, parent R70 -->
- E150 (directed): the workflow calls each controller on a subagent
  where the harness can spawn one, briefed with the call's intent and references, and in this session otherwise; either
  way the controller's reply returns as data and never ends the workflow's run.
  <!-- ail id: E150; sdd.from: Q258 O419, parent R243 -->
- E157 (directed): a controller call's brief is the call's text alone, as a block
  whose contents (without the fence) the subagent passes verbatim as the controller's args, mode word and colon
  first, so the controller can tell the call's shape.
  <!-- ail id: E157; sdd.from: J174 -->

### The two halves

(directed) A change runs two ways in parallel: down from intent through use cases and criteria, and through the implementation,
which is then induced again. The two meet and are reconciled into one consistent state.
  <!-- ail -->

```mermaid
flowchart TD
  H([A change one half made, after its Reconcile])
  H -->|E8: it is not conservative| other[Handed off to the other half]
  H -->|E9: a conservative change of the spec| sp[code is asked for the design criteria's verdicts again and answers from the existing verdicts, the code does not change, and nothing is routed down]
  H -->|E10: a conservative change of the code| cd[No settled statement changes, and only the implementation gate runs]
```

- E8 (approved): a command of one half that is not conservative (parent K11) hands off to the other.
  <!-- ail id: E8 -->
- E9 (approved): a conservative spec change is not handed off: the
  design criteria's verdicts are asked of `code-controller` again, which answers from the existing verdicts, and the
  implementation does not change.
  <!-- ail id: E9; sdd.from: parent R20 -->
- E10 (approved): a conservative code change is not handed off: no
  settled statement changes, and only the implementation gate runs.
  <!-- ail id: E10; sdd.from: parent R26 -->

### Routing a controller's return

```mermaid
flowchart TD
  Rt([What a controller returns to the workflow])
  Rt -->|E129: a conflict with a settled statement, or a purpose or goal code induced| back[Back to the entry point, for the Council]
  Rt -->|E12: references to criteria spec added or changed| down[To code's Write, followed through by this workflow down to the test runner]
  Rt -->|E14: verdicts from code's gate, one per design criterion| up[Carried up as returned, never rolled up by the workflow]
  Rt -->|E15: statements code induced| rec[To spec, as the intent of a Reconcile]
```

- E12 (directed): the references to criteria
  `spec-controller` returns go down to `code-controller` in a Write, and a change that adds or changes criteria is followed through by
  the workflow already running it, down to the test runner; no other workflow is notified.
  <!-- ail id: E12; sdd.from: P26, Q77, P31, R86 -->
- E14 (directed): the verdicts `code-controller` returns, one per
  design criterion, go up as returned, as the Design criteria's verdicts section below says (E109 to E112).
  <!-- ail id: E14; sdd.from: P26, Q77, Q137 O136, R86, R109, parent R192 -->
- E15 (induced): the statements `code-controller` induces travel back in its Reconcile return, and the workflow
  sends them to `spec-controller` as the intent of a Reconcile.
  <!-- ail id: E15; sdd.from: .agents/spec/implement/README.md -->

(directed) The workflow decides no criterion's verdict; the test runner does.
  <!-- ail sdd.from: P26, Q77, R86 -->

### Routing a change to the criteria it reaches

```mermaid
flowchart TD
  Mp([A changed criterion])
  Mp -->|E17: a design criterion| fs[Forwarded to code by its key, such as feature-a#R1, which reads the realization and selects the tests involved]
  Mp -->|E18: a functional criterion| dc[It reaches the design criteria that cite it by serves:, read from the mapping view generated by script]
  Mp -->|E113: the change began in the code| ri[code is asked which design criteria it touches, by the reverse index of the realizations]
  Mp -->|E19: a design criterion with no collaboration graph in the realization| un[Untraced: code returns it unevaluated, and the hand-off lists it as untraced]
```

- E17 (directed): a change to a design criterion goes
  to `code-controller` as its key, such as `feature-a#R1`, and `code-controller` reads the realization to find the pieces and tests
  it reaches; the workflow never opens `realization.md` (parent R189).
  <!-- ail id: E17; sdd.from: Q137 O136, parent R192, parent R195 -->
- E18 (directed): a change to a functional criterion reaches the
  design criteria whose intent it serves, by the `serves:` citations in the functional specs, through the mapping view
  generated from them by script.
  <!-- ail id: E18; sdd.from: Q138, parent R191 -->
- E19 (directed): a design criterion with no
  collaboration graph in the realization is untraced: `code-controller` returns it `unevaluated`, and the hand-off lists it as
  untraced.
  <!-- ail id: E19; sdd.from: Q137 O136, parent R112, parent R190 -->
- E113 (directed): when a change began in the code, the workflow
  asks `code-controller` which design criteria it touches, by the reverse index of the realizations, and then asks for their
  verdicts; the workflow reads no realization itself.
  <!-- ail id: E113; sdd.from: Q137 O136, parent R192 -->

(directed) The workflow decides no split itself.
  <!-- ail sdd.from: P28, P33 -->

### Fan-out

```mermaid
flowchart TD
  Fo([A feature whose spec the statements of an induced change of intent touch])
  Fo -->|E20: it lives in the current repository, and the Council has not put it out of the session's scope| carry[Carried as its own change through the same loop]
  Fo -->|E21: it lives outside the current repository, or the Council put it out of the session's scope| issue[Recorded as an issue in the project tracker, with the intent and references to its criteria, and listed in the hand-off]
```

- E20 (directed): every feature whose spec the induced statements touch is reconciled, not only the one
  the change started from, each as its own change, when it lives in the current repository and the Council has not
  put it out of the session's scope.
  <!-- ail id: E20; sdd.from: Q75, Q77, F27, Q104 -->
- E21 (directed): the
  workflow cannot carry a feature that lives outside the current repository, or that the Council put out of the
  session's scope; it is recorded as an issue in the project tracker, carrying the intent and references to its
  criteria, standing in for cyber-truss's routed job until cynapse can carry it.
  <!-- ail id: E21; sdd.from: Q75, Q77, Q104 -->

### The Oracle's review

(directed) After the verdicts are carried up, the Oracle reviews every feature the change touched, across sets. It yields
findings, not verdicts, and writes no verdict.
  <!-- ail sdd.from: P27, R86, parent R116 -->

```mermaid
flowchart TD
  Or([A finding of the Oracle's review])
  Or -->|E22: it involves no settled statement, and is no thin collaboration| rec[Routed back as reconcile work]
  Or -->|E23: it involves a settled statement| council[To the Council]
  Or2([The Oracle, whoever asks for the review])
  Or2 -->|E152: it did not write the work it reviews| cold[It is a cold reader, never the session that wrote the work]
  Ob([Where the finding started])
  Ob -->|E24: it was already there at the change's base| apart[Reported apart, and it does not block the gate]
  Ob -->|E25: the change caused it| own[Charged to the change]
```

- E22 (directed): a finding is routed back as reconcile work, except a thin collaboration (E109).
  <!-- ail id: E22; sdd.from: P27 -->
- E23 (directed): a finding that involves a settled statement goes to the Council.
  <!-- ail id: E23; sdd.from: P27, parent R53 -->
- E24 (induced): a
  failure against the purpose that was already there before the change, a judge's fault on it included, is reported
  apart and does not block the gate.
  <!-- ail id: E24; sdd.from: parent R13, Q52, J239, .agents/spec/implement/README.md R102 -->
- E25 (approved): the change is charged only with the failures it caused.
  <!-- ail id: E25; sdd.from: parent R13, parent R105 -->
- E152 (induced): the Oracle is always a cold reader that did not write the work it reviews: a fresh subagent, never the session that wrote it.
  <!-- ail id: E152; sdd.from: parent R248, parent R105, parent R230, P4; sdd.why: "Oracle is always cold" -->
- E151 (assumed): a finding on what the change itself added or changed is within the change and goes back as reconcile work, even when an older feature shows the same gap, which is reported apart (E24) and goes to the caller for the Council when it involves a settled statement (Q52, J240); a fix the repository's own `sdd.oracle` rules ask for is not widening under the Scope check.
  <!-- ail id: E151; sdd.from: F211, E22, E25 -->

### Gate verdicts

A gate reads the verdict of each criterion the change touched; the workflow decides none of them.

```mermaid
flowchart TD
  Gv([A touched criterion's verdict at a gate])
  Gv -->|E91: holds, known-failing, known-issue, or declined| pass[It passes the gate]
  Gv -->|E92: flaky| fl[It does not pass, and the gate fails]
  Gv -->|E93: strained or unevaluated| fail[It does not pass, and the gate fails]
  Jp([The judge's verdict on a changed piece, from code-controller])
  Jp -->|E153: strained| fail
  Jp -->|E153: holds| pass
```

- E91 (directed): a criterion that holds, is known-failing, is a
  known issue the Council accepted, or is declined by the Council passes the gate.
  <!-- ail id: E91; sdd.from: Q98, parent K9, parent R173, Q19 O50, parent R177 -->
- E92 (directed): a `flaky` criterion, whose check gives different
  results on an unchanged state, does not pass the gate.
  <!-- ail id: E92; sdd.from: Q92, parent R172 -->
- E93 (induced): a criterion of any other verdict does not pass the gate.
  <!-- ail id: E93; sdd.from: parent K9 -->
- E153 (induced): the gate also reads the judge's verdict on each changed piece, which `code-controller` decides and records (`code-controller.spec.md` E123 to E129): a piece the judge finds fault with is `strained` and the gate does not pass, as for a criterion. The workflow grades no piece itself.
  <!-- ail id: E153; sdd.from: parent R65, parent R112, parent R246, parent R253 -->

(directed) A design criterion's verdict at its gate is the verdict `code-controller` returns for it (E14): the worst verdict over its realization, in this order
from worst: `strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds`. `code-controller` decides it (`code-controller.spec.md` E68 to
E76); the workflow only reads whether it passes.
  <!-- ail sdd.from: Q98, D12 O82, parent R174, parent R192 -->

### Design criteria's verdicts

(directed) The workflow rolls nothing up. It forwards a reference such as `feature-a#R1, R2?` to `code-controller`, which reads the
realization itself, selects the tests involved by script, and returns one verdict per design criterion, with the edge
and test verdicts as evidence. The
roll-up rules, the worst verdict over a design criterion's realization in the order of parent R174 and R181, are
`code-controller`'s (`code-controller.spec.md` E68 to E76), and the workflow never opens `realization.md` (parent R189). It takes
each verdict exactly as `code-controller` returned it, and runs no test.
  <!-- ail sdd.from: Q137 O136, parent R192 -->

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

- E109 (directed): when the Oracle, once per collaboration (parent R189), finds a
  collaboration thin, unable to carry out its design criterion, the workflow sends the finding to `spec-controller` as a Write,
  and `spec-controller` records it as the coverage mark, a row in the design spec's `verdicts.md` (`spec-controller.spec.md` E79), cached
  by the hashes of its inputs (parent R191, R196). The workflow writes no mark and the Oracle writes no verdict.
  <!-- ail id: E109; sdd.from: Q155 O171, Q160 O178, parent R208, parent R212, parent R116, Q118 O99 -->
- E110 (directed): the mark clears
  when the collaboration is revised and the Oracle no longer finds it thin: the workflow sends that to `spec-controller` as a
  Write, which removes the mark's row (`spec-controller.spec.md` E79).
  <!-- ail id: E110; sdd.from: Q155 O171, Q160 O178, parent R208, parent R212 -->
- E114 (directed): when the
  workflow asks `code-controller` for design criteria's verdicts, it reads the mark rows of the design spec's
  `verdicts.md`, drops each row that `scripts/rules.mjs stale --file <verdicts.md> --marks` reports as stale (the
  hashes of the design spec and the realization its row records, so the workflow never opens the realization),
  and sends the rest with the Ask, such as `feature-a#R1, R2? thin: R1`.
  `code-controller` returns a thin criterion `unevaluated` (`code-controller.spec.md` E69). The workflow never opens
  `realization.md`, and sends nothing to `code-controller` but the Ask.
  <!-- ail id: E114; sdd.from: Q160 O178, parent R212, parent R189, parent R192, J139, `src/verdicts/read.spec.md` E1 to E3 -->
- E111 (directed): the workflow sends each design
  criterion's verdict, as `code-controller` returned it, to `spec-controller` as a Write, and `spec-controller` records it in the design spec's
  `verdicts.md` (`spec-controller.spec.md` E77), naming the edge and test verdicts it rests on.
  <!-- ail id: E111; sdd.from: Q119 O102, parent R192, parent R183 -->
- E112 (directed): whether a verdict passes the gate is decided
  by `scripts/rules.mjs gate`; the workflow never works it out itself.
  <!-- ail id: E112; sdd.from: P36, parent R184, parent R192 -->

### Known issues

```mermaid
flowchart TD
  Ki([A criterion that failed at a gate])
  Ki -->|E96: the Council marks it known-issue, with its reason| ki[The workflow sends the mark and the reason to the controller that owns the verdict record, it passes the gate, and the change goes on without it]
  Ki -->|E97: the Council has not marked it| gf[No agent marks it, and it is a failed gate]
```

- E96 (directed): only the Council marks a failing criterion
  `known-issue`, with its reason, to keep a change focused on one part of a feature; the workflow is where the mark is
  taken, and it sends the mark and the reason to the controller that owns the verdict record (`code-controller` for a
  functional row, `spec-controller` for a design row), which writes it (parent R183); the workflow writes no record itself, and
  the criterion then passes the gate.
  <!-- ail id: E96; sdd.from: Q98, parent R173 -->
- E97 (directed): without the Council's mark, no agent marks a criterion
  `known-issue`, and its failure is handled as a failed gate (E26 to E30).
  <!-- ail id: E97; sdd.from: Q98, parent R173 -->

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
  Rj([A judge finding on a piece, by the piece's spec and the finding's check ID])
  Rj -->|E154: fewer than three rounds have left it| again
  Rj -->|E154: three rounds left it| stop
  Cg([A request that carries on a failing gate or a judge finding])
  Cg -->|E156: before any Write| count[It follows the failed-gate steps and counts the revisions already in the history]
  count --> Rv
  count --> Rj
```

- E26 (induced):
  when the evidence shows an unsettled statement was wrong, the failure goes to the spec controller with that
  evidence.
  <!-- ail id: E26; sdd.from: R127, parent R54, `spec-controller.spec.md` E32, E33 -->
- E27 (induced): a fix that needs a settled statement changed goes to the
  Council.
  <!-- ail id: E27; sdd.from: parent R54, parent UC1.4 -->
- E28 (induced): otherwise the failure goes to the implementation controller.
  <!-- ail id: E28; sdd.from: R127 -->
- E29 (induced): the workflow counts the revisions of each
  failure, by criterion ID and failing check, and revises again while fewer than two have left it. Each revision is
  committed with the criterion ID, the failing check, and its number in the message, so a later session counts the
  revisions already made from the history.
  <!-- ail id: E29; sdd.from: R127, Q130 O120 -->
- E30 (induced): after two revisions that leave the same test failure, it stops
  revising and sends the Council the failure with the failing lines.
  <!-- ail id: E30; sdd.from: R127, parent R78 -->
- E154 (induced): a judge finding is revised by `code-controller`'s remediation rules (`code-controller.spec.md` E128) and counted as a failure is, with the piece's spec file as the criterion and the finding's check ID as the check, by `rules.mjs revisions --kind judge`: after three failed rounds on the same finding it stops revising and sends the Council the finding with the failing lines.
  <!-- ail id: E154; sdd.from: parent R258, parent R251, Q12 O25, J32, R258 -->
- E156 (directed): a request that carries on a failing gate or a judge finding is
  not a new change: the workflow follows the failed-gate steps and runs `rules.mjs revisions` for that failure before
  any Write, so the revisions already in the history count (E29, E154).
  <!-- ail id: E156; sdd.from: O98, J163, J171, parent R54, parent R78, parent R258, parent R275 -->

### Hand-off

(induced) Every run hands the entry point, for the Council, the purpose, the goals, what the result does, and each criterion's
verdict. One row per run that adds
to it.
  <!-- ail sdd.from: parent G6, parent R16, parent R23, parent R227; sdd.why: the hand-off goes through the entry point, which adds the Council's placed words, `sdd.spec.md` E31 and E32 -->

| Edge | The run | The hand-off also gives |
| --- | --- | --- |
| E33 | a change of the code | the statements that changed |
| E34 | any run that revised a statement after a failed verdict | each such statement, with its evidence |
| E94 | any run whose gate read a known issue | each known issue, with the Council's reason, as passing the gate |
| E95 | any run whose gate read a flaky criterion | each flaky criterion, as not passing the gate |

- E33 (induced): the result of an update by code edit gives the statements that
  changed.
  <!-- ail id: E33; sdd.from: parent R23 -->
- E34 (induced): the hand-off lists
  every statement revised during the run, with what led to it, such as a failed verdict, a Reconcile, or a finding.
  <!-- ail id: E34; sdd.from: R127, parent R54, Q52, J238 -->
- E94 (induced): the hand-off lists each known issue with the
  Council's reason, as passing the gate.
  <!-- ail id: E94; sdd.from: parent R173, parent G6 -->
- E95 (induced): the hand-off names each flaky criterion as not
  passing the gate, never as holding.
  <!-- ail id: E95; sdd.from: parent R172, parent G6 -->

### Induced statements

(directed) A change that starts in the code reaches the spec as `code-controller` induces it: `spec-controller` places each statement as induced, and
`implement-workflow` writes none.
  <!-- ail sdd.from: Council 2026-12-09, parent R228 -->

```mermaid
flowchart TD
  Ui([A statement induced from the edited code, against the spec's statements])
  Ui -->|E54: it conflicts with a settled statement| council[The Council keeps the edit and approves the new statement, or keeps the settled one and the edit is undone]
  Ui -->|E55: it conflicts only with unsettled statements| newer[The newer induction replaces them, and the replacement is recorded]
  Ui -->|E56: it conflicts with none| placed[spec places it as induced]
```

- E54 (induced): a conflict with a settled statement goes to the Council, which
  keeps the edit and approves the new statement, or keeps the settled statement and the edit is undone.
  <!-- ail id: E54; sdd.from: parent R24 -->
- E158 (directed): the workflow sends no Write that changes a settled statement until
  the Council's answer names that change.
  <!-- ail id: E158; sdd.from: J179 -->
- E55 (induced): the newer induction replaces unsettled statements it
  conflicts with, and the agent records that it did.
  <!-- ail id: E55; sdd.from: parent R27, parent K5 -->
- E56 (induced): a new induced statement is reconciled into the spec as
  induced.
  <!-- ail id: E56; sdd.from: parent R22 -->

### Deprecate

The entry point has `spec-controller` mark the feature deprecated (`sdd.spec.md` E57 to E63); this workflow then keeps the
feature's verdicts.

(induced) `code-controller` gets no Write for the deprecation.
  <!-- ail sdd.from: .agents/spec/implement/README.md -->

```mermaid
flowchart TD
  Dv([Each functional criterion's verdict after the mark, beside its verdict before])
  Dv -->|E64: it is the same| rep[Reported beside the verdict before]
  Dv -->|E65: it changed| fail[A failure of the deprecation, handled as a failed gate]
```

- E64 (induced): after the mark, the implementation controller runs the
  feature's functional criteria, and each verdict is reported beside the verdict it had before.
  <!-- ail id: E64; sdd.from: parent R30 -->
- E65 (induced): a verdict that changed is a failure of the deprecation, handled as a failed gate is
  (E26 to E30).
  <!-- ail id: E65; sdd.from: .agents/spec/implement/README.md -->

### Delete

```mermaid
flowchart TD
  Dl([A feature whose spec the entry point had spec remove])
  Dl -->|E68: code's Write of the deletion| wr[code removes its implementation and tests, with its realization and its verdict record]
```

- E68 (induced): `code-controller`'s Write removes the implementation and the tests, with
  the feature's `realization.md` and its verdict records, in a complete change (parent K9).
  <!-- ail id: E68; sdd.from: parent R35, parent R221, parent R222; sdd.why: the entry point has `spec-controller` remove the spec, `sdd.spec.md` E66 to E70 -->

```mermaid
flowchart TD
  Dp([A part of another feature that depends on the deleted feature])
  Dp -->|E71: an unsettled statement| st[Already revised by the entry point's spec Write; the hand-off lists it as the call gives it]
  Dp -->|E72: its code| cd[Reconciled as an implementation edit, without asking the Council]
  Dp -->|E73: a part of the deleted feature's implementation it uses| kept[Kept, with its tests]
  Dr([A search of the project's specs, code, tests, realization, and verdict records for the deleted feature])
  Dr -->|E74: a reference remains| send[Sent to the controller whose set holds it, and the search repeated]
  Dr -->|E75: none remains| gate[The gate runs over the criteria of the other features the change touched]
```

- E71 (induced): the entry
  point's `spec-controller` Write of the deletion revises the unsettled statements of other features that depended on the
  feature, before this workflow runs (`sdd.spec.md` E151); this workflow revises none, and its hand-off lists each
  statement the entry point revised, as the call gives them.
  <!-- ail id: E71; sdd.from: parent R38, Q261 O425 -->
- E72 (induced): the changed code of another feature is reconciled as an
  implementation edit (E48).
  <!-- ail id: E72; sdd.from: parent R38 -->
- E73 (induced): a part another feature uses goes to `code-controller`'s Write as
  shared, and is kept.
  <!-- ail id: E73; sdd.from: parent R40 -->
- E74 (induced): each remaining reference goes to the controller whose set
  holds it, until none remains. The references are found by `scripts/rules.mjs leftovers`, specified in
  `src/delete/leftovers.spec.md` (parent R194).
  <!-- ail id: E74; sdd.from: parent R36 -->
- E75 (induced): with none left, the loop goes on.
  <!-- ail id: E75; sdd.from: .agents/spec/implement/README.md -->

## Accepted departures

- E155 (directed): SHP-11: `implement-workflow.verdicts.md` stays beside this
  functional spec, not under `references/`, because a verdict record sits beside the spec it records
  (`src/verdicts/record.spec.md` A1), where the scripts find it.
  <!-- ail id: E155; sdd.from: Q5 O5, parent R250 -->
- E159 (directed): SHP-25: the bundled default copies of a shared reference
  (`sdd.controllers`, `sdd.oracle`) stay identical across the skills that ship them, checked by
  `src/references/copies.test.ts`, until plugin-level reference owners replace the copies.
  <!-- ail id: E159; sdd.from: O111, parent R250 -->

## Retired statements

The Council's requests moved to the entry point, `sdd` (the Council 2026-12-09, parent R221, R227), with the edges
that serve them, unchanged in ID: E6, E7, E11, E16, E31, E32, E35 to E53, E57 to E63, E66, E67, E69, E70, E76 to
E90, E98, E99, E116, E117, and E121 to E125 are in `sdd.spec.md`. E11 and E16 left this workflow's part behind as
E129. Their IDs are not reused here. E1 and E2, the verb flowchart, are retired: the entry point reads every request
as prose and routes by no verb but `save` and `resume` (parent R227). Their IDs are not reused.

The skills `spec-controller` and `code-controller` no longer run on their own for the Council (parent R216): their run-on-its-own edges
(`spec-controller.spec.md` E67, E68, E76, `code-controller.spec.md` E51 to E53, E64) are retired there, and their uses are E116 to E120
here (the Council 2026-12-08, Q177 O211).

Edges E13 and E100 to E108 are retired. E13 recorded mapping rows the workflow no longer keeps: `realization.md`
replaces `mapping.md` and the workflow never opens it (parent R189, R190). E100 to E108, the roll-up table, moved to
`code-controller` as `code-controller.spec.md` E68 to E76 (parent R192, which replaced R186), with E100 as E68, E108 as E69, and E101
to E107 as E70 to E76. Their IDs are not reused here.

R63, R66, R83 to R86, R93, R94, R104, R106, R107, R109, R119, R121, R125 to R127, R129 to R132, R134 to R139, R142 to
R147, and R151 to R162 are retired as prose: each now lives in the edges whose legend cites it, or in the paragraph
that keeps its state. Their IDs are not reused. R120 was already retired by the Council's decision O72, and stays
retired. These parts of them moved to no edge:

- R83: "shaped like cyber-truss's" names where the three calls come from; the calls table keeps their shape.
- R86: "because it alone knows how the sets connect" is the reason the workflow routes; E12 and E14 keep the routes.
- R109: "R79" pointed at the spec controller's retired statement; E14 now points at E109 to E112; the roll-up that moved here from `spec-controller.spec.md` E62 to E66 moved on to `code-controller.spec.md` E68 to E76.
- R127: "R124" pointed at the spec controller's retired statement; E26 now points at `spec-controller.spec.md` E32 and E33.
