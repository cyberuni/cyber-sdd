---
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.sdd-design: ../../.agents/spec/sdd/README.md
  ail.implements.session: ../../.agents/spec/session/README.md
  ail.implements.init: ../../.agents/spec/init/README.md
  ail.imports.sdd: ./SKILL.md
  ail.imports.references: ./references/spec.md
  ail.imports.code: ../implement-workflow/references/code.md
  ail.imports.implement-workflow: ../implement-workflow/implement-workflow.spec.md
  ail.imports.sdd-spec: ./sdd.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.spec-controller: ../spec-controller/spec-controller.spec.md
  ail.imports.architecture: ../../.agents/spec/architecture.md
---

# SDD: the plugin's entry point

(assumed) `sdd` is the plugin's main entry point, `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`). It takes a request (a prompt) or a direct edit the Council made to any set. It is not a router: it reads the request as prose, works out its intent, asks each set's controller what the intent implies for its set, and runs the workflows a lookup over their declarations lists. `help`, `check`, `status`, `save`, and `resume` are the only words it routes by. It is the one skill through which the Council reaches the workflows and controllers: it asks the questions and records the answers. It writes no statement, no verdict record, no mark, and no code or test itself, and judges no criterion: `spec-controller` and `code-controller` hold the sets, and a workflow, such as `implement-workflow`, carries a change between them.
<!-- ail sdd.from: project-spec#{R221, R227, R216}; sdd.decided-by: Council 2026-12-08, Council 2026-12-09, cyber-sdd#294, cyber-sdd#294 F45 -->

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169). Each
edge's legend bullet keeps the state and provenance of the statement it came from. The use cases and edges this skill
took from the workflow keep their IDs, as moved from `implement-workflow.spec.md` (the Council 2026-12-09, parent R227); a new
one takes the next ID above the workflow's, so an ID names one statement in either spec. In a moved statement,
"the workflow" that talks with the Council or puts a question to it reads as this entry point (parent R227).

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

- **A1** (derived) The Council, which runs `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`) and owns the project's intent.
  <!-- ail sdd.from: sdd -->

## Use cases

- **E156** (derived) when the draft of a spec the run changed is complete, the entry point sends `spec-controller` a Ready call for it, once, before it gives the Council the draft as finished and before any workflow runs, and not after a Write that leaves the draft incomplete; it sends each finding returned that does not wait for the Council to `spec-controller`'s Write and then Ready again, until none is left or the rounds stop for the Council.
  <!-- ail sdd.from: spec-controller#E82; sdd.why: A Write no longer checks readiness, so the caller says when a draft is complete. -->

### **UC1** — Create a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: project-spec#{R6, R7, R8, R9, R10, R11, R12, R59} -->

(derived)

- **Trigger:** the Council asks, in prose, for a feature the project does not have, as in `/cyber-sdd:sdd add a command that
  archives merged branches`.
- **Entry node:** `Q` in the request flowchart, then `Cr` in the create flowchart.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the Council's intent, and the project's specs and implementation.
- **Success:** the feature's spec and implementation agree in a complete change, and the Council has the purpose, the
  goals, what the result does, and each unsettled statement it rests on.
- **Extensions:**
  - **UC1.1** (derived) The intent overlaps a feature, conflicts with a settled statement, or states no single purpose: the
    Council is asked, and no statement is written; a conflict with a settled statement is held as an open question of
    the spec until the Council answers (E35, E36, E37).
    <!-- ail sdd.from: sdd; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
  - **UC1.2** (derived) The result misses the Council's need: the repair goes to the spec first when every criterion passed (E39),
    and runs as an update otherwise (E42).
    <!-- ail sdd.from: sdd -->

### **UC2** — Update a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: project-spec#{R14, R15, R16, R17, R18, R21, R22, R23, R24, R25, R28, R71, R75, R76, R77} -->

(derived)

- **Trigger:** the Council edits the feature's statements or its code and asks for the rest to follow, or states a
  change to it in prose.
- **Entry node:** `Uf` in the update flowcharts.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, the Council's edit or words, and the project's specs and implementation.
- **Success:** the edit is held in a complete change in which the spec and the implementation agree, and the Council
  has the statements that changed, with their states, and the result. An update of a feature with a spec folder lists
  the feature's known issues for the Council to pick up (E98, E99).
- **Extensions:**
  - **UC2.1** (derived) The feature has no spec and no implementation: the Council is told, and nothing changes (E43).
    <!-- ail sdd.from: sdd -->
  - **UC2.2** (derived) The edit induces nothing the spec lacks: the Council is told, and the spec does not change (E46).
    <!-- ail sdd.from: sdd -->
  - **UC2.3** (derived) The edit conflicts with a settled statement, or changes the purpose: the Council is asked (E50, E51, E52,
    E11).
    <!-- ail sdd.from: sdd -->

### **UC3** — Deprecate a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: project-spec#{R29, R31, R32, R33, R34, R72, R73} -->

(derived)

- **Trigger:** the Council asks for a feature to be marked as going, naming its replacement, if any.
- **Entry node:** the deprecation table and `Dd` in the deprecation flowcharts.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the replacement named, if any.
- **Success:** the feature's spec is marked deprecated and names its replacement, its code is unchanged, and every
  criterion keeps its verdict.
- **Extensions:**
  - **UC3.1** (derived) The feature has no spec, is already deprecated, or its replacement has none: the Council is told or asked,
    and nothing is written (E57, E58, E59).
    <!-- ail sdd.from: sdd -->

### **UC4** — Delete a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: project-spec#{R35, R37, R39, R74} -->

(derived)

- **Trigger:** the Council asks for a feature to be deleted or removed.
- **Entry node:** `Dl` and `Dn` in the deletion flowcharts.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, and the project's specs and implementation.
- **Success:** the feature's spec, implementation, and tests are gone in a complete change, and nothing in the project
  refers to them.
- **Extensions:**
  - **UC4.1** (derived) The feature does not exist: the Council is told, and nothing changes (E66).
    <!-- ail sdd.from: sdd -->
  - **UC4.2** (derived) A settled statement of another feature depends on it: the Council is asked, and nothing is deleted (E67).
    <!-- ail sdd.from: sdd -->
  - **UC4.3** (derived) The spec comes back only marked to be removed, since the feature's code spec still cites it: the workflows run, `implement-workflow` finishes the removal once the code is gone (`implement-workflow.spec.md` E74), and the reply names what cites the spec when it is still marked at the end.
    <!-- ail sdd.from: sdd -->

### **UC5** — Save the work on a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: session#{R41, R42, R43, R44, R45, R46} -->

(derived)

- **Trigger:** the Council runs `/cyber-sdd:sdd save`.
- **Entry node:** `A` in the arguments flowchart, then `So`, `St`, `Sa`, and `Sk` in the save flowcharts.
- **Entry points:** `/cyber-sdd:sdd save` (primary).
- **Inputs:** the session's work on the feature, its statements and their states, and its tracker item, if any.
- **Success:** one checkpoint holds the next step and what the Council settled, after the Council was offered a commit
  and a tracker update.
- **Extensions:**
  - **UC5.1** (derived) The work holds nothing uncommitted: no commit is offered, and the checkpoint records that nothing is
    uncommitted (E77).
    <!-- ail sdd.from: sdd -->

### **UC6** — Resume the work on a feature (A1)

<!-- ail sdd.from: sdd; sdd.serves: session#{R47, R48, R49, R50, R51, R52} -->

(derived)

- **Trigger:** the Council runs `/cyber-sdd:sdd resume`.
- **Entry node:** `A` in the arguments flowchart, then `Rf` and `Rc` in the resume flowcharts.
- **Entry points:** `/cyber-sdd:sdd resume` (primary).
- **Inputs:** the saved checkpoints, and the repository as it now stands.
- **Success:** the work continues from its next step, with every settled statement still settled, no answered
  question asked again, and each of the feature's known issues listed for the Council to pick up (E98, E99).
- **Extensions:**
  - **UC6.1** (derived) No work is saved, its branch is checked out elsewhere, or several features are saved: the Council is told
    or asked, and nothing changes (E84, E85, E86).
    <!-- ail sdd.from: sdd -->
  - **UC6.2** (derived) The changes since the save already did the next step: the Council is told, and it is not redone (E90).
    <!-- ail sdd.from: sdd -->

### **UC8** — Author or review a spec (A1)

<!-- ail sdd.from: sdd; sdd.decided-by: Council 2026-12-08 {Q177, O211} -->

(decided)

- Trigger (decided) the Council asks to write, revise, backfill, review, split, or preview a spec.
  <!-- ail sdd.decided-by: Council 2026-12-08 {Q177, O211} -->
- **Entry node:** `Q` in the request flowchart, then `Sp` in the spec-work flowchart.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the feature, spec folder, or source document, and what the Council asks of the spec.
- **Success:** the entry point called `spec-controller` by name with the request, wrote no statement itself, and the Council has
  what `spec-controller` returned.
- **Extensions:**
  - **UC8.1** (assumed) The request needs a feature, spec folder, or source and names none: the Council
    is asked which, `spec-controller` is not called, and nothing changes (E121).
    <!-- ail sdd.from: references -->
  - **UC8.2** (decided) `spec-controller` returns a section's open questions: the Council is asked each
    one, and the answers go back to `spec-controller` in the next call (E122, E123).
    <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->

### **UC14** — Read a request and run the workflows it needs (A1)

<!-- ail sdd.from: sdd; sdd.serves: project-spec#{R6, R14, R22}, sdd-design#{R233, R234, R236, R237} -->

(assumed)

- **Trigger:** the Council runs `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`) with a prompt, or with a direct edit it made to a set.
- **Entry node:** `A` in the arguments flowchart, then `Q` in the request flowchart.
- **Entry points:** `/cyber-sdd:sdd <prompt>` (primary).
- **Inputs:** the Council's words, the files it edited, the controllers' returns, and the workflows' declarations.
- Success (assumed) the intent is worked out from the prose, each set's controller was asked what it implies, the Council
  was asked only what an agent may not decide, and each workflow the lookup listed ran by name, with no path picked by
  a verb or a keyword in the request.
  <!-- ail sdd.from: project-spec#{R221, R227} -->
- **Extensions:**
  - **UC14.1** (assumed) The request needs criteria, a feature,
    or a failing check and names none: the Council is asked which, nothing is called, and nothing changes (E124).
    <!-- ail sdd.from: code -->
  - **UC14.2** (assumed) The feature named has neither a spec
    folder nor an implementation: the Council is told, nothing is called, and nothing changes (E125).
    <!-- ail sdd.from: code -->
  - **UC14.3** (decided) The spec set fails its readiness check (parent K14) after `spec-controller`'s Write: its findings go to the Council, and no workflow runs (E142, E143). A direct edit of the code is checked by its workflow (parent K39).
    <!-- ail sdd.from: project-spec#{R232, R238}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}, Council 2026-12-26 {O318, O319}, Council 2026-12-27 {Q180, O400} -->
  - **UC14.4** (decided) The agent is unsure and a build could show something before the spec is ready: it builds along outside any workflow, what it shows going to `spec-controller`'s Write (E145).
    <!-- ail from: project-spec#R232; sdd.decided-by: Council 2026-12-09 {Q224, O338}, Council 2026-12-31 -->
  - **UC14.5** (decided) The request changes no set, such as one to implement
    criteria already in the spec or to fix a failing check: the spec's readiness is checked only when it has no
    standing readiness record for its current statements, and otherwise the lookup runs at once (E147 to E149).
    <!-- ail sdd.from: sdd-design#R237; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->

UC7, a verb the workflow did not have, is retired: the entry point reads every request as prose and has no verbs to
lack (the Council 2026-12-09, parent R227). Its ID is not reused.

### **UC15** — List the commands (A1)

<!-- ail sdd.from: project-spec#R227 -->

(derived)

- Trigger (derived) the Council runs `/cyber-sdd:sdd help`, or `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`) alone.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry node (derived) `A` in the arguments flowchart.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry points (derived) `/cyber-sdd:sdd help` (primary).
  <!-- ail sdd.from: project-spec#R227 -->
- Inputs (derived) none.
  <!-- ail sdd.from: project-spec#R227 -->
- Success (derived) the Council has each command with an example, and nothing changes.
  <!-- ail sdd.from: project-spec#R227 -->
- Extensions (derived) none, there is nothing that can fail.
  <!-- ail sdd.from: project-spec#R227 -->

### **UC16** — Check the specs (A1)

<!-- ail sdd.from: project-spec#R227 -->

(derived)

- Trigger (derived) the Council runs `/cyber-sdd:sdd check`, with a feature or none.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry node (derived) `A` in the arguments flowchart.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry points (derived) `/cyber-sdd:sdd check [feature]` (primary).
  <!-- ail sdd.from: project-spec#R227 -->
- Inputs (derived) the project, and optionally one feature.
  <!-- ail sdd.from: project-spec#R227 -->
- Success (derived) the Council has pass or fail with each failure, as the scripts give it, and nothing changes.
  <!-- ail sdd.from: project-spec#R227 -->
- Extensions (derived) none, a feature that does not exist is refused with the features named (`src/sdd/report.spec.md` E2).
  <!-- ail sdd.from: project-spec#R227 -->

### **UC17** — See where each feature stands (A1)

<!-- ail sdd.from: project-spec#R227 -->

(derived)

- Trigger (derived) the Council runs `/cyber-sdd:sdd status`, with a feature or none.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry node (derived) `A` in the arguments flowchart.
  <!-- ail sdd.from: project-spec#R227 -->
- Entry points (derived) `/cyber-sdd:sdd status [feature]` (primary).
  <!-- ail sdd.from: project-spec#R227 -->
- Inputs (derived) the project, and optionally one feature.
  <!-- ail sdd.from: project-spec#R227 -->
- Success (derived) the Council has what is recorded about each feature, and nothing changes.
  <!-- ail sdd.from: project-spec#R227 -->
- Extensions (derived) none, a feature that does not exist is refused with the features named (`src/sdd/report.spec.md` E2).
  <!-- ail sdd.from: project-spec#R227 -->

## Decision graph

- **E163** (derived) every hand-off, spec work's included, and every stop that follows a Write names each statement held for a code spec and the Write that will take it, or that nothing will while its feature is deprecated; `status` shows them for each feature.
  <!-- ail sdd.from: project-spec#R336 -->
- **E164** (decided) when the Council says "project spec" about a feature, the word earlier versions used for a feature spec, the entry point takes the request as one about that feature's spec, not about the project spec.
  <!-- ail sdd.decided-by: cyber-sdd#414 -->
- **E167** (derived) when both ends changed, the edit of the spec is placed first, then the edit of the code goes to its workflow in the same turn, with no Ready call before it, and one Ready call follows, for the statements the Council edited. What a controller or the workflow returns in between ends nothing, and what each wrote is committed.
  <!-- ail sdd.from: E49, architecture#R12 -->
- **E170** (derived) before any Write for a new feature in a project with no root project spec, neither `.agents/spec/spec.md` nor `.agents/spec/README.md`, the entry point asks the Council whether to create one, with a proposed one-sentence purpose, and writes nothing until it answers, nor on a no, when it tells the Council that the feature spec needs one, whatever older feature folders the project holds.
  <!-- ail from: project-spec#R314 -->
- **E171** (derived) the Council's answers to what a review returned go back to `spec-controller` word for word, with where it said them, saying that they answer the review. `spec-controller` decides how to record them, and the entry point counts no rounds.
  <!-- ail from: project-spec#R345; sdd.serves: project-spec#R344 -->
- **E179** (derived) before any Write or workflow that creates a project or feature spec, the entry point runs `rules.mjs project`, with the project the request names when it names one, shows the folder the spec goes in, taken from the `place` it prints, and writes nothing until the Council says yes; with no `place` it asks the Council which project and guesses none. Where E170 asks whether to create the root project spec, the same question shows the folder (init R19 to R22).
  <!-- ail from: init -->

### Arguments

```mermaid
flowchart TD
  A(["/cyber-sdd:sdd, with its arguments"])
  A -->|E131: save| sv[The save steps run]
  A -->|E132: resume| rs[The resume steps run]
  A -->|E133: anything else| pr[Read as prose: a leading word such as create, update, or delete is part of the request, not a command]
  A -->|E158: help, or nothing| hp[The commands are listed]
  A -->|E159: check, with a feature or none| ck[The spec checks run by script]
  A -->|E160: status, with a feature or none| st2[What is recorded is shown]
  st2 -->|E161: questions| aq[The assumed ones apart, never said to block]
  A -->|E162: check or status with more than a feature name| pr
  A -->|E163: a hand-off, a statement held| hh[The Council is told what waits]
  Nc2([A request about a feature that has a spec])
  Nc2 -->|E169: it answers a question a hand edit of the code left| ah[A direct edit of the code, carried as E144 says]
```

- **E131** (decided) `save` stops work on a feature as the session spec says.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09 -->
- **E132** (decided) `resume` continues saved work as the session spec says.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09 -->
- **E133** (decided) every other request is read as prose. The entry point never
  picks a path by a verb or a keyword in it: create, update, deprecate, and delete are kinds of intent, not commands.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09 -->
- **E158** (derived) `help`, or no argument, lists each command with an example, runs no script, and changes no file.
  <!-- ail sdd.from: project-spec#R227 -->
- **E159** (derived) `check`, alone or with a feature's name, gives what `rules.mjs sdd-check` prints, pass or fail with each failure, with no judgment of the entry point's own, claims no spec ready, calls no controller or workflow, and changes no file.
  <!-- ail sdd.from: project-spec#R227 -->
- **E160** (derived) `status`, alone or with a feature's name, shows what `rules.mjs sdd-status` prints, judges nothing anew, calls no controller or workflow, and changes no file.
  <!-- ail sdd.from: project-spec#R227 -->
- **E161** (derived) the questions that end `It is assumed.` are listed apart from the open ones and are never said to block readiness.
  <!-- ail sdd.from: project-spec#R227 -->
- **E162** (derived) a request that only begins with `check` or `status`, such as "check why archive loses branches", is read as prose.
  <!-- ail sdd.from: project-spec#R227 -->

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
  run -->|E146: the name it runs by| wn[The skill cyber-sdd.workflows names for it, cyber-sdd:workflow by default, or a stub in a test]
  Q -->|E164: project spec said about a feature| fs[The request is about that feature spec]
  Q -->|E172: it asks for a build, or the agent is unsure and one could help| ba[Built outside any workflow; what it shows goes to spec Write]
  Q -->|E173: the spec is ready and code was built along| bw[The workflow removes what the spec does not hold, and the rest passes code Reconcile]
  Q -->|E174: it conflicts with pending or interrupted work| pa[The Council is asked, and nothing of the new change is sent]
  Q -->|E175: one of several features fails or asks| mh[No workflow runs; the Council is told what was placed and what was not]
  Q -->|E176: a change could not be written| wt[The Council is told]
  Q -->|E177: a setting names a skill not installed| nt[Nothing runs in its place]
  Q -->|E178: a build changes project files| wk[It runs in its own worktree, and only its own changes are brought over]
```

- **E134** (decided) the entry point works out the intent from the request and finds the sets it touches by asking each set's controller, `spec-controller` and `code-controller`, with an Ask that carries the intent. Spec-only work, which is writing or reviewing a spec or answering its questions, asks `spec-controller` alone and calls `code-controller` not at all. A direct edit of the code is not asked about: its workflow works out what it implies (parent K38). Words that come with the edit go to that workflow with it.
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-09, Council 2026-12-11 {Q264, O451}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400} -->
- **E135** (decided) the workflows to run are found by a lookup over their
  declarations, not by a judgment: `scripts/rules.mjs workflows <set>...` lists the workflows that own or read each
  set (`src/workflows/lookup.spec.md`).
  <!-- ail sdd.from: project-spec#R221; sdd.decided-by: Council 2026-12-08 -->
- **E136** (assumed) each workflow the lookup lists is loaded by name, `cyber-sdd:<workflow>`, with the intent and the references to the criteria the controllers returned. It runs in this session, so its questions reach the Council through the entry point. A set no workflow declares is raised to the Council as an obligation and not written (parent R257; was R225, before R257 was split from it).
  <!-- ail sdd.from: project-spec#{R221, R222, R223} -->
- **E146** (assumed) the skill a workflow runs as is the one the `cyber-sdd.workflows` setting names for it, `cyber-sdd:<workflow>` by default, as `cyber-sdd.controllers` names the controllers; an eval of the entry point replaces the workflow's skill with a built-in stub of the eval runner, so the case checks what the entry point sent, apart from what the workflow did ([sdd](../../.agents/spec/sdd/README.md) R236).
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->
- **E124** (assumed) a request
  to implement criteria, start a feature from its code, or fix a failing check that names no criteria, feature, or
  failing check goes to the Council as a question, and nothing is called.
  <!-- ail sdd.from: code -->
- **E125** (assumed) a feature that has neither a spec folder nor an implementation is told to the Council, and
  nothing is called.
  <!-- ail sdd.from: code -->
- **E172** (derived) a build the Council asks for is run, whether or not the agent is unsure, as `references/build-along.md` says, which also holds how every build-along runs and what it settles.
  <!-- ail from: project-spec#{R348, R349, R350, R351, R352, R353, R354, R359, R360, R361, R362, R363, R364, R365, R366, R367, R368, R369, R370, R371, R373} -->
- **E173** (derived) once the spec is ready, the build's own changes are brought into the Council's tree and named to the workflow, as `Built along:` with their files and parts; so that a later session knows them, each save and hand-off names each build worktree still holding code, and each file brought over that no workflow has taken.
  <!-- ail from: project-spec#{R232, R376}; sdd.why: a review found uncommitted earlier work could be counted as built and later removed (cyber-sdd#400) -->
- **E174** (derived) a request or a direct edit of the code on a feature with pending or interrupted work carries only the new change, names the pending work to the Council, and when the two conflict, asks first and sends nothing of the new change until answered: for a direct edit, no workflow is loaded and the edit stays as written.
  <!-- ail from: sdd-design#R583 -->
- **E175** (derived) when a request changes two or more features and a controller fails, cannot start, or returns a question for one, no workflow of the request runs, and the Council is told which changes were placed and which were not.
  <!-- ail from: sdd-design#{R582, R584} -->
- **E176** (derived) a change that could not be written to the spec is told to the Council.
  <!-- ail from: sdd-design#R585 -->
- **E177** (derived) a skill name a setting gives that is not installed is told to the Council, and nothing runs in its place: for a controller, no controller is called and no verdict recorded; for a workflow, that one does not run and the request's other workflows still do.
  <!-- ail from: project-spec#R260 -->
- **E178** (derived) a build that changes project files runs in its own git worktree, or in a copy where there is no git; where it builds, what is brought over, and when the worktree goes are as `references/build-along.md` says.
  <!-- ail from: project-spec#{R374, R375, R376, R377, R378, R379, R380, R381, R382, R383, R384, R385, R386, R387, R388, R389, R390} -->

### The check before the workflows

(decided) Every workflow lookup runs only after each set the change touched has passed its check: the spec set its readiness
(parent K14), the implementation set its gate.
<!-- ail sdd.from: project-spec#{R232, R238}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354} -->

```mermaid
flowchart TD
  Gt([A set the request or the edit changed, before the lookup])
  Gt -->|E142: it passes its check, the spec set its readiness| lk[The workflows that read or own it are found by the lookup and run]
  Gt -->|E143: it fails its check| ff[Its findings go to the Council, the change stays in the set, and no workflow runs]
  Ce([A direct edit of the code])
  Ce -->|E144: at once| cg[The workflow that owns the code, found by the lookup, with no Ask, Reconcile, or readiness check before it]
  Ce -->|E155: the code of a feature with no spec, to start the feature from| cs[code Reconcile over that code, then the Council on the purpose and goals, then spec Write; the lookup runs once the spec is ready]
  Sk([Code built to test something out before the spec is ready])
  Sk -->|E145: built along before the spec is ready| sp[Outside any workflow, what it shows going to spec Write; no workflow, Reconcile, or gate runs, and a spike's worktree is removed]
  Nc([A request that changed no set, before the lookup])
  Nc -->|E147: the spec's readiness record stands| go[The lookup runs at once, and spec is not asked for readiness]
  Nc -->|E148: no standing readiness record| rd[spec is sent Ready, and the lookup runs once it returns the spec ready]
  rd -->|E149: spec returns the spec not ready| nr[Its reasons go to the Council, and no workflow runs]
  Gt -->|E156: a draft the run changed is complete| rdy[spec is sent Ready once, and its findings go back to Write]
  cg -->|E166: what the edit means| pass[Never worked out by the entry point: the request goes on in its own words]
  Nc -->|E168: it asks a change of a code spec| cs2[The workflow carries it to code; spec is sent no Write of it]
```

- **E142** (decided) the lookup runs only once each set the change touched passes its check: once the draft for a new feature, an update, a repair after a missed need, a deprecation, a deletion, or spec work is complete, the spec's readiness, as the return of the entry point's Ready call gives it. A workflow that carries a change up into the spec does not wait for readiness, and builds only from a ready spec (parent R231).
  <!-- ail sdd.from: project-spec#{R232, R238}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}, Council 2026-12-25, Council 2026-12-26 D8 -->
- **E143** (decided) a set that fails its check stays as it is: its findings go to the Council, and no workflow runs. A direct edit of the code is checked by its workflow (parent K39). A spec the run changed fails its check only when Ready still returns findings after they went back to Write, and the rounds have stopped for the Council. E138 is this edge for spec work.
  <!-- ail sdd.from: project-spec#{R231, R232, R238}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}, Council 2026-12-25, Council 2026-12-26 {D1, D2, D3, D4, D5, D6, O318}, Council 2026-12-27 {Q180, O400} -->
- **E144** (decided) a direct edit of the code goes to the workflow that owns the code, which the lookup names, with no Ask, Reconcile, or readiness check before it (parent K38, K39), except one that conflicts with unfinished work, which is asked about first (R583).
  <!-- ail from: project-spec#R232; sdd.decided-by: Council 2026-12-09 {Q224, O338}, Council 2026-12-26 O319, Council 2026-12-27 {Q180, O400}, Council 2026-12-31 {Q31, O21} -->
- **E145** (decided) when the agent is not sure of an answer or a result, and a build could show something about it, it builds along before it asks the Council: outside any workflow, what it shows going to spec-controller's Write, and no workflow, Reconcile, or gate running while the spec is not ready. Code built only to answer one unknown is a spike, whose worktree is removed once its finding is written. Once the spec is ready, code the spec does not hold is removed, and the rest passes code-controller's Reconcile.
  <!-- ail from: project-spec#{R232, R348}; sdd.decided-by: Council 2026-12-09 {Q224, O338}, Council 2026-12-31 {Q12, Q34, O23} -->
- **E147** (decided) when a request changed no set, such as one to implement criteria already in the spec or to fix a failing check, and the spec's readiness record stands for its current statements (`rules.mjs stale --file <record> --ready --spec <spec>`, `src/verdicts/read.spec.md` UC3), the lookup runs at once, and `spec-controller` is not asked for readiness. A request to start a feature from its code is not such a request: what `code-controller` induces is not in the spec yet, so `implement-workflow` places it and gets the spec ready before building (E155).
  <!-- ail sdd.from: sdd-design#R237; sdd.decided-by: Council 2026-12-09 {Q227, O353}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E148** (decided) when the spec has no standing readiness record, the
  entry point sends `spec-controller` a Ready call, and the lookup runs once `spec-controller` returns the spec ready.
  <!-- ail sdd.from: sdd-design#R237; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- **E149** (assumed) when `spec-controller` returns the spec not ready, its reasons go to the
  Council, and no workflow runs.
  <!-- ail sdd.from: project-spec#R231; sdd.decided-by: Council 2026-12-09 {Q227, O353} -->
- **E166** (derived) the entry point never works out from its own reading what a change of the code means: it passes a direct edit on in the request's own words, and for a feature started from its code what `code-controller` returned, to the workflow.
  <!-- ail sdd.from: E141, E144; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E168** (derived) a change asked of a code spec, the `<name>.spec.md` beside a code file, changes the implementation set: it goes to the workflow that owns the code, and `spec-controller`, which writes no code spec, is sent no Write of it.
  <!-- ail sdd.from: implement-workflow#E180 -->
- **E169** (derived) an answer to an open question that a hand edit of the code left is a direct edit of the code, and goes as E144 says. The entry point tells it from the question, by `rules.mjs questions` (`src/implement/questions.spec.md`), not from how the request is worded.
  <!-- ail sdd.from: project-spec#K38, E144 -->

### Calls

```mermaid
flowchart TD
  Cl([The entry point calls a controller])
  Cl -->|E139: an Ask sends an intent| oE139[Returns what it implies for the set, and whether the set already holds it]
  Cl -->|E140: a Write sends the Council words, split into parts| oE140[spec-controller places them and returns what it wrote]
  Cl -->|E141: a direct edit the Council made to a set| oE141[That controller Reconcile checks it and returns it kept, changed, and added]
  Cl -->|E115: any call| oE115[Goes to the skill the setting cyber-sdd.controllers names, loaded by that name]
```

(assumed) The entry point talks to a controller through the same three calls as a workflow, with the same shapes (`implement-workflow.spec.md` E3 to E5). The controller each call goes to is the one `cyber-sdd.controllers` names (E115).
<!-- ail sdd.from: project-spec#R227 -->

- **E139** (assumed) an Ask sends the intent and returns what it implies for the controller's set, and whether the set already holds it.
  <!-- ail sdd.from: project-spec#R227, implement-workflow#E3 -->
- **E140** (assumed) a Write sends the Council's words, split into parts, to `spec-controller`, which places them and returns what it wrote.
  <!-- ail sdd.from: implement-workflow#E4 -->
- **E141** (assumed) a direct edit the Council made to a set goes to that set's controller as a Reconcile, which checks it within the set and returns what it kept, changed, and added, after the Ask every request sends. A direct edit of the code goes to its workflow instead (E144).
  <!-- ail sdd.from: project-spec#R221; sdd.decided-by: Council 2026-12-11 F220, Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E115** (decided) the controller each call goes to is the skill the setting `cyber-sdd.controllers` names, `cyber-sdd:spec-controller` and `cyber-sdd:code-controller` by default, loaded by that name with the Skill tool; a subagent that does a controller's work loads it by the same name, and no call is made to a controller the setting does not name.
  <!-- ail sdd.from: project-spec#{R213, R70}, implement-workflow#E115; sdd.decided-by: Council 2026-12-04 O181 -->
- **E155** (derived) a request to start a feature from its existing code goes to `code-controller` as a Reconcile over that code, before anything is written, with no gate run because the feature has no criteria yet. The entry point sends what it returns to `implement-workflow`, which has `spec-controller` place the statements, returns the purpose and goals for the Council (E16), gets the spec ready, and only then has `code-controller` write the code specs.
  <!-- ail sdd.from: sdd, E141, E147; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->

### The Council's words

```mermaid
flowchart TD
  W([The Council's words, sent to spec for placement])
  W -->|E6: sent by the session that talks with the Council| main[Split into parts, firmness read, where noted, and placed by spec as approved, decided, accepted, or tentative]
  W -->|E7: sent on a subagent's call| sub[Placed only as derived, borrowed, or assumed]
```

- **E6** (accepted) the session that talks with the Council lifts its words, splits them into parts, reads how firm each part is, notes where the words are, and sends the parts to `spec-controller` through Ask and Write; `spec-controller` places them, and only the calls of this session, and a workflow call that carries the answer of the Council word for word (E11), place a statement as approved, decided, accepted, or tentative.
  <!-- ail sdd.from: project-spec#{R1, R3}; sdd.decided-by: Council Q61, cyber-sdd#388 {Q57, O120}, Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **E7** (accepted) a subagent's calls place only derived, borrowed, or assumed statements.
  <!-- ail sdd.decided-by: Council Q61, cyber-sdd#388 {Q57, O120} -->

### Questions for the Council

```mermaid
flowchart TD
  Qc([A return that only the Council can answer])
  Qc -->|E11: a conflict with a settled statement| council[To the Council, and its answer sent back to spec's Write as a settled statement]
  Qc -->|E16: a purpose or goal code derived| goal[To the Council for approval before the spec's readiness check]
  Qc -->|E157: an open question a controller returns| held[Asked as the spec holds it, with its Recommend and Unsure]
  Qc -->|E171: the Council answers during the review| relay[Its words go back with where it said them, as answers to the review]
```

- **E11** (accepted) a conflict with a settled statement that a controller returns goes to the Council, naming only the smallest set of statements that conflict, and the workflow sends the Council's answer back as a settled statement: approved, decided, or accepted, as the answer gives it (K3, K4, K32). The workflow resolves no conflict itself.
  <!-- ail sdd.from: project-spec#{R53, R67}; sdd.decided-by: cyber-sdd#388 {Q57, O120} -->
- **E16** (decided) a purpose or goal derived from code
  goes to the Council for approval before the spec's readiness check (parent K14).
  <!-- ail sdd.from: project-spec#{R25, R238}; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E157** (derived) the entry point reads each open question a controller returns from the spec's Open questions and asks it as the spec holds it, with its `Recommend:` and `Unsure:`, not from the return's words; it writes no statement and answers no question.
  <!-- ail sdd.from: project-spec#R320 -->

### Hand-off

```mermaid
flowchart TD
  Ho([The Council gets the result])
  Ho -->|E31: a result of creating a feature| oE31[Names each unsettled statement it rests on and the verdict of each criterion]
  Ho -->|E32: the end of an update| oE32[The statement edited with its state and verdict, and unsettled statements]
```

(assumed) The entry point gives the Council the hand-off a workflow returns (`implement-workflow.spec.md` E33, E34, E94, E95), and adds
what only it knows: the Council's words it placed.
<!-- ail sdd.from: project-spec#R227 -->

- **E31** (derived) the result of creating a feature names each unsettled statement it rests on, tentative first, and each criterion placed from the Council's words with its verdict.
  <!-- ail sdd.from: project-spec#{R7, R59, R5, R57} -->
- **E32** (derived) at the end of an update, the Council gets each statement it edited, with its state, beside each criterion's verdict from the gate (`references/update.md` Every reply) and the unsettled statements the result rests on.
  <!-- ail sdd.from: project-spec#R16 -->

### Create

```mermaid
flowchart TD
  Cr([spec's return on the Ask with a new feature's intent, before any Write])
  Cr -->|E35: it names an overlapping feature| ov[The Council is asked whether to update that feature or create a new one, and nothing is written]
  Cr -->|E36: the intent conflicts with a settled statement of another spec| cf[The Council is asked which holds; the conflict is held as an open question, and no statement is written]
  Cr -->|E37: the intent states no single purpose| np[The Council is asked to narrow it or split it, and nothing is written]
  Cr -->|E38: none of these| wr[spec's Write places the words and writes the spec, and the workflows the lookup lists run]
  Cr -->|E170: the project has no root project spec| nroot[The Council is asked whether to create it, and nothing is written]
  Cr -->|E179: a project or feature spec is about to be created| nplace[The folder the project lookup proposes is shown, and nothing is written before a yes]
```

- **E35** (derived) before any Write for a new feature, the intent goes to
  `spec-controller` in an Ask, and an overlapping feature it names is put to the Council: update it, or create a new one.
  <!-- ail sdd.from: project-spec#{R8, G7} -->
- **E36** (decided) an intent that conflicts with a settled statement of another
  feature goes to the Council, and no statement is written; `spec-controller` holds the conflict as an open question of the spec
  until the Council answers (`spec-controller.spec.md` E48).
  <!-- ail sdd.from: project-spec#{R9, R238}; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
- **E37** (derived) `spec-controller`'s return on the Ask says the
  intent states no single purpose, and the entry point puts it to the Council, to narrow it or split it into several
  features.
  <!-- ail sdd.from: project-spec#R10; sdd.decided-by: Council 2026-12-11 F222 -->
- **E38** (derived) with none of these, the Write follows, and
  once the spec is ready (E142) the workflows the lookup lists run (E135), to a complete change.
  <!-- ail sdd.from: project-spec#{R6, R221, R232}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}; sdd.why: the workflows run, not a loop of the entry point -->

```mermaid
flowchart TD
  Mn([The Council says a created feature missed its need])
  Mn -->|E39: every criterion passed| sp[The repair goes to spec's Write first]
  sp -->|E40: spec returns criteria added or changed| refs[Once the spec is ready, implement runs with only their references]
  sp -->|E41: spec returns none| none[implement does not run for the miss]
  Mn -->|E42: a criterion did not pass| upd[The Council's words are placed as parent R1 says, and run as an update of the feature]
```

- **E39** (derived) when every criterion passed and the result still missed,
  the repair goes to the spec controller first.
  <!-- ail sdd.from: project-spec#R12 -->
- **E40** (derived) once
  the repaired spec is ready (E142), `implement-workflow` runs with only the references to the criteria the spec
  controller returns.
  <!-- ail sdd.from: project-spec#{R221, R222, R232}; sdd.decided-by: Council 2026-12-09 {Q224, O338, Q230, O354}; sdd.why: `implement-workflow` now carries the criteria to `code-controller` -->
- **E41** (derived) with no changed criterion, no workflow runs for the miss.
  <!-- ail sdd.from: project-spec#R221 -->
- **E42** (derived) otherwise the Council's words, and each statement it
  edited as approved, run as an update of the feature.
  <!-- ail sdd.from: project-spec#{R11, UC1.5} -->

### Update

```mermaid
flowchart TD
  Uf(["The feature a request to update names"])
  Uf -->|E43: it has no spec folder and no implementation| none[The Council is told, and nothing changes]
  Uf -->|E44: it has an implementation and no spec folder| ind[Its first statements are derived from the code, and its purpose and goals go to the Council]
  Uf -->|E45: it has a spec folder| end1[Which end changed is found]
```

- **E43** (derived) a feature with no spec folder and no implementation is
  reported to the Council, and nothing changes.
  <!-- ail sdd.from: project-spec#{R71, R75} -->
- **E44** (derived) a feature with code and no spec gets its first statements from
  its code, and its purpose and goals go to the Council (E16).
  <!-- ail sdd.from: project-spec#R77 -->
- **E45** (approved) a feature with a spec goes on to find which end changed.
  <!-- ail sdd.decided-by: Council 2026-12-01 F16 -->

```mermaid
flowchart TD
  Ue([What the code changed since the spec last changed now does, against the spec, and the Council's edits])
  Ue -->|E46: no statement edited, and the code induces none the spec lacks or contradicts| same[The Council is told, and spec is sent nothing]
  Ue -->|E47: statements edited, and the code induces none new| spec[The spec end runs]
  Ue -->|E48: no statement edited, and the code induces one the spec lacks or contradicts| code[The implementation end runs, its statements sent to spec]
  Ue -->|E49: both| both[Both ends run in parallel and meet in one reconciled state]
  Ue -->|E167: both, in what order| ord[The edit of the spec, the edit of the code, then one Ready, in one turn]
```

- **E46** (derived) when the derived statements agree with the spec's and
  no statement was edited, the Council is told, and the spec controller is sent nothing.
  <!-- ail sdd.from: project-spec#R76 -->
- **E47** (approved) an edit of statements runs down from the spec.
  <!-- ail sdd.from: project-spec#R14; sdd.decided-by: Council 2026-12-01 F16 -->
- **E48** (approved) an edit of the code runs up through the derived
  statements (E15).
  <!-- ail sdd.from: project-spec#R22; sdd.decided-by: Council 2026-12-01 F16 -->
- **E49** (decided) when both ends changed, both run, and the result is one
  reconciled state in which each statement the Council edited is approved.
  <!-- ail sdd.from: project-spec#R28 -->

```mermaid
flowchart TD
  Ua([spec's return on the Ask with the edit, before any Write])
  Ua -->|E50: it conflicts with another settled statement of the same feature| same[The Council is asked, and other features are checked only after its answer]
  Ua -->|E51: it conflicts with a settled statement of another feature| other[The Council is asked which holds]
  Ua -->|E52: it changes the purpose so far that it no longer describes the feature| purp[The Council is asked whether to update this feature or create a new one, and nothing is written]
  Ua -->|E53: none of these| wr[spec's Write: each edited statement approved, and each unsettled statement derived from one revised, with the revision recorded]
```

- **E50** (derived) the conflict goes to the Council before the edit is checked
  against other features.
  <!-- ail sdd.from: project-spec#{R17, G7} -->
- **E51** (derived) the conflict goes to the Council.
  <!-- ail sdd.from: project-spec#R18 -->
- **E52** (derived) before any Write, the edit goes to `spec-controller` in an Ask, and an
  edit that changes the purpose so far that it no longer describes the feature is put to the Council; `create` runs
  when it picks a new feature.
  <!-- ail sdd.from: project-spec#R21 -->
- **E53** (derived) each statement the Council edited is approved, and each
  unsettled statement derived from one is revised to agree with it, as K7 allows, with the revision recorded.
  <!-- ail sdd.from: project-spec#{R15, R19} -->

### Deprecate

- **E57** (derived) a feature that does not exist is reported, and nothing
  changes.
  <!-- ail sdd.from: project-spec#R72 -->
- **E58** (derived) a feature already deprecated is reported, and no Write is
  sent, when the Council named no other replacement.
  <!-- ail sdd.from: project-spec#R34 -->
- **E59** (derived) when the replacement does not exist, the Council is asked
  whether to create it first or to deprecate without it, and no Write is sent until it answers.
  <!-- ail sdd.from: project-spec#R32 -->
- **E60** (derived) a different replacement goes on to the Write, which changes the recorded replacement.
  <!-- ail sdd.from: sdd-design -->
- **E61** (derived) `spec-controller`'s Write names the feature and its
  replacement, if one was named, so the spec is marked deprecated; the result is a complete change (parent K9).
  <!-- ail sdd.from: project-spec#{R29, R31, R73} -->

```mermaid
flowchart TD
  Dep([A request to deprecate a feature])
  Dd([The features spec's return lists as depending on the feature])
  Dd -->|E62: one or more| shown[Shown to the Council, and the deprecation goes on without waiting]
  Dd -->|E63: none| no[No dependent is shown]
  Dep -->|E57: the feature does not exist| oE57[Reported, and nothing changes]
  Dep -->|E58: already deprecated, with no other replacement named| oE58[Reported, and no Write is sent]
  Dep -->|E59: the replacement does not exist| oE59[Council asked, and no Write is sent until it answers]
  Dep -->|E60: a different replacement| oE60[Goes on to the Write, which changes the recorded replacement]
  Dep -->|E61: the Write is sent| oE61[Spec marked deprecated, a complete change]
```

- **E62** (derived) dependents are shown to the Council, and the deprecation
  goes on.
  <!-- ail sdd.from: project-spec#R33 -->
- **E63** (derived) with none, nothing about dependents is shown.
  <!-- ail sdd.from: sdd-design -->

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

- **E66** (derived) a feature that does not exist is reported, and nothing
  changes.
  <!-- ail sdd.from: project-spec#R74 -->
- **E67** (derived) a settled statement of another feature that depends on
  it goes to the Council, naming the smallest set of statements that conflict; `spec-controller` holds the conflict as an open
  question of the spec (`spec-controller.spec.md` E48), and nothing is deleted until the Council answers.
  <!-- ail sdd.from: project-spec#{R37, G7, R238}; sdd.decided-by: Council 2026-12-09 {Q231, O357} -->
- **E69** (derived) a feature not deprecated first draws a warning in the
  reply, and the deletion goes on without waiting.
  <!-- ail sdd.from: project-spec#R39 -->
- **E70** (derived) a deprecated feature draws no warning.
  <!-- ail sdd.from: sdd-design -->
- **E151** (decided) after `spec-controller`'s Write of the deletion, which
  revises the unsettled statements of other features that depended on the feature, the entry point waits for `spec-controller` to
  report each feature it revised ready before it runs the workflows, as it does after a Write that creates a feature.
  <!-- ail sdd.from: sdd-spec#E142, sdd-design#R237; sdd.decided-by: Council 2026-12-11 {Q261, O425, F193} -->

### Known issues

```mermaid
flowchart TD
  Kl([The feature's known issues, when work on it resumes: on /cyber-sdd:sdd resume, or on an update of a feature with a spec folder])
  Kl -->|E98: one or more| ls[Each is listed with its reason, for the Council to pick up]
  Kl -->|E99: none| nols[No known issue is listed]
```

- **E98** (decided) when work on a feature resumes, by `/cyber-sdd:sdd resume` or by an update of a feature that has a spec folder, each of its known issues is listed, with its reason, for the Council to pick up.
  <!-- ail sdd.from: project-spec#{R173, R227}; sdd.decided-by: Council 2026-12-01 Q98, Council 2026-12-09 {Q219, O321} -->
- **E99** (derived) a feature with no known issue has none listed.
  <!-- ail sdd.from: project-spec#R173 -->

### Spec work

```mermaid
flowchart TD
  Sp(["A request to write, revise, backfill, review, split, or preview a spec"])
  Sp -->|E121: nothing is named for a request that needs a feature, spec folder, or source| na[The Council is asked which, spec is not called, and nothing changes]
  Sp -->|E116: the request| sc[spec is called by name with the request, and what it returns goes to the Council]
  sc -->|E122: spec returns a section's open questions| oq[The Council is asked each one, and the entry point writes no statement]
  oq -->|E123: the Council answers| an[The answers go to spec in the next call, in the Council's words]
  Sp -->|E117: a new feature's spec is ready| rf[The workflows that read the spec are found by lookup and run with the references to its criteria]
  Sp -->|E138: the spec is not ready| ff[The readiness findings go to the Council, and no workflow runs]
```

- **E116** (decided) a request to write, revise, backfill, review, split, or preview a spec goes to the entry point, which calls `spec-controller` by name with the request, writes no statement itself, and gives the Council what `spec-controller` returned. Deriving tests from a spec is an intent `implement-workflow` carries (`implement-workflow.spec.md` E137).
  <!-- ail sdd.from: project-spec#{R216, R70, R227, R222, R241}; sdd.decided-by: Council 2026-12-08 {Q177, O211}, Council 2026-12-09 {Q219, O321, Q222, O335, Q240, O384} -->
- **E117** (decided) spec work is checked within the spec set first, by the spec's readiness (parent
  K14). Only once the spec of a new feature is ready are the workflows that read the spec found by lookup (E135) and
  run with the references to its criteria (E136), so `implement-workflow` picks the spec up.
  <!-- ail sdd.from: project-spec#R231; sdd.decided-by: Council 2026-12-09 {Q220, O330, Q230, O354} -->
- **E138** (decided) when the spec is not
  ready in spec work, the change stays in the spec set: the readiness findings go to the Council, and no workflow
  runs.
  <!-- ail sdd.from: project-spec#{R231, R238}; sdd.decided-by: Council 2026-12-09 {Q220, O330, Q230, O354} -->
- **E121** (assumed) a request of spec work that needs a feature, spec folder,
  or source and names none goes to the Council as a question, and `spec-controller` is not called.
  <!-- ail sdd.from: references -->
- **E122** (decided) `spec-controller` asks the Council nothing: it returns each
  section's open questions to its caller, and the entry point puts each to the Council and writes no statement itself.
  <!-- ail sdd.from: project-spec#{R216, R227}; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->
- **E123** (decided) the Council's answers go back to `spec-controller` in the entry point's next
  call, in the Council's words, and `spec-controller` records them (`spec-controller.spec.md` E81).
  <!-- ail sdd.from: project-spec#R227; sdd.decided-by: Council 2026-12-08 {Q184, O227}, Council 2026-12-09 {Q219, O321} -->

### Save

(derived) `/cyber-sdd:sdd save` saves through `repobuddy:checkpoint` and adds the commit and the tracker update on top; it runs no workflow. The checkpoint names the next step (K12), each settled statement and its state, each question the Council answered with its answer, each open question, and each change not committed, so a later session continues without asking the Council again what it settled.
<!-- ail sdd.from: session#R41 -->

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

- **E76** (derived) before the checkpoint, a commit of each coherent unit
  is offered apart.
  <!-- ail sdd.from: session#{R42, R43} -->
- **E77** (decided) when the work holds nothing uncommitted, no commit is
  offered, and the checkpoint records that nothing is uncommitted.
  <!-- ail sdd.decided-by: Council 2026-12-01 Q101 -->
- **E78** (derived) an update of the tracker item is offered, as a separate offer.
  <!-- ail sdd.from: session#R42 -->
- **E79** (derived) with no tracker item, no tracker update is offered.
  <!-- ail sdd.from: session#R44 -->
- **E80** (derived) an accepted offer is carried out before the checkpoint is written.
  <!-- ail sdd.from: sdd-design -->
- **E81** (derived) a declined change is recorded in the checkpoint as not
  committed, and the checkpoint is written whatever the answers.
  <!-- ail sdd.from: session#{R43, R46} -->
- **E82** (derived) saved work is written to the earlier checkpoint's slug, so it is
  replaced, not duplicated.
  <!-- ail sdd.from: session#R45 -->
- **E83** (derived) with no earlier checkpoint, one is written.
  <!-- ail sdd.from: session#R41 -->

### Resume

(assumed) `/cyber-sdd:sdd resume` reads the checkpoint through `repobuddy:checkpoint` and continues the work; it runs no loop of its own.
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
  Rc -->|E89: it changed, and the next step is not done| recon[The changed code is derived and reconciled, each verdict whose record no longer matches runs again, and the work continues]
  Rc -->|E90: the changes already did the next step| done[Reconciled the same way, the Council is told, and the step is not redone]
```

- **E84** (derived) with no saved work, the Council is told, and nothing changes.
  <!-- ail sdd.from: session#R52 -->
- **E85** (derived) a branch checked out in another checkout is reported with where,
  and nothing changes in this checkout.
  <!-- ail sdd.from: session#R51 -->
- **E86** (derived) with several features saved, the Council is asked which to
  resume, and none is resumed before the answer.
  <!-- ail sdd.from: session#R50 -->
- **E87** (derived) after a resume, each statement the
  checkpoint records as settled is still settled, and the Council is asked nothing the checkpoint records as answered.
  <!-- ail sdd.from: project-spec#K7, session#{R47, R48} -->
- **E88** (derived) the work continues from the checkpoint's
  next step, and the session changes no code or test itself: a next step that would change one goes through the
  readiness check (E147, E148), then the workflow the lookup finds.
  <!-- ail sdd.from: session#R47; sdd.decided-by: Council 2026-12-16 {F34, O158} -->
- **E89** (derived) the changed code is carried as a direct edit of the code (E144), and changed statements as an edit of the spec, before the work continues, and each verdict whose record no longer matches (parent R58) runs again.
  <!-- ail sdd.from: project-spec#K9, session#R49 -->
- **E90** (derived) when the changes already completed the next step, the Council is told, and the step is
  not redone.
  <!-- ail sdd.from: sdd-design -->

## Accepted departures

- **E154** (decided) SHP-11: `sdd.verdicts.md` and `sdd.changes.md` stay beside this code
  spec, not under `references/`, because a verdict record and a statement record each sit beside the spec they record
  (`src/verdicts/record.spec.md` A1, `src/spec/record.spec.md` E4), where the scripts find them.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q140, O351} -->
- **E153** (decided) SHP-25: each bundled default copy of a shared reference (`cyber-sdd.controllers`, `cyber-sdd.oracle`) is generated from the plugin's own copy in `references/`, and `check:references` fails when one differs. `skill check` still counts the generated copies as repeats.
  <!-- ail sdd.decided-by: Council 2026-12-15 O111 -->
