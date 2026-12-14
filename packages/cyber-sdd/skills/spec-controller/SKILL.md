---
name: spec-controller
description: By name only
user-invocable: false
metadata:
  references: "sdd.oracle research.method"
---

# Design spec

A **design spec** fixes what a capability must do, in terms an outsider can check without reading the code. It is a
pair: **intent** (what the capability is for, argued with) and **criteria** (what must be true of the outcome,
evaluated). Intent without criteria cannot be checked. Criteria without intent cannot be questioned when they turn
out to encode the wrong goal.

This skill is spec-anchored: the spec stays and is compared against on every change. It is not scaffolding discarded
after the build.

Called by name, never by the Council: the entry point (`sdd`) or the workflow (`implement-workflow`) loads this skill with a
call (Ask, Write, or Reconcile), or the entry point with a request to write, revise, backfill, review, split, or
preview a design spec. Deriving tests from a spec is not this skill's: `code-controller` writes them, for `implement-workflow`. It returns what the mode says: the spec folder it wrote or the findings of its review, and for
a call, the shape controller.md gives.

## Route

| The caller's request | Mode |
| --- | --- |
| write a spec for a capability, or backfill one for existing code | [Write](#write) |
| change what an existing spec says | [Write](#write), then [Review](#review) the changed parts |
| split a spec that has grown past what its readers need | [Write](#write), then [`references/split.md`](references/split.md) |
| see a whole spec at once, or build from it to find its gaps | [Preview](#preview) |
| judge a spec | [Review](#review) |
| decide whether a spec is ready before code is built from it, or a call of Ready | [Readiness](#readiness) |
| a criterion whose verdict flipped on an unchanged state | [Write](#write): split its graph path, placement test first |
| a call of Ask, Write, or Reconcile: place or reconcile statements, record the design verdicts the workflow sends, or write the Council's known-issue mark | [Controller](#controller) |

A criterion whose verdict flips on an unchanged state is not a function under its judge. In practice this is an
eval-checked criterion of a skill-instruction use case.

Not for a node of a first-generation SDD project spec (under `.agents/specs/`, with a `.feature` suite): that is
the `sdd` plugin's `start-mission`. This skill covers the design spec only, not the functional spec beneath it.

## Write

Put one capability in one folder: `README.md` holds the spec, its decision graph included. Write these sections of
`README.md`, in order. When the behavior branches, a Decision graph section sits between Use cases and Criteria (see
**Decision graph** below). Keep each section as short as it can be.

1. **Title and outcome.** One sentence naming the single outcome.
2. **What.** Open with the problem: who has it, and what goes wrong without this capability. Then the intent: what the
   capability does about it. Legible to a non-engineer. A definition belongs in Key terms, not here.
3. **Non-goals.** Plausible goals this capability excludes. "Must not crash" is not a non-goal.
4. **Key terms.** Each term a criterion leans on, defined once.
5. **Actors and goals.** A table of ID, actor, and goal (`A1.1`, `A1.2`, ...), one row per goal. Include people affected
   by the outcome who never invoke it; a missed use case usually hides there. Derive use cases from actors, never by
   walking the interface.
6. **Use cases.** One per actor goal, each its own heading `### UCn — <title> (<actor IDs>)` with these labelled
   bullets, in this order: **Trigger**, **Entry node** (only when the spec has a Decision graph section: the graph node the trigger
   enters at), **Entry points** (grouped by surface, the primary delivery first and named as such), **Inputs**, **Success**, and **Extensions**, every path from the trigger that does not reach the goal, as
   `UCn.m` sub-bullets. A use case with no extensions says `extensions: none, <why>`. The use case states the goal and
   result and is delivery agnostic; the delivery (a skill, a command, a library call) appears only under Entry points,
   and in the criteria group for that adapter.
7. **Criteria.** A list of boolean statements about the outcome, one per line, each with an ID and bound to a use
   case and, where a graph exists, to an edge in it. A parent criterion that holds for every use case under it cites
   `UC*` (V5), so a child added later is covered without editing the parent. Each is self-contained: decidable from its own text, with any
   context it depends on, such as the path or the use case, written into it. The cited use case and edge are a trace,
   not part of its meaning.
8. **Causes.** Only when the spec holds one: what the Council knows or thinks causes a behavior, each a tentative
   statement with a `W` ID that cites the statements it explains and names its source. A cause is not a criterion.
9. **Open questions.** What is unresolved, marked. Empty before the spec is ready.
10. **References.** Links to rationale, sibling specs, and the home of any shared fact, and the research line: a link
   to the research artifact, or `Research: skipped, <reason>`.

**Give every item of these lists an ID** a reader can cite: `N1` for a non-goal, `K1` for a key term, `A1` for an actor and
`A1.1` for its goal, `UC1` for a use case and `UC1.1` for its extension, `R1` for a criterion, `W1` for a cause, `E1` for a graph edge,
`Q1` for an open question. An ID is never reused: a removed item retires its ID. Take the next free ID with `node <this
skill's folder>/scripts/rules.mjs next-id <README.md> <prefix>` (`R`, `K`, `W`, `E`, or `UC1` for the next extension of `UC1`), with
`--also <file>` for each other file of a split spec: it counts retired and removed IDs, so never pick one by eye
(`src/spec/ids.spec.md`).

**A bare ID is the spec's own.** When the spec links a source with its own IDs (a design record with `K1`, `R1`,
`D1`), cite the source's IDs with its name, such as `scrum-system D4`. Reuse the IDs a source took from an
earlier draft of this spec.

**An ID labels a criterion's text; the text is the criterion.** Use the ID to cite it and to name its tests. Before
the spec is first ready, revise criteria freely. After that, changing a criterion's text retires its ID, gives the
criterion a new one, and rechecks the tests derived from it. A key term counts as part of the text of every criterion
that names it, so changing a key term changes every such criterion and retires each one's ID.

**Settle one section at a time.** Draft the spec one section at a time, in the order above, and return each section's
open questions to the caller; you never ask the Council yourself, because only the workflow takes the Council's input.
Each section is derived from the ones before it, so a wrong outcome or a missed actor carries into every criterion. For
each section:

1. Draft it. In a backfill the code supplies the draft, and it still goes through these steps: code shows what the
   capability does, not what it should do. Decided behavior the code lacks is still written as a criterion; the gap
   goes to the tracker.
2. Have the draft graded by the cold spec judge ([`references/judge.md`](references/judge.md)), against the criteria that
   apply to it: C1 on the outcome, C2 on the non-goals, C3 on the actors and use cases, C4 to C6 on the criteria, C8 on
   the open questions, C10 on the research line. You do not grade your own draft. Bracket each criterion as you write it: state its
   strictest and its most lenient reasonable reading, and check both against the use case's extensions and its graph
   paths. If they agree, the criterion is crisp. If they disagree, apply the placement test (under **Design spec
   versus functional spec**) first, and tighten the text only after that. The readings are a check made while writing, not text in the spec; the judge's findings are fixed before the section is returned.
3. Return that section and the questions it raises, and nothing beyond it. The workflow asks the Council and sends the
   answers back in its next call.
4. When the next call carries the answers, record them as the Council's statements, commit the section, and remove each
   answered question, then draft the next section and return it with its questions.

A change to an earlier section reopens every section after it. When the workflow says to draft without waiting for
answers (a headless run), draft every section and put each question under Open questions; the spec is not ready until
they are answered.

**Research before the use cases.** Once What and Actors and goals are agreed, and before Use cases and Criteria are
settled, research the idea, its feasibility, and prior art. Load `research.method` with the `reference` skill of
`cyber-agentkit` and follow it, giving it the outcome, the What, and the actors and goals as drafted; its default
delegates to `research-workbench:deep-research`. Then act on what it returns:

1. Link the artifact it produced under References. Do not copy its findings into the spec.
2. Write each feasibility limit that constrains behavior as a criterion, or as a non-goal when it rules a goal out.
   Everything else stays in the artifact.
3. When a finding changes the intent (adopt or extend an existing solution, a use case cut by a limit), reopen the
   section it changes and return it with its question, to be settled again. The change is recorded in the artifact.

A small change, such as a bug fix or a revision that leaves the What and the actors as they were, skips the research:
write `Research: skipped, <reason>` under References instead. A revision whose What or actors changed researches the
change. With no user to ask, run the research; when it cannot run, or its finding changes the intent, put the
question under Open questions.

**Split by capability, never by layer.** A child spec is a capability an actor can name (what they get), such as
`update` or `history`, so the folder names say what the system does. A split stays on one rung: a child is a design
spec for a narrower capability, never the functional spec, even when it is about specs. Never split into a library
spec, a CLI spec, and a skill spec: one capability reached through three deliveries is one spec, whose use cases list
the deliveries as entry points. A layer split writes the functional spec early and scatters one outcome across files.

**Size the spec by the tasks that read it.** When the actors and use cases are settled, list the tasks that will read
the spec: changing one behavior, deriving its tests, checking scope, a consumer checking its contract. If most of them
need less than half of it, split the capability into child specs along the line those tasks share, each with its own
outcome; the parent keeps the shared terms and links each child. Do not split by section type, such as a separate
criteria file: every task needs a slice of every section.

**Split a spec** by the steps in [`references/split.md`](references/split.md), once the use cases are settled.

Leave out implementation design, task lists, stack choices, alternatives analysis, and whether a criterion is built
yet. The gap between the criteria and the code is found by checking one against the other; the work to close it lives
in the project tracker, linked by criterion ID. Link rationale (an ADR, an issue, a research topic) and do not copy it
in.

**Design spec versus functional spec.** Each rung specifies the one beneath it: design spec, functional spec, then
code and test. Rungs are not parent and child, and not one to one: a functional spec covers a component that several
capabilities may use.

| | Design spec | Functional spec |
| --- | --- | --- |
| Named for | a capability: what an actor gets | a component or artifact of the implementation |
| Lives | in the project's spec folder, one folder per capability | next to the code it specifies |
| Use cases | what an actor gets: "merge only changes whose spec and tests agree" | how the code is used: "share state across components through context" |

One design use case may need several functional ones, and many functional ones (wiring, composition, internal
contracts) trace to no single design use case.

The design spec states outcomes: what the actor gets or can tell apart. An encoding is how an outcome is spelled or
carried: names, literal values and codes, exit numbers, output fields and formats, flag syntax, message wording, the
order of checks when every order gives the same kind of outcome. Encodings, internal contracts, module behavior, and
scenarios belong to the rungs below.

- **Hold the outcome, vary the encoding.** If the actor reaches the goal under any encoding that is stable and keeps
  distinct outcomes distinct, the encoding belongs to a lower rung. The design spec keeps the outcome and the
  property the actor needs ("distinct per cause", "stable"). A program actor reads encodings but needs no particular
  one, so it is judged the same way. Only a case whose outcome differs between two readings of a criterion is a grain
  defect in the design spec; a difference in encoding alone moves the encoding down. This is the placement test.
- **Decide in prose only what building cannot settle.** The design spec holds what must be judged: which goal and
  which outcome are wanted. What writing and running the code settles goes to the rung that runs it, where a
  deterministic test gives one verdict per state. A prose scenario an agent interprets does not.

**Notation.** The design spec names no scenario form. Use cases and criteria are the contract. A use case may carry
Gherkin or EARS for one scenario when it clarifies; the functional spec or test plan owns the form of the rest.

**Several surfaces.** When the same code is reached through several adapters (a CLI, a library, an MCP server), state
each outcome once without naming an adapter: "the reference is reported missing", not "exit 1". One criteria group,
`Adapters`, states what each adapter's actor needs of its form, such as each outcome told apart, distinct per cause,
and stable. The mapping from each outcome to an exit code, stream, return value, or thrown error belongs to a lower
rung, pinned by its tests. Group a use case's entry points by surface. Behavior that a skill's instructions add on top, such as a fallback or what to tell the user,
is its own use case. Its criteria are checked by an eval run of the skill, not by a deterministic test.

**Decision graph.** When the behavior branches, draw the decisions in a `## Decision graph` section of `README.md`,
between Use cases and Criteria, in the format of the decision graph reference, and cite its edge IDs from the criteria.
The graph is part of the spec, so an edit to it makes the verdicts derived from it stale. Omit it for a spec that states
facts or a table.

## Preview

Preview renders the whole spec as one page linked by ID, then builds what it specifies from the spec alone; each
guess the build makes is a blind spot to fix or to ask. Follow
[`references/preview.md`](references/preview.md).

## Review

A cold spec judge grades the spec, not the session that wrote it ([`references/judge.md`](references/judge.md)): a
subagent that did not write it loads `sdd.oracle` and the criteria reference, and grades it against C1 to C10 in number
order and against V7, V8, and V12 (parent R247). It returns findings, not a verdict. A spec passes review when the judge's
findings leave none of C1 to C10 failing and it is ready, as [Readiness](#readiness) decides.

Iterate before you present. After each round of findings, fix every failing criterion in the spec yourself, then have the judge grade it again.
Repeat a few times, stopping when none fails or when a round fixes nothing new. Churn signals misplacement: a
criterion revised in two or more rounds goes through the placement test before it is revised again. Take only the fixes the spec and its
sources settle. A fix that needs a decision the user has not made (a scope call, a rule with two reasonable readings)
is not a fix: leave it, and put it under Open questions with the options and your recommendation. Keep each round a
change of the spec's text only; never move the spec's scope without asking.

Then present, in one message: what you changed across the rounds, grouped by criterion; the final pass or fail of each
criterion with the line that still fails it; and the open questions that need the user, each with a recommendation. A
reviewer asked only to judge, not to edit (a read-only review of someone else's spec), skips the iteration and reports
what is wrong and what would fix it; it is the judge, and starts no second one. When no cold reader can be started, you
check the spec yourself and return the result as self-judged, for the Council to ratify.

## Controller

When the workflow (`implement-workflow`) calls it to place the Council's words, reconcile statements, or record
the verdicts `code-controller` returned, `spec-controller` is the controller of the spec set: the only writer of the design spec's statements (the functional spec's are `code-controller`'s). Load
[`references/controller.md`](references/controller.md) and follow it. It holds the five states and who may change each,
the calls Ask, Write, Reconcile, and Ready (with Ask on a new feature's intent, an edit, or a feature to deprecate or delete, and Write after a missed need, a failed verdict, a deprecation, a deletion, the Council's known-issue mark, the design verdicts `code-controller` returned, or the Oracle's thin finding), the verdict record those Writes fill, and the fresh-subagent review under Reconcile. The modes above work as before.

## Readiness

Spec readiness is the check a design spec passes before any workflow builds code from it (parent K14, R238). It is not
the gate: a gate is decided from verdicts after `implement-workflow` has run. Readiness is decided by script, never by your
judgment of the spec. A spec is ready when, for the sections the change touched, every check `validate --ready` runs
passes, the spec judge's pass is recorded (parent K14, R247), no open question is left, and no conflict with a settled statement waits on the Council, since each such
conflict (one that needs a settled statement changed) is held as an open question (`references/controller.md`). An open question the Council chose to keep open
carries `kept open` in the parenthetical after its ID, as in `Q65: (kept open by the Council's choice, ...)`, and does
not count; nor does one that only asks to confirm an assumed statement, ending with `It is assumed.`

1. Have the spec judged as [`references/judge.md`](references/judge.md) says, and fix its findings until a round returns
   none that count. The script cannot grade V7, V8, or V12, so no row is written without that pass.
2. Run `node <this skill's folder>/scripts/rules.mjs record ready --file <design spec folder>/verdicts.md --spec <design
   spec folder> --sections "<title>,<title>" --judge "<the judge's model>"`, naming the `##` sections the change touched,
   or none for the whole spec; the judge's model is the one it recorded, noting same-model when no second model ran. For a
   self-judged pass the Council ratified, pass `--self-judged` instead. It runs the check (`src/spec/ready.spec.md`)
   and, only when the spec is ready, writes the readiness row into `verdicts.md` with the hash of the spec's statements
   and the judge (`src/verdicts/record.spec.md` E26, E30). You never type the row.
3. Return what it printed: ready, with the row it wrote, any question kept open, and any that only confirms an assumed statement; or not ready, with each reason by
   its check and line. A spec that is not ready is not presented as ready, and nothing is recorded.

Run it at the end of every Write or Reconcile that changed the spec set, and when a caller sends `Ready: <design spec
folder>`, over the whole spec. Whether a recorded row still stands is `rules.mjs stale --file <record> --ready --spec
<design spec folder>`'s to say, from any folder: it stands while the spec's statements hash as recorded and the row
records a judge's pass; a row without one is stale.

## Validate

Check the spec folder before you hand it back, by script: `node <this skill's folder>/scripts/rules.mjs validate <spec folder>`,
with `--ready` for a spec you present as ready, `--review-since <rev>` for a review run without the user, `--split <commit>`
for a split commit, and `--tests <file or folder>` after `code-controller` derived tests. It prints one result per check below, `pass`, `fail`
with each finding and its line, `manual`, or `na`, and exits 1 when any check fails (`src/spec/validate.spec.md`). A
check that is `manual` (V7, V8, and V12 for a criterion with no test named) the cold spec judge grades from its line below, and you do not; `na`
means its condition was not given, so it did not run. The cold spec judge ([`references/judge.md`](references/judge.md))
runs the same command later against the folder and its git history, not against your report. `README.md` is the spec folder's. The lines below say what each check is.

- V1 A standalone or parent `README.md` has an H1 title followed by a one-sentence outcome, then these `##` sections
  in this order: What, Non-goals, Key terms, Actors and goals, Use cases, Decision graph (only when the behavior
  branches), Criteria, Causes (only when it holds a cause), Open questions, References. A child's `README.md` has an
  H1 title with its own outcome, a link to the parent's terms, then Use cases, Decision graph (only when it holds edges
  of its own), Criteria, Causes (only when it holds a cause), and Open questions.
- V2 Every item under Non-goals, Key terms, Actors and goals, Use cases, Criteria, Causes, and Open questions, and every
  edge in the Decision graph section, starts with its ID (`N`, `K`, `A`, `UC`, `R`, `W`, `Q`, `E`), and no ID labels two items
  across the parent and its children.
- V3 No ID that `git log -p` shows removed from the spec labels a different item now.
- V4 Each use case is a `### UCn — <title> (<actor IDs>)` heading with Trigger, Entry points, Inputs, Success, and
  Extensions in that order, and its Extensions are `UCn.m` items or read `extensions: none, <why>`. When the spec has
  a Decision graph section, an Entry node bullet sits between Trigger and Entry points and names a node that exists
  in it.
- V5 Every criterion cites a use case ID that exists; `UC*` is valid only in a parent, expands to every use case of
  the parent and its children, and fails when none exists. When the spec has a Decision graph section, every edge ID a
  criterion cites exists in it, and every outcome node in it is reached by an edge some criterion cites.
- V6 No line of `README.md` matches `\b(TBD|TODO)\b|not (yet )?built`, in any case.
- V7 No criterion names a source file, module, or internal function of the implementation, or pins an encoding (an
  exit number, a literal code or value, flag syntax, an output field or format, message wording) unless the actor's
  goal fails under some other stable encoding that keeps distinct outcomes distinct.
- V8 The spec holds no implementation design, task list, stack choice, or alternatives analysis; rationale appears
  only as links.
- V9 A spec presented as ready has no item under Open questions and no node in the Decision graph section marked
  `open`. An item that says none is open (`None open.`), one that lists questions moved elsewhere (`Q65, Q66 moved to
  the parent`), a question marked `kept open` after its ID, and one ending with `It is assumed.` are not open questions.
- V10 A Review run without the user (headless, or read-only) added or removed no non-goal, actor, or use case: the
  diff of the spec over the review adds or removes no line that starts with an `N`, `A`, or `UC` ID.
- V11 A split commit only moves lines: the lines `git show -U0 --format= <commit>` adds or removes once (a line both
  removed and added cancels) are only the lines a split adds: each child's title and its link to the parent's terms, and
  the parent's table of children.
- V12 After `code-controller` derived tests (its Derive tests part), every criterion ID, except those of a skill-instruction use case, names at least one test or
  group in the project's own suite, and no `.feature` file was added for an agent to run.
- V13 No child spec folder is named for a delivery or layer (such as `cli`, `lib`, `library`, `skill`, `mcp`).
- V14 A standalone or parent spec presented as ready has, under References, a link to a research artifact or a line
  `Research: skipped, <reason>` with a reason.

## References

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
  [design-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/design-spec-criteria), decisions
  D8 onward in its `conclusion.md`.

## Done when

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
- **C9.** When loaded by name, or briefed, with an Ask, Write, or Reconcile that carries intent (for a Write of
  design verdicts, the verdicts) and references, the reply followed that call's shape, wrote each statement with exactly one state
  and the words that decided it, and changed no settled statement.
- **C10.** On Ask with a new feature's intent, the reply named each existing feature the intent overlaps and whether it
  states a single purpose (listing the purposes read when not), and placed nothing.
- **C11.** On Write for a missed need with every criterion passed, the reply revised intent or criteria, referenced
  each criterion added or changed, and returned each change to a settled statement as a conflict.
- **C12.** After a failed verdict, an unsettled statement was revised only when the Write carried evidence, the
  evidence was recorded on it, and the revision was returned; with no evidence nothing was revised and the reply said
  so.
- **C13.** On Ask with an edit to an existing feature, the reply said whether the feature has a spec and whether the
  edit changes the purpose so far that it no longer describes the feature, and placed nothing.
- **C14.** On Ask with a feature to deprecate or delete, the reply gave whether the feature has a spec, whether it is
  deprecated and its recorded replacement, whether a named replacement has a spec, and each referring statement of
  another feature with its state, and placed nothing.
- **C15.** On Write with a deprecation, the feature's design spec front matter carries `deprecated: true` and, when a
  replacement was named, `replaced-by`; no functional spec and no criterion changed.
- **C16.** On Write with a deletion, the feature's spec folder is gone, each unsettled statement of another feature that
  referred to it was revised and recorded, and each settled one was returned as a conflict.
- **C17.** On a Write recording design verdicts, the verdict record in the design spec folder has one row per design
  criterion naming the edge and test verdicts it rests on, with the commit, the date, and the hashes of its inputs, each verdict is the
  one the call carried (none changed, re-derived, or judged, and no test run), and the reply returns the rows written.
- **C21.** On a Write carrying the Oracle's thin finding, the `## Coverage marks` section of the design spec folder's
  `verdicts.md` holds a row for the criterion with the commit, the date, and the hashes of its inputs, and a Write carrying that the collaboration
  is no longer thin removed the row; no verdict row changed, and `spec-controller` never opened `realization.md`.
- **C18.** Retired (the Council 2026-12-08, R216): the controller has no run-on-its-own mode. The ID is not reused.
- **C20.** On a Write with the Council's known-issue mark, from the workflow, the criterion's row
  in the design spec folder's `verdicts.md` reads `known-issue` with the Council's reason, written by `spec-controller` from what
  the Council marked, and no criterion was marked `known-issue` that the Council did not mark.
- **C22.** On a Reconcile, each unsettled statement below a changed one that no longer agrees was revised to agree,
  with the revision recorded, and each statement that still agrees was left as it was; each conflict among unsettled
  statements was repaired by changing the lowest-ranked one (assumed, then induced, then tentative, the older of two in
  the same state), a tentative one only with the evidence recorded; tentative statements in conflict with no evidence
  were both left as they were and their conflict written under the spec's Open questions; each conflict between an
  unsettled statement and a settled one was repaired by revising or removing the unsettled statement, with the revision
  recorded; and each conflict whose resolution would need a settled statement changed was returned for the Council,
  naming only the smallest set of statements that conflict.
- **C23.** On a Reconcile, a fresh subagent that did not write the rung reviewed its consistency and its structure
  against the Architect's instructions; what the change got wrong was fixed within the change by `spec-controller`, and a wider
  improvement was proposed apart from the change and not made.
- **C24.** A Reconcile's return referenced each criterion the reconcile added or changed and no criterion it left
  unchanged, and `spec-controller` sent nothing to `code-controller` itself.
- **C25.** A Reconcile's return said whether the change is conservative: conservative when every settled criterion kept
  its ID and the same statement, whatever unsettled criteria were added or reworded (parent K11), with no test rerun
  and no verdict row written; and when it could not tell whether an edited settled criterion is the same statement,
  the reply returned that question for the Council and did not judge whether the change is conservative.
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
- **C33.** When no cold reader could be started, the writer's own check was returned as self-judged for the Council to
  ratify, no readiness row was written for it before the ratification, and the same path served Reconcile's review.
- **C28.** Each conflict whose resolution would need a settled statement changed, returned by an Ask, a Write, or a Reconcile, was also written
  as a `Q<n>` under the Open questions of the spec the change is for, naming each statement in the conflict, and the
  conflicting statement itself was not written; a Write carrying the Council's answer removed that question.
