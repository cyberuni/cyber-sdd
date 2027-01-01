---
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code: ../../.agents/spec/code/README.md
  ail.imports.code-controller: ./SKILL.md
  ail.imports.derive-tests: ./references/derive-tests.md
  ail.imports.implement-workflow: ../implement-workflow/implement-workflow.spec.md
  ail.imports.select: ../../src/realization/select.spec.md
  ail.imports.adr-0038: https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Code: the implementation set's controller

(decided) When the workflow calls it, `code-controller` is the controller of the implementation set, in cyber-truss's terms. It holds
a feature's code and tests consistent with the criteria referenced from above: it writes code, reconciles a change
to the code into statements for the spec, and runs the tests that judge whether the criteria are met. It reconciles in
its own way, not the spec controller's. Only the workflow calls it, by name; the Council never runs it on its own.
<!-- ail sdd.from: project-spec#R216; sdd.decided-by: Council 2026-12-08 -->

It also holds the feature's realization, `.agents/spec/<feature>/realization.md`: for each project criterion, a
collaboration graph over the pieces that carry it out (parent R190). Its Architect splits the implementation into
pieces and writes the realization; its Builder writes each piece's spec, code, tests, and the edge citations. The
workflow never reads the realization (parent R189), so when it asks about project criteria, `code-controller` reads the
realization itself and answers per project criterion (parent R192).

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

- **A1** (derived) The workflow (`implement-workflow`), which calls the controller.
  <!-- ail sdd.from: code-controller -->

## Use cases

### **UC1** — Report what deleting a feature would reach (A1)

<!-- ail sdd.from: code-controller; sdd.serves: project-spec#{R36, R40} -->

(derived)

- **Trigger:** an Ask with a feature to delete.
- **Entry node:** the Ask rows of the deletion table.
- **Entry points:** the `code-controller` skill's Ask call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's own code and tests, each part another feature also uses, and each place in other
  features' code, tests, or documents that refers to it are returned, and nothing changed.
- **Extensions:** none, an Ask only reports, so every path reaches the goal.

### **UC2** — Write the code that meets project criteria (A1)

<!-- ail sdd.from: code-controller -->

(derived)

- **Trigger:** a Write with intent and references to project criteria.
- **Entry node:** `plan` in the split flowchart, `D` in the black-box flowchart, and `W` in the record-entries flowchart.
- **Entry points:** the `code-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the intent, and the project criteria's IDs and spec file.
- **Success:** each piece's code spec is updated before its code, the code and tests meet it, and the realization
  holds one collaboration graph per referenced project criterion and passes the trace check (E133).
- **Extensions:** none, a criterion the code does not meet shows at the gate (UC5).

### **UC3** — Delete a feature's implementation (A1)

<!-- ail sdd.from: code-controller; sdd.serves: project-spec#{R35, R36, R38, R40} -->

(derived)

- **Trigger:** a Write with a deletion.
- **Entry node:** the Write rows of the deletion table.
- **Entry points:** the `code-controller` skill's Write call (primary), made by `implement-workflow`.
- **Inputs:** the feature to delete.
- **Success:** the feature's own code and tests are gone, the parts other features use remain, and the changes to
  other features are returned for reconcile.
- **Extensions:** none, every part the deletion reaches is removed, kept, or updated and returned (E4 to E7).

### **UC4** — Reconcile changed code into statements (A1)

<!-- ail sdd.from: code-controller; sdd.serves: project-spec#{R22, R23, R25, R26, R38, R77}, implement#R101 -->

(derived)

- **Trigger:** the code changed, or a feature starts from existing code.
- **Entry node:** `S`, `M`, `C`, `I`, and `A` in the reconcile flowcharts, and `W` in the record-entries flowchart.
- **Entry points:** the `code-controller` skill's Reconcile call (primary), made by `implement-workflow`.
- **Inputs:** the code that changed.
- **Success:** the derived statements are returned with their sources, the code's interfaces are consistent, and the
  change is returned as conservative or not.
- **Extensions:**
  - **UC4.1** (derived) A derived statement conflicts with a settled statement: it goes to the Council, and the change is not
    conservative.
    <!-- ail sdd.from: code-controller -->
  - **UC4.2** (derived) It cannot be told whether a derived statement is one already in the spec: it goes to the Council.
    <!-- ail sdd.from: code-controller -->

### **UC5** — Decide the criteria's verdicts (A1)

<!-- ail sdd.from: code-controller; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** the gate call, with references to code criteria.
- **Entry node:** `V` in the verdict flowchart, `J` in the judge flowchart, `P` in the piece-judge flowchart, and the gate table.
- **Entry points:** the `code-controller` skill's gate call (primary), made by `implement-workflow`.
- **Inputs:** the code criteria referenced from above.
- **Success:** each criterion has a verdict, recorded beside its code spec, and the gate passes.
- **Extensions:**
  - **UC5.1** (derived) A criterion the change added or reworded has no test or eval: it is unevaluated, and the gate does not pass (E148).
    <!-- ail sdd.from: code-controller -->
  - **UC5.2** (derived) The change caused a failure: the criterion is strained, and the gate does not pass.
    <!-- ail sdd.from: code-controller -->
  - **UC5.3** (derived) A failure that must be reproduced is not: the criterion is `flaky`, and the gate does not pass (E36, E59).
    <!-- ail sdd.from: code-controller -->
  - **UC5.4** (derived) The project's script fails: the gate does not pass. A criterion the Council declined does not block it (E49).
    <!-- ail sdd.from: code-controller, project-spec#K9; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
  - **UC5.5** (derived) A `flaky` criterion's check, run on its own `flakyReruns` times in a row, fails once: it stays `flaky`, and
    the gate does not pass (E56).
    <!-- ail sdd.from: code-controller -->
  - **UC5.6** (derived) The judge finds a departure of a changed piece from its builder or architect reference: the piece is `strained`, and the gate does not pass (E124, E130).
    <!-- ail sdd.from: project-spec#R246 -->
  - **UC5.7** (decided) No subagent can be started for the judge: no piece is graded, the piece is `unevaluated`, the gate does not pass, and the Council is told (E134).
    <!-- ail sdd.from: project-spec#R278; sdd.decided-by: Council 2026-12-14 {O96, J150} -->

### **UC7** — Decide the project criteria's verdicts (A1)

<!-- ail sdd.from: code-controller; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** a gate call with references to project criteria, such as `feature-a#R1, R2?`, or, when the change began
  in the code, an Ask for the project criteria it touches.
- **Entry node:** `G` in the project-verdict flowchart and the roll-up table.
- **Entry points:** the `code-controller` skill's gate call (primary) and Ask, made by `implement-workflow`.
- **Inputs:** the references to project criteria, with the Oracle's thin mark when the workflow holds one, or the change.
- **Success:** each referenced project criterion has one verdict, with the edge and test verdicts that decide it as
  evidence, read from the realization by `code-controller` itself; for the Ask, the project criteria the change touches.
- **Extensions:**
  - **UC7.1** (derived) A project criterion has no collaboration graph in the realization, or the Ask carries the Oracle's thin mark
    for it (`thin: R1`): it is `unevaluated`, and the gate does not pass (E68, E69).
    <!-- ail sdd.from: code-controller -->

### **UC8** — Derive tests from a spec (A1)

<!-- ail sdd.from: code-controller; sdd.decided-by: Council 2026-12-09 {Q222, O335, Q240, O384}; sdd.serves: project-spec#{R6, R14} -->

(derived)

- Trigger (decided) a Write from `implement-workflow` that asks for the tests of referenced criteria, derived from their spec.
  <!-- ail sdd.from: project-spec#R241; sdd.decided-by: Council 2026-12-09 {Q222, O335, Q240, O384} -->
- **Entry node:** `Dt` in the derive-tests flowchart.
- **Entry points:** the `code-controller` skill's Write with a request to derive tests (primary), made by `implement-workflow`.
- **Inputs:** the references to the criteria, and the spec they are in.
- Success (derived) each referenced criterion has a native, deterministic test or group of the project's own test stack,
  named with its ID, or, for a criterion of a skill-instruction use case, an eval case; no `.feature` file was added
  for an agent to run.
  <!-- ail sdd.from: derive-tests; sdd.decided-by: Council 2026-12-09 {Q222, O335} -->
- **Extensions:**
  - **UC8.1** (derived) A criterion cannot become such a test: it goes back to the
    caller for `spec-controller`'s Write, and no test is guessed (E117).
    <!-- ail sdd.from: derive-tests -->
  - **UC8.2** (derived) Deriving would change what an existing test asserts: it goes
    back to the caller for the owner, and the test is left as it is (E118).
    <!-- ail sdd.from: derive-tests -->

## Decision graph

- **E154** (decided) on a Write, each statement held in `for-code.md` beside the spec is written into the code spec of its piece, which the Write writes when the piece has none, and only then dropped with `rules.mjs release`.
  <!-- ail sdd.from: project-spec#R336, cyber-sdd#413; sdd.decided-by: Council 2026-12-26 Q216; sdd.why: the Council, asked where a moved statement waits: "yes, use for-code.md and merge 416" -->
- **E157** (derived) a Reconcile of code built along, once the spec is ready (parent R232), also runs the project's script over the criteria that code touches, in the same call, and returns each failure and whether it passes.
  <!-- ail sdd.from: project-spec#R232 -->

### Deletion

```mermaid
flowchart TD
  Del([An Ask or a deletion of a feature])
  Del -->|E1: an Ask, code no other feature uses| oE1[Returns the own code and tests, changes nothing]
  Del -->|E2: an Ask, code another feature also uses| oE2[Returned as shared, changes nothing]
  Del -->|E3: an Ask, other features refer to it| oE3[Returned as a reference, changes nothing]
  Del -->|E4: a deletion, code no other feature uses| oE4[Removed with its code specs and citations]
  Del -->|E5: a deletion, a part another feature uses| oE5[Kept]
  Del -->|E6: a deletion, other code and tests referred to it| oE6[Updated and returned to be reconciled]
  Del -->|E7: a deletion, other documents refer to it| oE7[Updated and returned to be reconciled]
```

- **E1** (derived) an Ask returns the feature's own code and tests that no other feature uses, and changes nothing.
  <!-- ail sdd.from: project-spec#{R36, R40} -->
- **E2** (derived) an Ask returns each part of that code another feature also uses, as shared, and changes nothing.
  <!-- ail sdd.from: code -->
- **E3** (derived) an Ask returns each place in other features' code, tests, or documents that refers to it, as a reference, and changes nothing.
  <!-- ail sdd.from: code -->
- **E4** (derived) a deletion removes the code and tests no other feature uses, with the code spec of each removed piece, and drops each citation of the deleted feature from a code spec it keeps, so `spec-controller` can finish removing the spec.
  <!-- ail sdd.from: project-spec#{R35, R36, R38, R40} -->
- **E5** (derived) a deletion keeps each part another feature uses.
  <!-- ail sdd.from: code -->
- **E6** (derived) a deletion updates other features' code and tests that referred to what it removed, and
  returns those changes so the workflow reconciles them as a change to the code.
  <!-- ail sdd.from: code -->
- **E7** (decided) a deletion updates other features' documents that
  refer to the deleted feature, as it does their code and tests, and returns those changes so the workflow reconciles
  them. What still refers to the feature in the realizations and verdict records is found by `scripts/rules.mjs
  leftovers`, specified in `src/delete/leftovers.spec.md` (parent R194).
  <!-- ail sdd.decided-by: Council 2026-12-01 Q91 -->

### Ask

```mermaid
flowchart TD
  K([An Ask, whose intent deletes no feature])
  K -->|E144: any intent but a deletion| kr[The pieces and tests it touches, and whether the code already does it, with nothing changed]
  H([A Reconcile of code built along, once the spec is ready]) -->|E157: in the same call| hg[The project's script runs over the criteria that code touches, and its failures are returned]
  H -->|E160: a Write of built-along code| rm[What no spec statement holds is removed]
```

- **E144** (derived) an Ask about any intent but a deletion returns the code pieces and tests it touches, or for a feature with no spec its code and tests, and whether the code already does what the intent asks, and changes nothing.
  <!-- ail sdd.from: code-controller, implement-workflow#E3 -->
- **E160** (derived) a Write told that files were built along removes from them the code built along that no spec statement holds; code that was there before stays.
  <!-- ail from: project-spec#R232 -->

### Split

```mermaid
flowchart TD
  plan[The Architect plans the split from the project criteria and the architecture concerns, and writes the realization]
  plan -->|E8: the piece has a code spec| upd[Its code spec is updated: intent, then criteria]
  plan -->|E9: the piece has none| add[Its code spec is written: intent, then criteria]
  plan -->|E141: each change, before it is made| lvl[Made at its level of abstraction: the general rule it is a case of, or narrowed to its evidence, and the return says which way and why]
  upd -->|E119: each piece's reference is picked by its set, code or agent, and variant, skill or test| kind{Is the piece's code an agent skill?}
  add --> kind
  kind -->|E10: no| code[Its code and tests change to meet its criteria]
  code -->|E120: its code| bcode[Written by the method cyber-sdd.builder.code names]
  code -->|E120: its tests| btest[Written by the method cyber-sdd.builder.code.test names]
  kind -->|E11: yes| method{What does cyber-sdd.builder.agent.skill name?}
  method -->|E12: the shipped default| agentkit[Built or changed by the skill skill of cyber-agentkit]
  method -->|E13: a repository or a user replaced it| custom[Built or changed by the method it names]
  bcode --> ret[Returns the files and symbols changed; the realization holds the collaboration graphs]
  btest --> ret
  agentkit -->|E121: the skill's evals| ev[Written by the method cyber-sdd.builder.agent.test names, which by default follows cyber-sdd.builder.agent.skill]
  custom -->|E121: the skill's evals| ev
  agentkit --> ret
  custom --> ret
  ev --> ret
  plan -->|E143: the feature starts from its existing code| fcw[Its code specs and realization are written, no code or test changes, and each criterion the code does not meet is returned]
  plan -->|E145: an outside effect, or something found on one machine| seam[The effect runs through one adapter a test can replace, and the code finds its tools and paths through PATH or configuration]
  upd -->|E149: a criterion added or reworded, with no test or eval case| tst[Its test or eval case is added with it, to the piece's existing suite]
  upd -->|E154: the spec holds statements moved out of it| hd[Each is written into a code spec, then released]
  plan -->|E161: a non-goal states a rule for a piece the Write changes| ng[Built as a criterion is, or returned as unmet]
```

- **E8** (decided) the Architect decides which pieces change or are
  added, each with its own code spec; a piece that has one gets it updated, intent derived from the project
  criteria and then its criteria, before its code changes.
  <!-- ail sdd.decided-by: Council 2026-11-30 P33 -->
- **E9** (decided) a piece with no code spec gets one written,
  intent then criteria, before its code is written.
  <!-- ail sdd.decided-by: Council 2026-11-30 P33 -->
- **E141** (decided) before each change of a Write, `code-controller` steps back and makes the change at its level of abstraction, as `cyber-sdd.architect` says: when the change is one case of a more general rule, the rule changes instead; when it reaches further than its evidence, it is narrowed. The return says which way each change went, or that it stayed, and why. The judge reports a change at the wrong level as a departure from `cyber-sdd.architect` (E123).
  <!-- ail sdd.decided-by: Council 2026-12-20 -->
- **E142** (accepted) when `code-controller` removes a statement that other statements cite, it follows parent R282 and drops no citing item. With a successor, each `from`, `sdd.serves`, and `sdd.decided-by` item that cited the removed ID cites the successor. With none, it marks the statement to be removed (spec-integrity R405, R406, R407, UC21.12) and repairs each citer before a second removal completes it. This holds for a statement the Council removed by hand (E139) as well. Each citing statement's record entry gets a paragraph naming the removed ID and what replaced it, or the repair.
  <!-- ail from: project-spec#R282; sdd.decided-by: Council 2026-12-20, Council 2026-12-25, Council 2026-12-28 -->
- **E10** (decided) code that is not an agent skill is changed so each of the
  piece's criteria, its tests or eval cases (parent R167), is met.
  <!-- ail sdd.decided-by: Council 2026-11-30 P33 -->
- **E11** (decided) code that is an agent skill is built or changed by the method the reference `cyber-sdd.builder.agent.skill` names, never by hand.
  <!-- ail sdd.from: project-spec#R240; sdd.decided-by: Council 2026-11-30, Council 2026-12-09 {Q239, O378} -->
- **E12** (decided) with no override of `cyber-sdd.builder.agent.skill`, that method is the `skill` skill of `cyber-agentkit`. When that skill is installed but makes no change, the Builder stops and returns that to the caller, and edits nothing by hand; only when it is not installed is the skill written by the Agent Skills specification.
  <!-- ail sdd.from: project-spec#R240; sdd.decided-by: Council 2026-11-30, Council 2026-12-09 {Q239, O378}, Council 2026-12-14 {O96, J156} -->
- **E13** (decided) a repository or a user that replaced the reference through
  `config-sdd` gets the method it names.
  <!-- ail sdd.from: project-spec#R240; sdd.decided-by: Council 2026-11-30, Council 2026-12-09 {Q239, O378} -->
- **E119** (decided) the Builder takes each piece's reference by the piece's set, `code` or `agent`, and its variant, `skill` or `test`, as `cyber-sdd.builder.<set>[.<variant>]`; a stack, such as a language or a framework, is no set, and the Builder reads it from the repository. The reference for a kind a repository has not replaced is the plugin's default.
  <!-- ail sdd.from: project-spec#{R239, R240, R241}; sdd.decided-by: Council 2026-12-09 -->
- **E120** (decided) code that is not an agent skill is written by the method the reference `cyber-sdd.builder.code` names, and its tests by the method `cyber-sdd.builder.code.test` names. A repository's copy of either may say how each part of the repository is built or tested, by path.
  <!-- ail sdd.from: project-spec#{R239, R241}; sdd.decided-by: Council 2026-12-09 -->
- **E121** (decided) the evals of an agent skill are written by the method the reference `cyber-sdd.builder.agent.test` names, whose default follows `cyber-sdd.builder.agent.skill`: the `skill` skill of `cyber-agentkit` writes the evals along with the skill.
  <!-- ail sdd.from: project-spec#R241; sdd.decided-by: Council 2026-12-09 -->
- **E143** (derived) a Write for a feature that starts from its existing code writes each piece's code spec and the realization, and changes no code and no test: the code is the evidence, so a criterion it does not meet gets its collaboration graph and is returned as not met, and a criterion nothing checks is returned as well.
  <!-- ail sdd.from: code-controller, implement-workflow#E119 -->
- **E145** (derived) the default `cyber-sdd.architect` holds each change to two more concerns: an effect outside the process runs through one adapter a test can replace, and the code assumes nothing about the machine it was written on. The judge reports a piece that departs from either, with the line.
  <!-- ail sdd.from: code-controller, E122 -->
- **E149** (decided) a criterion a Write adds or rewords gets its test, or its eval case for an agent skill through the method `cyber-sdd.builder.agent.skill` names, in the same change, in the suite the piece already has. The Write returns only when `rules.mjs uncovered` lists none of the change's own.
  <!-- ail sdd.from: project-spec#R167; sdd.decided-by: cyber-sdd#314 {Q27, O30} -->
- **E161** (assumed) on a Write, a rule a non-goal of the spec states for a piece the Write changes binds that piece as a criterion does: the Write builds it, changing text or code that contradicts it, and returns one it does not build as unmet. A non-goal that only says what the spec does not cover states no rule.
  <!-- ail from: cyber-sdd#492; sdd.why: a rule stated only as a non-goal was never built: the Write read the non-goals and changed nothing the criteria did not reach -->

(decided) A rule that needs no judgment is split out as its own piece, with its code, a code spec, and tests the
project's own test runner runs, and the realization cites it.
<!-- ail sdd.from: project-spec#R194; sdd.decided-by: Council 2026-12-03 {Q134, O133}, Council 2026-12-13 {Q11, O22, J22} -->

### Runner adapters

(decided) The parts no reference can change, how checks run and which tests a criterion selects, are runner adapters in code. A reference says how the Builder builds; an adapter decides how a
test is found and run, and no repository override changes it. Two adapters exist, each named by the form an edge of the
realization ends in (`src/realization/select.spec.md` E3, E12):
<!-- ail sdd.from: project-spec#{R224, R239}; sdd.decided-by: Council 2026-12-09 -->

| Adapter | An edge ends in | How a test is selected and run |
| --- | --- | --- |
| Vitest test titles | `Tests: <owner> tests `<id>`, ...` | a vitest test is selected by its title, which opens with the spec's name and the edge, `<spec> E<n>: ...`, found in the files the edge's owner lists; `select.mjs` lists it as `<file>#<edge ID of its spec>` and `code-controller` runs the filtered list |
| Skill eval cases | `Tests: <owner> cases `<id>`, ...` | an eval case of a skill is selected by its `id`, listed as `<skill> cases`, and run by the skill's own eval run |

No adapter is written or changed by this section: it records the two that exist. A third kind of test needs a new
adapter in code, not a reference.

### Black-box outcome

```mermaid
flowchart TD
  D([A project criterion the Write references])
  D -->|E14: its outcome needs a black-box test| bb[The Builder writes it as an integration test on an edge of the realization]
  D -->|E15: it needs none| fc[It is carried out by the pieces' code criteria, cited by the edges]
  bb --> row[The realization holds a collaboration graph for the project criterion, each edge citing a piece's intent part or carrying an integration test]
  fc --> row
  row -->|E132: the criterion was listed under Untraced| un[The Architect removes its entry from the realization's Untraced list]
  row -->|E133: before the Write returns| tr[The trace check runs over the feature, and each problem it lists is fixed]
  fc -->|E163: a file that carries it has no code spec| nf[The edge names the file and cites the file itself]
```

- **E14** (decided) a project outcome that needs a black-box test is written by the Builder as an integration test on
  an edge of the realization.
  <!-- ail sdd.from: project-spec#{R112, R190}; sdd.decided-by: Council 2026-11-30 O72, Council 2026-12-03 {O157, O158} -->
- **E15** (decided) every referenced project criterion gets a collaboration graph in `realization.md`, written by the
  Architect, its edges citing a piece's intent part or carrying an integration test. The edges are derived from how the
  code is split; a newer induction overrides one, and an edge the Council approves or directs is settled.
  <!-- ail sdd.from: project-spec#{R189, R190, R209}; sdd.decided-by: Council 2026-11-30 P33, Council 2026-12-03 {O157, O158} -->
- **E132** (decided) writing a project criterion's collaboration graph
  removes that criterion's entry from the realization's `## Untraced` list, so no criterion is both graphed and listed.
  <!-- ail sdd.from: project-spec#R254; sdd.decided-by: Council 2026-12-14 Q31 -->
- **E133** (decided)
  before it returns, the Write runs `scripts/select.mjs --trace <feature>` beside its `--check` and fixes each problem
  it lists, as part of the Write. The check covers every criterion in force in the feature, including ones the call did
  not name. A criterion in force with neither a graph nor an entry gets a graph when the call named it, and otherwise
  an `## Untraced` entry, not a graph; an entry or section that names no criterion in force is removed, and a section
  with no edge gets its edges or is removed. The form is `src/realization/trace.spec.md`'s (E3).
  <!-- ail sdd.from: project-spec#R254; sdd.decided-by: Council 2026-12-14 {Q32, O79, O96, J151} -->
- **E163** (assumed) an edge may name a file that carries a criterion and has no code spec, such as a skill's reference file: the callee is a name for the file, or `script` with its path for a script, and the cite links the file itself. The checks accept it, and no code spec is written for the file.
  <!-- ail from: cyber-sdd#492; sdd.why: a realization could name only pieces with code specs, as far as the instructions said -->

### Record entries

```mermaid
flowchart TD
  W([A statement the implementation set writes or revises])
  W -->|E136: a statement added, or a use case's first stateful field bullet| rc[An opening in the statement's record entry, under the heading that is its ID, or `## UC<n>` for the first field bullet]
  W -->|E136: a later stateful field bullet added to a use case that has the entry| pp[A placement paragraph under the existing `## UC<n>` entry]
  W -->|E137: a revision| rv[A paragraph in the record entry, under the heading that is its ID, or `## UC<n>` for a field bullet]
  W -->|E138: a statement removed, or a use case's stateful field bullet| rm[Its record entry removed in the same change; a `## UC<n>` entry removed with the use case or its last stateful field bullet, and a paragraph naming the removed field added when the bullet is not the last]
  W -->|E142: a statement removed that other statements cite| cit[With a successor, each citing `sdd.from` and `sdd.serves` item cites the successor; with none, the statement is marked to be removed and no citing item is dropped; each citing statement's entry gets a paragraph naming the removal]
  W -->|E139: a hand edit of the Council to a statement it holds| ce[An entry opened for an added statement, a paragraph added for a changed one, an entry removed for a removed one; for a removed field bullet that is not the last, a paragraph naming the field added]
  W -->|E140: a code spec written or revised, or an edge written| vl[rules.mjs check runs, and the work stops on a failure]
```

- **E136** (decided) the statements `code-controller` writes, the code specs' that the Builder writes (parent R189) and the realization's edge lines that the Architect writes (parent R285), are added only together with a record entry: every statement it adds gets an entry that opens with its placement (its source and the quote or evidence). The record entry is in `<name>.changes.md` beside the code spec `<name>.spec.md`, or `changes.md` beside the spec's `realization.md`, under the heading that is its ID. Only a use case's first stateful field bullet it adds opens that use case's `## UC<n>` entry; a bullet it adds to a use case that already has the entry adds a placement paragraph under it. The entries of the spec's own statements are `spec-controller`'s (`spec-controller.spec.md` E149).
  <!-- ail sdd.from: project-spec#{R293, R292, R189}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J243, J247, J268} -->
- **E137** (decided) every revision `code-controller` makes to a statement it writes adds a paragraph, where project-spec R292 asks one, to the record entry of the statement, naming the source of the change, the quote or evidence, and what changed, a new decision ID in its `from` being qualified by where it was recorded when known (parent R294). A revision of a use case's stateful field bullet adds a paragraph under that use case's `## UC<n>` entry.
  <!-- ail from: project-spec#{R293, R292}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J243, J247}, cyber-sdd#345 {Q24, O44}, Council 2026-12-28 -->
- **E138** (decided) a statement `code-controller` removes has its record entry removed in the same change, and so does a use case's `## UC<n>` entry when `code-controller` removes the use case or its last stateful field bullet. When it removes a stateful field bullet that is not the use case's last, it adds a paragraph to the `## UC<n>` entry naming the removed field.
  <!-- ail sdd.from: project-spec#{R293, R292}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J247, J268, J275} -->
- **E139** (decided) an edit the Council made by hand to a statement `code-controller` holds is recorded as `spec-controller.spec.md` E153 gives for the spec: the entry of each statement the Council added is opened, a paragraph citing the edit is added for each one the Council changed, and the entry of each one the Council removed is removed in the same change; a use case's `## UC<n>` entry follows the same rules as there (opened by the first stateful field bullet, a paragraph for a later or changed bullet, removed with the use case or its last stateful field bullet, and a paragraph naming the removed field added when a bullet that is not the last is removed).
  <!-- ail sdd.from: project-spec#R293; sdd.decided-by: cyber-sdd#289 {Q89, O222, J245, J247, J268, J275} -->
- **E140** (decided) `code-controller` runs `rules.mjs check` on each code spec it writes or revises, and on the spec folder after it writes an edge, which runs the record check (`src/spec/folder-check.spec.md` E32), and stops on a failure.
  <!-- ail sdd.from: project-spec#R293; sdd.decided-by: cyber-sdd#289 {Q89, O222, J247}, Council 2026-12-25 -->

### Reconcile

Four independent decisions over the changed code.

```mermaid
flowchart TD
  S([A statement derived from the changed code, naming a file and a symbol])
  S -->|E16: a purpose or a goal| council[Returned marked for the Council's approval before the spec's readiness check]
  S -->|E17: any other statement| derived[Returned as derived, for spec]
```

- **E16** (decided) a derived purpose or goal is marked for the Council's approval before the spec's readiness check.
  <!-- ail sdd.from: project-spec#R238; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E17** (decided) every derived statement is returned to the workflow for the spec controller, naming its
  source as a file and a symbol, and none is written to a spec.
  <!-- ail -->

```mermaid
flowchart TD
  M([A derived statement against the spec's statements])
  M -->|E18: it serves the same use case and judges the same thing as one| same[Returned as a newer induction of that statement]
  M -->|E19: no statement in the spec is the same| new[Returned as a new statement]
  M -->|E20: it cannot be told| ask[Returned as a conflict for the Council]
```

- **E18** (approved) a derived statement that serves the same use case and judges the same thing as a
  spec statement is that statement.
  <!-- ail sdd.from: project-spec#R61 -->
- **E19** (approved) a derived statement no spec statement matches is a new one.
  <!-- ail sdd.from: project-spec#R61 -->
- **E20** (approved) when it cannot be told whether they are the same, it is returned as a conflict
  for the Council.
  <!-- ail sdd.from: project-spec#R61 -->

```mermaid
flowchart TD
  C([The change's derived statements against the settled statements])
  C -->|E21: they agree with every settled statement| cons[The change is returned as conservative]
  C -->|E22: one conflicts with a settled statement| notc[The change is returned as not conservative, with the conflict for the Council]
```

- **E21** (decided) the change is conservative when the derived statements agree with every settled
  statement.
  <!-- ail -->
- **E22** (decided) otherwise it is not, and the conflict goes to the Council naming only the
  smallest set of statements that conflict.
  <!-- ail sdd.from: project-spec#{R53, R67} -->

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

- **E23** (decided) code that uses a changed interface is updated to it, so the code's interfaces stay
  consistent.
  <!-- ail -->
- **E24** (decided) an interface no other code uses changes no other code.
  <!-- ail -->
- **E25** (derived) a fresh subagent given the Architect's instructions checks the changed code's structure against the architecture as part of reconciling it; that subagent is the judge of E123, so the changed pieces are read cold once.
  <!-- ail sdd.from: project-spec#R246; sdd.decided-by: Council 2026-11-30 P27, Council 2026-12-13 P2; sdd.why: the fresh review is the judge's, E125 -->
- **E26** (approved) what the change got wrong
  against the architecture is reconciled.
  <!-- ail sdd.from: project-spec#R105; sdd.decided-by: Council 2026-11-30 {P27, P33, Q74} -->
- **E27** (approved) a wider improvement it sees is
  proposed apart from the change, which is charged only with what it caused.
  <!-- ail sdd.from: project-spec#{R105, R13}; sdd.decided-by: Council 2026-11-30 {P27, P33, Q74} -->

### Verdicts

```mermaid
flowchart TD
  V([A code criterion referenced from above])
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
  unev --> rec[One row per criterion in the record beside the code spec, with the commit the check ran at and the hashes of its inputs]
  named --> rec
  plain --> rec
  kf --> rec
  own --> rec
  fl --> rec
  dec --> rec
  ki --> rec
  rec -->|E146: every gate call, asked to record or not, passing or not| recw[The rows are written, the record made when missing]
  V -->|E147: its statement changed since its row| cmp[Each of its tests or eval cases is compared with the new text, and updated or said to still fit, before it runs]
  unev -->|E148: older than the change, as rules.mjs uncovered lists it| rep[Reported, and left out of the gate]
  named -->|E151: in the reply too| told[The reply names the criterion and the statements it rests on]
  V -->|E152: the call asks about it, whatever the change touched and whether or not its row is stale| now[Its check runs in this call]
  rec -->|E153: the gate over them| gr[Decided by rules.mjs gate --file from the rows, and refused while one is missing]
  V -->|E155: a test of a reworded criterion, spec ready or not| own[The existing test is updated to the new text, and the gate adds no test and changes no code]
```

E54, E57, E58, E62, and E115 are decided before the other edges from `V`.

- **E28** (derived) a criterion with no test or eval
  is unevaluated.
  <!-- ail sdd.from: project-spec#R65 -->
- **E29** (decided) the runner runs the project's tests and evals over
  each code criterion, and a criterion holds when its test or eval passes; no subagent judges one.
  <!-- ail sdd.from: project-spec#{R65, R68}; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E30** (approved) a `holds` that rests on unsettled
  statements names them in its row.
  <!-- ail sdd.decided-by: Council {Q59, F17, O55} -->
- **E31** (approved) a `holds` on settled statements alone names
  none.
  <!-- ail sdd.decided-by: Council {Q59, F17, O55} -->
- **E32** (decided) a failing deterministic test is its own
  evidence.
  <!-- ail sdd.from: project-spec#R68; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E33** (decided) a flaky test's failure counts only when a
  rerun reproduces it.
  <!-- ail sdd.from: project-spec#R68; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E34** (decided) a failing eval counts only with a
  reproducing run attached.
  <!-- ail sdd.from: project-spec#R68; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E35** (decided) a reproduced failure is counted and goes on to the
  base check.
  <!-- ail sdd.from: project-spec#{R65, R68}; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E36** (decided) a failure a rerun does not reproduce is a
  check giving different results on an unchanged state, so the criterion is `flaky`.
  <!-- ail sdd.from: project-spec#R172; sdd.decided-by: Council 2026-12-01 Q92 -->
- **E37** (approved) a test that also fails when run at the base was already there, and is marked
  known-failing with its reason, apart from the change's own failures.
  <!-- ail sdd.from: project-spec#R13; sdd.decided-by: Council 2026-12-01 F16 -->
- **E38** (approved) a test that passes at the base failed by the change, and is strained.
  <!-- ail sdd.from: project-spec#{R13, K9}; sdd.decided-by: Council 2026-12-01 F16 -->
- **E39** (approved) an eval reuses the verdict
  recorded at the base, a row that still stands there; a failing one makes the criterion known-failing.
  <!-- ail sdd.from: project-spec#{R13, R196}; sdd.decided-by: Council 2026-12-01 F16, Council {Q59, F17, O55} -->
- **E40** (approved) a base row that holds makes the criterion strained.
  <!-- ail sdd.from: project-spec#{R13, R196}; sdd.decided-by: Council 2026-12-01 F16 -->
- **E41** (decided) an eval whose base row reads as
  unevaluated, because one of its inputs no longer hashes as the row recorded (parent R196), or because the row records no
  hashes, counts as having no base verdict, and E42 and E43 decide
  it.
  <!-- ail sdd.from: project-spec#{R196, R176}; sdd.decided-by: Council 2026-12-01 {Q93, O86} -->
- **E42** (approved) with no base verdict, a failure is already there when the change touched none of
  the criterion's inputs: the statements and the implementation it was derived from.
  <!-- ail sdd.from: project-spec#R176; sdd.decided-by: Council 2026-12-01 F16 -->
- **E43** (approved) with no base verdict, a change that touched one of those inputs caused it.
  <!-- ail sdd.from: project-spec#R176; sdd.decided-by: Council 2026-12-01 F16 -->
- **E54** (decided) a criterion whose standing row
  reads `flaky` has its check run on its own `flakyReruns` times in a row, a value read from the config file (5 by
  default).
  <!-- ail sdd.from: project-spec#{R172, R175}; sdd.decided-by: Council 2026-12-01 {Q92, Q105, Q106} -->
- **E55** (decided) when every one of those runs passes, the criterion
  leaves `flaky` and is decided as a passing check.
  <!-- ail sdd.from: project-spec#R172; sdd.decided-by: Council 2026-12-01 Q92 -->
- **E56** (decided) when any of those runs fails, it stays `flaky`.
  <!-- ail sdd.from: project-spec#R172; sdd.decided-by: Council 2026-12-01 Q92 -->
- **E57** (decided) a criterion the Council declined stays
  `declined` when its check runs again, and when its code or its check changes; the run's verdict is recorded beside
  it, and only the Council lifts the decline, until the criterion's own statement changes (E115).
  <!-- ail sdd.from: project-spec#{R177, R173}; sdd.decided-by: Council 2026-12-01 Q95 -->
- **E58** (decided) a failing criterion the Council marked
  `known-issue`, with its reason, stays `known-issue`, and stays through a change to its code or its check, until the
  criterion's own statement changes (E115); the runner never gives that verdict itself.
  <!-- ail sdd.from: project-spec#R173; sdd.decided-by: Council 2026-12-01 {Q98, Q107} -->
- **E62** (decided) a criterion whose standing row reads `known-issue`
  and whose check now passes becomes `holds`, and its row notes the known issue it cleared.
  <!-- ail sdd.from: project-spec#R182; sdd.decided-by: Council 2026-12-01 Q110 -->
- **E63** (decided) a call from the workflow carries the criterion,
  the Council's `known-issue` mark, and the Council's reason, and `code-controller` writes the mark with the reason to that
  criterion's row in `<name>.verdicts.md`. `code-controller` never marks a criterion `known-issue` itself (E58).
  <!-- ail sdd.from: project-spec#{R183, R173}; sdd.decided-by: Council 2026-12-01 Q111 -->
- **E115** (decided) a `declined` or `known-issue` row stands until
  its criterion's own statement changes; a change to its code, its check, or its other inputs does not stale it. When
  the statement changed, the row no longer stands: the decline or the mark is no longer in force, `code-controller` returns
  the criterion to the caller as needing the Council's decision again, and does not carry the old verdict forward.
  <!-- ail sdd.from: project-spec#R215; sdd.decided-by: Council 2026-12-08 {Q168, O190} -->
- **E61** (derived) a failure with no base verdict goes to whether the change
  touched one of the criterion's inputs.
  <!-- ail sdd.from: E42, E43, project-spec#R176; sdd.decided-by: Council 2026-12-01 F16 -->

(decided) The record: one row per criterion beside the code spec, holding its ID, the test or eval case it records
(the edges it covers are read from the case), its verdict, the commit its check ran at, the date, the unsettled
statements a `holds` rests on, and the hashes of its inputs (parent R196). The inputs are the criterion's spec file, its
mapped code, and its check; `rules.mjs hash` computes the `Inputs` cell, the last column, and `rules.mjs stale
--recorded` compares it with the files now (the piece spec is `src/verdicts/hash.spec.md`). `rules.mjs record code` writes the row, with its columns, the commit, the date, and the hashes (the piece spec is `src/verdicts/record.spec.md`). A row stands only while
every input still hashes as recorded, whatever commits came since; otherwise the row reads as unevaluated, and so does
a row that records no hashes, as a row written by commit only did. A `declined` or `known-issue` row is the exception: it stands until its criterion's own statement changes,
whatever happens to its code, its check, or its other inputs, so the row records the criterion's statement as an input
of its own, `<spec file>#<ID>`, and `stale` reads that input alone (E115). E39 to E41 read it at the base.
<!-- ail sdd.from: project-spec#{R229, R178, R215}; sdd.decided-by: Council 2026-12-08 {Q168, O190}, Council 2026-12-01 Q94, Council {Q59, F17, O55} -->

```mermaid
flowchart TD
  J([An eval's check])
  J -->|E44: a script or another deterministic check decides it| det[The runner's verdict, with no judge model]
  J -->|E45: a model decides it| judge[A judge model that did not write the work decides it, and the row records that model]
```

- **E44** (decided) a deterministic check is decided by the runner.
  <!-- ail sdd.from: project-spec#{R65, R68}; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E45** (decided) a verdict a model decides uses a judge model
  that did not write the work, and records the judge model, so a judge that wrote the work can be found.
  <!-- ail sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E146** (derived) a gate call writes a row for each criterion it decides, with no need to be asked, also when the gate does not pass, when the Council still has to decide something, and when no verdict record exists yet.
  <!-- ail sdd.from: project-spec#R178 -->
- **E147** (decided) when a criterion's statement changed since its row, `code-controller` compares each of its tests or eval cases with the new text before it runs them, and either updates the test or says why it still fits. The row of its verdict carries that note, and no `holds` is recorded without it (`src/verdicts/record.spec.md` E32).
  <!-- ail sdd.from: project-spec#R300; sdd.decided-by: cyber-sdd#314 {Q26, O28} -->
- **E148** (decided) the gate finds each criterion that no test and no eval case covers by script (`src/edges/criterion-coverage.spec.md`). One the change added or reworded is `unevaluated` and blocks the gate, whether or not the call referenced it. One older than the change is reported and does not block.
  <!-- ail sdd.from: project-spec#R167; sdd.decided-by: cyber-sdd#314 {Q27, O30} -->
- **E151** (derived) the gate's reply names each `holds` that rests on an unsettled statement, with that statement, as the `reply` line of `rules.mjs record code` gives it (`src/verdicts/record.spec.md` E41).
  <!-- ail sdd.from: E30 -->
- **E152** (derived) a gate call runs the check of each criterion it is asked about, also when the change touched none of its inputs and when its standing row is not stale, and writes a row for each: a standing row is a base verdict or the Council's, never the result of this run.
  <!-- ail sdd.from: E29 -->
- **E153** (derived) the gate over code criteria is decided from the verdict record, never from verdicts the caller types: `rules.mjs gate --file` reads each row this run wrote and gives no result while one is missing (`src/verdicts/gate-record.spec.md`).
  <!-- ail sdd.from: E146, E152 -->
- **E155** (derived) the only change a gate call makes to code or tests is updating an existing test or eval case of a criterion whose statement the change reworded, or changed since its row, so that it checks the statement as it reads now, whether the criterion has a row or not and whether or not the spec is ready. It adds no test or eval case and changes no code: a criterion nothing checks stays `unevaluated` (E148), and a Write gives it its test (E149).
  <!-- ail sdd.from: E147, E148, project-spec#R300, cyber-sdd#386; sdd.why: cyber-sdd#386: an update on an unready spec sometimes added tests, and sometimes left the old test of the reworded criterion as it was, because the gate had no rule for a reworded criterion with no row and none on adding tests. -->

### Project criteria's verdicts

```mermaid
flowchart TD
  PV([A project criterion needs its verdict])
  G(["A call with references to project criteria, such as feature-a#R1, R2?"])
  G -->|E65: it names them| rd[code reads the realization itself, and the workflow never does]
  rd -->|E66: which tests are involved| sel[Chosen by scripts/select.mjs from the realization's edges, never by judgment, and run]
  sel -->|E67: one verdict per project criterion| ret[Returned with the edge and test verdicts as evidence, for the workflow to send to spec]
  Ix([An Ask for the project criteria a change touches])
  Ix -->|E77: the change, other than a direct edit, began in the code| rev[Answered from the reverse index of the realizations, from the changed files to the project criteria they carry out]
  PV -->|E68: no collaboration graph in the realization| oE68[unevaluated and listed as untraced, does not pass]
  PV -->|E69: the Ask carries the thin mark| oE69[Marked criterion unevaluated and listed as thin, does not pass]
  PV -->|E70: every verdict over its realization holds| oE70[holds, and passes the gate]
  PV -->|E71: one verdict is strained| oE71[strained, does not pass]
  PV -->|E72: only failing verdicts are known-failing| oE72[known-failing, passes the gate]
  PV -->|E73: a verdict unevaluated or declined, none strained or flaky| oE73[unevaluated when one is, else known-issue, known-failing, then declined]
  PV -->|E74: a verdict is flaky and none strained| oE74[flaky, does not pass]
  PV -->|E75: failing verdicts are accepted known issues| oE75[known-issue, passes the gate]
  PV -->|E76: failing verdicts are both known-failing and known-issue| oE76[known-issue, passes the gate]
```

- **E65** (decided) given references to project criteria,
  `code-controller` reads the realization itself; the workflow forwards only the references and opens no realization.
  <!-- ail sdd.from: project-spec#{R192, R189}; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->
- **E66** (decided) the tests involved are selected by `scripts/select.mjs`, which
  reads them off the realization's edges and prints them per criterion as JSON. It is its own piece, specified in
  `src/realization/select.spec.md` (parent R194), and it fails on a realization line its grammar does not accept.
  <!-- ail sdd.from: project-spec#{R192, R184}; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->
- **E67** (decided) `code-controller` returns one verdict per
  project criterion, keyed by its citation ID, with the edge and test verdicts as evidence; it never returns a verdict
  per code criterion for a project reference.
  <!-- ail sdd.from: project-spec#{R192, R195}; sdd.decided-by: Council 2026-12-03 {Q137, O136} -->
- **E77** (decided) when a change, other than a direct edit (parent K38), began in the code, `code-controller` answers an Ask for the project criteria it touches from the reverse index of the realizations (`scripts/select.mjs --touches`), and the workflow then asks for those criteria's verdicts.
  <!-- ail sdd.from: project-spec#R192; sdd.decided-by: Council 2026-12-03 {Q137, O136}, Council 2026-12-27 {Q180, O400} -->

(assumed) The answer to that Ask also names each changed file that no edge stands on as unmatched, so the workflow can ask the
Architect whether the realization lacks an edge.
<!-- ail sdd.from: select#E11 -->

A project criterion's verdict is the worst verdict among the verdicts over its realization, in this order from worst:
`strained`, `flaky`, `unevaluated`, `known-issue`, `known-failing`, `declined`, then `holds` (parent R174, R181).
It takes each edge and test verdict exactly as the code verdicts above decide it.
`scripts/rules.mjs roll-up` decides it, and `scripts/rules.mjs gate` whether it passes the gate; their piece spec is
[`src/verdicts/verdicts.spec.md`](../../src/verdicts/verdicts.spec.md) (parent R184, R194).

- **E68** (decided) a project criterion with no collaboration graph in the realization is `unevaluated` and listed as untraced, and does not pass the gate.
  <!-- ail sdd.from: project-spec#R112 -->
- **E69** (decided) an Ask for project criteria may carry the Oracle's thin mark after the references, such as `feature-a#R1, R2? thin: R1`. A project criterion the mark names is `unevaluated` whatever its test verdicts are, is listed as marked thin, and does not pass the gate; one the mark does not name is decided from its verdicts as usual, so a mark that is gone from the Ask has cleared. `code-controller` takes the mark from the Ask alone: it never reads `verdicts.md` for it, and it writes no mark.
  <!-- ail sdd.from: implement-workflow#E114, project-spec#{R208, R212}; sdd.decided-by: Council 2026-12-03 {Q155, O171}, Council 2026-12-04 {Q160, O178} -->
- **E70** (decided) a project criterion holds, and passes the gate, when every verdict over its realization holds.
  <!-- ail -->
- **E71** (decided) it is strained, and does not pass the gate, when one verdict over its realization is strained.
  <!-- ail sdd.from: project-spec#R112 -->
- **E72** (decided) it is known-failing, not strained, and passes the gate, when its only failing verdicts are known-failing.
  <!-- ail sdd.from: project-spec#{R13, R112} -->
- **E73** (decided) when a verdict is
  unevaluated or declined and none is strained or flaky, the project criterion is `unevaluated` when one is; otherwise
  a `known-issue` or `known-failing` verdict outranks `declined`, so it reads `known-issue`, then `known-failing`,
  then `declined`. An `unevaluated` one does not pass the gate, and the others pass it.
  <!-- ail sdd.from: project-spec#{R174, K9}; sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-14 {Q19, O50, D12, O82} -->
- **E74** (decided) when a verdict is flaky and none is strained, the project criterion is `flaky`, and does not pass the gate.
  <!-- ail sdd.from: project-spec#{R172, R174}; sdd.decided-by: Council 2026-12-01 {Q92, Q98} -->
- **E75** (decided) when each failing verdict is a known issue the Council accepted and the rest hold, the project criterion is `known-issue`, and passes the gate.
  <!-- ail sdd.from: project-spec#{R173, R174}; sdd.decided-by: Council 2026-12-01 Q98 -->
- **E76** (decided) when its failing verdicts are both `known-failing` and `known-issue`, and the rest hold, the project criterion is `known-issue`, so it is still listed on resume, and it passes the gate.
  <!-- ail sdd.from: project-spec#R181; sdd.decided-by: Council 2026-12-01 Q109 -->

### Gate

```mermaid
flowchart TD
  Gat([The gate decides on the criteria and pieces])
  Gat -->|E46: verdict is holds, known-failing, known-issue or declined| oE46[Only these pass a gate]
  Gat -->|E47: a criterion is strained| oE47[Does not pass]
  Gat -->|E48: a criterion is unevaluated| oE48[Does not pass, unless older than the change and unchecked]
  Gat -->|E49: a criterion is declined| oE49[Passes, and the runner never gives that verdict]
  Gat -->|E50: the project verify or test script fails| oE50[The gate does not pass]
  Gat -->|E59: a criterion is flaky| oE59[Does not pass]
  Gat -->|E60: a criterion is known-issue| oE60[Passes the gate]
  Gat -->|E130: the judge verdict on a changed piece does not hold| oE130[The gate does not pass]
```

- **E46** (derived) only `holds`, `known-failing`, `known-issue` (E60), and `declined` (E49) pass a gate (parent
  K9).
  <!-- ail sdd.from: project-spec#{K9, R112, R13, R173}; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
- **E47** (derived) a `strained` criterion, an unmet one of a kind per C22 of the criteria governance, does not pass.
  <!-- ail sdd.from: project-spec#K9 -->
- **E48** (derived) an `unevaluated` criterion does not pass, except one older than the change that nothing checks (E148).
  <!-- ail sdd.from: project-spec#K9 -->
- **E49** (decided) a `declined` criterion passes the gate, as a `known-issue` one does, and the runner never gives that verdict.
  <!-- ail sdd.from: project-spec#{K9, R69, R177, R210}; sdd.decided-by: Council 2026-12-14 {Q19, O50} -->
- **E50** (decided) the gate passes only when the project's verify or test
  script passes.
  <!-- ail sdd.from: project-spec#{R65, R68}; sdd.decided-by: Council 2026-11-30 {P26, Q77} -->
- **E59** (decided) a `flaky` criterion does not pass.
  <!-- ail sdd.from: project-spec#R172; sdd.decided-by: Council 2026-12-01 Q92 -->
- **E60** (decided) a `known-issue` criterion passes the gate.
  <!-- ail sdd.from: project-spec#{R173, K9}; sdd.decided-by: Council 2026-12-01 Q98 -->
- **E130** (derived) the gate passes only when the judge's verdict on each changed piece
  holds as well (E124); the piece's `strained` verdict is read as a criterion's is (E47).
  <!-- ail sdd.from: project-spec#{R112, R246, R253} -->

### Judge

After the runner decides the code criteria, a judge grades each changed piece against the bar the producer built
it against (parent K15 to K17, R245, R246). The judge's grade is a further verdict of the piece, not a criterion's
(parent R65, R253).

```mermaid
flowchart TD
  Ref([A lens reference default: a builder, the architect, or the oracle])
  Ref -->|E122: it states one bar twice| halves[A Build half for the producer, a Grade half for the judge]
  P([A piece the change changed, once the runner has decided the criteria])
  P -->|E123: a subagent that did not write it grades it, and never edits| g{Does it depart from its builder or architect reference?}
  g -->|E124: no, or only an accepted departure| holds[holds]
  g -->|E127: a departure the Council accepted in the piece's code spec| holds
  g -->|E124: a finding| strained[strained, and the gate does not pass]
  P -->|E125: Reconcile's fresh architecture review| g
  P -->|E126: the judge's model is not the producer's, or the same one, recorded as such| model[The verdict records the judge's model]
  P -->|E134: no subagent can be started for the judge| nj[No grade and no row; the piece is unevaluated, and the Council is told]
  P -->|E135: the judge's brief| own[It reads the section addressed to the judge, starts no subagent, edits no file, and returns findings, no verdict]
  strained -->|E128: the producer remediates by four rules| again[Graded again, up to four rounds per finding]
  again -->|E128: four failed rounds on one finding| council[The Council gets the finding]
  holds --> row[E129: one row keyed by the piece's spec, in the record beside it]
  strained --> row
  P -->|E129: the piece has its verdict| oE129[One row in the verdicts record beside the piece code spec]
  P -->|E162: a non-goal states a rule for the piece| g
  P -->|E164: skill check reports on a skill the base holds| bs[Also checked as it stands at the base, and the findings split by script]
```

- **E122** (derived) each lens reference's default, the builders, `cyber-sdd.architect`, and `cyber-sdd.oracle`, carries a Build half, how the producer builds forward against it, and a Grade half, how the judge grades backward against it. A repository's copy replaces both halves together. The default `cyber-sdd.builder.agent.skill`: build is `skill`'s `create` or `update`, finished only when `skill check` reports no failure the change added, warnings included (E164); grade is the judge running `skill check`.
  <!-- ail sdd.from: project-spec#R245, adr-0038 -->
- **E123** (derived) the gate has each changed piece graded by a subagent that did not write it, loading the piece's builder reference (E119) and `cyber-sdd.architect`. It reads the piece, its code spec, and those references; it never edits the piece and is never shown the Write's reasoning. A changed piece is one the call names or one the change's diff from its base touches, a verdict record not being a piece; with neither, the gate starts no judge and counts no piece as unjudged.
  <!-- ail sdd.from: project-spec#{R246, K16}, adr-0038; sdd.why: A gate over an unchanged tree counted an unchanged piece as unjudged and failed. -->
- **E124** (derived) a finding on a piece is that piece's verdict `strained`, and the gate does not pass while it stands, as for a criterion's `strained` verdict (E47); a piece with no finding holds. A `skill check` finding the base already has is the exception (E164).
  <!-- ail sdd.from: project-spec#{R246, R253} -->
- **E125** (derived) the fresh review of the changed code's structure that Reconcile asks is
  this judge: one cold reader of the implementation set, not two.
  <!-- ail sdd.from: project-spec#R246 -->
- **E126** (derived) by default the judge runs on a model other than
  the producer's, and its verdict records its model. When the harness has no second model, the judge runs on the
  producer's model and the record says so.
  <!-- ail sdd.from: project-spec#R249; sdd.decided-by: Council 2026-12-09 Q215; sdd.why: run and record -->
- **E127** (derived) a departure from a check that is not a criterion, which the Council accepted, is a
  decided statement in the piece's code spec naming the check ID and the reason, such as `SHP-3: the v1-source
  choice stays in prose`. The judge reads it and does not report that departure; it stands until the Council changes it,
  and it is not a `known-issue` mark (parent R173), which belongs to a criterion's row.
  <!-- ail sdd.from: project-spec#R250 -->
- **E128** (derived) when the judge fails a piece, the producer remediates by four rules: it substantiates the finding or marks it `contested`; it names the rule behind the finding and sweeps the other instances of it; it re-derives the fix from the rule; and it stops on a regression. After four failed rounds on one finding, the finding goes to the Council with the failing lines.
  <!-- ail sdd.from: project-spec#{R251, R258}; sdd.decided-by: Council 2026-12-13 {Q12, O25, J32}, cyber-sdd#314 {Q32, O44} -->
- **E129** (derived) the piece's verdict is one row in
  `<name>.verdicts.md` beside the piece's code spec, its criterion column the spec file's path relative to the
  package (the Council, F1 O1; the form moved here from parent R253 by an agent from the Council's decision
  2026-12-13, Q7 O12), written by
  `rules.mjs record code --criterion <spec file> --verdict holds|strained --judge <model>`, with the finding in
  `--reason` for `strained`.
  <!-- ail sdd.from: project-spec#R253; sdd.why: a row keyed by the piece's spec -->
- **E134** (decided) the judge, at the gate and in Reconcile's review
  (E125), always runs on a subagent, never in the session that built the piece. When no subagent can be started,
  `code-controller` grades nothing itself and records no judge row; at the gate the piece is `unevaluated`, so the gate
  does not pass (E48), and the return tells the Council the piece was not judged.
  <!-- ail sdd.from: project-spec#R278; sdd.decided-by: Council 2026-12-14 {O96, J150} -->
- **E135** (decided) the judge's brief points it at the section of
  the judge reference addressed to the judge, which says the reference's numbered steps are the controller's and carries
  all the judge needs: the judge starts no subagent, edits no file, does not report a departure the piece's code
  spec accepts (E127), and returns findings by check or rule, file, and line, or none, with no verdict.
  <!-- ail sdd.from: project-spec#{R278, R246}; sdd.decided-by: Council 2026-12-15 {O98, J160, J167, J168, J171} -->
- **E162** (assumed) at the gate, the judge is given the spec's non-goals with the changed pieces, and a changed piece that breaks or leaves out a rule a non-goal states for it is a finding on that piece (E124), named by the non-goal's ID.
  <!-- ail from: cyber-sdd#492; sdd.why: a Write's own account does not show that a non-goal's rule was built -->
- **E164** (assumed) at the gate, a `skill check` finding the change's base already has is reported apart and does not block: the skill is also checked as it stands at the base, `rules.mjs split-findings` splits the findings of the piece, and a piece whose findings are all at the base too is `known-failing`, its reason naming them, while one the change adds makes it `strained` (E124). With no change to compare, every finding is the change's own.
  <!-- ail from: project-spec#R245, cyber-sdd#492 -->

### Derive tests

(decided) Moved from the `spec-controller` skill's Derive tests mode.
<!-- ail sdd.decided-by: Council 2026-12-09 {Q222, O335} -->

```mermaid
flowchart TD
  Dt([A referenced criterion, on a Write that asks to derive tests])
  Dt -->|E116: it can be checked by a test of the project's stack, or is of a skill-instruction use case| t[A native, deterministic test or group named with its ID, or an eval case, and no .feature file]
  Dt -->|E117: it cannot become such a test| back[Returned to the caller for spec's Write, and no test is guessed]
  Dt -->|E118: deriving it would change what an existing test asserts| own[Returned to the caller for the owner, and the test is left as it is]
```

- **E116** (derived) each referenced criterion gets one
  native, deterministic test or group of the project's own test stack, with the criterion ID in its name; a criterion of
  a skill-instruction use case gets an eval case instead; no `.feature` file is written for an agent to run. A test that
  pins an encoding the spec leaves open is added freely.
  <!-- ail sdd.from: derive-tests; sdd.decided-by: Council 2026-12-09 {Q222, O335} -->
- **E117** (derived) a criterion that cannot become such
  a test is returned to the caller, to go to `spec-controller`'s Write, and no test is guessed for it.
  <!-- ail sdd.from: derive-tests; sdd.decided-by: Council 2026-12-09 {Q222, O335} -->
- **E118** (derived) deriving may add tests, never change
  them: a change to what an existing test asserts is returned to the caller for the owner, and the test is left as it
  is.
  <!-- ail sdd.from: derive-tests; sdd.decided-by: Council 2026-12-09 {Q222, O335} -->

## Accepted departures

- **E131** (decided) SHP-11: `code-controller.verdicts.md` and `code-controller.changes.md` stay beside
  this code spec, not under `references/`, because a verdict record and a statement record each sit beside
  the spec they record (`src/verdicts/record.spec.md` A1, `src/spec/record.spec.md` E4), where the scripts find
  them.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-13 {Q5, O5}, cyber-sdd#289 {Q140, O351} -->
- **E150** (decided) SHP-25: each bundled default copy of a shared reference (`cyber-sdd.oracle`) is generated from the plugin's own copy in `references/`, and `check:references` fails when one differs. `skill check` still counts the generated copies as repeats.
  <!-- ail sdd.from: project-spec#R250; sdd.decided-by: Council 2026-12-15 O111 -->
