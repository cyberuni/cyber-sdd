---
name: feature
description: "Carries a change to a feature through its spec and implementation, and saves or resumes work on one. Create (add or build), update (including making its spec follow code edited by hand), deprecate, delete, or remove a feature, capability, or command, or save or resume work on one, as in \"/feature create an archive command\", \"/feature update archive\", \"deprecate the export feature\", \"remove the tidy command\", \"/feature save\", or \"/feature resume\", even when no spec is mentioned. Asks the Council only what an agent may not decide, and hands back the purpose, goals, and result to judge."
argument-hint: "create <what the feature is for> | update <feature> [change] | deprecate <feature> [replaced by <feature>] | delete <feature> | save [feature] | resume [feature]"
metadata:
  references: "sdd2.explore-method sdd2.feature-oracle sdd2.architect sdd2.delegation"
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
| `save [feature]` | the Council stops work on a feature before the change is complete, to continue later | [save.md](references/save.md) |
| `resume [feature]` | the Council picks up work on a feature that was saved | [resume.md](references/resume.md) |

For any other verb, say that it is not available, change nothing, and stop.

## Statements

Every line of a spec that can be approved or edited is a statement, with an ID and one of five states: approved,
directed, tentative, induced, or assumed. Approved and directed are **settled**. The `spec` skill holds the IDs, what
each state means, and who may change it; this workflow writes no statement itself.

## Roles

`feature` is the workflow. It owns the feature's spec set and implementation set, and it changes neither itself.

A call to a controller is that skill loaded by name (the Skill tool), or a subagent briefed with the call's shape.
Doing a controller's work from its files without loading it is not a call: never write a statement, a verdict
record, or a mark yourself.

- `spec` controls the spec set: it places statements, reconciles them, and records each design criterion's verdict in
  the design spec's `verdicts.md`. It decides no verdict: the workflow rolls them up.
- `implement` controls the implementation set: it decides how the code is split, updates the functional specs, writes
  code, induces statements from changed code, keeps the code's interfaces consistent, and runs the tests and evals
  that decide each functional criterion.
- The Oracle sits at the workflow, not on a rung: it reviews every feature the change touched, across sets, and never
  writes a verdict. The Architect stays per rung: it checks the structure within one set.

The workflow records the mapping from each design criterion to the functional criteria that deliver it, in the design
spec folder's `mapping.md`. The two kinds of criteria relate n-to-n, because code follows the architecture, so the
mapping belongs to neither spec. One row per design criterion: the functional specs and the tests mapped to it (R167).
`implement` decides the split and proposes the rows; you record them and decide none. A row `implement` proposes is
`assumed`; a design criterion with no row is untraced. A row the Oracle finds thin, its functional criteria together
unable to deliver the design criterion, carries a coverage mark: you write `thin` and the Oracle's reason in the row's
Coverage column, and clear it when the row is revised and the Oracle no longer finds it thin.

Only the test runner decides whether a criterion is met. A functional criterion holds when its tests or evals pass. A
design criterion's verdict is decided by the roll-up over the mapping alone, with no separate check of its own; a
criterion with no row in the mapping, or whose row is marked thin, is `unevaluated`. The roll-up is yours, run by
script over the verdicts `implement` returned: no controller rolls up, and controllers never send to each other.

The workflow talks to a controller through three calls. Within this session, a call is loading the controller's skill
by name, or briefing a subagent, with the call's shape. A call carries intent and references to criteria (their IDs
and the spec file), never the criteria's text.

| Call | The workflow sends | The controller returns |
| --- | --- | --- |
| Ask | an intent | what it implies for the controller's set, and whether the set already holds it |
| Write | the intent and references to the criteria above, or for a design criterion its rolled-up verdict | what it wrote, and for design criteria the mapping rows |
| Reconcile | a change that landed | what it kept, changed, and added |

## The loop

Every command but `save` and `resume` runs these steps, in order. The command's file says what each step does for
it.

The Council's go-ahead to continue without asking covers the questions an agent may decide. It never answers what
only the Council decides, because the Council gave it before it knew of them. These still go to the Council: a
change a settled statement would need (`feature.spec.md` E54), a purpose or goal induced from code, before the spec
gate runs (E16), and a failure that two revisions left, with its failing lines (E30). An unsettled statement that
contradicts a settled one is not among them: `spec` revises the unsettled one, with the evidence recorded, and
the run goes on.

Load these with the `reference` skill of `cyber-agentkit` before Explore. When that cannot run, read each bundled
default in `references/` instead:

- `sdd2.explore-method`: how Explore writes the spec and the implementation
  ([default](references/sdd2.explore-method.default.md)).
- `sdd2.feature-oracle`: the Oracle's instructions, on what the product is for, for the review of every touched
  feature ([default](references/sdd2.feature-oracle.default.md)).
- `sdd2.architect`: the Architect's instructions, on the architecture
  ([default](references/sdd2.architect.default.md)).
- `sdd2.delegation`: which steps run on a subagent, and on which model
  ([default](references/sdd2.delegation.default.md)).

Delegate as `sdd2.delegation` says. This session keeps the Council: it asks the questions and records the Council's
answers. Give each subagent the Architect's instructions and the references it needs; the Oracle's instructions are for the
review in step 6. A subagent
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
   wrote with mapping rows. Record those rows in `mapping.md`, and route by it: a design change reaches the functional
   specs mapped to it, as a functional change reaches the design criteria mapped to it. Follow a change of criteria
   through yourself, down to the test runner; notify no other workflow.
4. **Run `implement`.** Call its gate: it runs the project's tests and evals over its functional criteria and returns
   each criterion's verdict and whether the gate passes; report them as `implement` returns them. A failure already there at the change's
   base is reported apart and does not block. Judge nothing yourself. On a
   failure, fix what the leash allows through the controllers as the command's instructions say, reconcile the fix, and
   run again; take the rest to the Council.
5. **Carry the verdicts up.** Roll up each touched design criterion over `mapping.md` by script, never by reading the
   verdicts yourself. Take the functional verdicts exactly as `implement` returned them: run no test, and change or
   question none.
   1. Find the criterion's row, and the verdicts of the functional criteria it names.
   2. Run `node <this skill's folder>/scripts/rules.mjs roll-up [--thin] <verdict>...` over them. Pass `--thin` when
      the row carries a coverage mark, and pass no verdict for a criterion with no row. Its `verdict` is the design
      criterion's verdict; `"untraced":true` lists it as untraced, and `"thin":true` lists it as marked thin.
   3. Run `node <this skill's folder>/scripts/rules.mjs gate <roll-up verdict>...` over every touched design
      criterion. The gate passes only when it prints `"passes":true`; `blocking` lists the verdicts that stop it.
   4. Send each design criterion's verdict to `spec` as a Write, with its mapping row and the functional rows rolled
      up, to record in `verdicts.md`; `spec` judges nothing and runs no test. Report each verdict, the gate result,
      and the commands you ran with what they printed.
6. **Review across features.** Have the Oracle review every feature the change touched, across sets, with the
   `sdd2.feature-oracle` instructions: a fresh subagent that did not write the work, or this session. The Oracle writes
   no verdict. Route each finding back as reconcile work through step 2, or to the Council when a settled statement is
   involved. A finding that a row is thin is no reconcile work: write the coverage mark on the row in `mapping.md`,
   run step 5 again for that criterion, and send its new verdict to `spec` as a Write. When a revised row is no longer
   found thin, clear its mark and run step 5 again the same way.
7. **Hand off.** Commit the work as the repository's conventions say. Report to the Council, each as its own part:
   - the purpose, the goals, and what the result does;
   - the roll-up of each criterion's verdict, with the design criteria that have no mapping row listed as untraced;
   - each criterion placed from the Council's words, with its state and verdict;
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
- **C41.** A change to a design criterion reached the functional specs and tests `mapping.md` maps to it, a change to
  a functional criterion was traced to the design criteria it is mapped to, and the reply lists each design criterion
  with no mapping row as untraced.
- **C42.** Each feature whose spec the induced statements touch was reconciled as its own change when it lives in the
  current repository and the Council had not put it out of the session's scope; each other such feature was recorded
  as an issue in the project tracker with the intent and references to its criteria, none of its files changed, and
  the hand-off lists the issue.
- **C43.** Each finding of the Oracle that involves a settled statement went to the Council, each other one went back
  as reconcile work, and a finding already there at the change's base was reported apart and did not block the gate.
- **C48.** The hand-off names each `flaky` criterion as not passing the gate, never as holding, and lists each known
  issue with the Council's reason as passing it.
- **C49.** Each touched design criterion's roll-up verdict and the gate result came from running `scripts/rules.mjs`
  `roll-up` and `gate` over the verdicts `implement` returned and the mapping, not from reading them, and the verdicts
  were sent to `spec` as a Write, which recorded one row per design criterion in `verdicts.md` naming the mapping row and
  the functional rows rolled up.
- **C50.** A mapping row the Oracle found thin carries a coverage mark that the workflow wrote in `mapping.md`, its
  design criterion rolled up `unevaluated` whatever its functional verdicts were (the roll-up run with `--thin`), the
  Oracle wrote no verdict, and the mark was cleared only when the row was revised and the Oracle no longer found it
  thin.

Each command's own criteria are at the end of its file: [create](references/create.md#done-when),
[update](references/update.md#done-when), [deprecate](references/deprecate.md#done-when),
[delete](references/delete.md#done-when), [save](references/save.md#done-when), and
[resume](references/resume.md#done-when).
