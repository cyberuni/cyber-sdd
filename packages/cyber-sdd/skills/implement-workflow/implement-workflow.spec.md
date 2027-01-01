---
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.implement: ../../.agents/spec/implement/README.md
  ail.imports.implement-workflow: ./SKILL.md
  ail.imports.read: ../../src/verdicts/read.spec.md
  ail.imports.spec-controller: ../spec-controller/spec-controller.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.architecture: ../../.agents/spec/architecture.md
---

# Implement: the workflow from the spec to the code

(assumed) `implement-workflow` is the workflow from `{spec}` to `{code, agent}`, in cyber-truss's terms. It reads the spec set and owns the implementation set: it routes a change between the two sets'
controllers, `spec`, which holds the spec set, and `code`, which holds the implementation set. It writes neither set
itself, never writes its inputs, and does not judge whether criteria are met. The statements `code-controller` induces from code
reach the spec through `spec-controller`, which places them as derived (parent R228), and each project criterion's verdict goes to
`spec-controller`'s Write as a record of a check (parent R229). It runs the Oracle (parent R230). It is called by name only, by
the entry point `sdd` (parent R221), and never by the Council.
<!-- ail sdd.from: project-spec#{R241, R216, R221..R223, R228..R230}; sdd.decided-by: Council 2026-12-08, Council 2026-12-09 {Q240, O384} -->

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

- **A2** (derived) The entry point, `sdd`, which runs `implement-workflow` by name with an intent and the
  references to criteria, and puts to the Council what `implement-workflow` returns for it.
  <!-- ail sdd.from: implement-workflow -->

A1, the Council running `/develop`, is retired here: the Council reaches the workflow through the entry point (the
Council 2026-12-09, parent R221, R227). It is A1 of `sdd.spec.md`. Its ID is not reused.

## Use cases

- **E162** (derived) when a Write or a Reconcile of the run changed a spec's text, the workflow sends `spec-controller` a Ready call for that spec before it hands off, and sends findings to its Write and then Ready again; a Write that only records verdicts or marks calls for none, and neither does a direct edit of the code (parent K39). When it carries a change up, that Ready comes after the placements and before any `code-controller` call that builds or gates.
  <!-- ail sdd.from: spec-controller#E82; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6}; sdd.why: A Write no longer checks readiness, so the caller says when a draft is complete. -->

### **UC10** — Carry a change of the spec down to the code (A2)

<!-- ail sdd.from: implement-workflow; sdd.serves: project-spec#{R6, R7, R14, R15, R16, R19, R20, R54, R78, R258}, implement#{R100, R101, R102} -->

(derived)

- **Trigger:** the entry point runs `implement-workflow` after a change to the spec set, such as a new feature's spec or an
  edit of its statements.
- **Entry node:** `H` in the two-halves flowchart, then `Mp` in the routing flowchart.
- **Entry points:** `cyber-sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the intent, and the references to the project criteria `spec-controller` returned as added or changed.
- **Success:** `code-controller` wrote the code and tests the criteria need, the gate ran, each project criterion's verdict went to
  `spec-controller`'s Write, the Oracle reviewed every touched feature, and the hand-off went back to the entry point.
- **Extensions:**
  - **UC10.1** (derived) A gate still fails after four revisions of the same failure, or of the same judge finding: it goes back with the failing lines (E30, E154).
    <!-- ail sdd.from: implement-workflow -->
  - **UC10.2** (derived) The spec change is conservative: `code-controller` answers from the existing verdicts, and the code does not change (E9).
    <!-- ail sdd.from: implement-workflow -->

### **UC11** — Carry a change of the code up to the spec (A2)

<!-- ail sdd.from: implement-workflow; sdd.serves: project-spec#{R22, R23, R24, R26, R27} -->

(assumed)

- **Trigger:** the entry point runs `implement-workflow` after someone edited the code directly, or a change began in the code.
- **Entry node:** `De` in the flowchart of a direct edit, else `Ui` in the derived-statements flowchart.
- **Entry points:** `cyber-sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** for a direct edit, the request word for word; else what `code-controller` induced from the changed code, what its check reported, and the code that changed.
- Success (assumed) for a direct edit, the change is complete as parent K39 says, or the report says why not. Otherwise `spec-controller` placed each statement as derived, each question went back for the Council, the spec was ready, and the tests and code were brought in line with it and gated.
  <!-- ail sdd.from: project-spec#R228 -->
- **Extensions:**
  - **UC11.1** (derived) the code change is conservative: no settled statement changes, and only the checks E10 names run.
    <!-- ail sdd.from: implement-workflow -->

### **UC12** — Keep a deprecated feature's verdicts (A2)

<!-- ail sdd.from: implement-workflow; sdd.serves: project-spec#{R30, R73} -->

(derived)

- **Trigger:** the entry point runs `implement-workflow` after `spec-controller` marked a feature deprecated.
- **Entry node:** `Dv` in the deprecation flowchart.
- **Entry points:** `cyber-sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the deprecated feature and its verdict records.
- **Success:** `code-controller` got no Write, and each code criterion's verdict is the one it had before the mark.
- **Extensions:**
  - **UC12.1** (derived) A verdict changed after the mark: it is a failed gate (E65).
    <!-- ail sdd.from: implement-workflow -->

### **UC13** — Remove a deleted feature's implementation (A2)

<!-- ail sdd.from: implement-workflow; sdd.serves: project-spec#{R35, R36, R38, R40} -->

(derived)

- **Trigger:** the entry point runs `implement-workflow` after `spec-controller` removed a feature's spec, or left it marked to be
  removed because the feature's code specs still cite it.
- **Entry node:** `Dl`, `Dp`, and `Dr` in the deletion flowcharts.
- **Entry points:** `cyber-sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the deleted feature, and the parts `code-controller`'s Ask returned as shared.
- **Success:** the feature's implementation and tests are gone, the parts another feature uses are kept, and nothing in
  the project refers to the deleted feature.
- **Extensions:**
  - **UC13.1** (derived) Another feature's unsettled statement or code depends on it: it is revised or
    reconciled without asking the Council (E72); its unsettled statements were revised before the call (E71).
    <!-- ail sdd.from: implement-workflow -->

### **UC9** — Implement criteria, start from code, fix a failing check, or derive tests (A2)

<!-- ail sdd.from: implement-workflow; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q240, O384} -->

(decided)

- Trigger (decided) the entry point runs `implement-workflow` for a request to implement a criterion, to start a feature from
  existing code, to fix a failing check, or to derive tests from a spec.
  <!-- ail sdd.from: project-spec#{R222, R241}; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q240, O384} -->
- **Entry node:** `Im` in the code-route flowchart.
- **Entry points:** `cyber-sdd:implement-workflow`, loaded by name (primary).
- **Inputs:** the criteria, the feature whose code to start from, or the failing check.
- **Success:** the workflow called `code-controller` by name, handed the statements `code-controller` derived, in its own Reconcile or passed in, to `spec-controller`, wrote no
  statement itself, and the entry point has the result, with each purpose or goal derived from code returned for the Council
  before the spec's readiness check.
- **Extensions:**
  - **UC9.1** (derived) The feature starts from existing code: its derived purpose and goals went back for the Council before the spec's readiness check, and once the spec is ready, Write adds the code specs and the realization over that code, and the gate runs (E119, E160, E129).
    <!-- ail sdd.from: project-spec#R238; sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-22 {Q11, O10} -->
  - **UC9.4** (derived) A gate fails: the failure is routed as any failed gate is (E126), the Council's `known-issue` mark goes to the controller that owns the record (E127), and a failure four revisions left stops with the Council (E128).
    <!-- ail sdd.decided-by: Council 2026-12-08 F79 -->

UC1 to UC6 and UC8, the Council's requests, moved to `sdd.spec.md` with their IDs, since the entry point now reads
the Council's requests (the Council 2026-12-09, parent R221, R227). UC7, a verb the workflow did not have, is retired
there. UC9.2 and UC9.3, a request that names nothing and a feature that does not exist, moved with E124 and E125 to
`sdd.spec.md` as UC14.1 and UC14.2. Their IDs are not reused here.

## Decision graph

- **E163** (derived) a statement held for a code spec goes to `code-controller`'s Write before Reconcile and the gate, also when nothing else needs a Write, unless its feature is deprecated.
  <!-- ail sdd.from: project-spec#R336 -->
- **E164** (derived) no change is reported done while the gate lists a held statement that blocks it (`held.spec.md` E9).
  <!-- ail sdd.from: project-spec#R336 -->
- **E165** (decided) where a hand edit of the code departs from a settled architecture concern, the Council is asked, and the code stays until it answers (parent R339). Anything else that the cold reader is sure is wrong or needlessly hand-made in the edited code is fixed once, after the spec is placed, with no question to the Council, and any other finding is only reported. Before a fix, the edit is committed as written first, a test for its behavior is added first when none covers it, and the hand-off names what was changed and why.
  <!-- ail sdd.from: project-spec#R231; sdd.decided-by: Council 2026-12-26 {O318, O319}, Council 2026-12-27 {Q180, O400} -->
- **E166** (decided) when the fix of a quality finding would change the edit's behavior, or its rounds stop without a pass, the files are restored as edited and the hand-off says so.
  <!-- ail sdd.from: project-spec#R231; sdd.decided-by: Council 2026-12-26 O318 -->
- **E182** (derived) a test that the edit changed is committed with it as it is, also when it fails now. When its statement waits, the test waits with it, and the question names the statement and the commit of the edit. An open question stops neither the cold reader nor the checks, the mark, and the commit.
  <!-- ail sdd.from: E168, E170 -->
- **E183** (derived) a statement taken from one that the Council's words change follows it and keeps its own state: the words settle only the statement they are about.
  <!-- ail sdd.from: E176, project-spec#G6 -->

### Running the workflow

```mermaid
flowchart TD
  Cp([A controller replies to a call])
  Rn([The entry point runs implement by name])
  Rn -->|E130: with an intent and references to criteria, or a direct edit of the code| go[It routes the change between the controllers and writes no set itself, or one agent carries the direct edit, and it hands off to the entry point]
  Rq([A return only the Council can answer: a conflict with a settled statement, a question, or a purpose or goal derived from code])
  Rq -->|E129: any of these| back[Returned to the entry point, which asks the Council, and the answer comes back on the next call; implement resolves none itself]
  Cp -->|E138: the reply is what the call returns| oE138[Read by the workflow, which goes on to the next step until the hand-off]
```

- **E130** (assumed) `implement-workflow` is loaded by name by the entry point, never by the Council, with an intent and the references to the criteria it touches, or what `code-controller` induced from code, or with a direct edit of the code. It writes neither set, writes no statement, and never writes its inputs: what it changes in the spec set, `spec` places (parent R228, R229). A direct edit is the exception: one agent carries it here, and writes the statements, the tests, and the fixes itself (parent K38).
  <!-- ail sdd.from: project-spec#{R216, R221, R222, R223}; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E129** (assumed)
  a conflict with a settled statement, a question only the Council can answer, and a purpose or goal derived from code
  go back to the entry point, which puts them to the Council; `implement-workflow` resolves none of them itself and asks the
  Council nothing directly.
  <!-- ail sdd.from: project-spec#{R216, R227} -->
- **E138** (assumed) a controller's reply is what the call returns to the workflow, never the workflow's
  reply to its caller: the workflow reads it and goes on with the next step until the hand-off.
  <!-- ail sdd.from: E130; sdd.decided-by: cyber-sdd#289 F166 -->
- **E181** (derived) for each other feature whose code a hand edit changes, only that edit is compared with the feature's specs, and what follows is carried and committed apart (E20), or filed as an issue when the feature is out of the session (E21). No older commit of that feature is taken up, and no mark says its code was compared.
  <!-- ail sdd.from: E20 -->

### The code route

(decided) The Council's requests to implement criteria, start a feature from its code, fix a failing check, or derive tests
reach this workflow through the entry point.
<!-- ail sdd.from: project-spec#{R221, R227}; sdd.decided-by: Council 2026-12-08 {Q177, O211} -->

```mermaid
flowchart TD
  Im(["A request to implement criteria, start a feature from code, fix a failing check, or derive tests, from the entry point"])
  Im -->|E118: criteria to implement| ic[code Write, then Reconcile, then its gate over the touched project criteria, with the statements Reconcile derived handed to spec]
  Im -->|E119: a feature starts from existing code| fc[It ends with its feature spec, a code spec for each piece, and the realization, its purpose and goals approved by the Council before the spec's readiness check]
  fc -->|E160: the spec is ready| fcw[code Write over the existing code, then its gate, with each criterion the code does not meet reported]
  Im -->|E120: a check fails after the workflow handed off| fx[code Write of the fix, then Reconcile, with its statements sent up through spec, then its gate]
  Im -->|E137: tests to derive from a spec| dt[code's Write asks for the tests, as its Derive tests part says, then the gate]
  Im -->|E126: a gate fails| gf[The failure is routed as any failed gate is, to spec, the Council, or code, and revised while fewer than four revisions have left it]
  Im -->|E127: the Council marks a failing criterion known-issue, with its reason| km[The mark goes to the controller that owns the verdict record, and the criterion passes the gate]
  Im -->|E128: four revisions left the same failure| st[Revising stops, and the Council gets the failure with the failing lines]
  Im -->|E139: a failing check traces to code contradicting a settled statement| oE139[Evidence sought for which side is wrong, the code by default]
  Im -->|E184: files were built along| ba[The Write removes what the spec does not hold, then Reconcile covers them]
```

- **E118** (decided)
  a request to implement criteria, a project criterion the Council names included, runs this workflow: `code-controller` Write for them, Reconcile of the changed code, then its gate over the touched project criteria,
  with the verdicts carried up as the loop's step 5 does. The workflow hands the statements Reconcile derived to
  `spec-controller` for placement and writes none itself.
  <!-- ail sdd.from: project-spec#{R216, R70, R227}; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q219, O321} -->
- **E119** (decided) a feature that starts from existing code ends with its feature spec, a code spec for each piece of that code, and the realization that links them. The purpose and goals derived from the code went to the Council for approval before the spec's readiness check, through the entry point (E129).
  <!-- ail sdd.from: project-spec#{R227, R238}; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-11-29, Council 2026-12-09 {Q219, O321, Q230, O354}, Council 2026-12-22 {Q11, O10} -->
- **E160** (derived) on a start from existing code, the workflow sends the statements the entry point passes it to `spec-controller`, returns the purpose and goals for the Council, gets the spec ready, then sends `code-controller` a Write with the references to its criteria, saying the code exists, then the gate. It calls no Reconcile, which the entry point ran, and a criterion the code does not meet is reported to the Council, not fixed.
  <!-- ail sdd.from: implement-workflow, project-spec#R238, E119; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E120** (decided) a failure found after handoff, such as a failing CI check, is fixed through SDD: `code-controller` Write of the
  fix, Reconcile induces its statements and returns them for `spec-controller`, then the gate runs.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-11-29 -->
- **E139** (decided) when a failing check traces to code that contradicts a settled
  statement, the workflow looks for evidence of which side is wrong: the Council's words, linked issues or pull
  requests, the feature's purpose and goals, tests changed along with the code, and other statements. The code is
  wrong by default. A commit, whatever its message, is not by itself evidence against a settled statement. The report
  names the evidence checked and gives its verdict with confidence. Only evidence that shows the settled statement
  wrong sends the failure to the caller for the Council.
  <!-- ail sdd.decided-by: Council 2026-12-11 {Q257, O414} -->
- **E137** (decided) a request to derive tests from a spec reaches this workflow, whose
  sets `{code, agent}` each carry their own tests (parent R241); it sends
  `code-controller` a Write that asks for the tests of the referenced criteria, which `code-controller` writes as its Derive tests part says
  (`code-controller.spec.md` E116 to E118), and then runs the gate. A criterion `code-controller` returns as unable to become a test goes to
  `spec-controller`'s Write. The workflow writes no test itself.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q222, O335, Q240, O384} -->
- **E126** (derived) a gate that fails in this route is handled as any failed gate is: by its evidence, to `spec-controller`, the Council, or `code-controller`, and revised again while fewer than four revisions have left it.
  <!-- ail sdd.from: E26..E29; sdd.decided-by: Council 2026-12-08 F79, cyber-sdd#314 {Q32, O44} -->
- **E127** (derived) the Council's `known-issue` mark of a criterion that fails in this route, with its reason, goes to the controller that owns the verdict record, which writes it; the criterion passes the
  gate, and no agent marks one itself.
  <!-- ail sdd.from: E96, project-spec#R183; sdd.decided-by: Council 2026-12-08 F79 -->
- **E128** (derived) after four revisions leave the same failure in this route, revising stops, and the Council gets the failure with the failing lines.
  <!-- ail sdd.from: E30; sdd.decided-by: Council 2026-12-08 F79, cyber-sdd#314 {Q32, O44} -->
- **E184** (derived) code named as `Built along:` goes with `code-controller`'s Write, which removes what no spec statement holds, and those files are reconciled.
  <!-- ail from: project-spec#R232 -->

### Calls

```mermaid
flowchart TD
  Cl([The workflow calls a controller])
  Cl -->|E3: an Ask sends an intent| oE3[Returns what it implies for the set, and whether the set already holds it]
  Cl -->|E4: a Write sends intent and criteria references| oE4[Returns what was written]
  Cl -->|E5: a Reconcile sends a change that landed| oE5[Returns what was kept, changed, and added]
  Cl -->|E115: any call| oE115[Goes to the skill the setting cyber-sdd.controllers names, loaded by that name]
  Cl -->|E150: the harness can spawn a subagent or not| oE150[Called on a subagent or in this session, and the reply returns as data]
  Cl -->|E157: a brief is made| oE157[The call text alone, mode word and colon first]
  Cl -->|E185: a controller name is not installed| ni[No controller is called, and the name is returned]
```

- **E3** (decided) an Ask sends an intent and returns what it implies for the set, and whether the set already holds it.
  <!-- ail sdd.from: project-spec#R70; sdd.decided-by: Council {Q62, O45} -->
- **E4** (decided) a Write sends the intent and references to the criteria above, and returns
  what was written. A Write may also carry a project criterion's verdict as `code-controller` returned it, which `spec-controller` records (E111).
  <!-- ail sdd.from: project-spec#R70; sdd.decided-by: Council {Q62, O45} -->
- **E5** (decided) a Reconcile sends a change that landed, and returns what was kept, changed, and
  added.
  <!-- ail sdd.from: project-spec#R70; sdd.decided-by: Council {Q62, O45} -->

(derived) A call carries intent and references to criteria, never the criteria's text; within one session, a call is loading
the controller's skill, or briefing a subagent, with that shape; the call's text starts
with its shape and a colon, `Ask:`, `Write:`, or `Reconcile:`. A return may carry
statement text, as E15 routes it.
<!-- ail sdd.from: project-spec#R70; sdd.decided-by: Council {Q62, O45} -->

- **E115** (decided) the controller each call goes to is the skill the setting `cyber-sdd.controllers` names, `cyber-sdd:spec-controller` and `cyber-sdd:code-controller` by default, loaded by that name with the Skill tool; a subagent that does a controller's work loads it by the same name, and no call is made to a controller the setting does not name.
  <!-- ail sdd.from: project-spec#{R213, R70}; sdd.decided-by: Council 2026-12-04 O181 -->
- **E150** (decided) the workflow calls each controller on a subagent
  where the harness can spawn one, briefed with the call's intent and references, and in this session otherwise; either
  way the controller's reply returns as data and never ends the workflow's run.
  <!-- ail sdd.from: project-spec#R243; sdd.decided-by: Council 2026-12-11 {Q258, O419} -->
- **E157** (decided) a controller call's brief is the call's text alone, as a block
  whose contents (without the fence) the subagent passes verbatim as the controller's args, mode word and colon
  first, so the controller can tell the call's shape.
  <!-- ail sdd.decided-by: Council 2026-12-15 J174 -->
- **E185** (derived) when `cyber-sdd.controllers` names a skill that is not installed, neither controller is called, no verdict is recorded, and the name is returned.
  <!-- ail from: project-spec#R260 -->

### The two halves

(decided) A change runs two ways in parallel: down from intent through use cases and criteria, and through the implementation,
which is then derived again. The two meet and are reconciled into one consistent state.
  <!-- ail -->

```mermaid
flowchart TD
  H([A change one half made, after its Reconcile])
  H -->|E8: it is not conservative| other[Handed off to the other half]
  H -->|E9: a conservative change of the spec| sp[code is asked for the project criteria's verdicts again and answers from the existing verdicts, the code does not change, and nothing is routed down]
  H -->|E10: a conservative change of the code| cd[No settled statement changes, and only the implementation gate runs, or for a direct edit the checks of K39]
  H -->|E162: the run changed a spec's text, other than for a direct edit| rdy[Ready is sent for that spec before the hand-off]
  H -->|E163: a statement is held for a code spec| hw[Sent to code Write before Reconcile and the gate]
  H -->|E164: the gate lists a held statement| hb[Not done, back to the Write]
  H -->|E165: the cold reader finds fault with a hand edit| qf[Asked when it departs from a settled architecture concern; else fixed once when the reader is sure, and named in the report]
  H -->|E166: the fix would change behavior, or its rounds stop| qr[Edit restored and reported]
```

- **E8** (approved) a command of one half that is not conservative (parent K11) hands off to the other.
  <!-- ail -->
- **E9** (approved) a conservative spec change is not handed off: the
  project criteria's verdicts are asked of `code-controller` again, which answers from the existing verdicts, and the
  implementation does not change.
  <!-- ail sdd.from: project-spec#R20 -->
- **E10** (approved) a conservative code change is not handed off: no settled statement changes, and only the implementation gate runs, or for a direct edit the checks of parent K39.
  <!-- ail sdd.from: project-spec#R26; sdd.decided-by: Council 2026-12-27 {Q180, O400} -->

### Routing a controller's return

```mermaid
flowchart TD
  Rt([What a controller returns to the workflow])
  Rt -->|E129: a conflict with a settled statement, or a purpose or goal code derived| back[Back to the entry point, for the Council]
  Rt -->|E12: references to criteria spec added or changed| down[To code's Write, followed through by this workflow down to the test runner]
  Rt -->|E14: verdicts from code's gate, one per project criterion| up[Carried up as returned, never rolled up by the workflow]
  Rt -->|E15: statements code derived from a change other than a direct edit| rec[To spec, as the intent of a Reconcile]
```

- **E12** (decided) the references to criteria
  `spec-controller` returns go down to `code-controller` in a Write, and a change that adds or changes criteria is followed through by
  the workflow already running it, down to the test runner; no other workflow is notified.
  <!-- ail sdd.from: project-spec#R65; sdd.decided-by: Council 2026-11-30 {P26, Q77}, Council P31 -->
- **E14** (decided) the verdicts `code-controller` returns, one per
  project criterion, go up as returned, as the Project criteria's verdicts section below says (E109 to E112).
  <!-- ail sdd.from: project-spec#R192; sdd.decided-by: Council 2026-12-03 {Q137, O136}, Council 2026-11-30 {P26, Q77} -->
- **E15** (derived) the statements `code-controller` induces from a change other than a direct edit (parent K38) travel back in its Reconcile return to its caller, and the workflow sends them, from its own Reconcile or passed in by the entry point, to `spec-controller` as the intent of a Reconcile.
  <!-- ail sdd.from: implement; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->

(decided) The workflow decides no criterion's verdict; the test runner does.
<!-- ail sdd.from: project-spec#R65; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->

### Routing a change to the criteria it reaches

```mermaid
flowchart TD
  Mp([A changed criterion])
  Mp -->|E17: a project criterion| fs[Forwarded to code by its key, such as feature-a#R1, which reads the realization and selects the tests involved]
  Mp -->|E18: a code criterion| dc[It reaches the project criteria that cite it by serves:, read from the mapping view generated by script]
  Mp -->|E113: the change, other than a direct edit, began in the code| ri[code is asked which project criteria it touches, by the reverse index of the realizations]
  Mp -->|E19: a project criterion with no collaboration graph in the realization| un[Untraced: code returns it unevaluated, and the hand-off lists it as untraced]
  Mp -->|E180: asked of a code spec itself| cw[Sent to code Write; spec writes no code spec]
```

- **E17** (decided) a change to a project criterion goes
  to `code-controller` as its key, such as `feature-a#R1`, and `code-controller` reads the realization to find the pieces and tests
  it reaches; the workflow never opens `realization.md` (parent R189).
  <!-- ail sdd.from: project-spec#{R192, R195}; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->
- **E18** (decided) a change to a code criterion reaches the
  project criteria whose intent it serves, by the `serves:` citations in the code specs, through the mapping view
  generated from them by script.
  <!-- ail sdd.from: project-spec#R191; sdd.decided-by: Council 2026-12-03 Q138 -->
- **E19** (decided) a project criterion with no
  collaboration graph in the realization is untraced: `code-controller` returns it `unevaluated`, and the hand-off lists it as
  untraced.
  <!-- ail sdd.from: project-spec#{R112, R190}; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->
- **E113** (decided) when a change, other than a direct edit (parent K38), began in the code, the workflow asks `code-controller` which project criteria it touches, by the reverse index of the realizations, and then asks for their verdicts; the workflow reads no realization itself.
  <!-- ail sdd.from: project-spec#R192; sdd.decided-by: Council 2026-12-03 {Q137, O136}, Council 2026-12-27 {Q180, O400} -->
- **E180** (derived) a change asked of a code spec is a Write to `code-controller`, never to `spec-controller`, which writes no code spec (`spec-controller.spec.md` E13).
  <!-- ail sdd.from: spec-controller#E13 -->

(decided) The workflow decides no split itself.
<!-- ail sdd.decided-by: Council 2026-11-30 {P33, P28} -->

### Fan-out

```mermaid
flowchart TD
  Fo([A feature whose spec the statements of a derived change of intent touch])
  Fo -->|E20: it lives in the current repository, and the Council has not put it out of the session's scope| carry[Carried as its own change through the same loop]
  Fo -->|E21: it lives outside the current repository, or the Council put it out of the session's scope| issue[Recorded as an issue in the project tracker, with the intent and references to its criteria, and listed in the hand-off]
```

- **E20** (decided) every feature whose spec the derived statements touch is reconciled, not only the one
  the change started from, each as its own change, when it lives in the current repository and the Council has not
  put it out of the session's scope.
  <!-- ail sdd.decided-by: Council 2026-12-01 {F27, Q104}, Council 2026-11-30 {Q75, Q77} -->
- **E21** (decided) the
  workflow cannot carry a feature that lives outside the current repository, or that the Council put out of the
  session's scope; it is recorded as an issue in the project tracker, carrying the intent and references to its
  criteria, standing in for cyber-truss's routed job until cynapse can carry it.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q104, Council 2026-11-30 {Q75, Q77} -->

### The Oracle's review

(decided) After the verdicts are carried up, the Oracle reviews every feature the change touched, across sets. It yields
findings, not verdicts, and writes no verdict.
<!-- ail sdd.from: project-spec#{R116, R65}; sdd.decided-by: Council 2026-11-30 P27 -->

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
  Or -->|E151: a finding on what the change added or changed| oE151[Within the change, goes back as reconcile work]
```

- **E22** (decided) a finding is routed back as reconcile work, except a thin collaboration (E109).
  <!-- ail sdd.decided-by: Council 2026-11-30 P27 -->
- **E23** (decided) a finding that involves a settled statement goes to the Council.
  <!-- ail sdd.from: project-spec#R53; sdd.decided-by: Council 2026-11-30 P27 -->
- **E24** (derived) a
  failure against the purpose that was already there before the change, a judge's fault on it included, is reported
  apart and does not block the gate.
  <!-- ail sdd.from: project-spec#R13, implement#R102; sdd.decided-by: Council 2026-12-16 {Q52, J239} -->
- **E25** (approved) the change is charged only with the failures it caused.
  <!-- ail sdd.from: project-spec#{R13, R105} -->
- **E152** (derived) the Oracle is always a cold reader that did not write the work it reviews: a fresh subagent, never the session that wrote it.
  <!-- ail sdd.from: project-spec#{R248, R105, R230}; sdd.decided-by: Council 2026-12-13 P4; sdd.why: "Oracle is always cold" -->
- **E151** (assumed) a finding on what the change itself added or changed is within the change and goes back as reconcile work, even when an older feature shows the same gap, which is reported apart (E24) and goes to the caller for the Council when it involves a settled statement (Q52, J240); a fix the repository's own `cyber-sdd.oracle` rules ask for is not widening under the Scope check.
  <!-- ail sdd.from: E22, E25; sdd.decided-by: cyber-sdd#289 F211 -->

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

- **E91** (decided) a criterion that holds, is known-failing, is a
  known issue the Council accepted, or is declined by the Council passes the gate.
  <!-- ail sdd.from: project-spec#{K9, R173, R177}; sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-14 {Q19, O50} -->
- **E92** (decided) a `flaky` criterion, whose check gives different
  results on an unchanged state, does not pass the gate.
  <!-- ail sdd.from: project-spec#R172; sdd.decided-by: Council 2026-12-01 Q92 -->
- **E93** (derived) a criterion of any other verdict does not pass the gate.
  <!-- ail sdd.from: project-spec#K9 -->
- **E153** (derived) the gate also reads the judge's verdict on each changed piece, which `code-controller` decides and records (`code-controller.spec.md` E123 to E129): a piece the judge finds fault with is `strained` and the gate does not pass, as for a criterion, and one whose faults were all there at the change's base is `known-failing` and passes it (`code-controller.spec.md` E164). The workflow grades no piece itself.
  <!-- ail sdd.from: project-spec#{R65, R112, R246, R253} -->

(decided) A project criterion's verdict at its gate is the verdict `code-controller` returns for it (E14): the worst verdict over its realization, in this order
from worst: `strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds`. `code-controller` decides it (`code-controller.spec.md` E68 to
E76); the workflow only reads whether it passes.
<!-- ail sdd.from: project-spec#{R174, R192}; sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-14 {D12, O82} -->

### Project criteria's verdicts

(decided) The workflow rolls nothing up. It forwards a reference such as `feature-a#R1, R2?` to `code-controller`, which reads the
realization itself, selects the tests involved by script, and returns one verdict per project criterion, with the edge
and test verdicts as evidence. The
roll-up rules, the worst verdict over a project criterion's realization in the order of parent R174 and R181, are
`code-controller`'s (`code-controller.spec.md` E68 to E76), and the workflow never opens `realization.md` (parent R189). It takes
each verdict exactly as `code-controller` returned it, and runs no test.
<!-- ail sdd.from: project-spec#R192; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->

```mermaid
flowchart TD
  Th([The Oracle's finding on a collaboration's coverage])
  Th -->|E109: the collaboration is thin| mk[Sent to spec as a Write, which records the coverage mark as a row in verdicts.md, cached by the hashes of its inputs]
  Th -->|E110: a revised collaboration is no longer found thin| cl[Sent to spec as a Write, which removes the mark's row, and code answers from the verdicts again]
  Ak([The workflow asks code for project criteria's verdicts])
  Ak -->|E114: verdicts.md holds a mark row that is not stale| fw[The mark goes with the Ask, such as feature-a#R1, R2? thin: R1, and code returns that project criterion unevaluated]
  Ru([A project criterion's verdict, as code returned it])
  Ru -->|E111: every touched project criterion| wr[Sent to spec as a Write, which records one row in verdicts.md naming the edge and test verdicts it rests on]
  Ru -->|E112: whether it passes the gate| sc[Decided by scripts/rules.mjs gate, never worked out from the text]
```

- **E109** (decided) when the Oracle, once per collaboration (parent R189), finds a collaboration thin, unable to carry out its project criterion, the workflow sends the finding to `spec-controller` as a Write, and `spec-controller` records it as the coverage mark, a row in the spec's `verdicts.md` (`spec-controller.spec.md` E79), cached by the hashes of its inputs (parent R191, R196). The workflow writes no mark and the Oracle writes no verdict.
  <!-- ail sdd.from: project-spec#{R208, R212, R116}; sdd.decided-by: Council 2026-12-03 {Q155, O171}, Council 2026-12-04 {Q160, O178}, Council 2026-12-01 {Q118, O99} -->
- **E110** (decided) the mark clears
  when the collaboration is revised and the Oracle no longer finds it thin: the workflow sends that to `spec-controller` as a
  Write, which removes the mark's row (`spec-controller.spec.md` E79).
  <!-- ail sdd.from: project-spec#{R208, R212}; sdd.decided-by: Council 2026-12-03 {Q155, O171}, Council 2026-12-04 {Q160, O178} -->
- **E114** (decided) when the workflow asks `code-controller` for project criteria's verdicts, it reads the mark rows of the spec's `verdicts.md`, drops each row that `scripts/rules.mjs stale --file <verdicts.md> --marks` reports as stale (the hashes of the spec and the realization its row records, so the workflow never opens the realization), and sends the rest with the Ask, such as `feature-a#R1, R2? thin: R1`. `code-controller` returns a thin criterion `unevaluated` (`code-controller.spec.md` E69). The workflow never opens `realization.md`, and sends nothing to `code-controller` but the Ask.
  <!-- ail sdd.from: project-spec#{R212, R189, R192}, read#{E1..E3}; sdd.decided-by: Council 2026-12-04 {Q160, O178}, Council 2026-12-14 J139 -->
- **E111** (decided) the workflow sends each project criterion's verdict, as `code-controller` returned it, to `spec-controller` as a Write, and `spec-controller` records it in the spec's `verdicts.md` (`spec-controller.spec.md` E77), naming the edge and test verdicts it rests on.
  <!-- ail sdd.from: project-spec#{R192, R183}; sdd.decided-by: Council 2026-12-01 {Q119, O102} -->
- **E112** (decided) whether a verdict passes the gate is decided
  by `scripts/rules.mjs gate`; the workflow never works it out itself.
  <!-- ail sdd.from: project-spec#{R184, R192}; sdd.decided-by: Council 2026-12-01 P36 -->

### Known issues

```mermaid
flowchart TD
  Ki([A criterion that failed at a gate])
  Ki -->|E96: the Council marks it known-issue, with its reason| ki[The workflow sends the mark and the reason to the controller that owns the verdict record, it passes the gate, and the change goes on without it]
  Ki -->|E97: the Council has not marked it| gf[No agent marks it, and it is a failed gate]
```

- **E96** (decided) only the Council marks a failing criterion
  `known-issue`, with its reason, to keep a change focused on one part of a feature; the workflow is where the mark is
  taken, and it sends the mark and the reason to the controller that owns the verdict record (`code-controller` for a
  code row, `spec-controller` for a project row), which writes it (parent R183); the workflow writes no record itself, and
  the criterion then passes the gate.
  <!-- ail sdd.from: project-spec#R173; sdd.decided-by: Council 2026-12-01 Q98 -->
- **E97** (decided) without the Council's mark, no agent marks a criterion
  `known-issue`, and its failure is handled as a failed gate (E26 to E30).
  <!-- ail sdd.from: project-spec#R173; sdd.decided-by: Council 2026-12-01 Q98 -->

### Failed gate

```mermaid
flowchart TD
  Gf([A failed gate, by what its evidence points at])
  Gf -->|E26: an unsettled statement was wrong, not the code| spec[To spec's Write, with that evidence]
  Gf -->|E27: the fix needs a settled statement changed| council[To the Council]
  Gf -->|E28: otherwise| impl[To code's Write]
  Rv([The same failure, by criterion ID and failing check, after a revision ran again])
  Rv -->|E29: fewer than four revisions have left it| again[Revised again]
  Rv -->|E30: four revisions left it| stop[Revising stops, and the Council gets the failure with the failing lines]
  Rj([A judge finding on a piece, by the piece's spec and the finding's check ID])
  Rj -->|E154: counted as a failure is| Rv
  Cg([A request that carries on a failing gate or a judge finding])
  Cg -->|E156: before any Write| count[It follows the failed-gate steps and counts the revisions already in the history]
  count --> Rv
  count --> Rj
  Rv -->|E161: two revisions left it, and no rethink is committed| rt[The third is refused until the assumption the fixes shared is tested, and it and what the test showed are committed]
```

- **E26** (derived)
  when the evidence shows an unsettled statement was wrong, the failure goes to the spec controller with that
  evidence.
  <!-- ail sdd.from: project-spec#R54, spec-controller#{E32, E33} -->
- **E27** (derived) a fix that needs a settled statement changed goes to the
  Council.
  <!-- ail sdd.from: project-spec#{R54, UC1.4} -->
- **E28** (derived) otherwise the failure goes to the implementation controller.
  <!-- ail sdd.from: project-spec#R54 -->
- **E29** (derived) the workflow counts the revisions of each failure, by criterion ID and failing check, and revises again while fewer than four have left it. Each revision is committed with the criterion ID, the failing check, and its number in the message, so a later session counts the revisions already made from the history.
  <!-- ail sdd.from: project-spec#{R78, UC1.7}; sdd.decided-by: Council 2026-12-02 {Q130, O120}, cyber-sdd#314 {Q32, O44} -->
- **E30** (derived) after four revisions that leave the same failure, it stops revising, runs the failing check once more, and sends the Council its failing lines and what the rethink found (E161). It goes on only on the word the Council gives after it was told of this stop: an approval given before, such as one in the request, does not count.
  <!-- ail sdd.from: project-spec#{R78, R275}; sdd.decided-by: cyber-sdd#314 {Q32, O44} -->
- **E154** (derived) a judge finding is revised by `code-controller`'s remediation rules (`code-controller.spec.md` E128) and counted as a failure is, with the piece's spec file as the criterion and the finding's check ID as the check, by `rules.mjs revisions --kind judge`: after four failed rounds on the same finding it stops revising and sends the Council the finding with the failing lines.
  <!-- ail sdd.from: project-spec#{R258, R251}; sdd.decided-by: Council 2026-12-13 {Q12, O25, J32}, cyber-sdd#314 {Q32, O44} -->
- **E156** (decided) a request that carries on a failing gate or a judge finding is
  not a new change: the workflow follows the failed-gate steps and runs `rules.mjs revisions` for that failure before
  any Write, so the revisions already in the history count (E29, E154).
  <!-- ail sdd.from: project-spec#{R54, R78, R258, R275}; sdd.decided-by: Council 2026-12-15 {O98, J163, J171} -->
- **E161** (decided) after two revisions leave the same failure, the workflow writes down in one sentence the assumption they shared, tests it with an observation that would come out differently if it were false, and commits both as a rethink before a third revision; when the assumption was wrong, the third takes another approach. `rules.mjs revisions` fails until that commit is there (`revisions.spec.md` E6).
  <!-- ail sdd.from: project-spec#R308; sdd.decided-by: cyber-sdd#314 {Q32, O44} -->

### Hand-off

```mermaid
flowchart TD
  Ho([The workflow hands off a change])
  Ho -->|E33: a change carried up from code, not a direct edit| oE33[Lists each statement gained or changed, with its state and commit]
  Ho -->|E34: statements revised during the run| oE34[Listed with what led to each]
  Ho -->|E94: known issues| oE94[Listed with the reason, as passing the gate]
  Ho -->|E95: flaky criteria| oE95[Named as not passing the gate, never as holding]
```

(derived) Every run hands the entry point, for the Council, the purpose, the goals, what the result does, and each criterion's verdict. A run that adds to it adds what E33, E34, E94, or E95 gives.
<!-- ail sdd.from: project-spec#{G6, R16, R23, R227}; sdd.why: the hand-off goes through the entry point, which adds the Council's placed words, `sdd.spec.md` E31 and E32 -->

- **E33** (derived) the result of a change, other than a direct edit (parent K38), carried up from code lists each statement the spec gained or changed because of the code, with its state and the commit it came from, or says the change is not committed.
  <!-- ail sdd.from: project-spec#R23; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E34** (derived) the hand-off lists
  every statement revised during the run, with what led to it, such as a failed verdict, a Reconcile, or a finding.
  <!-- ail sdd.from: project-spec#R54; sdd.decided-by: Council 2026-12-16 {Q52, J238} -->
- **E94** (derived) the hand-off lists each known issue with the
  Council's reason, as passing the gate.
  <!-- ail sdd.from: project-spec#{R173, G6} -->
- **E95** (derived) the hand-off names each flaky criterion as not
  passing the gate, never as holding.
  <!-- ail sdd.from: project-spec#{R172, G6} -->

### Derived statements

(decided) A change that starts in the code, other than a direct edit (parent K38), reaches the spec as `code-controller` induces it: `spec-controller` places each statement as derived, and `implement-workflow` writes none.
<!-- ail sdd.from: project-spec#R228; sdd.decided-by: Council 2026-12-09, Council 2026-12-27 {Q180, O400} -->

```mermaid
flowchart TD
  Cw([The workflow is about to send a Write])
  Ui([A statement derived from the edited code, against the spec's statements])
  Ui -->|E54: it conflicts with a settled statement| council[The Council keeps the edit and approves the new statement, or keeps the settled one and the edit is undone]
  Ui -->|E55: it conflicts only with unsettled statements| newer[The newer induction replaces them, and the replacement is recorded]
  Ui -->|E56: it conflicts with none| placed[It is placed in the spec as derived]
  Cw -->|E158: it changes a settled statement| oE158[Not sent until the Council answer names that change]
```

- **E54** (derived) a conflict with a settled statement goes to the Council, which
  keeps the edit and approves the new statement, or keeps the settled statement and the edit is undone.
  <!-- ail sdd.from: project-spec#R24 -->
- **E158** (decided) the workflow sends no Write that changes a settled statement until
  the Council's answer names that change.
  <!-- ail sdd.decided-by: Council 2026-12-15 J179 -->
- **E55** (derived) the newer induction replaces the derived, borrowed (its source checked), and assumed statements it conflicts with, and a tentative one only as parent R340 says; the agent records each.
  <!-- ail sdd.from: project-spec#{R27, K5}; sdd.decided-by: Council 2026-12-26 {Q127, O292, Q128, D7, O301} -->
- **E56** (derived) a new derived statement is placed in the spec as derived, by `spec-controller`, or for a direct edit by the agent that carries it (parent K38).
  <!-- ail sdd.from: project-spec#R22 -->

### A direct edit of the code

One agent carries a direct edit of the code (parent K38) by one page of the skill, `references/hand-edit.md`.

```mermaid
flowchart TD
  De([A direct edit of the code, from the entry point])
  De -->|E167: at once| one[One agent carries it to the end, and calls no controller]
  De -->|E168: what the edit is| fd[Every change of the code the spec does not say yet, the older ones too, committed as it is]
  De -->|E169: it crashes the code, or breaks the build or a check that is not a test| sp[Said, and stopped]
  De -->|E170: it contradicts a settled statement, or a purpose or a goal| wt[One question, about the highest; the statement, what rests on it, its test, and that code stay as they are]
  De -->|E171: it contradicts a tentative statement| tn[Changed when only the new behavior has a goal or a use case behind it, else asked]
  De -->|E172: it contradicts any other statement| ot[It says what the code does now, as derived, once each settled statement it rests on is read and still holds]
  De -->|E173: it brings a behavior that no statement gives| nw[One derived statement; the Council is asked who needs it when no goal or use case does]
  De -->|E174: a statement was written or changed| ts[A test holds it, and fails when the behavior is taken out]
  De -->|E175: the statements and tests are written| cr[One cold reader looks once; what it is sure of is fixed, and it is asked only whether that is gone]
  De -->|E176: the Council answers a question it asked| an[Carried by one agent in the same way: the statement follows the answer, or the edit or the behavior is taken out]
  De -->|E177: the work is done| ck[Statements written by the script, its checks and the tests pass, and all is committed]
  De -->|E178: it reports| rp[What it wrote, asked, and fixed, that no verdict was written, and whether the change is complete]
  De -->|E181: it also changes the code of another feature| ofe[That feature is compared with this edit alone; its older commits wait until it is edited itself]
  De -->|E182: the edit changed a test too| et[Committed as it is, also when it fails, and it waits with its statement]
  an -->|E183: another statement is taken from the one the Council's words change| ks[It follows, and keeps its own state]
```

- **E167** (derived) a direct edit of the code is carried by one agent, in the session that loaded the workflow, by the page for it, `references/hand-edit.md`, with no call to a controller.
  <!-- ail sdd.from: project-spec#K38 -->
- **E168** (derived) the edit is every change of the feature's code that the spec does not say yet, older ones too, however many, and in each file the Council names, a test too, and what is not committed is committed first, as it is. `scripts/rules.mjs edits` lists those commits since the code was last compared, leaves out those that cannot change what the code does, and gives the specs to compare them with (`src/implement/edits.spec.md`). The report names each one listed.
  <!-- ail sdd.from: project-spec#{K39, UC3}; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E169** (derived) an edit that makes the code crash, or breaks the build or a check that is not a test, stops the work, and the report says so. A test that it breaks and no statement explains follows the edit, and the report says so.
  <!-- ail sdd.from: project-spec#K38, architecture#R7 -->
- **E170** (derived) an edit that contradicts a settled statement, or a purpose or a goal in any state, is asked about in one question, about the highest one it contradicts. That statement, what is taken from it, its test, and that code stay as they are until the answer, and the rest goes on.
  <!-- ail sdd.from: project-spec#{K38, R339, R341} -->
- **E171** (derived) a tentative statement that the edit contradicts is changed when a goal or a use case supports the new behavior and not the old, and else waits as a settled one does.
  <!-- ail sdd.from: project-spec#{R340, R342} -->
- **E172** (derived) any other statement that the edit contradicts says what the code does now, as derived, once each settled statement it rests on was read and still holds. When one of those no longer holds, that one is contradicted, and this one waits with it.
  <!-- ail sdd.from: project-spec#{R341, K38} -->
- **E173** (derived) each new behavior gets one derived statement, which names the code and the goal and use case it serves. When no goal or use case has words that ask for it, though one shows it, it is added all the same, and the Council is asked who needs it.
  <!-- ail sdd.from: project-spec#R338, spec-controller#E172 -->
- **E174** (derived) each statement the agent wrote or changed has a test that fails when the behavior is taken out.
  <!-- ail sdd.from: project-spec#K38 -->
- **E175** (derived) one cold reader, a subagent that wrote none of it, looks once at the edit and at what was written for it, and reads in full each spec the edit is compared with. What it finds is fixed as E165 says, and then only whether that is gone is asked. When no subagent can be started, the report says so, and that the change is not complete.
  <!-- ail sdd.from: project-spec#K39 -->
- **E176** (derived) the Council's answer to a question the edit left is carried in the same way. The statement takes the words when they keep the edit. When they undo it, the code goes back and the statement stays, and when nobody needs a behavior, its statement, its test, and the behavior go.
  <!-- ail sdd.from: project-spec#K38, architecture#R13, spec-controller#E173 -->
- **E177** (derived) every statement is written by SDD's script, and before the report its checks of the specs and the project's tests pass, and the work is committed, with the mark of how far the code was compared, so the same commits do not come back.
  <!-- ail sdd.from: project-spec#{K38, K39}; sdd.decided-by: Council 2026-12-27 Q194 -->
- **E178** (derived) the report gives each statement written or changed, each question with a recommendation, and what was fixed. It says that no verdict was written and, when the change is not complete, says so and why. It names apart each behavior that an older commit brought and no statement gave, with that commit, and strongly suggests that the Council settle it or correct it. It names each other feature that was looked at for this edit alone.
  <!-- ail sdd.from: project-spec#K39; sdd.decided-by: Council 2026-12-27 Q194 -->

### Deprecate

The entry point has `spec-controller` mark the feature deprecated (`sdd.spec.md` E57 to E63); this workflow then keeps the
feature's verdicts.

(derived) `code-controller` gets no Write for the deprecation.
<!-- ail sdd.from: implement -->

```mermaid
flowchart TD
  Dv([Each code criterion's verdict after the mark, beside its verdict before])
  Dv -->|E64: it is the same| rep[Reported beside the verdict before]
  Dv -->|E65: it changed| fail[A failure of the deprecation, handled as a failed gate]
```

- **E64** (derived) after the mark, the implementation controller runs the
  feature's code criteria, and each verdict is reported beside the verdict it had before.
  <!-- ail sdd.from: project-spec#R30 -->
- **E65** (derived) a verdict that changed is a failure of the deprecation, handled as a failed gate is
  (E26 to E30).
  <!-- ail sdd.from: implement -->

### Delete

```mermaid
flowchart TD
  Dl([A feature whose spec the entry point had spec remove])
  Dl -->|E68: code's Write of the deletion| wr[code removes its implementation and tests, with its realization and its verdict record]
```

- **E68** (derived) `code-controller`'s Write removes the implementation and the tests, with
  the feature's `realization.md` and its verdict records, in a complete change (parent K9).
  <!-- ail sdd.from: project-spec#{R35, R221, R222}; sdd.why: the entry point has `spec-controller` remove the spec, `sdd.spec.md` E66 to E70 -->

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

- **E71** (derived) the entry
  point's `spec-controller` Write of the deletion revises the unsettled statements of other features that depended on the
  feature, before this workflow runs (`sdd.spec.md` E151); this workflow revises none, and its hand-off lists each
  statement the entry point revised, as the call gives them.
  <!-- ail sdd.from: project-spec#R38; sdd.decided-by: Council 2026-12-11 {Q261, O425} -->
- **E72** (derived) the changed code of another feature is reconciled as an
  implementation edit (E48).
  <!-- ail sdd.from: project-spec#R38 -->
- **E73** (derived) a part another feature uses goes to `code-controller`'s Write as
  shared, and is kept.
  <!-- ail sdd.from: project-spec#R40 -->
- **E74** (derived) each remaining reference goes to the controller whose set holds it, until none remains. The references are found by `scripts/rules.mjs leftovers`, specified in `src/delete/leftovers.spec.md` (parent R194). A spec folder of the feature that it lists as still existing was left marked to be removed, and goes to `spec-controller`'s Write of the deletion again once `code-controller` has removed what cites it (`spec-controller.spec.md` E38).
  <!-- ail sdd.from: project-spec#R36 -->
- **E75** (derived) with none left, the loop goes on.
  <!-- ail sdd.from: implement -->

## Accepted departures

- **E155** (decided) SHP-11: `implement-workflow.verdicts.md` and `implement-workflow.changes.md` stay beside
  this code spec, not under `references/`, because a verdict record and a statement record each sit beside
  the spec they record (`src/verdicts/record.spec.md` A1, `src/spec/record.spec.md` E4), where the scripts find
  them.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-13 {Q5, O5}, cyber-sdd#289 {Q140, O351} -->
- **E159** (decided) SHP-25: each bundled default copy of a shared reference (`cyber-sdd.controllers`, `cyber-sdd.oracle`) is generated from the plugin's own copy in `references/`, and `check:references` fails when one differs. `skill check` still counts the generated copies as repeats.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-15 O111 -->
