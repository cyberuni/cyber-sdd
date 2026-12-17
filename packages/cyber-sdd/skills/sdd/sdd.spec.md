---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/sdd/README.md
  - ../../.agents/spec/session/README.md
---

# SDD: the plugin's entry point

`sdd` is the plugin's main entry point, `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) (directed, the Council 2026-12-08, parent R221). It takes a request
(a prompt) or a direct edit the Council made to any set. It is not a router: it reads the request as prose, works out
its intent, asks each set's controller what the intent implies for its set, and runs the workflows a lookup over their
declarations lists (directed, the Council 2026-12-09, parent R227). `save` and `resume` are the only words it routes by.
It is the one skill through which the Council reaches the workflows and controllers: it asks the questions and records
the answers. It writes no statement, no verdict record, no mark, and no code or test itself, and judges no criterion:
`spec-controller` and `code-controller` hold the sets, and a workflow, such as `implement-workflow`, carries a change
between them. (assumed, from parent R216, R221, R227; revised by an agent from the Council's decision F45,
cyber-sdd#294, 2026-12-17)

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from. The use cases and edges this skill
took from the workflow keep their IDs, as moved from `implement-workflow.spec.md` (the Council 2026-12-09, parent R227); a new
one takes the next ID above the workflow's, so an ID names one statement in either spec. In a moved statement,
"the workflow" that talks with the Council or puts a question to it reads as this entry point (parent R227).

- A1 (induced, from `SKILL.md`) The Council, which runs `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) and owns the project's intent.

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
  - UC1.1 (induced, from `SKILL.md`; revised by an agent from the Council's decision Q231 O357, 2026-12-09; was: the
    Council is asked, and nothing is written) The intent overlaps a feature, conflicts with a settled statement, or states no single purpose: the
    Council is asked, and no statement is written; a conflict with a settled statement is held as an open question of
    the spec until the Council answers (E35, E36, E37).
  - UC1.2 (induced, from `SKILL.md`) The result misses the Council's need: the repair goes to the spec first when every criterion passed (E39),
    and runs as an update otherwise (E42).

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
  - UC2.1 (induced, from `SKILL.md`) The feature has no spec and no implementation: the Council is told, and nothing changes (E43).
  - UC2.2 (induced, from `SKILL.md`) The edit induces nothing the spec lacks: the Council is told, and the spec does not change (E46).
  - UC2.3 (induced, from `SKILL.md`) The edit conflicts with a settled statement, or changes the purpose: the Council is asked (E50, E51, E52,
    E11).

### UC3 — Deprecate a feature (A1)

- **Trigger:** the Council asks for a feature to be marked as going, naming its replacement, if any.
- **Entry node:** the deprecation table and `Dd` in the deprecation flowcharts.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's spec is marked deprecated and names its replacement, its code is unchanged, and every
  criterion keeps its verdict.
- **serves:** parent#R29, parent#R31, parent#R32, parent#R33, parent#R34, parent#R72, parent#R73
- **Extensions:**
  - UC3.1 (induced, from `SKILL.md`) The feature has no spec, is already deprecated, or its replacement has none: the Council is told or asked,
    and nothing is written (E57, E58, E59).

### UC4 — Delete a feature (A1)

- **Trigger:** the Council asks for a feature to be deleted or removed.
- **Entry node:** `Dl` and `Dn` in the deletion flowcharts.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the project's specs and implementation.
- **Success:** the feature's spec, implementation, and tests are gone in a complete change, and nothing in the project
  refers to them.
- **serves:** parent#R35, parent#R37, parent#R39, parent#R74
- **Extensions:**
  - UC4.1 (induced, from `SKILL.md`) The feature does not exist: the Council is told, and nothing changes (E66).
  - UC4.2 (induced, from `SKILL.md`) A settled statement of another feature depends on it: the Council is asked, and nothing is deleted (E67).

### UC5 — Save the work on a feature (A1)

- **Trigger:** the Council runs `/sdd:sdd save`.
- **Entry node:** `A` in the arguments flowchart, then `So`, `St`, `Sa`, and `Sk` in the save flowcharts.
- **Entry points:** `/sdd:sdd save` (primary).
- **Inputs:** the session's work on the feature, its statements and their states, and its tracker item, if any.
- **Success:** one checkpoint holds the next step and what the Council settled, after the Council was offered a commit
  and a tracker update.
- **serves:** session#R41, session#R42, session#R43, session#R44, session#R45, session#R46
- **Extensions:**
  - UC5.1 (induced, from `SKILL.md`) The work holds nothing uncommitted: no commit is offered, and the checkpoint records that nothing is
    uncommitted (E77).

### UC6 — Resume the work on a feature (A1)

- **Trigger:** the Council runs `/sdd:sdd resume`.
- **Entry node:** `A` in the arguments flowchart, then `Rf` and `Rc` in the resume flowcharts.
- **Entry points:** `/sdd:sdd resume` (primary).
- **Inputs:** the saved checkpoints, and the repository as it now stands.
- **Success:** the work continues from its next step, with every settled statement still settled, no answered
  question asked again, and each of the feature's known issues listed for the Council to pick up (E98, E99).
- **serves:** session#R47, session#R48, session#R49, session#R50, session#R51, session#R52
- **Extensions:**
  - UC6.1 (induced, from `SKILL.md`) No work is saved, its branch is checked out elsewhere, or several features are saved: the Council is told
    or asked, and nothing changes (E84, E85, E86).
  - UC6.2 (induced, from `SKILL.md`) The changes since the save already did the next step: the Council is told, and it is not redone (E90).

### UC8 — Author or review a design spec (A1)

- **Trigger:** the Council asks to write, revise, backfill, review, split, or preview a design spec (directed, the
  Council 2026-12-08, Q177 O211).
- **Entry node:** `Q` in the request flowchart, then `Sp` in the spec-work flowchart.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, spec folder, or source document, and what the Council asks of the spec.
- **Success:** the entry point called `spec-controller` by name with the request, wrote no statement itself, and the Council has
  what `spec-controller` returned.
- **Extensions:**
  - UC8.1 (assumed, from `references/spec.md` step 1; F80) The request needs a feature, spec folder, or source and names none: the Council
    is asked which, `spec-controller` is not called, and nothing changes (E121).
  - UC8.2 (directed, the Council 2026-12-08, Q184 O227; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: `spec-controller` returns a section's open
    questions: the Council is asked each one, and the answers go back to `spec-controller` in the workflow's next call) `spec-controller` returns a section's open questions: the Council is asked each
    one, and the answers go back to `spec-controller` in the next call (E122, E123).

### UC14 — Read a request and run the workflows it needs (A1)

- **Trigger:** the Council runs `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) with a prompt, or with a direct edit it made to a set.
- **Entry node:** `A` in the arguments flowchart, then `Q` in the request flowchart.
- **Entry points:** `/sdd:sdd <prompt>` (primary).
- **Inputs:** the Council's words, the files it edited, the controllers' returns, and the workflows' declarations.
- **Success:** the intent is worked out from the prose, each set's controller was asked what it implies, the Council
  was asked only what an agent may not decide, and each workflow the lookup listed ran by name, with no path picked by
  a verb or a keyword in the request. (assumed, from parent R221, R227)
- **serves:** parent#R6, parent#R14, parent#R22, sdd#R233, sdd#R234, sdd#R236, sdd#R237
- **Extensions:**
  - UC14.1 (assumed, from `references/code.md` step 1 of Before the loop; F80) The request needs criteria, a feature,
    or a failing check and names none: the Council is asked which, nothing is called, and nothing changes (E124).
  - UC14.2 (assumed, from `references/code.md` step 2 of Before the loop; F80) The feature named has neither a spec
    folder nor an implementation: the Council is told, nothing is called, and nothing changes (E125).
  - UC14.3 (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: A set the change touched fails its gate, the spec set after `spec`'s Write or the implementation set after a direct edit of the code (`code`'s Reconcile, then its gate): its findings go to the Council, and no workflow runs (E142 to E144).) A set the change
    touched fails its check, the spec set its readiness (parent K14) after `spec-controller`'s Write, or the implementation set
    its gate after a direct edit of the code (`code-controller`'s Reconcile, then its gate): its findings go to the Council, and
    no workflow runs (E142 to E144).
  - UC14.4 (directed, the Council 2026-12-09, Q224 O338, parent R232) Something unknown needs building to find out
    before the spec is ready: a spike outside any workflow, whose findings go to `spec-controller`'s Write (E145).
  - UC14.5 (directed, the Council 2026-12-09, Q227 O353, sdd R237) The request changes no set, such as one to implement
    criteria already in the spec or to fix a failing check: the spec's readiness is checked only when it has no
    standing readiness record for its current statements, and otherwise the lookup runs at once (E147 to E149).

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

- E131 (directed, the Council 2026-12-09, parent R227): `save` stops work on a feature as the session spec says.
- E132 (directed, the Council 2026-12-09, parent R227): `resume` continues saved work as the session spec says.
- E133 (directed, the Council 2026-12-09, parent R227): every other request is read as prose. The entry point never
  picks a path by a verb or a keyword in it: create, update, deprecate, and delete are kinds of intent, not commands.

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

- E134 (directed, the Council 2026-12-09, parent R227; revised by an agent from the Council's decision Q264 O451,
  2026-12-11; was: the entry point works out the intent from the request and finds the sets it touches by asking each
  set's controller, `spec-controller` and `code-controller`, with an Ask that carries the intent.): the entry point works out the intent from
  the request and finds the sets it touches by asking each set's controller, `spec-controller` and `code-controller`, with an Ask that
  carries the intent. Spec-only work, which is writing or reviewing a design spec or answering its questions, asks
  `spec-controller` alone and calls `code-controller` not at all.
- E135 (directed, the Council 2026-12-08, parent R221): the workflows to run are found by a lookup over their
  declarations, not by a judgment: `scripts/rules.mjs workflows <set>...` lists the workflows that own or read each
  set (`src/workflows/lookup.spec.md`).
- E136 (assumed, from parent R221, R222, R223): each workflow the lookup lists is loaded by name, `sdd:<workflow>`,
  with the intent and the references to the criteria the controllers returned. It runs in this session, so its
  questions reach the Council through the entry point. A set no workflow declares is raised to the Council as an
  obligation and not written (parent R257; was R225, before R257 was split from it).
- E146 (assumed, Q226 O346): the skill a workflow runs as is the one the `sdd.workflows` setting names for it,
  `sdd:<workflow>` by default, as `sdd.controllers` names the controllers; an eval of the entry point replaces the
  workflow's skill with a built-in stub of the eval runner, so the case checks what the entry point sent, apart from
  what the workflow did ([sdd](../../.agents/spec/sdd/README.md) R236).
- E124 (assumed, from `references/code.md` step 1 of Before the loop; F80; moved from `implement-workflow.spec.md`): a request
  to implement criteria, start a feature from its code, or fix a failing check that names no criteria, feature, or
  failing check goes to the Council as a question, and nothing is called.
- E125 (assumed, from `references/code.md` step 2 of Before the loop, and `update.md` step 2; F80; moved from
  `implement-workflow.spec.md`): a feature that has neither a spec folder nor an implementation is told to the Council, and
  nothing is called.

### The check before the workflows

Every workflow lookup runs only after each set the change touched has passed its check: the spec set its readiness
(parent K14), the implementation set its gate (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was:
Every workflow lookup runs only after the gate of each set the change touched has passed).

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

- E142 (directed, the Council 2026-12-09, Q224 O338, parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: the lookup runs only once each set the change touched passes its gate: after `spec`'s Write for a new feature, an update, a repair after a missed need, a deprecation, a deletion, or spec work, the spec set's gate, as `spec`'s return gives it.): the lookup runs only once
  each set the change touched passes its check: after `spec-controller`'s Write for a new feature, an update, a repair after a
  missed need, a deprecation, a deletion, or spec work, the spec's readiness, as `spec-controller`'s return gives it.
- E143 (directed, the Council 2026-12-09, Q224 O338, parent R231, R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: a set whose gate fails stays as it is: its findings go to the Council, and no workflow runs. E138 is this edge for spec work.): a set that fails its
  check stays as it is: its findings go to the Council, and no workflow runs. E138 is this edge for spec work.
- E144 (directed, the Council 2026-12-09, Q224 O338, parent R232): a direct edit of the code goes to `code-controller`'s
  Reconcile and then to `code-controller`'s gate over the criteria the edit touches, before `implement-workflow` carries it up.
- E145 (directed, the Council 2026-12-09, Q224 O338: "spikes are fine, especially to resolve conflicts in the spec";
  parent R232): code built before the spec is ready, to test something out, is a spike: throwaway code outside any
  workflow, none of it kept as the implementation. Its findings go to `spec-controller`'s Write, and the spec is ready before any
  workflow runs ("passes its gate" revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238).
- E147 (directed, the Council 2026-12-09, Q227 O353, sdd R237): when a request changed no set, such as one to
  implement criteria already in the spec or to fix a failing check, and the spec's readiness record stands for its
  current statements (`rules.mjs stale --file <record> --ready --spec <spec>`, `src/verdicts/read.spec.md` UC3), the
  lookup runs at once, and `spec-controller` is not asked for readiness. A request to start a feature from its code is not such a
  request: the statements `code-controller` induces change the spec set, so E142 holds.
- E148 (directed, the Council 2026-12-09, Q227 O353, sdd R237): when the spec has no standing readiness record, the
  entry point sends `spec-controller` a Ready call, and the lookup runs once `spec-controller` returns the spec ready.
- E149 (assumed, from Q227 O353 and parent R231): when `spec-controller` returns the spec not ready, its reasons go to the
  Council, and no workflow runs.

### Calls

The entry point talks to a controller through the same three calls as a workflow, with the same shapes
(`implement-workflow.spec.md` E3 to E5), and it adds a Gate to `code-controller` after a direct edit of the code (E141, E144). The controller each call goes to is the one `sdd.controllers` names (E115).
(assumed, from parent R227)

| Edge | Call | The entry point sends | The controller returns |
| --- | --- | --- | --- |
| E139 | Ask | an intent | what it implies for its set, and whether the set already holds it |
| E140 | Write | the Council's words, placed as parent R1 says | what it wrote |
| E141 | Reconcile | a direct edit the Council made to the set | what it kept, changed, and added |
| E141 | Gate | the criteria a direct edit of the code touches, to `code-controller` | each criterion's verdict, and whether the gate passes |

- E139 (assumed, from `implement-workflow.spec.md` E3, parent R227; renumbered from E3, 2026-12-09, so an ID names one statement in either spec): an Ask sends the intent and returns what it implies for the controller's set, and whether the set already holds it.
- E140 (assumed, from `implement-workflow.spec.md` E4, E6; renumbered from E4, 2026-12-09): a Write sends the Council's words, split into parts, to `spec-controller`, which places them and returns what it wrote.
- E141 (assumed, from parent R221; renumbered from E5, 2026-12-09; revised by an agent from F220, 2026-12-11; was: a direct edit the Council made to a set goes to that set's controller as a Reconcile, which checks it within the set and returns what it kept, changed, and added.): a direct edit the Council made to a set goes to that set's controller as a Reconcile, which checks it within the set and returns what it kept, changed, and added, after the Ask every request sends. For a direct edit of the code, a Gate then sends `code-controller` the criteria the edit touches, and it returns each criterion's verdict and whether the gate passes (E144).
- E115 (directed, the Council, O181, from parent R213, R70, R128; shared with `implement-workflow.spec.md` E115): the controller each call goes to is the skill the
  setting `sdd.controllers` names, `sdd:spec-controller` and `sdd:code-controller` by default, loaded by that name with the Skill tool; a
  subagent that does a controller's work loads it by the same name, and no call is made to a controller the setting
  does not name.

### The Council's words

```mermaid
flowchart TD
  W([The Council's words, sent to spec for placement])
  W -->|E6: sent by the session that talks with the Council| main[Split into parts, firmness read, where noted, and placed by spec as approved, directed, or tentative]
  W -->|E7: sent on a subagent's call| sub[Placed only as induced or assumed]
```

- E6 (directed, and approved, Q61, from R84 and R94, parent R1, R3): the session that talks with the Council lifts
  its words, splits them into parts, reads how firm each part is, notes where the words are, and sends the parts to
  `spec-controller` through Ask and Write; `spec-controller` places them, and only this session's calls place a statement as approved,
  directed, or tentative.
- E7 (approved, Q61, from R94): a subagent's calls place only induced or assumed statements.

### Questions for the Council

```mermaid
flowchart TD
  Qc([A return that only the Council can answer])
  Qc -->|E11: a conflict with a settled statement| council[To the Council, and its answer sent back to spec's Write as an approved statement]
  Qc -->|E16: a purpose or goal code induced| goal[To the Council for approval before the spec's readiness check]
```

- E11 (directed, from R85, parent R53, R67): a conflict with a settled statement that a controller returns goes to
  the Council, naming only the smallest set of statements that conflict, and the workflow sends the Council's answer
  back as an approved statement. The workflow resolves no conflict itself.
- E16 (directed, from parent R25; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: ... approval before the spec gate.): a purpose or goal induced from code
  goes to the Council for approval before the spec's readiness check (parent K14).

### Hand-off

The entry point gives the Council the hand-off a workflow returns (`implement-workflow.spec.md` E33, E34, E94, E95), and adds
what only it knows: the Council's words it placed. (assumed, from parent R227)

| Edge | The run | The reply also gives |
| --- | --- | --- |
| E31 | a new feature | each unsettled statement the feature rests on, tentative first, and each criterion placed from the Council's words, with its verdict |
| E32 | an update by an edit of statements | each statement the Council edited, with its state, each criterion's verdict from the gate (`references/update.md` Every reply), and the unsettled statements the result rests on |

- E31 (induced, from parent R7, R59, parent R5, R57): the result of creating a feature names each
  unsettled statement it rests on, and each criterion placed from the Council's words with its verdict.
- E32 (induced, from R129, parent R16): at the end of an update, the Council gets each statement it
  edited, with its state, beside the criteria's verdicts and the unsettled statements the result rests on.

### Create

```mermaid
flowchart TD
  Cr([spec's return on the Ask with a new feature's intent, before any Write])
  Cr -->|E35: it names an overlapping feature| ov[The Council is asked whether to update that feature or create a new one, and nothing is written]
  Cr -->|E36: the intent conflicts with a settled statement of another spec| cf[The Council is asked which holds; the conflict is held as an open question, and no statement is written]
  Cr -->|E37: the intent states no single purpose| np[The Council is asked to narrow it or split it, and nothing is written]
  Cr -->|E38: none of these| wr[spec's Write places the words and writes the spec, and the workflows the lookup lists run]
```

- E35 (induced, from R125, parent R8, G7): before any Write for a new feature, the intent goes to
  `spec-controller` in an Ask, and an overlapping feature it names is put to the Council: update it, or create a new one.
- E36 (directed, from R85, parent R9; revised by an agent from the Council's decision Q231 O357, 2026-12-09, parent
  R238; was: goes to the Council, and nothing is written): an intent that conflicts with a settled statement of another
  feature goes to the Council, and no statement is written; `spec-controller` holds the conflict as an open question of the spec
  until the Council answers (`spec-controller.spec.md` E48).
- E37 (induced, from R125, parent R10; revised by an agent from F222, 2026-12-11; was: an intent that states no single
  purpose goes to the Council, to narrow it or split it into several features.): `spec-controller`'s return on the Ask says the
  intent states no single purpose, and the entry point puts it to the Council, to narrow it or split it into several
  features.
- E38 (induced, from R125, parent R6; revised by an agent, from parent R221: the workflows run, not
  a loop of the entry point; revised by an agent from the Council's decision Q224 O338, 2026-12-09, parent R232; was: with none of these, the Write follows, and the workflows the lookup
  lists run, to a complete change; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238: "passes its gate" now "is ready"): with none of these, the Write follows, and
  once the spec is ready (E142) the workflows the lookup lists run (E135), to a complete change.

```mermaid
flowchart TD
  Mn([The Council says a created feature missed its need])
  Mn -->|E39: every criterion passed| sp[The repair goes to spec's Write first]
  sp -->|E40: spec returns criteria added or changed| refs[Once the spec is ready, implement runs with only their references]
  sp -->|E41: spec returns none| none[implement does not run for the miss]
  Mn -->|E42: a criterion did not pass| upd[The Council's words are placed as parent R1 says, and run as an update of the feature]
```

- E39 (induced, from R126, parent R12): when every criterion passed and the result still missed,
  the repair goes to the spec controller first.
- E40 (induced, from R126; revised by an agent, from parent R221, R222: `implement-workflow` now carries the criteria to `code-controller`;
  revised by an agent from the Council's decision Q224 O338, 2026-12-09, parent R232; was: `implement-workflow` runs with only the references to the criteria the spec controller returns; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238: "passes its gate" now "is ready"): once
  the repaired spec is ready (E142), `implement-workflow` runs with only the references to the criteria the spec
  controller returns.
- E41 (induced, from R126; revised by an agent, from parent R221): with no changed criterion, no workflow runs for the miss.
- E42 (induced, from parent R11, UC1.5): otherwise the Council's words, and each statement it
  edited as approved, run as an update of the feature.

### Update

```mermaid
flowchart TD
  Uf(["The feature a request to update names"])
  Uf -->|E43: it has no spec folder and no implementation| none[The Council is told, and nothing changes]
  Uf -->|E44: it has an implementation and no spec folder| ind[Its first statements are induced from the code, and its purpose and goals go to the Council]
  Uf -->|E45: it has a spec folder| end1[Which end changed is found]
```

- E43 (induced, from R131, parent R71, R75): a feature with no spec folder and no implementation is
  reported to the Council, and nothing changes.
- E44 (induced, from parent R77): a feature with code and no spec gets its first statements from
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

- E46 (induced, from R132, R104, parent R76): when the induced statements agree with the spec's and
  no statement was edited, the Council is told, and the spec controller is sent nothing.
- E47 (approved, F16, from R104, parent R14): an edit of statements runs down from the spec.
- E48 (approved, F16, from R104, parent R22): an edit of the code runs up through the induced
  statements (E15).
- E49 (directed, from R63, parent R28): when both ends changed, both run, and the result is one
  reconciled state in which each statement the Council edited is approved.

```mermaid
flowchart TD
  Ua([spec's return on the Ask with the edit, before any Write])
  Ua -->|E50: it conflicts with another settled statement of the same feature| same[The Council is asked, and other features are checked only after its answer]
  Ua -->|E51: it conflicts with a settled statement of another feature| other[The Council is asked which holds]
  Ua -->|E52: it changes the purpose so far that it no longer describes the feature| purp[The Council is asked whether to update this feature or create a new one, and nothing is written]
  Ua -->|E53: none of these| wr[spec's Write: each edited statement approved, and each unsettled statement derived from one revised, with the revision recorded]
```

- E50 (induced, from parent R17, G7): the conflict goes to the Council before the edit is checked
  against other features.
- E51 (induced, from R85, parent R18): the conflict goes to the Council.
- E52 (induced, from R130, parent R21): before any Write, the edit goes to `spec-controller` in an Ask, and an
  edit that changes the purpose so far that it no longer describes the feature is put to the Council; `create` runs
  when it picks a new feature.
- E53 (induced, from parent R15, R19): each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it, as K7 allows, with the revision recorded.

### Deprecate

One row per state of the Ask's return, before any Write.

| Edge | The feature | Already deprecated | The replacement named | Outcome |
| --- | --- | --- | --- | --- |
| E57 | has no spec folder | any | any | the Council is told, and nothing changes |
| E58 | has a spec | yes | none, or the one recorded | the Council is told, and nothing changes |
| E59 | has a spec | any | one with no spec | the Council is asked whether to create it first or deprecate without it, and nothing is written |
| E60 | has a spec | yes | another, with a spec | spec's Write changes the recorded replacement |
| E61 | has a spec | no | one with a spec, or none | spec's Write marks it deprecated, naming the replacement |

- E57 (induced, from R139, parent R72): a feature that does not exist is reported, and nothing
  changes.
- E58 (induced, from R138, parent R34): a feature already deprecated is reported, and no Write is
  sent, when the Council named no other replacement.
- E59 (induced, from R136, parent R32): when the replacement does not exist, the Council is asked
  whether to create it first or to deprecate without it, and no Write is sent until it answers.
- E60 (induced, from R138, R134): a different replacement goes on to the Write.
- E61 (induced, from R134, parent R29, R31, R73): `spec-controller`'s Write names the feature and its
  replacement, if one was named, so the spec is marked deprecated; the result is a complete change (parent K9).

```mermaid
flowchart TD
  Dd([The features spec's return lists as depending on the feature])
  Dd -->|E62: one or more| shown[Shown to the Council, and the deprecation goes on without waiting]
  Dd -->|E63: none| no[No dependent is shown]
```

- E62 (induced, from R137, parent R33): dependents are shown to the Council, and the deprecation
  goes on.
- E63 (induced, from R137): with none, nothing about dependents is shown.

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

- E66 (induced, from R147, parent R74): a feature that does not exist is reported, and nothing
  changes.
- E67 (induced, from R144, parent R37, G7; revised by an agent from the Council's decision Q231 O357, 2026-12-09,
  parent R238; was: and no Write is sent until it answers): a settled statement of another feature that depends on
  it goes to the Council, naming the smallest set of statements that conflict; `spec-controller` holds the conflict as an open
  question of the spec (`spec-controller.spec.md` E48), and nothing is deleted until the Council answers.
- E69 (induced, from R145, parent R39): a feature not deprecated first draws a warning in the
  reply, and the deletion goes on without waiting.
- E70 (induced, from R145): a deprecated feature draws no warning.
- E151 (directed, the Council 2026-12-11, Q261 O425, F193, sdd R237, E142): after `spec-controller`'s Write of the deletion, which
  revises the unsettled statements of other features that depended on the feature, the entry point waits for `spec-controller` to
  report each feature it revised ready before it runs the workflows, as it does after a Write that creates a feature.

### Known issues

```mermaid
flowchart TD
  Kl([The feature's known issues, when work on it resumes: on /sdd:sdd resume, or on an update of a feature with a spec folder])
  Kl -->|E98: one or more| ls[Each is listed with its reason, for the Council to pick up]
  Kl -->|E99: none| nols[No known issue is listed]
```

- E98 (directed, the Council 2026-12-01, Q98, from parent R173; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: when work on a feature
  resumes, by `/develop resume` or by `/develop update` of a feature that has a spec folder, each of its known issues
  is listed, with its reason, for the Council to pick up): when work on a feature resumes, by `/sdd:sdd resume` or
  by an update of a feature that has a spec folder, each of its known issues is listed, with its reason, for
  the Council to pick up.
- E99 (induced, from parent R173): a feature with no known issue has none listed.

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

- E116 (directed, the Council 2026-12-08, Q177 O211, from parent R216, R70; replaces retired `spec-controller.spec.md` E67;
  revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227, and from the Council's decision Q222 O335, 2026-12-09, parent R222, and from the Council's decision Q240 O384, 2026-12-09, parent R241: deriving tests writes tests, which each set of `implement-workflow` carries (parent R241), so it is no longer spec work; was, in the earlier revision: deriving tests writes the test set, which `implement-workflow` owns, so it is no longer spec work; was: a request to write, revise, backfill, review,
  split, or preview a design spec, or to derive tests from one, runs the workflow's `spec-controller` verb, which calls `spec-controller` by
  name with the request, writes no statement itself, and gives the Council what `spec-controller` returned): a request to write,
  revise, backfill, review, split, or preview a design spec goes to the entry point, which calls `spec-controller` by name with
  the request, writes no statement itself, and gives the Council what `spec-controller` returned. Deriving tests from a spec is
  an intent `implement-workflow` carries (`implement-workflow.spec.md` E137).
- E117 (directed, the Council 2026-12-09, Q220 O330, parent R231; reworded; revised by the Council 2026-12-09, Q230 O354; was: spec work is gated within the spec set first. Only once the spec of a new feature passes its gate are the workflows that read the spec found by lookup (E135) and run with the references to its criteria (E136), so `implement-workflow` picks the spec up.): spec work is checked within the spec set first, by the spec's readiness (parent
  K14). Only once the spec of a new feature is ready are the workflows that read the spec found by lookup (E135) and
  run with the references to its criteria (E136), so `implement-workflow` picks the spec up.
- E138 (directed, the Council 2026-12-09, Q220 O330, parent R231; revised by an agent from the Council's decision Q230 O354, 2026-12-09, parent R238; was: when the spec fails its gate in spec work, the change stays in the spec set: the gate's findings go to the Council, and no workflow runs.): when the spec is not
  ready in spec work, the change stays in the spec set: the readiness findings go to the Council, and no workflow
  runs.
- E121 (assumed, from `references/spec.md` step 1; F80): a request of spec work that needs a feature, spec folder,
  or source and names none goes to the Council as a question, and `spec-controller` is not called.
- E122 (directed, the Council 2026-12-08, Q184 O227, parent R216; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: `spec-controller` asks the Council
  nothing: it returns each section's open questions to its caller, and the workflow puts each to the Council and writes
  no statement itself): `spec-controller` asks the Council nothing: it returns each
  section's open questions to its caller, and the entry point puts each to the Council and writes no statement itself.
- E123 (directed, the Council 2026-12-08, Q184 O227; revised by an agent from the Council's decision Q219 O321, 2026-12-09, parent R227; was: the Council's answers go back to
  `spec-controller` in the workflow's next call, in the Council's words, and `spec-controller` records them): the Council's answers go back to `spec-controller` in the entry point's next
  call, in the Council's words, and `spec-controller` records them (`spec-controller.spec.md` E81).

### Save

`/sdd:sdd save` saves through `repobuddy:checkpoint` and adds the commit and the tracker update on top; it runs no
workflow. The checkpoint names the next step (K12), each settled statement and its state, each question the Council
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

`/sdd:sdd resume` reads the checkpoint through `repobuddy:checkpoint` and continues the work; it runs no loop of its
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
- E88 (induced, from R157, the session spec's R47; revised by an agent from the Council's decision F34 O158,
  2026-12-16; was: the work continues from the checkpoint's next step.): the work continues from the checkpoint's
  next step, and the session changes no code or test itself: a next step that would change one goes through the
  readiness check (E147, E148), then the workflow the lookup finds.
- E89 (induced, from R159, the session spec's R49, parent K9): the implementation controller induces statements from
  the changed code, which are reconciled with the spec as an edit of the implementation before the work continues, and
  each verdict whose record no longer matches (parent R58) runs again.
- E90 (induced, from R159): when the changes already completed the next step, the Council is told, and the step is
  not redone.

## Accepted departures

- E152 (directed, the Council 2026-12-14, J141 O84): SHP-22: the shared sections of `SKILL.md` link the references
  each workflow reads, though each is used by only some of the parts, so an edit to one makes every case stale. It
  stands until the references move into the parts that use them
  ([cyber-sdd#282](https://github.com/cyberuni/cyber-sdd/issues/282)).
- E153 (directed, the Council 2026-12-15, O111): SHP-25: the bundled default copy of `sdd.controllers` stays identical
  to the copy `implement-workflow` ships, checked by `src/references/copies.test.ts`, until plugin-level reference
  owners replace the copies.
