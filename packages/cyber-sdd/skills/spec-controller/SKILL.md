---
name: spec-controller
description: By name only
user-invocable: false
metadata:
  ail: "1.0"
  references: "sdd.oracle research.method"
---

# Project spec

A **project spec** fixes what a capability must do, in terms an outsider can check without reading the code. It is a
pair: **intent** (what the capability is for, argued with) and **criteria** (what must be true of the outcome,
evaluated). Intent without criteria cannot be checked. Criteria without intent cannot be questioned when they turn
out to encode the wrong goal.

This skill is spec-anchored: the spec stays and is compared against on every change. It is not scaffolding discarded
after the build.

Called by name, never by the Council: the entry point (`sdd`) or the workflow (`implement-workflow`) loads this skill with a
call (Ask, Write, or Reconcile), or the entry point with a request to write, revise, backfill, review, split, or
preview a project spec. Deriving tests from a spec is not this skill's: `code-controller` writes them, for `implement-workflow`. It returns what the mode says: the spec folder it wrote or the findings of its review, and for
a call, the shape controller.md gives.

## Route

<!-- ail id: commands; depends: #write, #review, #preview, #readiness, #controller, references/split.md -->

| The caller's request | Mode |
| --- | --- |
| write a spec for a capability, or backfill one for existing code | [Write](#write) |
| change what an existing spec says | [Write](#write), then [Review](#review) the changed parts |
| split a spec that has grown past what its readers need | [Write](#write), then [`references/split.md`](references/split.md) |
| see a whole spec at once, or build from it to find its gaps | [Preview](#preview) |
| judge a spec | [Review](#review) |
| decide whether a spec is ready before code is built from it, or a call of Ready | [Readiness](#readiness) |
| a criterion whose verdict flipped on an unchanged state | [Write](#write): split its graph path, placement test first |
| a call of Ask, Write, or Reconcile: place or reconcile statements, record the project verdicts the workflow sends, or write the Council's known-issue mark | [Controller](#controller) |

A criterion whose verdict flips on an unchanged state is not a function under its judge. In practice this is an
eval-checked criterion of a skill-instruction use case.

Not for a node of a first-generation SDD project spec (under `.agents/specs/`, with a `.feature` suite): that is
the `sdd` plugin's `start-mission`. This skill covers the project spec only, not the code spec beneath it.

## Write

<!-- ail id: write; depends: references/write.md -->

Write a spec, or the sections a change touches, as [`references/write.md`](references/write.md) says: the sections of
`README.md` in order, their IDs, one section settled at a time with the cold spec judge, the research step, the split,
and the placement test that keeps an encoding off the project rung.

## Preview

<!-- ail id: preview; depends: references/preview.md -->

Preview renders the whole spec as one page linked by ID, then builds what it specifies from the spec alone; each
guess the build makes is a blind spot to fix or to ask. Follow
[`references/preview.md`](references/preview.md).

## Review

<!-- ail id: review; depends: #readiness, references/judge.md, references/write.md, ref:sdd.oracle -->

A cold spec judge grades the spec, not the session that wrote it ([`references/judge.md`](references/judge.md)): a
subagent that did not write it loads `sdd.oracle` and the criteria reference, and grades it against C1 to C10 in number
order and against V7, V8, and V12 (parent R247). It returns findings, not a verdict. A spec passes review when the judge's
findings leave none of C1 to C10 failing and it is ready, as [Readiness](#readiness) decides.

Iterate before you present. After each round of findings, fix every failing criterion in the spec yourself, then have the judge grade it again.
Repeat a few times, stopping when none fails or when a round fixes nothing new. Churn signals misplacement: a
criterion revised in two or more rounds goes through the placement test ([`references/write.md`](references/write.md),
Project spec versus code spec) before it is revised again. Take only the fixes the spec and its
sources settle. A fix that needs a decision the user has not made (a scope call, a rule with two reasonable readings)
is not a fix: leave it, and put it under Open questions with the options and your recommendation. Keep each round a
change of the spec's text only; never move the spec's scope without asking.

Then present, in one message: what you changed across the rounds, grouped by criterion; the final pass or fail of each
criterion with the line that still fails it; and the open questions that need the user, each with a recommendation. A
reviewer asked only to judge, not to edit (a read-only review of someone else's spec), skips the iteration and reports
the judge's findings from one round and what would fix each. The judge always runs on a subagent
(parent R278): when none can be started, do not grade the spec yourself, record no judged pass, and tell the Council the
spec was not judged.

## Controller

<!-- ail id: controller; depends: references/controller.md -->

When the workflow (`implement-workflow`) calls it to place the Council's words, reconcile statements, or record
the verdicts `code-controller` returned, `spec-controller` is the controller of the spec set: the only writer of the project spec's statements (the code spec's are `code-controller`'s), and it writes them, their references, and the spec files only through `rules.mjs` commands, which check the graph before they write. Load
[`references/controller.md`](references/controller.md) and follow it. It holds the five states and who may change each, the statement form (the line, its `ail` annotation, and its record entry), the record entries a Write adds, revises, and removes,
the calls Ask, Write, Reconcile, and Ready (with Ask on a new feature's intent, an edit, or a feature to deprecate or delete, and Write after a missed need, a failed verdict, a deprecation, a deletion, the Council's known-issue mark, the project verdicts `code-controller` returned, or the Oracle's thin finding), the verdict record those Writes fill, and the fresh-subagent review under Reconcile. The modes above work as before.

## Readiness

<!-- ail id: readiness; depends: references/judge.md -->

Spec readiness is the check a project spec passes before any workflow builds code from it (parent K14, R238). It is not
the gate: a gate is decided from verdicts after `implement-workflow` has run. Readiness is decided by script, never by your
judgment of the spec. A spec is ready when, for the sections the change touched, every check `validate --ready` runs
passes, the spec judge's pass is recorded (parent K14, R247), no open question is left, and no conflict with a settled statement waits on the Council, since each such
conflict (one that needs a settled statement changed) is held as an open question (`references/controller.md`). An open question the Council chose to keep open
carries `kept open` in the parenthetical after its ID, as in `Q65: (kept open by the Council's choice, ...)`, and does
not count; nor does one that only asks to confirm an assumed statement, ending with `It is assumed.`

1. Have the spec judged as [`references/judge.md`](references/judge.md) says, and fix its findings until a round returns
   none that count. The script cannot grade V7, V8, or V12, so no row is written without that pass.
2. Run `node <this skill's folder>/scripts/rules.mjs record ready --file <project spec folder>/verdicts.md --spec <project
   spec folder> --sections "<title>,<title>" --judge "<the judge's model>"`, naming the `##` sections the change touched,
   or none for the whole spec; the judge's model is the one it recorded, noting same-model when no second model ran. It
   runs the check (`src/spec/ready.spec.md`)
   and, only when the spec is ready, writes the readiness row into `verdicts.md` with the hash of the spec's statements
   and the judge (`src/verdicts/record.spec.md` E26, E30). You never type the row.
3. Return what it printed: ready, with the row it wrote, any question kept open, and any that only confirms an assumed statement; or not ready, with each reason by
   its check and line. A spec that is not ready is not presented as ready, and nothing is recorded.

Run it at the end of every Write or Reconcile that changed the spec set, and when a caller sends `Ready: <project spec
folder>`, over the whole spec. Whether a recorded row still stands is `rules.mjs stale --file <record> --ready --spec
<project spec folder>`'s to say, from any folder: it stands while the spec's statements hash as recorded and the row
records a judge's pass; a row without one is stale.

## Validate

<!-- ail id: validate; depends: references/judge.md -->

Check the graph over the project with `node <this skill's folder>/scripts/rules.mjs check-spec`, and the spec folder before you hand it back, by script: `node <this skill's folder>/scripts/rules.mjs validate <spec folder>`,
with `--ready` for a spec you present as ready, `--review-since <rev>` for a review run without the user, `--split <commit>`
for a split commit, and `--tests <file or folder>` after `code-controller` derived tests. It prints one result per check below, `pass`, `fail`
with each finding and its line, `manual`, or `na`, and exits 1 when any check fails (`src/spec/validate.spec.md`). A
check that is `manual` (V7, V8, and V12 for a criterion with no test named) the cold spec judge grades from its line below, and you do not; `na`
means its condition was not given, so it did not run. The cold spec judge ([`references/judge.md`](references/judge.md))
runs the same command later against the folder and its git history, not against your report. `README.md` is the spec folder's. The lines below say what each check is.

- **V1** A standalone or parent `README.md` has an H1 title followed by a one-sentence outcome, then these `##` sections
  in this order: What, Non-goals, Key terms, Actors and goals, Use cases, Decision graph (only when the behavior
  branches), Criteria, Causes (only when it holds a cause), Open questions, References. A child's `README.md` has an
  H1 title with its own outcome, a link to the parent's terms, then Use cases, Decision graph (only when it holds edges
  of its own), Criteria, Causes (only when it holds a cause), and Open questions.
- **V2** Every item under Non-goals, Key terms, Actors and goals, Use cases, Criteria, Causes, and Open questions, and every
  edge in the Decision graph section, starts with its ID (`N`, `K`, `A`, `UC`, `R`, `W`, `Q`, `E`), and no ID labels two items
  across the parent and its children.
- **V3** No ID that `git log -p` shows removed from the spec labels a different item now.
- **V4** Each use case is a `### **UC<n>** (<state>) — <title> (<actor IDs>)` heading, its state the lowest weight among its stateful field bullets (approved, directed, tentative, induced, assumed), with Trigger, Entry points, Inputs, Success, and
  Extensions in that order, and its Extensions are `UCn.m` items or read `extensions: none, <why>`. When the spec has
  a Decision graph section, an Entry node bullet sits between Trigger and Entry points and names a node that exists
  in it.
- **V5** Every criterion cites a use case ID that exists; `UC*` stands for a use case of the child a criterion applies to,
  is valid only in a parent, and fails when the family holds no use case. When the spec has a Decision graph section, every edge ID a
  criterion cites exists in it, and every outcome node in it is reached by an edge some criterion cites.
- **V6** No line of `README.md` matches `\b(TBD|TODO)\b|not (yet )?built`, in any case.
- **V7** No criterion names a source file, module, or internal function of the implementation, or pins an encoding (an
  exit number, a literal code or value, flag syntax, an output field or format, message wording) unless the actor's
  goal fails under some other stable encoding that keeps distinct outcomes distinct.
- **V8** The spec holds no implementation design, task list, stack choice, or alternatives analysis; rationale appears
  only as links.
- **V9** A spec presented as ready has no item under Open questions and no node in the Decision graph section marked
  `open`. An item that says none is open (`None open.`), one that lists questions moved elsewhere (`Q65, Q66 moved to
  the parent`), a question marked `kept open` after its ID, and one ending with `It is assumed.` are not open questions.
- **V10** A Review run without the user (headless, or read-only) added or removed no non-goal, actor, or use case: the
  diff of the spec over the review adds or removes no line that starts with an `N`, `A`, or `UC` ID.
- **V11** A split commit only moves lines: the lines `git show -U0 --format= <commit>` adds or removes once (a line both
  removed and added cancels) are only the lines a split adds: each child's title and its link to the parent's terms, and
  the parent's table of children.
- **V12** After `code-controller` derived tests (its Derive tests part), every criterion ID, except those of a skill-instruction use case, names at least one test or
  group in the project's own suite, and no `.feature` file was added for an agent to run.
- **V13** No child spec folder is named for a delivery or layer (such as `cli`, `lib`, `library`, `skill`, `mcp`).
- **V14** A standalone or parent spec presented as ready has, under References, a link to a research artifact or a line
  `Research: skipped, <reason>` with a reason.

## References

<!-- ail depends: #commands, #write, #preview, #review, #controller, #readiness, #validate, #done-when, references/criteria.md, references/split.md, references/decision-graph.md, ref:research.method -->

- **Criteria reference** ([`references/criteria.md`](references/criteria.md)): C1 to C10 with their pass conditions and the failure modes they
  catch. Load it for Review, and for step 2 of each section in Write.
- **Split reference** ([`references/split.md`](references/split.md)): the steps that move a spec into a parent and
  child specs. Load it only when splitting.
- **Decision graph reference** ([`references/decision-graph.md`](references/decision-graph.md)): the shape of the
  Decision graph section, its edge IDs, and the decision table and state list that may replace it.
- **`research.method`** (default `references/research.method.default.md`): how the research step runs and what
  artifact it leaves. Loaded by name in Write; a team swaps in its own method with the `reference` skill's Customize
  mode.
- **Rationale and sources**: the research topic
  [project-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/project-spec-criteria), decisions
  D8 onward in its `conclusion.md`.

## Done when

<!-- ail id: done-when; depends: references/controller.md#done-when, ref:sdd.oracle -->

Before reporting done, check each of these against the result. Report any that fails. Here `C1` to `C10` of the
criteria reference are written `spec C1` to `spec C10`.

- **C1.** `rules.mjs validate` reports no check failing on the spec folder handed back, each check it reports `manual` was
  judged, and the reply names each one that fails.
- **C2.** A spec presented as ready has no item under Open questions, and fails none of spec C1 to spec C10.
- **C3.** A spec presented as ready links a research artifact under References or records `Research: skipped,
  <reason>`, and a Review of a spec with neither reports it failing spec C10 and V14.
- **C4.** A read-only Review changed no file, and named each failing criterion and check by its ID with the line that
  fails it.
- **C5.** A split commit only moves lines, and no child spec folder is named for a delivery or layer.
- **C6.** Retired (the Council 2026-12-09, Q222 O335): deriving tests moved to `code-controller`, as its C18. The ID is not
  reused.
- **C7.** A headless run put every question it could not settle under Open questions and did not present the spec as
  ready.
- **C8.** A Preview changed the spec only through Write, its view showed every actor, use case, criterion with its
  trace, and open question, and each blind spot but an encoding was fixed or put under Open questions.
- **C26.** A Write or Preview that drafted a section returned its open questions to the caller and asked the Council
  none, and drafted no section after one whose questions were unanswered.
- **C27.** A Write that carried the Council's answers to returned questions recorded them as the Council's statements
  before it drafted the next section.
- **C29.** A Write or Reconcile that changed the spec set, and a Ready call, ended with `rules.mjs record ready`, and
  the reply gave its result as printed: ready with the readiness row it wrote, or not ready with each reason; no
  readiness row was written or claimed for a spec that is not ready.
- **C30.** Readiness was decided only by the script: the reply called a spec ready or not ready by what `record ready`
  printed, not by its own judgment, and a question kept open by the Council was listed and not counted.
- **C31.** Review, and each section a Write drafted, was graded by a cold spec judge, a subagent that did not write the
  spec and loaded `sdd.oracle` and the criteria; the writer did not grade its own draft, and the judge returned findings,
  not a verdict.
- **C32.** A readiness row was written only after the spec judge's pass: `record ready` ran with `--judge <its model>`,
  the row's Judge cell holds that model, and a spec with no recorded judge pass was not called ready.
- **C33.** When no subagent could be started for the spec judge or Reconcile's review, the writer did not grade the spec
  itself, no judged pass and no readiness row was recorded, and the reply told the Council the spec was not judged.

The controller calls' own criteria, C9 to C25 and C28, are at the end of
[`references/controller.md`](references/controller.md#done-when).
