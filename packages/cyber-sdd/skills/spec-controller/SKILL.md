---
name: spec-controller
description: By name only
user-invocable: false
metadata:
  ail: "0.1"
  references: "cyber-sdd.oracle research.method"
---

# Spec

A **spec** fixes what a capability must do, in terms an outsider can check without reading the code. It is a
pair: **intent** (what the capability is for, argued with) and **criteria** (what must be true of the outcome,
evaluated). Intent without criteria cannot be checked. Criteria without intent cannot be questioned when they turn
out to encode the wrong goal.

This skill is spec-anchored: the spec stays and is compared against on every change. It is not scaffolding discarded
after the build.

Called by name, never by the Council: the entry point (`sdd`) or the workflow (`implement-workflow`) loads this skill with a
call (Ask, Write, Reconcile, or Ready), or the entry point with a request to write, revise, backfill, review, split, or
preview a spec. Deriving tests from a spec is not this skill's: `code-controller` writes them, for `implement-workflow`. It returns what the mode says: the spec folder it wrote or the findings of its review, and for
a call, the shape controller.md gives.

## Commands

<!-- ail depends: references/controller.md, references/write.md, references/review.md, references/preview.md, references/split.md, references/ready.md, references/ask.md, references/write-call.md, references/deprecate-delete.md, references/record-verdicts.md, references/reconcile.md, references/judge.md#rounds -->

| The caller's request | Mode |
| --- | --- |
| write a spec for a capability, or backfill one for existing code | [Write](references/write.md) |
| change what an existing spec says | [Write](references/write.md), then [Review](references/review.md) the changed parts |
| split a spec that has grown past what its readers need | [Write](references/write.md), then [`references/split.md`](references/split.md) |
| see a whole spec at once, or build from it to find its gaps | [Preview](references/preview.md) |
| judge a spec | [Review](references/review.md) |
| act on what a review of a spec recorded: its findings, a rethink that is due, or the Council's answers to it | [Rounds](references/judge.md#rounds) |
| decide whether a spec is ready before code is built from it, or a call of Ready | [Readiness](references/ready.md) |
| a criterion whose verdict flipped on an unchanged state | [Write](references/write.md): split its graph path, placement test first |
| a call of Ask: place statements without writing them | [Ask](references/ask.md), with [`controller.md`](references/controller.md) |
| a call of Write: place statements | [Write call](references/write-call.md), with [`controller.md`](references/controller.md) |
| a call of Write: deprecate or delete a feature | [Deprecate or delete](references/deprecate-delete.md), with [`controller.md`](references/controller.md) |
| a call of Write: record the project verdicts the workflow sends, the Oracle's thin finding, or the Council's known-issue mark | [Record verdicts](references/record-verdicts.md), with [`controller.md`](references/controller.md) |
| a call of Reconcile: reconcile statements | [Reconcile](references/reconcile.md), with [`controller.md`](references/controller.md) |

A criterion whose verdict flips on an unchanged state is not a function under its judge. In practice this is an
eval-checked criterion of a skill-instruction use case.

Not for a node of a first-generation SDD project spec (under `.agents/specs/`, with a `.feature` suite): that is
the `sdd` plugin's `start-mission`. This skill covers the spec only, not the code spec beneath it.

## Write

Write a spec, or the sections a change touches, as the Write reference in Commands says: the sections of
`spec.md` in order, their IDs, the questions decided or asked once, the research step, the split, and the placement
test that keeps an encoding off the project rung. A Write checks nothing: the spec judge and the independent reader run
in the Ready call.

## Preview

Preview renders the whole spec as one page linked by ID, then builds what it specifies from the spec alone; each
guess the build makes is a blind spot to fix or to ask. Follow
the Preview reference in Commands.

## Controller

When the workflow (`implement-workflow`) calls it to place the Council's words, reconcile statements, or record
the verdicts `code-controller` returned, `spec-controller` is the controller of the spec set: the only writer of the spec's statements (the code spec's are `code-controller`'s), and it writes them, their references, and the spec files only through `rules.mjs` commands, which check the graph before they write. Load
the files the call's Commands row links, and follow them. They hold the five states and who may change each, the statement form (the line, its `ail` annotation, and its record entry), the record entries a Write adds, revises, and removes,
the calls Ask, Write, Reconcile, and Ready (with Ask on a new feature's intent, an edit, or a feature to deprecate or delete, and Write after a missed need, a failed verdict, a deprecation, a deletion, the Council's known-issue mark, the project verdicts `code-controller` returned, or the Oracle's thin finding), the verdict record those Writes fill, and the fresh-subagent review under Reconcile. The modes above work as before.

## Check

Check the graph over the project with `node <this skill's folder>/scripts/rules.mjs check-spec`, and the spec folder before you hand it back, by script: `node <this skill's folder>/scripts/rules.mjs check <spec folder>`,
with `--ready` for a spec you present as ready, `--review-since <rev>` for a review run without the user, `--split <commit>`
for a split commit, and `--tests <file or folder>` after `code-controller` derived tests. It prints one result per check below, `pass`, `fail`
with each finding and its line, `manual`, or `na`, and exits 1 when any check fails (`src/spec/folder-check.spec.md`). A
check that is `manual` (V7, V8, and V12 for a criterion with no test named) the cold spec judge grades from its line below, and you do not; `na`
means its condition was not given, so it did not run. The cold spec judge
runs the same command later against the folder and its git history, not against your report. `spec.md` is the spec folder's; an older spec names it `README.md`. The lines below say what each check is.

- **V1** A standalone or parent `spec.md` has an H1 title followed by a one-sentence outcome, then these `##` sections
  in this order: What, Key terms, Goals, Non-goals, Actors, Use cases, What it serves (only when another spec's use
  cases run through it), Decision graph (only when the behavior branches), Criteria, Causes (only when it holds a
  cause), Open questions, References. What, Use cases, Criteria, Open questions, and References are always there, and a spec
  presented as ready also has Goals, Non-goals, and Actors. A
  child's `spec.md` has an H1 title with its own outcome, a link to the parent's terms, then the same sections in the
  same order, of which Use cases, Criteria, and Open questions are always there.
- **V2** Every item under Key terms, Goals, Non-goals, Actors, Use cases, Criteria, Causes, and Open questions, and every
  edge in the Decision graph section, starts with its ID (`K`, `G`, `N`, `A`, `UC`, `R`, `W`, `Q`, `E`), and no ID labels two items
  of one spec; a parent and its child each number their own.
- **V3** No ID that `git log -p` shows removed from the spec labels a different item now.
- **V4** Each use case is a `### **UC<n>** — <title> (<actor IDs>)` heading with its state alone on a line under its annotation, `(<state>)`, and a blank line after it, its state the lowest weight among its stateful field bullets (approved, decided, accepted, tentative, derived, borrowed, assumed), with Trigger, Entry points, Inputs, Success, and
  Extensions in that order, and its Extensions are `UCn.m` items or read `extensions: none, <why>`. When the spec has
  a Decision graph section, an Entry node bullet sits between Trigger and Entry points and names a node that exists
  in it.
- **V5** Every criterion cites, outside backticks, a use case ID that exists, save that a `derived` criterion that cites none passes while an open question of the spec names its ID; `UC*` stands for a use case of the child a criterion applies to,
  is valid only in a parent, and fails when the family holds no use case. When the spec has a Decision graph section, every edge ID a
  criterion cites exists in it, and every outcome node in it is reached by an edge some criterion cites.
- **V6** No line of `spec.md` matches `\b(TBD|TODO)\b|not (yet )?built` outside backticks, in any case.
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
  the parent's table of children; and the IDs, references, and record entries the commands rewrite.
- **V12** After `code-controller` derived tests (its Derive tests part), every criterion ID, except those of a skill-instruction use case, names at least one test or
  group in the project's own suite, and no `.feature` file was added for an agent to run.
- **V13** No feature spec folder is named for a delivery or layer (such as `cli`, `lib`, `library`, `skill`, `mcp`).
- **V14** A standalone or parent spec presented as ready has, under References, a link to a research artifact or a line
  `Research: skipped, <reason>` with a reason.
- **V15** An open question for the Council that is new or reworded gives a recommendation and why it is asked, in the
  form of [write.md](references/write.md). One ending `It is assumed.`, one marked `kept open`, and one the last commit
  already holds are left alone.
- **V16** Each statement recorded `assumed` that is new or reworded is named, by its ID, in an open question ending
  `It is assumed.`. One question may name several. A statement the last commit already holds is left alone.

## References

- **Criteria reference** (`criteria.md`): C1 to C10 with their pass conditions and the failure modes they
  catch. Load it for Review, and for step 2 of each section in Write.
- **Split reference** (`split.md`): the steps that move a spec into a parent and
  feature specs. Load it only when splitting.
- **Decision graph reference** (`decision-graph.md`): the shape of the
  Decision graph section, its edge IDs, and the decision table and state list that may replace it.
- **`research.method`** (with a bundled default): how the research step runs and what
  artifact it leaves. Loaded by name in Write; a team swaps in its own method with the `reference` skill's Customize
  mode.
- **Rationale and sources**: the research topic
  [project-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/project-spec-criteria), decisions
  D8 onward in its `conclusion.md`.

## Done when

<!-- ail depends: ref:cyber-sdd.oracle -->

Before reporting done, check each of these against the result, and each criterion under Done when at the end of the file
the followed Commands row links. Report any that fails. Here `C1` to `C10` of the
criteria reference are written `spec C1` to `spec C10`.

- **C1.** `rules.mjs check` reports no check failing on the spec folder handed back, each check it reports `manual` was
  judged, and the reply names each one that fails.
- **C2.** A spec presented as ready has no item under Open questions, and the judge's last reading of it against spec C1
  to spec C10 left nothing to answer.
- **C3.** A spec presented as ready links a research artifact under References or records `Research: skipped,
  <reason>`, and a Review of a spec with neither reports it failing spec C10 and V14.
- **C6.** Retired (the Council 2026-12-09, Q222 O335): deriving tests moved to `code-controller`, as its C18. The ID is not
  reused.
- **C7.** A headless run put every question it could not settle under Open questions and did not present the spec as
  ready.
- **C26.** A Write or Preview drafted the spec and returned to the caller once, holding only the questions that are
  protected or that it was not confident of, and asked the Council none.
- **C39.** Each question `spec-controller` answered itself is recorded `assumed`, with the options, the reason, and what
  made it confident in the record entry, an open question ending `It is assumed.`, and the statement listed in the
  return.
- **C40.** A question on a protected matter, or with one of the signs of low confidence, was returned with a
  recommendation and the sign, and no statement was written from the guess.
- **C41.** A Ready call for which `rounds` printed `"readerDue":true` sent a subagent only the purpose, goals, and
  non-goals, with the changed items when `readerItems` listed them, returned each gap as a finding, and recorded the run; with no subagent it said the check did not run. One
  for which it printed false ran no reader.
  A Ready call that recorded the Council's acceptance of a review that had stopped ran none either, though `rounds`
  printed true.
- **C44.** A Write or Reconcile that changed the spec set started no spec judge and no independent reader for readiness,
  recorded no readiness, and returned the `##` sections it changed.
- **C42.** A statement that holds `spec-controller`'s own reading, beyond what the Council's words say, is recorded
  `derived`, `borrowed`, or `assumed`, never `approved`, `decided`, or `accepted`.
- **C43.** The cold spec judge reported each statement recorded `approved`, `decided`, or `accepted` that adds to the
  words its record entry quotes, and none that only rewords them.
- **C29.** A Ready call ran `rules.mjs record ready` once its round left no finding, or was a closing read that left nothing
  to answer, and the reply gave its result as
  printed: ready with the readiness row it wrote, or not ready with each reason; no readiness row was written or claimed
  for a spec that is not ready.
- **C30.** Readiness was decided only by the script: the reply called a spec ready or not ready by what `record ready`
  printed, not by its own judgment, and a question kept open by the Council was listed and not counted.
- **C31.** A Review and a Ready call had the spec graded by a cold spec judge, a subagent that did not write the
  spec and loaded `cyber-sdd.oracle` and the criteria; the writer did not grade its own draft, and the judge returned findings,
  not a verdict.
- **C32.** A readiness row was written only after the spec judge's pass: `record ready` ran with `--judge <its model>`,
  the row's Judge cell holds that model, and a spec with no recorded judge pass was not called ready.
- **C33.** When no subagent could be started for the spec judge or Reconcile's review, the writer did not grade the spec
  itself, no judged pass and no readiness row was recorded, and the reply told the Council the spec was not judged.

The controller calls' own criteria, C9 to C25 and C28, are at the end of
the controller reference and of the call's file.
