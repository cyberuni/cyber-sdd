---
name: feature
description: "Carries a change to a feature through its spec and implementation, and saves or resumes work on one. Create (add or build), update (including making its spec follow code edited by hand), deprecate, delete, or remove a feature, capability, or command; write, revise, backfill, review, split, or preview its design spec, or derive tests from it; implement its criteria, start it from existing code, or fix a failing check; or save or resume work on one, as in \"/feature create an archive command\", \"is the archive spec ready?\", \"implement R3 of archive\", \"deprecate the export feature\", or \"/feature resume\", even when no spec is mentioned. Asks the Council only what an agent may not decide, and hands back the purpose, goals, and result to judge."
argument-hint: "create <what the feature is for> | update <feature> [change] | deprecate <feature> [replaced by <feature>] | delete <feature> | spec [what to do] [feature] | implement [criteria | feature | failing check] | save [feature] | resume [feature]"
metadata:
  references: "sdd2.explore-method sdd2.feature-oracle sdd2.architect sdd2.delegation sdd2.controllers"
---

# Feature

The entry point of the SDD workflow: the Council states what it wants, and gets a spec and an implementation that
agree, while being asked as little as possible. The Council is the person who owns the project's intent, here the
user.

## Commands

| Command | Use it when | Instructions |
| --- | --- | --- |
| `create <intent>` | the Council wants a feature the project does not have | [create.md](references/create.md) |
| `update <feature> [change]` | the Council edited a feature's statements or its code, or states a change to it | [update.md](references/update.md) |
| `deprecate <feature> [replaced by <feature>]` | the Council wants a feature marked as going, and names what replaces it | [deprecate.md](references/deprecate.md) |
| `delete <feature>` (alias `remove`) | the Council wants a feature gone, with its spec, implementation, and tests | [delete.md](references/delete.md) |
| `spec [what to do] [feature or source]` | the Council wants to write, revise, backfill, review, split, or preview a design spec, or derive tests from one | [spec.md](references/spec.md) |
| `implement [criteria \| feature \| failing check]` | the Council wants criteria implemented, a feature started from its existing code, or a failing check fixed | [implement.md](references/implement.md) |
| `save [feature]` | the Council stops work on a feature before the change is complete, to continue later | [save.md](references/save.md) |
| `resume [feature]` | the Council picks up work on a feature that was saved | [resume.md](references/resume.md) |

For any other verb, say that it is not available, change nothing, and stop.

## Statements

Every line of a spec that can be approved or edited is a statement, with an ID and one of five states: approved,
directed, tentative, induced, or assumed. Approved and directed are **settled**. The `spec` skill holds the IDs, what
each state means, and who may change it; this workflow writes no statement itself.

## Roles

`feature` is the workflow. It owns the feature's spec set and implementation set, and it changes neither itself.

The controllers are the skills the `sdd2.controllers` setting names for `spec` and for `implement`, `sdd2:spec` and
`sdd2:implement` by default. Wherever this workflow says `spec` or `implement`, it means the skill the setting
names, never a skill it picks itself: call it by exactly that name, and never by a default name the setting does
not give.

A call to a controller is that skill loaded by the name the setting gives (the Skill tool), or a subagent briefed
with the call's shape and told to load the controller by that name before it does the controller's work. Doing a
controller's work from its files without loading it is not a call: never write a statement, a verdict record, or a
mark yourself.

Only this workflow takes input from the Council: `spec` and `implement` are called by name, never run by the Council
(`feature.spec.md` E116 to E120). The Council reaches what each served alone through the `spec` and `implement` verbs.

- `spec` controls the spec set: it places statements, reconciles them, and records each design criterion's verdict in
  the design spec's `verdicts.md`, and records the Oracle's thin finding there as a coverage mark row. It decides no
  verdict: it records the verdicts `implement` returns.
- `implement` controls the implementation set: its Architect decides how the code is split and writes the feature's
  realization, and its Builder updates the functional specs, writes code and tests, and cites the realization's edges.
  It induces statements from changed code, keeps the code's interfaces consistent, and runs the tests and evals that
  decide each functional criterion. Asked about design criteria, it reads the realization itself, selects the tests
  involved by script, and returns one verdict per design criterion.
- The Oracle sits at the workflow, not on a rung: it reviews every feature the change touched, across sets, and never
  writes a verdict. The Architect stays per rung: it checks the structure within one set.

The two kinds of criteria relate n-to-n, because code follows the architecture, so the link belongs to neither spec.
It is the feature's realization, `.agents/spec/<feature>/realization.md`: for each design criterion, a collaboration
graph over the pieces that carry it out. `implement` holds it and its Architect writes it. You never open
`realization.md`: you forward a reference such as `feature-a#R1, R2?` and read what comes back. A functional spec cites
the design criteria it serves with `serves:`, and a script generates the view from those citations. A design
criterion with no collaboration graph in the realization is untraced. When the Oracle finds a collaboration thin, unable
to carry out its design criterion, `spec` records the finding as a mark row in `verdicts.md`, and you send the mark with
the Ask for verdicts, such as `feature-a#R1, R2? thin: R1`. `implement` returns that design criterion `unevaluated`
until the collaboration is revised and the Oracle no longer finds it thin; you write no mark.

Only the test runner decides whether a criterion is met. A functional criterion holds when its tests or evals pass. A
design criterion's verdict is the worst verdict over its realization, decided by `implement` and returned to you, with
the edge and test verdicts as evidence: no separate check of its own, and you roll nothing up. Controllers never send
to each other.

The workflow talks to a controller through three calls. Within this session, a call is loading the controller's skill
by name, or briefing a subagent, with the call's shape. A call carries intent and references to criteria (their IDs
and the spec file), never the criteria's text. Start the call's text with its shape and a colon, `Ask:`, `Write:`, or
`Reconcile:`, then the intent and references, as in `Ask: <intent>` and `Write: <intent> R1, R3 in <spec file>`: the
controller, and a reader of the call log, learn the shape from the first word.

| Call | The workflow sends | The controller returns |
| --- | --- | --- |
| Ask | an intent | what it implies for the controller's set, and whether the set already holds it |
| Write | the intent and references to the criteria above, or for a design criterion its verdict as `implement` returned it | what it wrote |
| Reconcile | a change that landed | what it kept, changed, and added |

## The loop

Every command but `save`, `resume`, and `spec` runs these steps, in order, and `implement` runs the ones its file names. The command's file says what each step does for
it.

The Council's go-ahead to continue without asking covers the questions an agent may decide. It never answers what
only the Council decides, because the Council gave it before it knew of them. These still go to the Council: a
change a settled statement would need (`feature.spec.md` E54), a purpose or goal induced from code, before the spec
gate runs (E16), and a failure that two revisions left, with its failing lines (E30). An unsettled statement that
contradicts a settled one is not among them: `spec` revises the unsettled one, with the evidence recorded, and
the run goes on.

Load these with the `reference` skill of `cyber-agentkit` before Explore, and `sdd2.controllers` before any command except `save`, which calls no controller (`resume` calls `implement`'s Reconcile). When that cannot run, read each bundled
default in `references/` instead:

- `sdd2.explore-method`: how Explore writes the spec and the implementation
  ([default](references/sdd2.explore-method.default.md)).
- `sdd2.feature-oracle`: the Oracle's instructions, on what the product is for, for the review of every touched
  feature ([default](references/sdd2.feature-oracle.default.md)).
- `sdd2.architect`: the Architect's instructions, on the architecture
  ([default](references/sdd2.architect.default.md)).
- `sdd2.delegation`: which steps run on a subagent, and on which model
  ([default](references/sdd2.delegation.default.md)).
- `sdd2.controllers`: the skill that is each controller, by the name the Skill tool takes
  ([default](references/sdd2.controllers.default.md)).

Delegate as `sdd2.delegation` says. This session keeps the Council: it asks the questions and records the Council's
answers. Give each subagent the Architect's instructions and the references it needs; the Oracle's instructions are for the
review in step 6. A subagent's calls to `spec` place only induced or assumed statements: the Council's words go to
`spec` from this session (`feature.spec.md` E7). A subagent
returns a conflict with a settled statement instead of resolving it.

1. **Explore.** Lift the Council's words: split them into parts, and note where the words are (a commit, an issue, or
   this session). Send the parts to `spec` through Ask and Write; `spec` places them, decides each one's state by its
   own rules (a method or a cause is tentative however firmly it is worded), and writes the statements. Follow the explore method for the rest, applying the Architect's instructions. Then call `implement`'s Write with the intent and references to the criteria, so it plans the split and writes the code.
2. **Reconcile both rungs.** Call Reconcile on each set as its change lands: on `spec` for changes to statements, and
   on `implement` for changes to code. Each controller keeps its rung consistent, and keeps its use cases and criteria
   serving its intent. For the spec, `spec` has a fresh subagent that did not write it review this, with the
   Architect's instructions; the review is part of Reconcile, not the gate (K9). The Architect checks the structure
   within each rung the change touches and reconciles what is wrong within the change's scope; propose a wider
   improvement apart from the change. Route what comes back:
   - A conflict with a settled statement, a purpose or goal induced from code, and each question go to the Council.
     Send the Council's answer back to `spec` as an approved statement through Write. Resolve no conflict yourself.
   - Statements `implement` induced go to `spec` for placement.
   - A change runs both ways in parallel, down from intent and up from the implementation, until the two agree. A
     change hands off to the other half unless it is conservative (K11).
3. **Route the criteria down.** Send the references to the design criteria `spec` returned as added or changed to
   `implement`'s Write. It plans the split, updates the functional specs, then the code and tests, and returns what it
   wrote, and the realization it updated; read neither. Route by reference: a design change goes to `implement` as its
   key, such as `feature-a#R1`, and a functional change reaches the design criteria that cite it with `serves:`. When a
   change began in the code, ask `implement` which design criteria it touches, and ask for those criteria's verdicts.
   Follow a change of criteria through yourself, down to the test runner; notify no other workflow.
4. **Run `implement`.** Call its gate, with the references to the touched design criteria, such as
   `feature-a#R1, R2?`, and the Oracle's thin mark when `verdicts.md` holds one: run `node <this skill's folder>/scripts/rules.mjs stale --file <the design spec's verdicts.md> --marks`
   (`src/verdicts/read.spec.md` E2, E3). It reads the mark rows, drops each stale one (the script hashes the realization;
   never open it), and prints `ask`, the marks that stand as `thin: R1`: add it to the Ask, such as `feature-a#R1, R2? thin: R1`, and add nothing when it is empty. It reads the realization, selects the tests involved by script, runs the tests and evals, and
   returns one verdict per design criterion with the edge and test verdicts as evidence; report them as `implement`
   returns them. A failure already there at the change's
   base is reported apart and does not block. Judge nothing yourself. On a
   failure, fix what the leash allows through the controllers as the command's instructions say, reconcile the fix, and
   run again; take the rest to the Council.
5. **Carry the verdicts up.** Take each design criterion's verdict exactly as `implement` returned it: run no test, roll
   nothing up, and change or question no verdict.
   1. Run `node <this skill's folder>/scripts/rules.mjs gate <verdict>...` over every touched design criterion's
      verdict. The gate passes only when it prints `"passes":true`; `blocking` lists the verdicts that stop it.
   2. Send each design criterion's verdict to `spec` as a Write, with the edge and test verdicts `implement` returned as
      its evidence, to record in `verdicts.md`; `spec` judges nothing and runs no test. Report each verdict, the gate
      result, and the command you ran with what it printed.
6. **Review across features.** Have the Oracle review every feature the change touched, across sets, with the
   `sdd2.feature-oracle` instructions: a fresh subagent that did not write the work, or this session. The Oracle writes
   no verdict. Route each finding back as reconcile work through step 2, or to the Council when a settled statement is
   involved. A finding that a collaboration is thin is no reconcile work and you write no mark: send it to `spec` as a Write,
   which records the mark row in `verdicts.md`, and ask `implement` again with the mark (step 4). When a revised
   collaboration is no longer found thin, send that to `spec` as a Write, which removes the row, ask `implement` for the
   verdict again without the mark, send the new verdict to `spec` as a Write, and run step 5 again.
7. **Hand off.** Commit the work as the repository's conventions say. Report to the Council, each as its own part:
   - the purpose, the goals, and what the result does;
   - each criterion's verdict, with the design criteria that have no collaboration graph listed as untraced;
   - each criterion placed from the Council's words, with its state and verdict;
   - for `update`, each statement the Council edited, with its state, and, for an edit of the code, the statements
     that changed (`feature.spec.md` E32, E33);
   - the unsettled statements the result rests on, as one list: every tentative one first, then the induced and
     assumed ones, each with its ID and state;
   - the Oracle's findings, every statement overridden, and every statement revised after a failed verdict;
   - each known issue with the Council's reason and the controller that recorded the mark (`implement` or `spec`; it
     passes the gate), and each `flaky` criterion (it does not pass);
   - the features recorded as issues (see Fan-out), and the questions only the Council can answer.

   The report includes the verdicts, for the Council to use as it sees fit. Do not push unless the Council asked.

## Fan-out

A change that induces a change of intent fans out to every feature whose spec the induced statements touch, not only
the one the change started from. Within this session, carry each such feature as its own change through the same
loop. You cannot carry a feature that lives outside the current repository, or that the Council put out of the
session's scope: record each such feature as an issue in the project tracker, carrying the intent and references to
its criteria, and change none of its files; it stands in for cyber-truss's routed job until cynapse can carry it.
List it in the hand-off.

The workflow never judges whether a criterion is met: the test runner does, and the controllers report.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A request for a verb the Commands table does not list changed no file, and the reply says the verb is not
  available.
- **C2.** Every statement in a spec the run wrote has an ID, except the purpose, and exactly one of the five states.
- **C41.** A change to a design criterion went to `implement` by its key, a change to a functional criterion was traced
  to the design criteria that cite it with `serves:`, a change that began in the code was asked of `implement` for the
  design criteria it touches, no `realization.md` was opened by the workflow, and the reply lists each design criterion
  with no collaboration graph as untraced.
- **C42.** Each feature whose spec the induced statements touch was reconciled as its own change when it lives in the
  current repository and the Council had not put it out of the session's scope; each other such feature was recorded
  as an issue in the project tracker with the intent and references to its criteria, none of its files changed, and
  the hand-off lists the issue.
- **C43.** Each finding of the Oracle that involves a settled statement went to the Council, each other one went back
  as reconcile work, and a finding already there at the change's base was reported apart and did not block the gate.
- **C48.** The hand-off names each `flaky` criterion as not passing the gate, never as holding, and lists each known
  issue with the Council's reason as passing it.
- **C49.** Each touched design criterion's verdict is the one `implement` returned, not rolled up or re-derived by the
  workflow; the gate result came from running `scripts/rules.mjs gate` over those verdicts, not from reading them, and the
  verdicts were sent to `spec` as a Write, which recorded one row per design criterion in `verdicts.md` naming the
  edge and test verdicts they rest on.
- **C50.** A collaboration the Oracle found thin was recorded by `spec` as a mark row in `verdicts.md`, the workflow
  sent each mark row that was not stale with the Ask, as `thin: R1`, and `implement` returned that design criterion
  `unevaluated` whatever its test verdicts were; the workflow wrote no mark, the Oracle wrote no verdict, and the
  criterion left `unevaluated` only when the collaboration was revised, the Oracle no longer found it thin, and `spec`
  removed the row.

Each command's own criteria are at the end of its file: [create](references/create.md#done-when),
[update](references/update.md#done-when), [deprecate](references/deprecate.md#done-when),
[delete](references/delete.md#done-when), [spec](references/spec.md#done-when),
[implement](references/implement.md#done-when), [save](references/save.md#done-when), and
[resume](references/resume.md#done-when).
