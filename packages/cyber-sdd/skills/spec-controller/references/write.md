<!-- ail 0.1; depends: controller.md#writing-through-the-commands, #decide-or-ask, judge.md, reader.md, split.md, decision-graph.md, ref:research.method -->

# Write a spec

Read for the Write mode: writing, backfilling, changing, or splitting a spec, and each section a Write call
drafts. A Review reads its **Spec versus code spec** part for the placement test.

Put one capability in one folder: `spec.md` holds the spec, its decision graph included. Write these sections of
`spec.md`, in order; `create-spec` starts a new spec, a feature spec too, with all of them. Write What and References with `write-section`, or by hand. When the behavior branches, a Decision graph section sits between Use cases and Criteria (see
**Decision graph** below). Keep each section as short as it can be.

1. **Title and outcome.** One sentence naming the single outcome.
2. **What.** Open with the problem: who has it, and what goes wrong without this capability. Then the intent: what the
   capability does about it. Legible to a non-engineer. A definition belongs in Key terms, not here.
3. **Key terms.** Each term a criterion leans on, defined once.
4. **Goals.** Each result the capability is for, stated so a reader can tell whether it holds. A goal that belongs to
   one actor cites it (`--serves A1`).
5. **Non-goals.** Plausible goals this capability excludes. "Must not crash" is not a non-goal.
6. **Actors.** Each one who wants a goal. Include people affected by the outcome who never invoke it; a missed use case
   usually hides there. Derive use cases from actors, never by walking the interface.
7. **Use cases.** One per goal an actor has, each its own heading `### **UCn** — <title> (<actor IDs>)`, its state alone on a line under its annotation, `(<state>)`, with a blank line after it, with these
   bullets, each `- Trigger (<state>) <text>` with its own label, in this order: **Trigger**, **Entry node** (only when the spec has a Decision graph section: the graph node the trigger
   enters at), **Entry points** (grouped by surface, the primary delivery first and named as such), **Inputs**, **Success**, and **Extensions**, every path from the trigger that does not reach the goal, as
   `UCn.m` sub-bullets. A use case with no extensions says `extensions: none, <why>`. The use case states the goal and
   result and is delivery agnostic; the delivery (a skill, a command, a library call) appears only under Entry points,
   and in the criteria group for that adapter.
8. **Criteria.** A list of boolean statements about the outcome, one per line, each with an ID and bound to a use
   case and, where a graph exists, to an edge in it. A parent criterion that holds for every use case under it cites
   `UC*` (V5), so a child added later is covered without editing the parent. Each is self-contained: decidable from its own text, with any
   context it depends on, such as the path or the use case, written into it. The cited use case and edge are a trace,
   not part of its meaning.
9. **Causes.** Only when the spec holds one: what the Council knows or thinks causes a behavior, each a tentative
   statement with a `W` ID that cites the statements it explains and names its source. A cause is not a criterion.
10. **Open questions.** What is unresolved, marked. Empty before the spec is ready.
11. **References.** Links to rationale, sibling specs, and the home of any shared fact, and the research line: a link
   to the research artifact, or `Research: skipped, <reason>`.

**Give every item of these lists an ID** a reader can cite: `K1` for a key term, `G1` for a goal, `N1` for a non-goal, `A1` for
an actor, `UC1` for a use case and `UC1.1` for its extension, `R1` for a criterion, `W1` for a cause, `E1` for a graph edge,
`Q1` for an open question. An ID is never reused: a removed item retires its ID. `create` takes the next free ID of its prefix, or of `UC1` for the next extension of `UC1`; to read it before writing, run `node <this
skill's folder>/scripts/rules.mjs next-id <spec file> <prefix>`: it counts the retired and removed IDs of that one spec file, never another file's, so never pick one by eye
(`src/spec/ids.spec.md`). Write and change every statement, which an open question is not, through the commands of [Writing through the commands](controller.md#writing-through-the-commands), never by hand.

**Fix an existing spec's format in its own file.** Keep the file and its name, `README.md` included, put its text under the
sections above, and add each statement there with `create`. Create no other spec for it, such as a parent or a root the
project does not have, and add no requirement it did not state: what the format needs and the text does not say goes
under Open questions. Text that gives no state is `assumed`, even when a person wrote it by hand: never write
`approved`, `decided`, or `accepted` for it. Add one open question asking the Council to approve those statements as a group.

**A bare ID is the spec's own.** When the spec links a source with its own IDs (a design record with `K1`, `R1`,
`D1`), cite the source's IDs with its name, such as `scrum-system D4`. Reuse the IDs a source took from an
earlier draft of this spec.

**An ID labels a criterion's text; the text is the criterion.** Use the ID to cite it and to name its tests. Before
the spec is first ready, revise criteria freely. After that, an edit that keeps a criterion the same statement, naming
the same observable outcome for the same use case, keeps its ID, even when it flips the verdict; any other edit is a new
criterion with a new ID, and the old one is removed (parent R60, R61). A key term counts as part of the text of every
criterion that names it, but changing the term ends no ID. Return each criterion whose text or key term changed, so the
tests derived from it are rechecked (parent R300).

**Draft the whole spec, then return once.** Draft the sections in the order above, without stopping between them; you
never ask the Council yourself, because only the workflow takes the Council's input. Each section is derived from the
ones before it, so a wrong outcome or a missed actor carries into every criterion, and the use case analysis is the work
to do well. At each open question, [decide or ask](#decide-or-ask). For each section:

1. Read the project's own sources on what the section decides: its code, CI workflows, contributor docs, and README,
   not only the spec folder. A decision made without them has not looked for the sources that may disagree.
2. Draft it. In a backfill the code supplies the draft, and it still goes through these steps: code shows what the
   capability does, not what it should do. Decided behavior the code lacks is still written as a criterion; the gap
   goes to the tracker. Then step back from each change the draft makes, and make it at its level of abstraction:
   when it is one case of a more general rule, change that rule instead; when it reaches further than its evidence,
   narrow it. Say in the return which way each change went, or that it stayed, and why.
3. Bracket each criterion as you write it: state its strictest and its most lenient reasonable reading, and check both
   against the use case's extensions and its graph paths. If they agree, the criterion is crisp. If they disagree,
   apply the placement test (under **Spec versus code spec**) first, and tighten the text only after that. The
   readings are a check made while writing, not text in the spec.

**A Write does not check the spec.** It starts no spec judge and no independent reader, and records no readiness: the
caller sends `Ready:` once the draft is complete ([readiness](ready.md)). Return the `##` sections you changed, and the IDs of the statements you added or reworded. When
`Ready` returns findings, a later Write fixes them.

Return the spec once, with only the questions [decide or ask](#decide-or-ask) leaves for the Council. When the next call
carries the answers, record them as the Council's statements, redraft what they change, commit, and remove each answered
question. An answer that opens a new doubt may cause one more return. When the workflow says to draft without waiting for
answers (a headless run), put each question under Open questions; the spec is not ready until they are answered.

**Research before the use cases.** Once What, Goals, and Actors are drafted, and before Use cases and Criteria are
settled, research the idea, its feasibility, and prior art. Load `research.method` with the `reference` skill of
`cyber-agentkit` and follow it, giving it the outcome, the What, the goals, and the actors as drafted; its default
delegates to `research-workbench:deep-research`. Then act on what it returns:

1. Link the artifact it produced under References. Do not copy its findings into the spec.
2. Write each feasibility limit that constrains behavior as a criterion, or as a non-goal when it rules a goal out.
   Everything else stays in the artifact.
3. When a finding changes the intent (adopt or extend an existing solution, a use case cut by a limit), reopen the
   section it changes, and [decide or ask](#decide-or-ask): a purpose or a choice of scope goes to the Council. The change is recorded in the artifact.

A small change, such as a bug fix or a revision that leaves the What and the actors as they were, skips the research:
write `Research: skipped, <reason>` under References instead. A revision whose What or actors changed researches the
change. With no user to ask, run the research; when it cannot run, or its finding changes the intent, put the
question under Open questions.

**Split by capability, never by layer.** A feature spec is a capability an actor can name (what they get), such as
`update` or `history`, so the folder names say what the system does. A split stays on one rung: a child is a feature
spec for a narrower capability, never the code spec, even when it is about specs. Never split into a library
spec, a CLI spec, and a skill spec: one capability reached through three deliveries is one spec, whose use cases list
the deliveries as entry points. A layer split writes the code spec early and scatters one outcome across files.

**Size the spec by the tasks that read it.** When the actors and use cases are settled, list the tasks that will read
the spec: changing one behavior, deriving its tests, checking scope, a consumer checking its contract. If most of them
need less than half of it, split the capability into feature specs along the line those tasks share, each with its own
outcome; the parent keeps the shared terms and links each child. Do not split by section type, such as a separate
criteria file: every task needs a slice of every section.

**Split a spec** by the steps in [`split.md`](split.md), once the use cases are settled.

Leave out implementation design, task lists, stack choices, alternatives analysis, and whether a criterion is built
yet. The gap between the criteria and the code is found by checking one against the other; the work to close it lives
in the project tracker, linked by criterion ID. Link rationale (an ADR, an issue, a research topic) and do not copy it
in.

**Spec versus code spec.** Each rung specifies the one beneath it: spec, code spec, then
code and test. Rungs are not parent and child, and not one to one: a code spec covers a component that several
capabilities may use.

| | Spec | Code spec |
| --- | --- | --- |
| Named for | a capability: what an actor gets | a component or artifact of the implementation |
| Lives | in the project's spec folder, one folder per capability | next to the code it specifies |
| Use cases | what an actor gets: "merge only changes whose spec and tests agree" | how the code is used: "share state across components through context" |

One project use case may need several code use cases, and many code use cases (wiring, composition, internal
contracts) trace to no single project use case.

The spec states outcomes: what the actor gets or can tell apart. An encoding is how an outcome is spelled or
carried: names, literal values and codes, exit numbers, output fields and formats, flag syntax, message wording, the
order of checks when every order gives the same kind of outcome. Encodings, internal contracts, module behavior, and
scenarios belong to the rungs below.

- **Hold the outcome, vary the encoding.** If the actor reaches the goal under any encoding that is stable and keeps
  distinct outcomes distinct, the encoding belongs to a lower rung. The spec keeps the outcome and the
  property the actor needs ("distinct per cause", "stable"). A program actor reads encodings but needs no particular
  one, so it is judged the same way. Only a case whose outcome differs between two readings of a criterion is a grain
  defect in the spec; a difference in encoding alone moves the encoding down. This is the placement test.
- **Decide in prose only what building cannot settle.** The spec holds what must be judged: which goal and
  which outcome are wanted. What writing and running the code settles goes to the rung that runs it, where a
  deterministic test gives one verdict per state. A prose scenario an agent interprets does not.

**Notation.** The spec names no scenario form. Use cases and criteria are the contract. A use case may carry
Gherkin or EARS for one scenario when it clarifies; the code spec or test plan owns the form of the rest.

**Several surfaces.** When the same code is reached through several adapters (a CLI, a library, an MCP server), state
each outcome once without naming an adapter: "the reference is reported missing", not "exit 1". One criteria group,
`Adapters`, states what each adapter's actor needs of its form, such as each outcome told apart, distinct per cause,
and stable. The mapping from each outcome to an exit code, stream, return value, or thrown error belongs to a lower
rung, pinned by its tests. Group a use case's entry points by surface. Behavior that a skill's instructions add on top, such as a fallback or what to tell the user,
is its own use case. Its criteria are checked by an eval run of the skill, not by a deterministic test.

**Decision graph.** When the behavior branches, draw the decisions in a `## Decision graph` section of `spec.md`,
between Use cases and Criteria, in the format of the [decision graph reference](decision-graph.md), and cite its edge IDs from the criteria.
The graph is part of the spec, so an edit to it makes the verdicts derived from it stale. Omit it for a spec that states
facts or a table.

## Decide or ask

<!-- ail depends: controller.md#states, controller.md#conflicts-with-a-settled-statement, judge.md, reader.md -->

This rule applies at every question you would put to the Council and at every result you would hand back, whatever the
call or mode. There is no switch and no level. Ask when either holds:

1. **The matter is protected:** a settled statement; a purpose or goal derived from code; an `approved`, `known-issue`,
   or `declined` mark; accepting a review's findings that are still to answer; publishing or pushing; or a choice of scope. The purpose and the
   non-goals stay the Council's: ask about one its words do not state.
2. **You are not confident** of your answer, or of your result, such as a use case analysis you cannot show is
   complete. This stops the run even when no black-box test would change.

When neither holds, decide, and go on. You decide, on those terms, the goals from the Council's words, key terms, actors, use
cases, extensions, the decision graph, and the criteria. Judge your confidence, and never call yourself confident while
one of these signs is present:

| Low confidence in | Sign |
| --- | --- |
| an answer | a wrong guess can lose or expose data, neither the Council's words nor a settled statement gives the answer, even when an `assumed` or `derived` statement or the code does, and no build showed it happening |
| an answer | no source (not the Council's words, a settled statement, a goal, the code, or research; a statement that is only `assumed` or `derived` is none) and a wrong guess is costly to undo in another way |
| an answer | two sources disagree |
| an answer | two reasonable readings of the Council's words give different behavior |
| an answer | the judge or the independent reader holds it is wrong, and you would keep it |
| an answer | it rests on a capability of an external system nobody has verified |
| a result | a judge finding you cannot fix |
| a result | a test from the independent reader that no criterion answers and you cannot fill |
| a result | the same failure twice, or two failed rounds of a review, and the rethink ([rounds](judge.md#rounds)) finds no new approach |
| a result | a check could not run, such as no subagent for the judge |

A build ends the first sign only for what the system does: what should happen where data is at risk is still asked.

Wide reach or a new kind of choice asks more of the evidence, and never stops a run by itself.

**A settled state covers only what the words say.** Write `decided` or `accepted` for what the Council's words say.
You may reword them to fit the project's vocabulary, but may not add to what the Council decided: when the Council could
mean exactly what it said and still say no to the statement, it adds.
What you read into them, such as how far they reach or what happens in a case they do not mention, is your own decision:
write it as a separate statement, `assumed`, or `derived` when a statement or the implementation gives it. So when the
Council says "the site must have a search box", that there is search is `decided`; that it searches titles and bodies,
and how soon a new page can be found, are not. `derived` is for what a
statement or the implementation itself already states. A README, a CI file, or a guide is neither: what you take from one
is `assumed`, with that document as your reason in its record entry, however plainly it says it. A statement taken from
the code stays `derived` however you reword it, in a readiness round too: a need no goal pays for is its open question,
never its state (`spec-controller.spec.md` E172).

**What you ask** goes under Open questions as `Q<n>: <question> Recommend: <your answer>. Unsure: <the sign, and why>.`,
and is returned the same way.

**What you decide yourself** is recorded `assumed`, with all of these: the statement, `assumed`; a paragraph in its
record entry (`create --record`) with the options, the reason, and what made you confident; an open question ending
`It is assumed.` that names the statement's ID (one question may name several), which does not block readiness; and the statement listed in the return with what it rests on (the
options, the reason, and what made you confident), so the hand-off can give it to the Council to confirm or change.

For example, the criterion `**R7** (assumed) search does not find a draft page` goes with the open question
`Q3: Is a draft page left out of search (R7)? It is assumed.` The record entry of `R7` reads: the options were find it or
leave it out; left out, since showing unfinished text is harder to take back; the independent reader and the judge raised
nothing against it.

**A question a build could answer or sharpen** is returned with what to build: the caller builds along before it asks
the Council. A fact a build showed, in
whichever `Write:` it arrives, gets its own statement, recorded `assumed` with its evidence; naming it inside a question
does not record it. What should
happen where data is at risk is still asked.

**While a question is open, no statement answers it.** Write none that takes either side, in any section and in any
state, `assumed` included: not a criterion, an extension, or an actor's description that only holds under one answer.
Leave those words out, and name only what every answer agrees on. Before you return, read each statement against each
question you return.

**A stop** gives the question, your recommendation, and the sign that fired, such as "Should the nightly cleanup job
use this command? I recommend no. Asking because the repository's cleanup workflow and the request disagree." The leash says who
answers a case of a spec's review ([rounds](judge.md#rounds)), and covers no gate otherwise: readiness is decided from
what is recorded, the gate stays as it is, and every other four-try stop goes to the Council.

## Done when

- **C48.** A question a build could answer was returned with what to build.
- **C50.** A fact a build settled was recorded `assumed`, and what should happen where data is at risk was still asked.
