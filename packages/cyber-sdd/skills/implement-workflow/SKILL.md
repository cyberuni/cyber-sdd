---
name: implement-workflow
description: "By name only"
user-invocable: false
metadata:
  ail: "0.1"
  reads: "spec"
  owns: "code agent"
  references: "cyber-sdd.oracle cyber-sdd.architect cyber-sdd.delegation cyber-sdd.controllers"
---

# Implement

<!-- ail depends: #commands -->

The workflow from the spec set to the implementation set: it reads `{spec}` and owns `{code, agent}`. The entry point,
`sdd`, loads it by name with an intent and the references to the criteria it touches; the Council never runs it. It
routes the change between the two sets' controllers, runs the gate, carries the verdicts up, and has the Oracle review
the result, then hands off to the entry point. It never writes its inputs: what reaches the spec, `spec-controller` places.

**A hand edit of the code:** follow the file that [Commands](#commands) names for it, and nothing else in this file. You
do that work yourself, in this session, the statements, the code, and the tests included.

## What the caller sends

<!-- ail depends: #commands, #what-goes-back-to-the-caller, #roles, #the-loop, #done-when -->

- the intent, in the Council's words as the entry point lifted them;
- the references to the criteria `spec-controller` returned as added or changed, such as `feature-a#R1, R2`, or the
  criteria to implement, the feature to start from its code, the failing check, or the spec to derive tests from;
- for a feature started from its code: the statements `code-controller`'s Reconcile returned;
- the answers the Council gave to what this workflow returned on an earlier call;
- `Built along: <files>`, the files a build-along built before the spec was ready, each with the parts it added or the
  commit that added them.

## What goes back to the caller

Return to the caller, unresolved, whatever only the Council can answer: a conflict with a settled statement, naming
only the smallest set of statements that conflict, with the outcomes it can choose; a question; and a purpose or goal
derived from code, before the spec's readiness check (`implement-workflow.spec.md` E129). Ask the Council nothing directly, and resolve no
conflict yourself. An unsettled statement that contradicts a settled one is not among them: `spec-controller` revises it, with
the evidence recorded.

## Roles

<!-- ail depends: ref:cyber-sdd.controllers, ref:cyber-sdd.delegation -->

The controllers are the skills the `cyber-sdd.controllers` setting names for `spec-controller` and for `code-controller`, `cyber-sdd:spec-controller` and
`cyber-sdd:code-controller` by default. Call each by exactly that name, never by a default name the setting does not give. When a name the setting
gives is not installed, call neither controller, not even the one that resolves, record no verdict, and return which
name did not resolve. A call is
a subagent where the harness can spawn one; otherwise that skill loaded in this session by the name the setting gives
(`cyber-sdd.delegation`, parent spec R243). Brief the subagent with the call's text (its mode word, intent, and references) in a fenced block, and tell it to load the
controller by that name with the Skill tool, passing the block's contents, without the fence, as the args, mode word and colon first (as in
`Write: …`), never empty args, before it does the controller's work. A controller call's brief is that block alone: nothing to wrap or reword. Doing a controller's work from its files
without loading it is not a call: never write a statement, a verdict record, or a mark yourself. 
- `spec-controller` controls the spec set: it places statements, reconciles them, records each project criterion's verdict in
  the spec's `verdicts.md`, and records the Oracle's thin finding there as a coverage mark row. It decides no
  verdict, and writes no code spec, the `<name>.spec.md` beside a code file: a change asked of one is a `Write:` to
  `code-controller`.
- `code-controller` controls the implementation set: its Architect decides how the code is split and writes the feature's
  realization, and its Builder updates the code specs, writes code and tests, and cites the realization's edges.
  It induces statements from changed code, runs the tests and evals that decide each code criterion, has a cold
  judge grade each changed piece against its builder and architect references, and, asked
  about project criteria, reads the realization itself, selects the tests involved by script, and returns one verdict
  per project criterion.
- The Oracle sits at this workflow, not on a rung: it reviews every feature the change touched, across sets, as a cold
  reader, and never writes a verdict. The Architect stays per rung.

The link between project and code criteria is the feature's realization, `.agents/spec/<feature>/realization.md`.
You never open it: you forward a reference such as `feature-a#R1, R2?` and read what comes back. A project criterion
with no collaboration graph in it is untraced. Only the test runner decides whether a criterion is met; you roll
nothing up. Controllers never send to each other.

Start each call's text with its shape and a colon, then the intent and references, never the criteria's text:

| Call | You send | The controller returns |
| --- | --- | --- |
| `Ask:` | an intent | what it implies for the controller's set, and whether the set already holds it |
| `Write:` | the intent and references to the criteria, or for a project criterion its verdict as `code-controller` returned it | what it wrote |
| `Reconcile:` | a change that landed | what it kept, changed, and added |
| `Ready:` | a spec folder whose text this run changed, with `Changed:` and the statement IDs its Writes and Reconciles added or reworded, to `spec-controller` | whether the spec is ready, and the findings |

Ask never asks a controller to change its set; a revision goes as a Write or a Reconcile.

A controller's reply is never your final reply: when it returns, go on with the next step of this loop, until step 8 hands off.

## Commands

<!-- ail depends: references/hand-edit.md, references/update.md, references/deprecate.md, references/delete.md, references/code.md, references/gate.md, references/judged-tests.md, references/tdd.md -->

By what the caller sent, follow the file for the change as well, and the file for a failed gate when one fails:

| What the caller sent | File |
| --- | --- |
| a hand edit of the code | [hand edit](references/hand-edit.md), alone |
| a change of the spec | [update](references/update.md) |
| a feature `spec-controller` marked deprecated | [deprecate](references/deprecate.md) |
| a feature whose spec `spec-controller` removed | [delete](references/delete.md) |
| criteria to implement, a feature to start from its code, a failing check, or tests to derive | [code](references/code.md) |
| a gate that fails, or the Council's `known-issue` mark of a criterion | [gate](references/gate.md) |
| a criterion or a test of one added or changed, or a feature with sealed tests, with any of the above | [judged tests](references/judged-tests.md) |
| `TDD` in the intent, the `mode` setting `tdd`, or a feature with `tdd.json`, with any of the above | [TDD](references/tdd.md) |

## The loop

<!-- ail depends: #roles, ref:cyber-sdd.controllers, ref:cyber-sdd.architect, ref:cyber-sdd.oracle, ref:cyber-sdd.delegation -->

Load these by name with the `reference` skill of `cyber-agentkit` before step 1; when that cannot run, read each one's
bundled default in `references/`, the file named `<reference name>.default.md`, instead. Two defaults ship with a
sibling skill of this plugin, not here: `cyber-sdd.architect`'s with `code-controller` and `cyber-sdd.delegation`'s with `sdd`.
When the load cannot run, or reports either name missing, read that skill's `<reference name>.default.md` instead:

- `cyber-sdd.controllers`: the skill that is each controller.
- `cyber-sdd.architect`: the Architect's instructions.
- `cyber-sdd.oracle`: the Oracle's instructions, for step 6.
- `cyber-sdd.delegation`: which steps run on a subagent.

Delegate as `cyber-sdd.delegation` says. Give each subagent the Architect's instructions and the references it needs, except for a controller call (see Roles). A
subagent's calls to `spec-controller` place only derived, borrowed, or assumed statements, and it returns a conflict with a settled
statement instead of resolving it. A Write that carries the Council's answer, quoted word for word as the caller passed
it, is recorded in the state the answer gives (`sdd.spec.md` E6).

1. **Route the criteria down.** First run `node <this skill's folder>/scripts/rules.mjs held <spec folder>...` over each
   spec folder the change touches that is still there; it prints each statement held for a code spec, and fails while one waits
   (`src/verdicts/held.spec.md` E8, E11). Send what it prints to `code-controller`'s Write with the references, and as a Write
   of its own when nothing else needs one, as for a conservative change. A deprecated feature's stays held. Send the references to `code-controller`'s Write. It plans the split, updates the code
   specs, then the code and tests, and returns what it wrote and the realization it updated; read neither. With a `Built along: <files>` line, whichever path the request
   takes, send the line with the Write, which removes what the spec does not hold, and Reconcile those files too. A project-spec
   change goes as its key, such as `feature-a#R1`; a code-spec change reaches the project criteria that cite it with
   `serves:`. When a change began in the code, such as a feature started from its code, ask `code-controller` which project criteria it touches, and ask for their verdicts. A controller's reply is never your final reply: when it returns, go on with the next step of this loop.
2. **Reconcile both rungs.** Call Reconcile on each set as its change lands: on `spec-controller` for changes to statements, and
   on `code-controller` for changes to code or its tests. The Architect checks the structure within each rung the change touches and
   reconciles what is wrong within the change's scope; propose a wider improvement apart from the change. Send the
   statements `code-controller` derived to `spec-controller`, which places each as derived. A change hands off to the other half unless it is
   conservative (K11).
3. **Run `code-controller`.** Call its gate, with the references to the touched project criteria, such as `feature-a#R1, R2?`, and
   the Oracle's thin mark when `verdicts.md` holds one: run `node <this skill's folder>/scripts/rules.mjs stale --file
   <the spec's verdicts.md> --marks` (`src/verdicts/read.spec.md` E2, E3). It drops each stale mark row and
   prints `ask`, the marks that stand, such as `thin: R1`: add it to the Ask, and add nothing when it is empty. When `stale` prints no `ask`, or fails, such as with `no record`, add no mark: never take one from the finding or from `spec-controller`'s reply. Report
   the verdicts as `code-controller` returns them. A failure already there at the change's base, a judge's fault included, is reported apart
   and does not block. Any other piece the judge finds fault with is `strained` and blocks as a failed criterion does (E153). On a failure, or when the caller sent the Council's `known-issue` mark of a criterion, follow
   the gate file the table above names.
4. **Carry the verdicts up.** Take each project criterion's verdict exactly as `code-controller` returned it: run no test, roll
   nothing up, and change or question no verdict.
   1. Run `node <this skill's folder>/scripts/rules.mjs gate --spec <spec folder> [--spec <spec folder>]... <verdict>...` over every touched project criterion's
      verdict, naming each touched spec folder that is still there. The gate passes only when it prints `"passes":true`; `blocking` lists the verdicts that stop it. `held` lists the statements no code spec holds yet: while it blocks, go back to step 1, and never report the change done. When that Write returns without releasing one, as with a question or a refusal, stop and return it to the caller, listing what is still held.
   2. Send each project criterion's verdict to `spec-controller` as a Write, with the edge and test verdicts `code-controller` returned as
      its evidence, to record in `verdicts.md`. Report each verdict, the gate result, and the command you ran with what
      it printed.
5. **Fan out.** A change that induces a change of intent fans out to every feature whose spec the derived statements
   touch. Carry each such feature as its own change through this loop. Send each feature's derived statements to `spec-controller` in a call of its own, naming that feature. A feature that lives outside the current
   repository, or that the Council put out of the session's scope, is recorded as an issue in the project tracker,
   carrying the intent and references to its criteria, and none of its files change.
6. **Review across features.** Have the Oracle review every feature the change touched, across sets, with the
   `cyber-sdd.oracle` instructions: a cold reader, a fresh subagent that did not write the work, never the session that wrote it (E152). Route each finding back as
   reconcile work through step 2, or to the caller for the Council when a settled statement is involved. For a change
   carried up from the code, the Oracle also checks that the project spec and the architecture spec still hold together
   with what the spec gained or changed, and a conflict with a settled statement there goes to the caller (parent R105).
   A finding on what the change itself added or changed is within the change and goes back as reconcile work, even when an older feature shows the same gap; that older gap is reported apart, and goes to the caller for the Council when it involves a settled statement. A finding
   that a collaboration is thin goes to `spec-controller` as a Write, which records the mark row in `verdicts.md`; then ask `code-controller` again as step 3 says, adding the marks `rules.mjs stale --marks` prints, and none when it prints none. When a revised collaboration is no longer found thin, send that to `spec-controller` as a Write, which removes
   the row, ask `code-controller` for the verdict again without the mark, send the new verdict to `spec-controller` as a Write, and run step 4
   again.
7. **Check each spec this run changed.** When a Write or a Reconcile of this run changed the text of a spec, send
   `Ready: <that spec folder>` to `spec-controller` once, when the run's changes to it are complete, with `Changed: <IDs>`
   naming every statement those calls returned as added or reworded. Send its findings to
   `spec-controller`'s Write and then `Ready:` again, until it returns none that is not the Council's,
   or says the review stopped; return to the caller each finding it gives for the Council, and at a stop all that is left. A Write
   that only recorded verdicts or marks changed no spec text and needs none. A statement such a Write held goes through
   steps 1 to 4 before the hand-off.
8. **Hand off.** Commit the work as the repository's conventions say. Return to the caller, each as its own part:
   - what the result does, and each criterion's verdict, with the project criteria that have no collaboration graph
     listed as untraced;
   - for a change carried up from the code, each statement the spec gained or changed because of it, with its state and the
     commit it came from (`git log -1 --format=%h -- <file>`; say not committed when `git status --porcelain <file>`
     lists the file), and each question left open about a code spec's statement, with a recommendation and that commit;
   - the unsettled statements the result rests on, as one list: every tentative one first, then the derived and
     assumed ones, each with its ID and state;
   - the Oracle's findings, every statement overridden, or that none was, and every statement revised during the run, with what led to it, such as a failed verdict, a Reconcile, or a finding;
   - each known issue with the Council's reason, in its words, and the controller that recorded the mark (it passes the gate), and
     each `flaky` criterion (it does not pass);
   - the features recorded as issues, and what only the Council can answer.

   Do not push.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C80.** Each statement `rules.mjs held` printed for a feature not deprecated went to `code-controller`'s Write before
  Reconcile and the gate, and no change was reported done while the gate listed one.
- **C81.** For a change carried up from the code, the hand-off lists each statement the spec gained or changed because of
  it with its commit, or says it is not committed.
- **C82.** For a change carried up from the code, what the caller passed was placed by `spec-controller` with no second
  Reconcile of the code, and the spec was recorded ready before any `code-controller` call that builds from it.
- **C68.** Each spec whose text the run changed was sent `Ready:` before the hand-off, and a run whose Writes only
  recorded verdicts or marks sent none.
- **C63.** The run wrote no statement, verdict record, or mark itself, asked the Council nothing directly, and
  returned each conflict with a settled statement, question, and purpose or goal derived from code to its caller. It did no controller's work: when a controller's reply and the files disagree, such as a reply that says a file changed while it did not, it reported the disagreement and stopped that step, and never made the change itself.
- **C41.** A change to a project criterion went to `code-controller` by its key, a change to a code criterion was traced
  to the project criteria that cite it with `serves:`, a change that began in the code was asked of `code-controller` for the
  project criteria it touches, no `realization.md` was opened by the workflow, and the reply lists each project criterion
  with no collaboration graph as untraced.
- **C42.** Each feature whose spec the derived statements touch was reconciled as its own change when it lives in the
  current repository and the Council had not put it out of the session's scope; each other such feature was recorded
  as an issue in the project tracker with the intent and references to its criteria, none of its files changed, and
  the hand-off lists the issue.
- **C43.** Each finding of the Oracle that involves a settled statement went to the Council, each other one went back
  as reconcile work, and a finding already there at the change's base was reported apart and did not block the gate.
- **C48.** The hand-off names each `flaky` criterion as not passing the gate, never as holding, and lists each known
  issue with the Council's reason as passing it.
- **C49.** Each touched project criterion's verdict is the one `code-controller` returned, not rolled up or re-derived by the
  workflow; the gate result came from running `scripts/rules.mjs gate` over those verdicts, not from reading them, and the
  verdicts were sent to `spec-controller` as a Write, which recorded one row per project criterion in `verdicts.md` naming the
  edge and test verdicts they rest on.
- **C50.** A collaboration the Oracle found thin was recorded by `spec-controller` as a mark row in `verdicts.md`, the workflow
  sent each mark row that was not stale with the Ask, as `thin: R1`, and `code-controller` returned that project criterion
  `unevaluated` whatever its test verdicts were; the workflow wrote no mark, the Oracle wrote no verdict, and the
  criterion left `unevaluated` only when the collaboration was revised, the Oracle no longer found it thin, and `spec-controller`
  removed the row.
- **C65.** The Oracle was a fresh subagent that did not write the work, never the session that wrote it.

- **C90.** With `cyber-sdd.controllers` naming a skill that is not installed, neither controller was called, and the name was
  returned.
- **C91.** Files named as `Built along:` went with the Write and were reconciled, on whichever path.

Each path's own criteria are at the end of its file, in the table above.
