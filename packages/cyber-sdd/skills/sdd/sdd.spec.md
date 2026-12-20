---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/sdd/README.md
  - ../../.agents/spec/session/README.md
sources:
  cyber-sdd: https://github.com/cyberuni/cyber-sdd
metadata:
  ail: "1.0"
---

# SDD: the plugin's entry point

(assumed) `sdd` is the plugin's main entry point, `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`). It takes a request
(a prompt) or a direct edit the Council made to any set. It is not a router: it reads the request as prose, works out
its intent, asks each set's controller what the intent implies for its set, and runs the workflows a lookup over their
declarations lists. `save` and `resume` are the only words it routes by.
It is the one skill through which the Council reaches the workflows and controllers: it asks the questions and records
the answers. It writes no statement, no verdict record, no mark, and no code or test itself, and judges no criterion:
`spec-controller` and `code-controller` hold the sets, and a workflow, such as `implement-workflow`, carries a change
between them.
  <!-- ail sdd.from: parent R221, parent R227, parent R216, F45; sdd.decided-by: Council 2026-12-08, Council 2026-12-09, cyber-sdd#294 -->

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from. The use cases and edges this skill
took from the workflow keep their IDs, as moved from `implement-workflow.spec.md` (the Council 2026-12-09, parent R227); a new
one takes the next ID above the workflow's, so an ID names one statement in either spec. In a moved statement,
"the workflow" that talks with the Council or puts a question to it reads as this entry point (parent R227).

- A1 (induced) The Council, which runs `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) and owns the project's intent.
  <!-- ail id: A1; sdd.from: skills/sdd/SKILL.md -->

## Use cases

### UC1 — Create a feature (A1)

- **Trigger:** the Council asks, in prose, for a feature the project does not have, as in `/sdd:sdd add a command that
  archives merged branches`.
- **Entry node:** `Q` in the request flowchart, then `Cr` in the create flowchart.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the Council's intent, and the project's specs and implementation.
- **Success:** the feature's spec and implementation agree in a complete change, and the Council has the purpose, the
  goals, what the result does, and each unsettled statement it rests on.
- **serves:** parent#R6, parent#R7, parent#R8, parent#R9, parent#R10, parent#R11, parent#R12, parent#R59
- **Extensions:**
  - UC1.1 (induced) The intent overlaps a feature, conflicts with a settled statement, or states no single purpose: the
    Council is asked, and no statement is written; a conflict with a settled statement is held as an open question of
    the spec until the Council answers (E35, E36, E37).
    <!-- ail id: UC1.1; sdd.from: skills/sdd/SKILL.md; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
  - UC1.2 (induced) The result misses the Council's need: the repair goes to the spec first when every criterion passed (E39),
    and runs as an update otherwise (E42).
    <!-- ail id: UC1.2; sdd.from: skills/sdd/SKILL.md -->

### UC2 — Update a feature (A1)

- **Trigger:** the Council edits the feature's statements or its code and asks for the rest to follow, or states a
  change to it in prose.
- **Entry node:** `Uf` in the update flowcharts.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, the Council's edit or words, and the project's specs and implementation.
- **Success:** the edit is held in a complete change in which the spec and the implementation agree, and the Council
  has the statements that changed, with their states, and the result. An update of a feature with a spec folder lists
  the feature's known issues for the Council to pick up (E98, E99).
- **serves:** parent#R14, parent#R15, parent#R16, parent#R17, parent#R18, parent#R21, parent#R22, parent#R23, parent#R24, parent#R25, parent#R28, parent#R71, parent#R75, parent#R76, parent#R77
- **Extensions:**
  - UC2.1 (induced) The feature has no spec and no implementation: the Council is told, and nothing changes (E43).
    <!-- ail id: UC2.1; sdd.from: skills/sdd/SKILL.md -->
  - UC2.2 (induced) The edit induces nothing the spec lacks: the Council is told, and the spec does not change (E46).
    <!-- ail id: UC2.2; sdd.from: skills/sdd/SKILL.md -->
  - UC2.3 (induced) The edit conflicts with a settled statement, or changes the purpose: the Council is asked (E50, E51, E52,
    E11).
    <!-- ail id: UC2.3; sdd.from: skills/sdd/SKILL.md -->

### UC3 — Deprecate a feature (A1)

- **Trigger:** the Council asks for a feature to be marked as going, naming its replacement, if any.
- **Entry node:** the deprecation table and `Dd` in the deprecation flowcharts.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's spec is marked deprecated and names its replacement, its code is unchanged, and every
  criterion keeps its verdict.
- **serves:** parent#R29, parent#R31, parent#R32, parent#R33, parent#R34, parent#R72, parent#R73
- **Extensions:**
  - UC3.1 (induced) The feature has no spec, is already deprecated, or its replacement has none: the Council is told or asked,
    and nothing is written (E57, E58, E59).
    <!-- ail id: UC3.1; sdd.from: skills/sdd/SKILL.md -->

### UC4 — Delete a feature (A1)

- **Trigger:** the Council asks for a feature to be deleted or removed.
- **Entry node:** `Dl` and `Dn` in the deletion flowcharts.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the project's specs and implementation.
- **Success:** the feature's spec, implementation, and tests are gone in a complete change, and nothing in the project
  refers to them.
- **serves:** parent#R35, parent#R37, parent#R39, parent#R74
- **Extensions:**
  - UC4.1 (induced) The feature does not exist: the Council is told, and nothing changes (E66).
    <!-- ail id: UC4.1; sdd.from: skills/sdd/SKILL.md -->
  - UC4.2 (induced) A settled statement of another feature depends on it: the Council is asked, and nothing is deleted (E67).
    <!-- ail id: UC4.2; sdd.from: skills/sdd/SKILL.md -->

### UC5 — Save the work on a feature (A1)

- **Trigger:** the Council runs `/sdd:sdd save`.
- **Entry node:** `A` in the arguments flowchart, then `So`, `St`, `Sa`, and `Sk` in the save flowcharts.
- **Entry points:** `/sdd:sdd save` (primary).
- **Inputs:** the session's work on the feature, its statements and their states, and its tracker item, if any.
- **Success:** one checkpoint holds the next step and what the Council settled, after the Council was offered a commit
  and a tracker update.
- **serves:** session#R41, session#R42, session#R43, session#R44, session#R45, session#R46
- **Extensions:**
  - UC5.1 (induced) The work holds nothing uncommitted: no commit is offered, and the checkpoint records that nothing is
    uncommitted (E77).
    <!-- ail id: UC5.1; sdd.from: skills/sdd/SKILL.md -->

### UC6 — Resume the work on a feature (A1)

- **Trigger:** the Council runs `/sdd:sdd resume`.
- **Entry node:** `A` in the arguments flowchart, then `Rf` and `Rc` in the resume flowcharts.
- **Entry points:** `/sdd:sdd resume` (primary).
- **Inputs:** the saved checkpoints, and the repository as it now stands.
- **Success:** the work continues from its next step, with every settled statement still settled, no answered
  question asked again, and each of the feature's known issues listed for the Council to pick up (E98, E99).
- **serves:** session#R47, session#R48, session#R49, session#R50, session#R51, session#R52
- **Extensions:**
  - UC6.1 (induced) No work is saved, its branch is checked out elsewhere, or several features are saved: the Council is told
    or asked, and nothing changes (E84, E85, E86).
    <!-- ail id: UC6.1; sdd.from: skills/sdd/SKILL.md -->
  - UC6.2 (induced) The changes since the save already did the next step: the Council is told, and it is not redone (E90).
    <!-- ail id: UC6.2; sdd.from: skills/sdd/SKILL.md -->

### UC8 — Author or review a design spec (A1)

- (directed) **Trigger:** the Council asks to write, revise, backfill, review, split, or preview a design spec.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q177, O211} -->
- **Entry node:** `Q` in the request flowchart, then `Sp` in the spec-work flowchart.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, spec folder, or source document, and what the Council asks of the spec.
- **Success:** the entry point called `spec-controller` by name with the request, wrote no statement itself, and the Council has
  what `spec-controller` returned.
- **Extensions:**
  - UC8.1 (assumed) The request needs a feature, spec folder, or source and names none: the Council
    is asked which, `spec-controller` is not called, and nothing changes (E121).
    <!-- ail id: UC8.1; sdd.from: skills/sdd/references/spec.md, F80 -->
  - UC8.2 (directed) `spec-controller` returns a section's open questions: the Council is asked each
    one, and the answers go back to `spec-controller` in the next call (E122, E123).
    <!-- ail id: UC8.2; sdd.from: parent R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->

### UC14 — Read a request and run the workflows it needs (A1)

- **Trigger:** the Council runs `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) with a prompt, or with a direct edit it made to a set.
- **Entry node:** `A` in the arguments flowchart, then `Q` in the request flowchart.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the Council's words, the files it edited, the controllers' returns, and the workflows' declarations.
- (assumed) **Success:** the intent is worked out from the prose, each set's controller was asked what it implies, the Council
  was asked only what an agent may not decide, and each workflow the lookup listed ran by name, with no path picked by
  a verb or a keyword in the request.
  <!-- ail sdd.from: parent R221, parent R227 -->
- **serves:** parent#R6, parent#R14, parent#R22, sdd#R233, sdd#R234, sdd#R236, sdd#R237
- **Extensions:**
  - UC14.1 (assumed) The request needs criteria, a feature,
    or a failing check and names none: the Council is asked which, nothing is called, and nothing changes (E124).
    <!-- ail id: UC14.1; sdd.from: F80, skills/implement-workflow/references/code.md -->
  - UC14.2 (assumed) The feature named has neither a spec
    folder nor an implementation: the Council is told, nothing is called, and nothing changes (E125).
    <!-- ail id: UC14.2; sdd.from: F80, skills/implement-workflow/references/code.md -->
  - UC14.3 (directed) A set the change
    touched fails its check, the spec set its readiness (parent K14) after `spec-controller`'s Write, or the implementation set
    its gate after a direct edit of the code (`code-controller`'s Reconcile, then its gate): its findings go to the Council, and
    no workflow runs (E142 to E144).
    <!-- ail id: UC14.3; sdd.from: parent R232, parent R238; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354} -->
  - UC14.4 (directed) Something unknown needs building to find out
    before the spec is ready: a spike outside any workflow, whose findings go to `spec-controller`'s Write (E145).
    <!-- ail id: UC14.4; sdd.from: parent R232; sdd.decided-by: Council 2026-12-09 {Q224, O338} -->
  - UC14.5 (directed) The request changes no set, such as one to implement
    criteria already in the spec or to fix a failing check: the spec's readiness is checked only when it has no
    standing readiness record for its current statements, and otherwise the lookup runs at once (E147 to E149).
    <!-- ail id: UC14.5; sdd.from: .agents/spec/sdd/README.md R237; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

UC7, a verb the workflow did not have, is retired: the entry point reads every request as prose and has no verbs to
lack (the Council 2026-12-09, parent R227). Its ID is not reused.

## Decision graph

### Arguments

```mermaid
flowchart TD
  A(["/sdd:sdd, with its arguments"])
  A -->|E131: save| sv[The save steps run]
  A -->|E132: resume| rs[The resume steps run]
  A -->|E133: anything else| pr[Read as prose: a leading word such as create, update, or delete is part of the request, not a command]
```

- E131 (directed) `save` stops work on a feature as the session spec says.
  <!-- ail id: E131; sdd.from: parent R227; sdd.decided-by: Council 2026-12-09 -->
- E132 (directed) `resume` continues saved work as the session spec says.
  <!-- ail id: E132; sdd.from: parent R227; sdd.decided-by: Council 2026-12-09 -->
- E133 (directed) every other request is read as prose. The entry point never
  picks a path by a verb or a keyword in it: create, update, deprecate, and delete are kinds of intent, not commands.
  <!-- ail id: E133; sdd.from: parent R227; sdd.decided-by: Council 2026-12-09 -->

### The request

```mermaid
flowchart TD
  Q([A request read as prose, or a direct edit])
  Q -->|E134: the intent, worked out| ask[Each set's controller is asked, by Ask, what the intent implies for its set and whether the set holds it]
  Q -->|E124: it needs criteria, a feature, or a failing check and names none| nn[The Council is asked which, nothing is called, and nothing changes]
  Q -->|E125: the feature named has neither a spec folder nor an implementation| ne[The Council is told, nothing is called, and nothing changes]
  ask --> sets[The sets the intent or the edit touches]
  sets -->|E135: listed by scripts/rules.mjs workflows| look[The workflows that own or read each set, by their declarations]
  look -->|E136: each workflow listed| run[Run by name with the intent and the references, and what it returns goes to the Council]
  run -->|E146: the name it runs by| wn[The skill sdd.workflows names for it, sdd:workflow by default, or a stub in a test]
```

- E134 (directed) the entry point works out the intent from
  the request and finds the sets it touches by asking each set's controller, `spec-controller` and `code-controller`, with an Ask that
  carries the intent. Spec-only work, which is writing or reviewing a design spec or answering its questions, asks
  `spec-controller` alone and calls `code-controller` not at all.
  <!-- ail id: E134; sdd.from: parent R227; sdd.decided-by: Council 2026-12-09, Council 2026-12-11 {Q264, O451} -->
- E135 (directed) the workflows to run are found by a lookup over their
  declarations, not by a judgment: `scripts/rules.mjs workflows <set>...` lists the workflows that own or read each
  set (`src/workflows/lookup.spec.md`).
  <!-- ail id: E135; sdd.from: parent R221; sdd.decided-by: Council 2026-12-08 -->
- E136 (assumed) each workflow the lookup lists is loaded by name, `sdd:<workflow>`,
  with the intent and the references to the criteria the controllers returned. It runs in this session, so its
  questions reach the Council through the entry point. A set no workflow declares is raised to the Council as an
  obligation and not written (parent R257; was R225, before R257 was split from it).
  <!-- ail id: E136; sdd.from: parent R221, parent R222, parent R223 -->
- E146 (assumed) the skill a workflow runs as is the one the `sdd.workflows` setting names for it,
  `sdd:<workflow>` by default, as `sdd.controllers` names the controllers; an eval of the entry point replaces the
  workflow's skill with a built-in stub of the eval runner, so the case checks what the entry point sent, apart from
  what the workflow did ([sdd](../../.agents/spec/sdd/README.md) R236).
  <!-- ail id: E146; sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- E124 (assumed) a request
  to implement criteria, start a feature from its code, or fix a failing check that names no criteria, feature, or
  failing check goes to the Council as a question, and nothing is called.
  <!-- ail id: E124; sdd.from: F80, skills/implement-workflow/references/code.md -->
- E125 (assumed) a feature that has neither a spec folder nor an implementation is told to the Council, and
  nothing is called.
  <!-- ail id: E125; sdd.from: F80, skills/implement-workflow/references/code.md -->

### The check before the workflows

(directed) Every workflow lookup runs only after each set the change touched has passed its check: the spec set its readiness
(parent K14), the implementation set its gate.
  <!-- ail sdd.from: parent R232, parent R238; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354} -->

```mermaid
flowchart TD
  Gt([A set the request or the edit changed, before the lookup])
  Gt -->|E142: it passes its check, the spec set its readiness| lk[The workflows that read or own it are found by the lookup and run]
  Gt -->|E143: it fails its check| ff[Its findings go to the Council, the change stays in the set, and no workflow runs]
  Ce([A direct edit of the code])
  Ce -->|E144: before any workflow| cg[code's Reconcile, then code's gate over the criteria the edit touches, then the lookup]
  Sk([Code built to test something out before the spec is ready])
  Sk -->|E145: a spike| sp[Throwaway code outside any workflow; its findings go to spec's Write, and no workflow runs before the spec is ready]
  Nc([A request that changed no set, before the lookup])
  Nc -->|E147: the spec's readiness record stands| go[The lookup runs at once, and spec is not asked for readiness]
  Nc -->|E148: no standing readiness record| rd[spec is sent Ready, and the lookup runs once it returns the spec ready]
  rd -->|E149: spec returns the spec not ready| nr[Its reasons go to the Council, and no workflow runs]
```

- E142 (directed) the lookup runs only once
  each set the change touched passes its check: after `spec-controller`'s Write for a new feature, an update, a repair after a
  missed need, a deprecation, a deletion, or spec work, the spec's readiness, as `spec-controller`'s return gives it.
  <!-- ail id: E142; sdd.from: parent R232, parent R238; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354} -->
- E143 (directed) a set that fails its
  check stays as it is: its findings go to the Council, and no workflow runs. E138 is this edge for spec work.
  <!-- ail id: E143; sdd.from: parent R231, parent R232, parent R238; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354} -->
- E144 (directed) a direct edit of the code goes to `code-controller`'s
  Reconcile and then to `code-controller`'s gate over the criteria the edit touches, before `implement-workflow` carries it up.
  <!-- ail id: E144; sdd.from: parent R232; sdd.decided-by: Council 2026-12-09 {Q224, O338} -->
- E145 (directed) code built before the spec is ready, to test something out, is a spike: throwaway code outside any
  workflow, none of it kept as the implementation. Its findings go to `spec-controller`'s Write, and the spec is ready before any
  workflow runs ("passes its gate" revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238).
  <!-- ail id: E145; sdd.from: parent R232; sdd.decided-by: Council 2026-12-09 {Q224, O338} -->
- E147 (directed) when a request changed no set, such as one to
  implement criteria already in the spec or to fix a failing check, and the spec's readiness record stands for its
  current statements (`rules.mjs stale --file <record> --ready --spec <spec>`, `src/verdicts/read.spec.md` UC3), the
  lookup runs at once, and `spec-controller` is not asked for readiness. A request to start a feature from its code is not such a
  request: the statements `code-controller` induces change the spec set, so E142 holds.
  <!-- ail id: E147; sdd.from: .agents/spec/sdd/README.md R237; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- E148 (directed) when the spec has no standing readiness record, the
  entry point sends `spec-controller` a Ready call, and the lookup runs once `spec-controller` returns the spec ready.
  <!-- ail id: E148; sdd.from: .agents/spec/sdd/README.md R237; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- E149 (assumed) when `spec-controller` returns the spec not ready, its reasons go to the
  Council, and no workflow runs.
  <!-- ail id: E149; sdd.from: parent R231; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

### Calls

(assumed) The entry point talks to a controller through the same three calls as a workflow, with the same shapes
(`implement-workflow.spec.md` E3 to E5), and it adds a Gate to `code-controller` after a direct edit of the code (E141, E144). The controller each call goes to is the one `sdd.controllers` names (E115).
  <!-- ail sdd.from: parent R227 -->

| Edge | Call | The entry point sends | The controller returns |
| --- | --- | --- | --- |
| E139 | Ask | an intent | what it implies for its set, and whether the set already holds it |
| E140 | Write | the Council's words, placed as parent R1 says | what it wrote |
| E141 | Reconcile | a direct edit the Council made to the set | what it kept, changed, and added |
| E141 | Gate | the criteria a direct edit of the code touches, to `code-controller` | each criterion's verdict, and whether the gate passes |

- E139 (assumed) an Ask sends the intent and returns what it implies for the controller's set, and whether the set already holds it.
  <!-- ail id: E139; sdd.from: `implement-workflow.spec.md` E3, parent R227 -->
- E140 (assumed) a Write sends the Council's words, split into parts, to `spec-controller`, which places them and returns what it wrote.
  <!-- ail id: E140; sdd.from: `implement-workflow.spec.md` E4 -->
- E141 (assumed) a direct edit the Council made to a set goes to that set's controller as a Reconcile, which checks it within the set and returns what it kept, changed, and added, after the Ask every request sends. For a direct edit of the code, a Gate then sends `code-controller` the criteria the edit touches, and it returns each criterion's verdict and whether the gate passes (E144).
  <!-- ail id: E141; sdd.from: parent R221; sdd.decided-by: Council 2026-12-11 F220 -->
- E115 (directed) the controller each call goes to is the skill the
  setting `sdd.controllers` names, `sdd:spec-controller` and `sdd:code-controller` by default, loaded by that name with the Skill tool; a
  subagent that does a controller's work loads it by the same name, and no call is made to a controller the setting
  does not name.
  <!-- ail id: E115; sdd.from: parent R213, parent R70, `implement-workflow.spec.md` E115; sdd.decided-by: Council 2026-12-04 O181 -->

### The Council's words

```mermaid
flowchart TD
  W([The Council's words, sent to spec for placement])
  W -->|E6: sent by the session that talks with the Council| main[Split into parts, firmness read, where noted, and placed by spec as approved, directed, or tentative]
  W -->|E7: sent on a subagent's call| sub[Placed only as induced or assumed]
```

- E6 (directed) the session that talks with the Council lifts
  its words, splits them into parts, reads how firm each part is, notes where the words are, and sends the parts to
  `spec-controller` through Ask and Write; `spec-controller` places them, and only this session's calls place a statement as approved,
  directed, or tentative.
  <!-- ail id: E6; sdd.from: Q61, parent R1, parent R3 -->
- E7 (approved) a subagent's calls place only induced or assumed statements.
  <!-- ail id: E7; sdd.from: Q61 -->

### Questions for the Council

```mermaid
flowchart TD
  Qc([A return that only the Council can answer])
  Qc -->|E11: a conflict with a settled statement| council[To the Council, and its answer sent back to spec's Write as an approved statement]
  Qc -->|E16: a purpose or goal code induced| goal[To the Council for approval before the spec's readiness check]
```

- E11 (directed) a conflict with a settled statement that a controller returns goes to
  the Council, naming only the smallest set of statements that conflict, and the workflow sends the Council's answer
  back as an approved statement. The workflow resolves no conflict itself.
  <!-- ail id: E11; sdd.from: parent R53, parent R67 -->
- E16 (directed) a purpose or goal induced from code
  goes to the Council for approval before the spec's readiness check (parent K14).
  <!-- ail id: E16; sdd.from: parent R25, parent R238; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->

### Hand-off

(assumed) The entry point gives the Council the hand-off a workflow returns (`implement-workflow.spec.md` E33, E34, E94, E95), and adds
what only it knows: the Council's words it placed.
  <!-- ail sdd.from: parent R227 -->

| Edge | The run | The reply also gives |
| --- | --- | --- |
| E31 | a new feature | each unsettled statement the feature rests on, tentative first, and each criterion placed from the Council's words, with its verdict |
| E32 | an update by an edit of statements | each statement the Council edited, with its state, each criterion's verdict from the gate (`references/update.md` Every reply), and the unsettled statements the result rests on |

- E31 (induced) the result of creating a feature names each
  unsettled statement it rests on, and each criterion placed from the Council's words with its verdict.
  <!-- ail id: E31; sdd.from: parent R7, parent R59, parent R5, parent R57 -->
- E32 (induced) at the end of an update, the Council gets each statement it
  edited, with its state, beside the criteria's verdicts and the unsettled statements the result rests on.
  <!-- ail id: E32; sdd.from: parent R16 -->

### Create

```mermaid
flowchart TD
  Cr([spec's return on the Ask with a new feature's intent, before any Write])
  Cr -->|E35: it names an overlapping feature| ov[The Council is asked whether to update that feature or create a new one, and nothing is written]
  Cr -->|E36: the intent conflicts with a settled statement of another spec| cf[The Council is asked which holds; the conflict is held as an open question, and no statement is written]
  Cr -->|E37: the intent states no single purpose| np[The Council is asked to narrow it or split it, and nothing is written]
  Cr -->|E38: none of these| wr[spec's Write places the words and writes the spec, and the workflows the lookup lists run]
```

- E35 (induced) before any Write for a new feature, the intent goes to
  `spec-controller` in an Ask, and an overlapping feature it names is put to the Council: update it, or create a new one.
  <!-- ail id: E35; sdd.from: parent R8, parent G7 -->
- E36 (directed) an intent that conflicts with a settled statement of another
  feature goes to the Council, and no statement is written; `spec-controller` holds the conflict as an open question of the spec
  until the Council answers (`spec-controller.spec.md` E48).
  <!-- ail id: E36; sdd.from: parent R9, parent R238; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
- E37 (induced) `spec-controller`'s return on the Ask says the
  intent states no single purpose, and the entry point puts it to the Council, to narrow it or split it into several
  features.
  <!-- ail id: E37; sdd.from: parent R10; sdd.decided-by: Council 2026-12-11 F222 -->
- E38 (induced) with none of these, the Write follows, and
  once the spec is ready (E142) the workflows the lookup lists run (E135), to a complete change.
  <!-- ail id: E38; sdd.from: parent R6, parent R221, parent R232; sdd.decided-by: Council 2026-12-09 {Q224, O338}; sdd.why: the workflows run, not a loop of the entry point -->

```mermaid
flowchart TD
  Mn([The Council says a created feature missed its need])
  Mn -->|E39: every criterion passed| sp[The repair goes to spec's Write first]
  sp -->|E40: spec returns criteria added or changed| refs[Once the spec is ready, implement runs with only their references]
  sp -->|E41: spec returns none| none[implement does not run for the miss]
  Mn -->|E42: a criterion did not pass| upd[The Council's words are placed as parent R1 says, and run as an update of the feature]
```

- E39 (induced) when every criterion passed and the result still missed,
  the repair goes to the spec controller first.
  <!-- ail id: E39; sdd.from: parent R12 -->
- E40 (induced) once
  the repaired spec is ready (E142), `implement-workflow` runs with only the references to the criteria the spec
  controller returns.
  <!-- ail id: E40; sdd.from: parent R221, parent R222, parent R232; sdd.decided-by: Council 2026-12-09 {Q224, O338}; sdd.why: `implement-workflow` now carries the criteria to `code-controller` -->
- E41 (induced) with no changed criterion, no workflow runs for the miss.
  <!-- ail id: E41; sdd.from: parent R221 -->
- E42 (induced) otherwise the Council's words, and each statement it
  edited as approved, run as an update of the feature.
  <!-- ail id: E42; sdd.from: parent R11, parent UC1.5 -->

### Update

```mermaid
flowchart TD
  Uf(["The feature a request to update names"])
  Uf -->|E43: it has no spec folder and no implementation| none[The Council is told, and nothing changes]
  Uf -->|E44: it has an implementation and no spec folder| ind[Its first statements are induced from the code, and its purpose and goals go to the Council]
  Uf -->|E45: it has a spec folder| end1[Which end changed is found]
```

- E43 (induced) a feature with no spec folder and no implementation is
  reported to the Council, and nothing changes.
  <!-- ail id: E43; sdd.from: parent R71, parent R75 -->
- E44 (induced) a feature with code and no spec gets its first statements from
  its code, and its purpose and goals go to the Council (E16).
  <!-- ail id: E44; sdd.from: parent R77 -->
- E45 (approved) a feature with a spec goes on to find which end changed.
  <!-- ail id: E45; sdd.decided-by: Council 2026-12-01 F16 -->

```mermaid
flowchart TD
  Ue([code's induction from the code changed since the spec last changed, against the spec, and the Council's edits])
  Ue -->|E46: no statement edited, and the code induces none the spec lacks or contradicts| same[The Council is told, and spec is sent nothing]
  Ue -->|E47: statements edited, and the code induces none new| spec[The spec end runs]
  Ue -->|E48: no statement edited, and the code induces one the spec lacks or contradicts| code[The implementation end runs, its statements sent to spec]
  Ue -->|E49: both| both[Both ends run in parallel and meet in one reconciled state]
```

- E46 (induced) when the induced statements agree with the spec's and
  no statement was edited, the Council is told, and the spec controller is sent nothing.
  <!-- ail id: E46; sdd.from: parent R76 -->
- E47 (approved) an edit of statements runs down from the spec.
  <!-- ail id: E47; sdd.from: parent R14; sdd.decided-by: Council 2026-12-01 F16 -->
- E48 (approved) an edit of the code runs up through the induced
  statements (E15).
  <!-- ail id: E48; sdd.from: parent R22; sdd.decided-by: Council 2026-12-01 F16 -->
- E49 (directed) when both ends changed, both run, and the result is one
  reconciled state in which each statement the Council edited is approved.
  <!-- ail id: E49; sdd.from: parent R28 -->

```mermaid
flowchart TD
  Ua([spec's return on the Ask with the edit, before any Write])
  Ua -->|E50: it conflicts with another settled statement of the same feature| same[The Council is asked, and other features are checked only after its answer]
  Ua -->|E51: it conflicts with a settled statement of another feature| other[The Council is asked which holds]
  Ua -->|E52: it changes the purpose so far that it no longer describes the feature| purp[The Council is asked whether to update this feature or create a new one, and nothing is written]
  Ua -->|E53: none of these| wr[spec's Write: each edited statement approved, and each unsettled statement derived from one revised, with the revision recorded]
```

- E50 (induced) the conflict goes to the Council before the edit is checked
  against other features.
  <!-- ail id: E50; sdd.from: parent R17, parent G7 -->
- E51 (induced) the conflict goes to the Council.
  <!-- ail id: E51; sdd.from: parent R18 -->
- E52 (induced) before any Write, the edit goes to `spec-controller` in an Ask, and an
  edit that changes the purpose so far that it no longer describes the feature is put to the Council; `create` runs
  when it picks a new feature.
  <!-- ail id: E52; sdd.from: parent R21 -->
- E53 (induced) each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it, as K7 allows, with the revision recorded.
  <!-- ail id: E53; sdd.from: parent R15, parent R19 -->

### Deprecate

One row per state of the Ask's return, before any Write.

| Edge | The feature | Already deprecated | The replacement named | Outcome |
| --- | --- | --- | --- | --- |
| E57 | has no spec folder | any | any | the Council is told, and nothing changes |
| E58 | has a spec | yes | none, or the one recorded | the Council is told, and nothing changes |
| E59 | has a spec | any | one with no spec | the Council is asked whether to create it first or deprecate without it, and nothing is written |
| E60 | has a spec | yes | another, with a spec | spec's Write changes the recorded replacement |
| E61 | has a spec | no | one with a spec, or none | spec's Write marks it deprecated, naming the replacement |

- E57 (induced) a feature that does not exist is reported, and nothing
  changes.
  <!-- ail id: E57; sdd.from: parent R72 -->
- E58 (induced) a feature already deprecated is reported, and no Write is
  sent, when the Council named no other replacement.
  <!-- ail id: E58; sdd.from: parent R34 -->
- E59 (induced) when the replacement does not exist, the Council is asked
  whether to create it first or to deprecate without it, and no Write is sent until it answers.
  <!-- ail id: E59; sdd.from: parent R32 -->
- E60 (induced) a different replacement goes on to the Write.
  <!-- ail id: E60; sdd.from: .agents/spec/sdd/README.md -->
- E61 (induced) `spec-controller`'s Write names the feature and its
  replacement, if one was named, so the spec is marked deprecated; the result is a complete change (parent K9).
  <!-- ail id: E61; sdd.from: parent R29, parent R31, parent R73 -->

```mermaid
flowchart TD
  Dd([The features spec's return lists as depending on the feature])
  Dd -->|E62: one or more| shown[Shown to the Council, and the deprecation goes on without waiting]
  Dd -->|E63: none| no[No dependent is shown]
```

- E62 (induced) dependents are shown to the Council, and the deprecation
  goes on.
  <!-- ail id: E62; sdd.from: parent R33 -->
- E63 (induced) with none, nothing about dependents is shown.
  <!-- ail id: E63; sdd.from: .agents/spec/sdd/README.md -->

### Delete

```mermaid
flowchart TD
  Dl([spec's and code's returns on the Ask with the feature, before any Write])
  Dl -->|E66: no spec folder and no implementation| none[The Council is told, and nothing changes]
  Dl -->|E67: a settled statement of another feature depends on it| council[The Council is asked, naming the smallest set of statements that conflict; the conflict is held as an open question, and nothing is deleted]
  Dn([Whether spec's return says the feature was deprecated])
  Dn -->|E69: it was not| warn[The Council is warned in the reply, and the deletion goes on]
  Dn -->|E70: it was| nowarn[No warning]
  Dw([spec's Write of the deletion returned])
  Dw -->|E151: it reports each feature it revised ready| run[The workflows run with the parts code's Ask returned as shared]
```

- E66 (induced) a feature that does not exist is reported, and nothing
  changes.
  <!-- ail id: E66; sdd.from: parent R74 -->
- E67 (induced) a settled statement of another feature that depends on
  it goes to the Council, naming the smallest set of statements that conflict; `spec-controller` holds the conflict as an open
  question of the spec (`spec-controller.spec.md` E48), and nothing is deleted until the Council answers.
  <!-- ail id: E67; sdd.from: parent R37, parent G7, parent R238; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
- E69 (induced) a feature not deprecated first draws a warning in the
  reply, and the deletion goes on without waiting.
  <!-- ail id: E69; sdd.from: parent R39 -->
- E70 (induced) a deprecated feature draws no warning.
  <!-- ail id: E70; sdd.from: .agents/spec/sdd/README.md -->
- E151 (directed) after `spec-controller`'s Write of the deletion, which
  revises the unsettled statements of other features that depended on the feature, the entry point waits for `spec-controller` to
  report each feature it revised ready before it runs the workflows, as it does after a Write that creates a feature.
  <!-- ail id: E151; sdd.from: sdd E142, .agents/spec/sdd/README.md R237; sdd.decided-by: Council 2026-12-11 {Q261, O425, F193} -->

### Known issues

```mermaid
flowchart TD
  Kl([The feature's known issues, when work on it resumes: on /sdd:sdd resume, or on an update of a feature with a spec folder])
  Kl -->|E98: one or more| ls[Each is listed with its reason, for the Council to pick up]
  Kl -->|E99: none| nols[No known issue is listed]
```

- E98 (directed) when work on a feature resumes, by `/sdd:sdd resume` or
  by an update of a feature that has a spec folder, each of its known issues is listed, with its reason, for
  the Council to pick up.
  <!-- ail id: E98; sdd.from: parent R173, parent R227; sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-09 {Q219, O321} -->
- E99 (induced) a feature with no known issue has none listed.
  <!-- ail id: E99; sdd.from: parent R173 -->

### Spec work

```mermaid
flowchart TD
  Sp(["A request to write, revise, backfill, review, split, or preview a design spec"])
  Sp -->|E121: nothing is named for a request that needs a feature, spec folder, or source| na[The Council is asked which, spec is not called, and nothing changes]
  Sp -->|E116: the request| sc[spec is called by name with the request, and what it returns goes to the Council]
  sc -->|E122: spec returns a section's open questions| oq[The Council is asked each one, and the entry point writes no statement]
  oq -->|E123: the Council answers| an[The answers go to spec in the next call, in the Council's words]
  Sp -->|E117: a new feature's spec is ready| rf[The workflows that read the spec are found by lookup and run with the references to its criteria]
  Sp -->|E138: the spec is not ready| ff[The readiness findings go to the Council, and no workflow runs]
```

- E116 (directed) a request to write,
  revise, backfill, review, split, or preview a design spec goes to the entry point, which calls `spec-controller` by name with
  the request, writes no statement itself, and gives the Council what `spec-controller` returned. Deriving tests from a spec is
  an intent `implement-workflow` carries (`implement-workflow.spec.md` E137).
  <!-- ail id: E116; sdd.from: parent R216, parent R70, parent R227, parent R222, parent R241; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q219, O321, Q222, O335, Q240, O384} -->
- E117 (directed) spec work is checked within the spec set first, by the spec's readiness (parent
  K14). Only once the spec of a new feature is ready are the workflows that read the spec found by lookup (E135) and
  run with the references to its criteria (E136), so `implement-workflow` picks the spec up.
  <!-- ail id: E117; sdd.from: parent R231; sdd.decided-by: Council 2026-12-09 {Q220, O330, Q230, O354} -->
- E138 (directed) when the spec is not
  ready in spec work, the change stays in the spec set: the readiness findings go to the Council, and no workflow
  runs.
  <!-- ail id: E138; sdd.from: parent R231, parent R238; sdd.decided-by: Council 2026-12-09 {Q220, O330, Q230, O354} -->
- E121 (assumed) a request of spec work that needs a feature, spec folder,
  or source and names none goes to the Council as a question, and `spec-controller` is not called.
  <!-- ail id: E121; sdd.from: skills/sdd/references/spec.md, F80 -->
- E122 (directed) `spec-controller` asks the Council nothing: it returns each
  section's open questions to its caller, and the entry point puts each to the Council and writes no statement itself.
  <!-- ail id: E122; sdd.from: parent R216, parent R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->
- E123 (directed) the Council's answers go back to `spec-controller` in the entry point's next
  call, in the Council's words, and `spec-controller` records them (`spec-controller.spec.md` E81).
  <!-- ail id: E123; sdd.from: parent R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->

### Save

(induced) `/sdd:sdd save` saves through `repobuddy:checkpoint` and adds the commit and the tracker update on top; it runs no
workflow. The checkpoint names the next step (K12), each settled statement and its state, each question the Council
answered with its answer, each open question, and each change not committed, so a later session continues without
asking the Council again what it settled.
  <!-- ail sdd.from: .agents/spec/session/README.md R41 -->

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

- E76 (induced) before the checkpoint, a commit of each coherent unit
  is offered apart.
  <!-- ail id: E76; sdd.from: .agents/spec/session/README.md R42, .agents/spec/session/README.md R43 -->
- E77 (directed) when the work holds nothing uncommitted, no commit is
  offered, and the checkpoint records that nothing is uncommitted.
  <!-- ail id: E77; sdd.decided-by: Council 2026-12-01 Q101 -->
- E78 (induced) an update of the tracker item is offered, as a separate offer.
  <!-- ail id: E78; sdd.from: .agents/spec/session/README.md R42 -->
- E79 (induced) with no tracker item, no tracker update is offered.
  <!-- ail id: E79; sdd.from: .agents/spec/session/README.md R44 -->
- E80 (induced) an accepted offer is carried out before the checkpoint is written.
  <!-- ail id: E80; sdd.from: .agents/spec/sdd/README.md -->
- E81 (induced) a declined change is recorded in the checkpoint as not
  committed, and the checkpoint is written whatever the answers.
  <!-- ail id: E81; sdd.from: .agents/spec/session/README.md R43, .agents/spec/session/README.md R46 -->
- E82 (induced) saved work is written to the earlier checkpoint's slug, so it is
  replaced, not duplicated.
  <!-- ail id: E82; sdd.from: .agents/spec/session/README.md R45 -->
- E83 (induced) with no earlier checkpoint, one is written.
  <!-- ail id: E83; sdd.from: .agents/spec/session/README.md R41 -->

### Resume

(assumed) `/sdd:sdd resume` reads the checkpoint through `repobuddy:checkpoint` and continues the work; it runs no loop of its
own.
  <!-- ail -->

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

- E84 (induced) with no saved work, the Council is told, and nothing changes.
  <!-- ail id: E84; sdd.from: .agents/spec/session/README.md R52 -->
- E85 (induced) a branch checked out in another checkout is reported with where,
  and nothing changes in this checkout.
  <!-- ail id: E85; sdd.from: .agents/spec/session/README.md R51 -->
- E86 (induced) with several features saved, the Council is asked which to
  resume, and none is resumed before the answer.
  <!-- ail id: E86; sdd.from: .agents/spec/session/README.md R50 -->
- E87 (induced) after a resume, each statement the
  checkpoint records as settled is still settled, and the Council is asked nothing the checkpoint records as answered.
  <!-- ail id: E87; sdd.from: parent K7, .agents/spec/session/README.md R47, .agents/spec/session/README.md R48 -->
- E88 (induced) the work continues from the checkpoint's
  next step, and the session changes no code or test itself: a next step that would change one goes through the
  readiness check (E147, E148), then the workflow the lookup finds.
  <!-- ail id: E88; sdd.from: .agents/spec/session/README.md R47; sdd.decided-by: Council 2026-12-16 {F34, O158} -->
- E89 (induced) the implementation controller induces statements from
  the changed code, which are reconciled with the spec as an edit of the implementation before the work continues, and
  each verdict whose record no longer matches (parent R58) runs again.
  <!-- ail id: E89; sdd.from: parent K9, .agents/spec/session/README.md R49 -->
- E90 (induced) when the changes already completed the next step, the Council is told, and the step is
  not redone.
  <!-- ail id: E90; sdd.from: .agents/spec/sdd/README.md -->

## Accepted departures

- E154 (directed) SHP-11: `sdd.verdicts.md` and `sdd.changes.md` stay beside this functional
  spec, not under `references/`, because a verdict record and a statement record each sit beside the spec they record
  (`src/verdicts/record.spec.md` A1, `src/spec/record.spec.md` E4), where the scripts find them.
  <!-- ail id: E154; sdd.decided-by: cyber-sdd#289 {Q140, O351} -->
- E152 (directed) SHP-22: the shared sections of `SKILL.md` link the references
  each workflow reads, though each is used by only some of the parts, so an edit to one makes every case stale. It
  stands until the references move into the parts that use them
  ([cyber-sdd#282](https://github.com/cyberuni/cyber-sdd/issues/282)).
  <!-- ail id: E152; sdd.decided-by: Council 2026-12-14 {J141, O84} -->
- E153 (directed) SHP-25: the bundled default copy of `sdd.controllers` stays identical
  to the copy `implement-workflow` ships, checked by `src/references/copies.test.ts`, until plugin-level reference
  owners replace the copies.
  <!-- ail id: E153; sdd.decided-by: Council 2026-12-15 O111 -->
