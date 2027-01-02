---
name: sdd
description: "Carries a change to a feature through its spec and code. Add or build a new feature or capability, or change, deprecate, delete, or remove one or a command, as in \"remove the tidy command completely, I no longer want it\" or \"add a feature that exports the report as CSV\"; make its spec follow code edited by hand; write, revise, backfill, review, split, or preview its feature spec (also called its project spec) or the project spec, as in \"walk through building it and tell me where the spec leaves gaps\", or derive tests from it; implement its criteria, start it from existing code, or fix a failing check; or save or resume work on one, as in \"`/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`) add an archive command\", \"is the archive spec ready?\", \"implement R3 of archive\", \"deprecate the export feature\", or \"`/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`) resume\", even when no spec is mentioned. Asks the Council only what an agent may not decide."
argument-hint: "[help | check [feature] | status [feature] | save [feature] | resume [feature] | <prompt>]"
metadata:
  ail: "0.1"
  references: "cyber-sdd.controllers cyber-sdd.workflows cyber-sdd.explore-method cyber-sdd.delegation"
---

# SDD

The plugin's entry point. The Council states what it wants, in prose or by editing a set, and gets a spec and an
implementation that agree, while being asked as little as possible. The Council is the person who owns the project's
intent, here the user.

## Specs

A spec states what must hold. There are three kinds:

- **Project spec**: the root, `.agents/spec/README.md`: the project's goals, shared terms, and rules that cut across
  features.
- **Feature spec**: one folder under the root, such as `.agents/spec/archive/`: one capability.
- **Code spec**: the `<name>.spec.md` beside a piece of code.

**Spec** on its own means a project or a feature spec. Earlier versions called a feature spec a project spec too, so
a Council that says "project spec" about a feature, as in "the project spec for archive", means that feature's spec.

## Commands

<!-- ail depends: references/help.md, references/check.md, references/status.md, references/save.md, references/resume.md -->

| Argument | Use it when | Instructions |
| --- | --- | --- |
| `help`, or no argument | the Council wants to know what the commands are | [help.md](references/help.md) |
| `check [feature]` | the Council wants the spec checks run, pass or fail | [check.md](references/check.md) |
| `status [feature]` | the Council wants to know where each feature stands | [status.md](references/status.md) |
| `save [feature]` | the Council stops work on a feature before the change is complete, to continue later | redirect to `/repobuddy:checkpoint save`, [save.md](references/save.md) |
| `resume [feature]` | the Council picks up work on a feature that was saved | redirect to `/repobuddy:checkpoint resume`, [resume.md](references/resume.md) |
| `<prompt>` | anything else | the steps below |

`help`, `check`, `status`, `save`, and `resume` are the only words this skill routes by (`sdd.spec.md` E131 to E133 and
E158 to E162). Each is a command only when it is the whole argument, except that `check` and `status` may be followed
by one feature's name: `check archive` is a command, and "check why archive loses branches" is a
request. Read every other request as
prose, the first word included: "create", "update", "deprecate", "delete", "remove", "spec", or "code" at its start
is part of what the Council said, not a command. Never pick a path by a verb or a keyword.
`help`, `check`, and `status` change no file and do none of the steps below.

## A hand edit of the code

<!-- ail depends: references/build-along.md -->

For a `<prompt>` about a feature that has a spec, first run `node <this skill's folder>/scripts/rules.mjs questions
<feature>`. It lists the open questions, and gives an `edit` for each one that a hand edit of the code left.

When the edit conflicts with pending or interrupted work on the feature, an unfinished change the Council asked for or a
saved checkpoint of one, ask the Council first: load no workflow and change no file, the edit left as written, until it
answers. Once it has answered, or with no conflict, carry the edit as below, and name the pending work in your reply.

When the code the spec is to follow is still waiting in a build, first bring it over as
[build-along](references/build-along.md) says. It is then a hand edit of the code.

When the request answers a question that has an `edit`, though it says nothing of an edit, or says that the code of a
feature with a spec was edited by hand, or asks for that spec to follow code already built, run `node <this skill's
folder>/scripts/rules.mjs workflows code`. In this session at once, load what its `run` names, `cyber-sdd:<workflow>` or
the name the `cyber-sdd.workflows` setting gives it, with `A hand edit of the code: <the request, word for word>`, and
follow the file it names to the end. Its report is your reply. Nothing below holds for it: load no reference, call no
controller, and ask for no readiness. When the request says that statements were edited too, start with
[update](references/update.md) instead.

## Kinds of intent

<!-- ail depends: references/create.md, references/update.md, references/deprecate.md, references/delete.md, references/spec.md, #commands, #roles, #steps, #done-when -->

Step 3 picks the rows, by what the controllers' returns say the intent does. Read a kind's file only when it is picked.

| Kind | The intent is | Instructions |
| --- | --- | --- |
| create | a feature the project lacks | [create.md](references/create.md) |
| update | a change to an existing feature, its statements, or its code | [update.md](references/update.md) |
| deprecate | a feature marked as going | [deprecate.md](references/deprecate.md) |
| delete | a feature gone | [delete.md](references/delete.md) |
| spec | spec work: writing, revising, backfilling, reviewing, splitting, or previewing a spec | [spec.md](references/spec.md) |

## Roles

<!-- ail depends: references/build-along.md, ref:cyber-sdd.controllers, ref:cyber-sdd.workflows -->

This skill talks to the Council: it asks the questions and records the answers. It writes no statement, no verdict
record, no mark, and no code or test itself but what a [build-along](references/build-along.md) builds, and judges no
criterion.

- The controllers hold the sets: `spec` the spec set, `code` the implementation set, the code specs too: a change
  asked of a `<name>.spec.md` beside a code file goes to `code-controller`, by the workflow, and is no `Write:` to
  `spec-controller`. They are the skills the
  `cyber-sdd.controllers` setting names, `cyber-sdd:spec-controller` and `cyber-sdd:code-controller` by default. Call each by exactly that name, never by a
  default name the setting does not give. A call is that skill loaded by the name the setting gives (the Skill tool),
  or a subagent briefed with the call and told to load the controller by that name first.
- A workflow carries a change between sets. It declares the sets it reads and owns in its `SKILL.md` front matter
  (`metadata.reads`, `metadata.owns`); `implement-workflow` reads `spec` and owns `code` and `test`. Run a workflow by
  loading, in this session, the skill the `cyber-sdd.workflows` setting names for it, `cyber-sdd:<workflow>` by default, with the
  intent and the references to the criteria.
- When a setting names a skill that is not installed, run nothing in its place, and tell the Council which name did not
  resolve. A controller: call neither controller, so no verdict is recorded. A workflow: that one does not run, and the
  request's other workflows still do.

Start each call's text with its shape and a colon, then the intent and references, never the criteria's text:

| Call | You send | The controller returns |
| --- | --- | --- |
| `Ask:` | the intent | what it implies for its set, and whether the set already holds it |
| `Write:` | the Council's words, split into parts, to `spec-controller` | what it wrote |
| `Reconcile:` | a direct edit the Council made to the set | what it kept, changed, and added |
| `Ready:` | the feature's spec folder, such as `.agents/spec/archive`, when its draft is complete or it has no standing readiness record, to `spec-controller`, with `Changed:` and the statement IDs the run's Writes added or reworded, and `Built:` with what a build-along showed | whether the spec is ready, the row it recorded, and the findings |

## Steps

<!-- ail depends: references/build-along.md, #roles, ref:cyber-sdd.controllers, ref:cyber-sdd.delegation, ref:cyber-sdd.explore-method, ref:cyber-sdd.workflows -->

Load `cyber-sdd.controllers` and `cyber-sdd.delegation` with the `reference` skill of `cyber-agentkit` before step 2,
`cyber-sdd.explore-method` before a spec is written, and `cyber-sdd.workflows` before step 7, each by its name. When that cannot
run, read each one's bundled default in `references/`, the file named `<reference name>.default.md`, instead. Delegate
as `cyber-sdd.delegation` says; this session keeps the Council. When a script warns that a setting file is under an old
name and not read, tell the Council the file and its new name. A subagent's calls to `spec-controller` place only derived, borrowed, or assumed
statements (`sdd.spec.md` E7).

1. **Read the request.** Lift the Council's words: split them into parts, read how firm each is, and note where the
   words are (a commit, an issue, or this session). Work out the intent: what the Council wants changed, and in which
   feature. When the Council edited files, find them: they are a direct edit of the set that holds them. A request to
   implement criteria, start a feature from its code, fix a failing check, or derive tests that names no criteria,
   feature, or check: ask the Council which, call nothing, and stop (E124). A feature named that has neither a spec
   folder nor an implementation: tell the Council, call nothing, and stop (E125). Spec work, such as `review the
   spec`, that needs a feature, folder, or source and names none: ask the Council which, call nothing, and stop (E121).
   Of the stops for a request that cannot
   be worked out, only these three come before the Ask. Whether the intent states one purpose, is vague, or conflicts with a settled statement is what a controller
   returns on the Ask, and step 4 puts it to the Council. A request to build the change with TDD, such as `add token
   refresh, TDD` or "test-drive it", sets the mode: end the intent step 7 sends the workflow with `TDD`. A request about
   TDD, such as `document our TDD practice`, does not. The project's `mode` setting is the workflow's to read.
   When the words leave a choice only the Council may make, ask it, and send nothing until it answers. When the feature
   has pending or interrupted work, such as an unfinished change or a saved checkpoint, carry only the new change from
   the sets as they stand, and name the pending work to the Council; when the two conflict, ask first and send nothing of
   the new change until it answers.
2. **Ask the controllers.** Send `Ask: <intent>` to `spec-controller` and to `code-controller`, and read what the intent implies for
   each set and whether it already holds it (E134). Spec-only work, which is writing or reviewing a spec or
   answering its questions, sends the Ask to `spec-controller` alone and calls `code-controller` not at all (E134). A direct
   edit of the spec is also sent, right after the Ask, to `spec-controller` as its own `Reconcile:` call, never folded into
   the Ask's text (E141). A request to start a feature from its existing code sends
   `Reconcile: start <feature> from <its files>` to `code-controller`, with no Ask, and no gate runs, since the feature has no criteria yet (E155). All of these come before step 4's stop: they write no statement. Once
   they return, and before any Write or workflow for a new feature, a feature started from its code too: in a project
   with no root project spec, ask the Council whether to create it, with a proposed one-sentence purpose, and stop
   (`sdd.spec.md` E170). On yes, send the root spec's Write first; on no, tell the Council the feature spec needs it,
   and write nothing.
   Before any Write or workflow that creates a project or feature spec, confirm where it goes (`sdd.spec.md` E179):
   run `node <this skill's folder>/scripts/rules.mjs project`, with the project's name when the request names one, show
   the folder, `<place>/.agents/spec/` for a root project spec and `<place>/.agents/spec/<feature>/` for a feature, and
   write nothing until the Council says yes. With no `place` printed, ask which project, and guess none. Ask the
   question above about a missing root project spec in the same reply.
   A request to bring over or drop what a build-along built is handled as [build-along](references/build-along.md)
   says.
3. **Check the kind of intent.** By what the returns say the intent does, pick its row under Kinds of intent, more
   than one when the intent spans them. Read each picked row's file before any Write or hand-off, and follow it: its reply
   rules hold for every reply, a stop included. Implementing criteria, starting from code, fixing
   a failing check, and deriving tests have no row: `implement-workflow` carries them.
4. **Ask the Council only what an agent may not decide.** `spec-controller` and `code-controller` decide what they may
   change when confident of their answer and their result, and record it `assumed`; put each question they return to the
   Council with its recommendation and the sign that fired. Before you put any question to the Council, one from
   `Ready:` (step 6) or a workflow (step 8) too, follow [build-along](references/build-along.md). When a request changes more than one feature, and a controller fails, cannot
   start, or returns a question for one, run no workflow for any of them, and tell the Council which changes were placed
   and which were not. Tell it too, with one feature, when a change could not be written to the spec. Ask an open question as the spec holds it: read it from the
   spec's Open questions and give the question with its `Recommend:` and `Unsure:`, not the return's summary of it
   (E157); reading it there, you write no statement and answer none. These go to the Council, and no statement that the
   answer decides is settled until it answers; what is derived from code is still placed as derived: a conflict with a settled statement, naming only the smallest set of statements that conflict, with its
   answer sent back to `spec-controller`'s Write as settled (E11): approved, decided, or accepted, as the answer gives it, while `spec-controller` holds the conflict as an open question of the
   spec, so the spec is not ready until that Write removes it (Q231 O357); a purpose or goal derived from code, before the spec's readiness
   check (E16); a choice of scope, such as which feature a change belongs to. An unsettled statement that contradicts a
   settled one is not among them: `spec-controller` revises it, with the evidence recorded. The Council's go-ahead to continue
   without asking covers only what an agent may decide. The goals the Council's words give are not asked. The
   leash is the rule for what an agent decides without asking. The protected matters stay the Council's: the purpose,
   the non-goals, a purpose or goal derived from code, a settled statement, an `approved`, `known-issue`, or `declined` mark, publishing or pushing, a
   choice of scope, and accepting a review's findings. For a case of a spec's review, `spec-controller` answers it and
   records it `assumed` (the Rounds section of its judge reference), unless it is a protected matter, data can be lost
   or exposed and neither the Council's words nor a settled statement gives the answer (what should happen stays the Council's when a build showed it), the answer changes, narrows, or
   excepts a settled statement, or a named sign of low confidence is present, such as a test from the independent
   reader that could be filled only by adding behavior no goal needs. The leash covers no gate otherwise: every
   other four-try stop still goes to the Council. Name each statement you put to the Council by the ID
   the controller returned: an ID is unique within its spec file, so a feature's G1 and the project's G1 are two
   statements. For a feature started from its code, ask nothing from `code-controller`'s return: its conflicts and derived purposes
   and goals go on to the workflow, and you ask what the workflow returns (step 8).
5. **Place the Council's words.** Send the parts to `spec-controller` through `Write:`; `spec-controller` places them and decides each
   one's state by its own rules (E6). A firm statement the Council makes in a message is
   decided, its words copied unchanged or not; approved is only for text the Council wrote or edited in the spec itself,
   or wording it approved. Where the Council only said ok to a proposal, it is accepted. What `code-controller` derived is
   not yours to place: the workflow has it placed (E155).
6. **Check each set first.** When the Council asks for a build, or you or the Council are unsure of a draft, follow
   [build-along](references/build-along.md) first, before any `Ready:`. Find no workflow until every set the change touched has passed its check (E142). The
   spec set's check is its readiness, which only a `Ready:` call of `spec-controller` gives; a Write or a Reconcile
   checks nothing and returns the sections it changed and the statements it added or reworded. When the draft of a spec the run changed is complete, its
   questions answered or listed and no further Write due, send `Ready: <feature's spec folder>`, once, with `Changed: <IDs>` naming those statements, before you give
   the Council that draft as finished and before any workflow runs: for a new feature, an update, a repair after a missed
   need, a deprecation, a deletion, or spec work (E142). Do not send it after each Write: build-alongs and Writes
   alternate without a check. A reason that is a question for the Council, such as an open question, is not a finding: give it to the Council. When it returns findings that do not wait for the Council, send them to `spec-controller`'s Write and then `Ready:` again,
   until none is left or it says the review stopped. What it returns for the Council, a case that waits for its
   answer or, at a stop, all that is left in one message, goes to the Council with its two results and the recommendation, and the answer goes back to `spec-controller`, word for word, as below. When a check fails, give the Council its findings,
   run no workflow, and stop (E143). When a feature starts from its code, send no `Ready:`: the workflow checks readiness once, after it has every edit placed (E142). While the spec is not ready,
   code built along runs no workflow ([build-along](references/build-along.md), E145).

   A review counts its failed rounds, across calls and sessions, up to the `specReviewRounds` setting (six by default);
   `spec-controller`'s script counts them, and you count none. It rethinks after each second failed round. Once no more
   may fail and the closing read after the last one still leaves something to answer, the review stops
   (step 6 of those Rounds), and the Council may answer what is left or keep a
   finding open, ask for more rounds, change direction, or accept the spec as it is. The reads that follow its answers
   are limited too, to four failed ones or the setting when that is smaller, and then the review stops again. Once a review has stopped, the
   Council may accept the spec also when the last reading left nothing or the independent reader is called for. A
   review that passed and called for no edit, with nothing waiting for the Council, counts against no later change. The Council may ask for more rounds or a
   change of direction at any point of an open review, not only at a stop. Send the Council's answers, and such an ask,
   back to `spec-controller` word for word, with where it said them, saying that they answer the review;
   `spec-controller` decides how to record them: it records such an ask in the review's rounds at any point, records
   answers there only at a stop, and before a stop writes them into the spec.

   A request that changed no set, such as one to implement criteria already in the spec or to fix a failing check,
   still needs a ready spec. Starting a feature from its code is not such a request: what `code-controller` induces is not
   in the spec yet, so the workflow places it and gets the spec ready (E147). Read whether the readiness record of the spec that holds the
   criteria stands: `node <this skill's folder>/scripts/rules.mjs stale --file <feature's spec folder>/verdicts.md --ready
   --spec <feature's spec folder>`, with the feature's own folder, such as `.agents/spec/archive`, and not `.agents/spec`. When
   it prints `stale: false`, go to step 7 at once, and do not ask `spec-controller` (E147). Otherwise send `spec-controller` `Ready: <feature's
   spec folder>`, and go on only when it returns the spec ready (E148); when it returns it not ready, give the Council
   its reasons, run no workflow, and stop (E149).
7. **Find the workflows.** Run `node <this skill's folder>/scripts/rules.mjs workflows <set>...` over every set the
   intent or the edit touched, as the controllers' returns name them (E135). Run each workflow its `run` lists, in
   that order, by the name `cyber-sdd.workflows` gives it, with the intent and the references to the criteria `spec-controller`
   returned (E136, E146), and `Built along:` with what was built along, brought into the tree first
   ([build-along](references/build-along.md)). For a feature started from its code, run the workflow that owns `code`
   with what the Reconcile returned, as it returned it. A set no workflow
   declares is not written: tell the Council it is an obligation for a person.
8. **Carry the Council's answers.** A workflow returns what only the Council can answer, such as a conflict, a
   question, or a purpose or goal derived from code. Put each to the Council, and send the answer back to the
   workflow on its next call word for word, which has it recorded (E6, E11); with no workflow running, send it to
   `spec-controller`'s Write as settled, in the state the answer gives.
9. **Hand off.** In every hand-off, spec work's included, and every stop that follows a Write, first run `node <this
   skill's folder>/scripts/rules.mjs held <spec folder>...` over each feature's spec folder the run touched that is still
   there. Name to the Council each statement it prints as waiting in the folder's `for-code.md` for `code-controller`'s
   Write at the feature's next implementation; one under `"blocks":false` belongs to a deprecated feature, and nothing
   takes it while the feature is deprecated (`src/verdicts/held.spec.md` E8, E11). Ask about each kept build worktree
   ([build-along](references/build-along.md)). Give the Council the hand-off each workflow returned, and add each criterion placed from the
   Council's words, with its state and verdict (E31), each statement recorded `assumed` in this run, with what it rests
   on, and for an update each statement the Council edited, with its
   state (E32). Keep the workflow's list of each statement the spec gained or changed because of the code,
   with its commit, and each question it left open for the report. Do not push unless the Council asked.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C70.** Each spec the run changed was sent `Ready:` once its draft was complete and before the run gave it as
  finished or ran a workflow, not after a Write that left the draft incomplete, and each finding it returned went to
  `spec-controller`'s Write.
- **C71.** Each open question the reply put to the Council gave the recommendation and the reason the spec holds for
  it, even when the controller's return named it without them.
- **C69.** Each statement the run decided itself is listed in the hand-off with what it rests on, and each stop gave
  the question, the recommendation, and the sign that fired.
- **C80.** A hand edit of the code went at once to the workflow the lookup names, and no controller was called for it.
- **C60.** The request was read as prose: no path was picked by a verb or a keyword in it, and only `help`, `check`,
  `status`, `save`, and `resume`, in the forms the Commands section gives, were taken as commands.
- **C61.** Each controller was called by the name `cyber-sdd.controllers` gives, and this skill wrote no statement, verdict
  record, mark, code, or test itself, but what a build-along built.
- **C62.** The workflows that ran were the ones `scripts/rules.mjs workflows` listed for the sets the intent touched,
  each loaded by the name `cyber-sdd.workflows` gives, and none ran before every set the change touched passed its check,
  the spec set its readiness: a set that failed its check ran no workflow, and its findings went to the Council.
- **C66.** While the spec was not ready, no workflow, `Reconcile:`, or gate ran on code built along, what it showed went
  to `spec-controller`'s Write, and a spike's worktree was removed once its finding was written.
- **C87.** A change, a hand edit of the code included, that conflicted with pending or interrupted work was asked about,
  and nothing of it was sent.
- **C88.** When a controller failed or returned a question for one of several features, no workflow ran, and the reply
  said which changes were placed and which were not; a change that could not be written was named.
- **C89.** A skill name a setting gave that did not resolve was told to the Council, and no other skill ran in its place.
- **C68.** A feature started from its code had that code sent to `code-controller` as a Reconcile before any statement was
  written, and the purpose and goals it derived were put to the Council before the spec's readiness check.
- **C67.** For a request that changed no set, the run read the spec's readiness record with `rules.mjs stale --ready`
  first: with a standing record it sent `spec-controller` no Ready call and went to the lookup; with none it sent `Ready:`, ran
  the lookup only once `spec-controller` returned the spec ready, and otherwise gave the Council the reasons and ran no workflow.
- **C79.** Each statement `rules.mjs held` printed at a hand-off or a stop was named to the Council as waiting, with the
  `code-controller` Write that will take it, or, for a deprecated feature, that nothing will.
- **C2.** Every statement in a spec the run wrote has an ID, except the purpose, and exactly one of the seven states (approved, decided, accepted, tentative, derived, borrowed, assumed; none is retired), written as `- **<ID>** (<state>) <text>` with its sources in an `ail` annotation and its history in a record entry.

Each kind of intent, and each command, has its own criteria under Done when at the end of the file its row links:
check those of each file the run followed. The request route's own:

- **C78.** A request to build with TDD sent the workflow an intent carrying `TDD`, and a request about TDD did not.
- **C56.** A request that named nothing it needed, or a feature with neither a spec folder nor an implementation,
  called neither controller, changed no file, and the reply asked or told the Council.
