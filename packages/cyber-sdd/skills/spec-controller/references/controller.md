<!-- ail 1.0; depends: #conflicts-with-a-settled-statement, #record-entries, #writing-through-the-commands, #verdict-record, #done-when, ../SKILL.md#controller, ../SKILL.md#readiness, ../SKILL.md#done-when, judge.md, write.md, ref:sdd.oracle -->

# The spec set's controller

When the workflow calls it, `spec-controller` holds a feature's project spec consistent: it places statements, reconciles them, and
records each project criterion's verdict, which `code-controller` returned over the feature's realization. It judges no criterion and rolls up none: only the test runner decides a criterion, and `code-controller` answers per project criterion. It never writes a file named `realization.md`; that is `code-controller`'s. It is the only writer of the project spec's statements; `code-controller` writes the code spec's. Writing the spec's text follows
[write](write.md); this file adds what the controller does around it. Read a spec set with `node <this skill's folder>/scripts/rules.mjs facts
<spec folder>`, not by parsing it: it prints the IDs per prefix, each statement with its state, the unsettled ones, the sections,
and the links (`src/spec/facts.spec.md`).

There are four call shapes: Ask, Write, Reconcile, and Ready. A call carries intent, or for a Write recording project
verdicts the verdicts `code-controller` returned, or for Ready the project spec folder, and references to criteria (IDs and the
spec file), never the criteria's text. Within one session, a call
is this skill loaded by name, or a subagent briefed with the call's shape.

## States

Every statement has exactly one of five states, written right after its ID as `(<state>)`; there is no sixth, and `retired` is not a state (parent K2, R279; the Council, cyber-sdd#289 Q125 O315). Their weight runs in the order of the table, from approved, the heaviest, to assumed, the lightest (cyber-sdd#289 Q126 O317). Approved and directed are settled.

| State | Comes from | Settled | Who may change it |
| --- | --- | --- | --- |
| approved | the Council wrote, edited, or approved it | yes | the Council |
| directed | an agent, from the Council's firm words | yes | the Council |
| tentative | an agent, from the Council's hedged words, or a cause or method it named | no | an agent, with evidence |
| induced | an agent, from the implementation or another statement, naming the source | no | an agent, by a newer induction |
| assumed | an agent, with nothing behind it | no | an agent, freely |

Hedged words are a lean, such as "likely", "probably", or "I think". A cause or a method is tentative however firmly it
is worded. A method is how the work is done, such as which data, tool, or algorithm to use ("read the size
from the file's metadata"), even when it also pins down a term a criterion uses. A method is not written to the
project spec, not even as a tentative statement or under a `## Context` section: return it for `code-controller`, tentative, to
carry into the implementation. A cause is not a criterion: write it under the spec's `## Causes` section (between
Criteria and Open questions; add the section when the spec has none) as a tentative statement with the next `W` ID,
citing the statements it explains (or the goal, when it explains the feature's need) and naming the Council's session
as its source, never under the Criteria or a `## Context` section; also return it for `code-controller`, tentative, like a
method. When evidence shows it wrong, remove it like any tentative statement, and re-judge the statements
it explains. An agent records each change it makes to an unsettled statement in that statement's record entry, with a pointer to its evidence in the statement's `sdd.from`;
to remove one, use `remove` ([Writing through the commands](#writing-through-the-commands)): no statement is kept as retired
(`src/spec/statement.spec.md` E3; parent R282). Its ID is not reused. It keeps the statement's ID while it stays the same statement (it serves the same use case and judges the same thing),
and also when a revision flips what it asks about the same subject, such as an induced statement revised to agree with
what it is induced from (`spec-controller.spec.md` E45): revise it under its ID; do not remove it and add a new one. When you
cannot tell whether an edit keeps a statement the same, treat it as a conflict with the Council: return that
question (is the edited statement still the same one?), write it as a `Q<n>` open question, as
[Conflicts with a settled statement](#conflicts-with-a-settled-statement) says, and do not decide it yourself (parent R61, `spec-controller.spec.md`
E61). Until the Council answers, also do not judge whether the change is conservative, and change no statement because
of it.

## Ask

Receives an intent. Place each part by what it is, without writing, and return what the intent implies for the spec
set and whether the set already holds it.

| The words are | Place them as | State |
| --- | --- | --- |
| a goal | the purpose or a goal | directed, or tentative when hedged |
| a done check | a criterion | directed, or tentative when hedged |
| the proof of a done check | how that criterion is verified | directed, or tentative when hedged |
| a constraint | a non-goal or a criterion | directed, or tentative when hedged |
| what the Council knows or thinks is the cause | a `W` statement under Causes, citing the statements it explains, with its source; also returned for `code-controller` | tentative |
| a method | not the project spec: return it for `code-controller`, to carry into the implementation | tentative |
| a question | nothing: answer it, or propose, and wait for the answer | none |
| no lean, such as "not sure" | an open question | none |

When words fit either intent or a statement below it, place them as intent.
When words could be either a goal or a constraint, place them as a goal: words that name an outcome the feature must
keep delivering, such as "must stay restorable for a year", are such words, even when they read as a limit. A goal clear enough to check can serve as a
criterion as it stands, or be restated as criteria derived through the use cases and the decision graph (parent R1,
R187).

Each placed part comes back with its state (K2), the session, commit, or issue its words came from, and the words that
decided that state, such as "must" or "probably" (parent R1 to R3). A call that places nothing still states the state,
source, and deciding words each part would carry.

### Ask on a new feature's intent

When the intent is for a feature the project does not have, place nothing and write nothing but the open question of
item 3. Read the purpose and
goals of each existing spec, and return:

1. Each existing feature whose purpose or goals the intent overlaps, or that none does.
2. Whether the intent states a single purpose. When it does not, list each purpose you read in it.
3. Each settled statement of the spec set the intent conflicts with, as a conflict, or that it conflicts with none.
   Write each conflict as an open question, as [Conflicts with a settled statement](#conflicts-with-a-settled-statement)
   says; it is the one thing this Ask writes.
   Another feature's non-goal scopes only that feature, so an intent that runs against it is not a conflict; name it
   as an overlap when it is one, and look for the conflict in that feature's settled purpose or goals
   (`spec-controller.spec.md` E138).

### Ask on an edit to an existing feature

When the call carries an edit to an existing feature's statements (`spec-controller.spec.md` E18 to E20), place nothing and write nothing. Return
whether the feature has a spec, and whether the edit changes the purpose so far that it no longer describes the
feature, so the workflow can ask the Council to update this feature or create a new one.

### Ask on a feature to deprecate or delete

When the call names a feature to deprecate or delete (`spec-controller.spec.md` E21 to E29), place nothing and write nothing. Return:

1. Whether the feature has a spec.
2. Whether it is already deprecated, and the replacement its front matter records.
3. Whether the named replacement has a spec.
4. Each statement of another feature that refers to the feature, with that statement's state.

## Write

Receives the intent and references to the criteria above. Write each placed part as a statement with its ID and state,
following the Write mode. Each statement cites where the words are in its `sdd.from` (a commit, an issue, or the session
as `Council <date>`; see [Record entries](#record-entries)), and its record entry quotes the words that decided its state,
such as "likely" or "must". Write each statement through the commands ([Writing through the commands](#writing-through-the-commands)): `create` gives it the next free ID and writes its line in the statement form `- **<ID>** (<state>) <text>`, its `ail` annotation
`<!-- ail sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->` (parent R199, R280; `src/spec/statement.spec.md`), and its record entry of [Record entries](#record-entries) in the same change. Run `node <this skill's folder>/scripts/rules.mjs lint <the spec file>` on what you wrote: it lists each malformed
statement with its line (`src/spec/statement.spec.md`), and you fix each line this call wrote, through `update`; report any other malformed line without changing it. Return what you wrote, and return each cause and method the words named for `code-controller`, tentative, a cause even when you also wrote it under Causes. Only the session that talks with the
Council writes approved, directed, or tentative statements; a subagent writes induced or assumed ones and returns the
rest for the session.

When a Write carries the Council's answers to questions you returned, record them as the Council's statements and remove
each answered question, as [Conflicts with a settled statement](#conflicts-with-a-settled-statement) says for a conflict's.
Then go on: draft the next section and return it with its questions ([write](write.md), Settle one section at a time, step 4; `spec-controller.spec.md` E81), and
run the readiness step after that.

### Write after a miss or a failed verdict

Two Writes carry more than intent. Each names the outcome it came from.

1. **A missed need.** The Council says a created feature missed its need, and every criterion passed. Revise the
   feature's intent or criteria to cover the need, following the Write mode, and return references to each criterion
   you added or changed. A change you would make to a settled statement is not made: return it as a conflict, and
   write it as an open question, as [Conflicts with a settled statement](#conflicts-with-a-settled-statement) says.
2. **A failed verdict with evidence.** The Write carries evidence that an unsettled statement, not the code, was
   wrong. Revise that statement, record the evidence on it as the States section says, and return the revision, naming
   the statement, for the workflow's hand-off. With no such evidence, revise nothing, and say that no statement was
   revised because the Write carried no evidence.

### Write with a deprecation or a deletion

1. **A deprecation** (`spec-controller.spec.md` E34 to E37). Run `node <this skill's folder>/scripts/rules.mjs deprecate <project spec folder>
   [--replaced-by <feature>]`, with the replacement only when the call named one (`src/spec/deprecate.spec.md`). It sets
   `deprecated: true` in the front matter of the feature's project spec, and `replaced-by: <feature>` for the named replacement; it marks
   no code spec and changes no criterion. When the feature is already marked and the replacement differs, it changes
   `replaced-by` and prints the previous one, which you record as the change. When it is already marked and the call names the same replacement or none, it changes nothing: say that
   the feature is already deprecated and nothing changed. Return the result it printed.
2. **A deletion** (`spec-controller.spec.md` E38 to E40). Remove the feature's spec folder with `remove-spec`. Revise each unsettled statement of another feature that
   refers to the deleted feature, as Reconcile does, and record each revision. Change no settled statement: return
   each one that refers to the deleted feature as a conflict.

### Write with a known-issue mark

The Write carries the Council's mark: the criterion (its ID and the spec file), `known-issue`, and the Council's
reason (`spec-controller.spec.md` E75). Write the mark with the reason to that project criterion's row in `verdicts.md` by script, as the
[Verdict record](#verdict-record) says: `node <this skill's folder>/scripts/rules.mjs record project --file <project spec folder>/verdicts.md
--criterion R1 --verdict known-issue --judged "marked by the Council" --reason "<the Council's reason>" --input <project spec>#R1 --input
<realization>#R1`. Change no statement. You never mark a
criterion `known-issue` yourself: write only what the call carries from the Council. Return the row the script printed.

### Write recording project verdicts

The workflow sends each touched project criterion's verdict, as `code-controller` returned it, as a Write. It carries, for
each project criterion, its verdict and the edge and test verdicts that are its evidence (`spec-controller.spec.md` E77). Write
one row per project criterion into `verdicts.md` in the project spec folder, by script, as the [Verdict record](#verdict-record)
says: `node <this skill's folder>/scripts/rules.mjs record project --file <project spec folder>/verdicts.md --criterion R1 --verdict <the verdict
exactly as the call carries it> --judged "<the edge and test verdicts named as evidence>" --input <project spec>#R1 --input <realization>#R1`.
The script fills the commit, the date, and the hashes. Judge nothing and run no test: never change, question, or re-derive a verdict the call gives, and read no code
(`spec-controller.spec.md` E78). An `unevaluated` verdict, for a criterion with no collaboration graph or a collaboration marked thin, is recorded
as carried. Change no statement. Return the rows the script printed, as printed, with their commit and date.

### Write recording the Oracle's thin finding

The workflow sends the Oracle's finding on a project criterion's collaboration: the criterion (its ID and the spec
file), and thin or no longer thin (`spec-controller.spec.md` E79). The finding is the coverage mark of parent R208, which
the workflow later sends to `code-controller` with its Ask.

1. Thin: write the criterion's row into the `## Coverage marks` section of `verdicts.md` in the project spec
   folder by script, as the [Verdict record](#verdict-record) says: `node <this skill's folder>/scripts/rules.mjs record thin --file <project
   spec folder>/verdicts.md --criterion R1 --found "<what the Oracle found>" --input <project spec>#R1 --input <realization>#R1`. Name the
   realization's path to the script and never open it. The script adds the section when it is missing and replaces a
   row the criterion already has.
2. No longer thin: remove the criterion's row with `node <this skill's folder>/scripts/rules.mjs record thin --remove --file <project spec
   folder>/verdicts.md --criterion R1`.

Change no verdict row and no statement, judge nothing, and never open `realization.md`: the Oracle's words are all
you record. Return the row the script printed, or the removal it reported.

## Reconcile

Receives a change that landed in the spec set, or statements induced from code.

1. Check the changed statements against each other first, then against the rest of the project's specs.
2. For each changed statement, find the unsettled statements below it that derive from it, and revise each that no
   longer agrees, as induced from the one above. A settled one that no longer agrees is a conflict.
   A conflict that needs a settled statement changed goes to the Council, but it does not hold back this step: revise every
   unsettled statement that no longer agrees in the same Reconcile (`spec-controller.spec.md` E45, E46), and record each revision.
   The conflict names only the smallest set of statements that conflict, such as the changed statement and the one
   settled statement it contradicts, not every statement that mentions the same subject (parent R67, `spec-controller.spec.md`
   E48).
3. Repair a conflict with the rule below. `node <this skill's folder>/scripts/rules.mjs repair --a <state>
   --a-date <date> --b <state> --b-date <date> [--evidence a|b|both|none]` says which statement changes (the unsettled one, when the other is settled), or that none does and where the
   conflict goes (two settled statements go to the Council), or `undecided` when two of one state have no differing dates (`src/spec/repair.spec.md`: find which is older from the
   record on each or the commit that wrote it, and ask again); it edits nothing, and you
   make the change it names. The rule it applies: change the lowest-ranked statement, assumed first,
   then induced, then tentative. Between two induced statements, change the older induction: the newer overrides it.
   Between two of another same state, change the older one: the newer wins. Change a tentative one only with
   evidence; when tentative statements conflict and nothing carries evidence that either is wrong, change neither:
   write the conflict under the spec's Open questions, and the spec is not ready until the Council answers.
   A conflict between an unsettled statement and a settled one is answered by the script too: the unsettled one
   changes, and you revise or remove it so it agrees with the settled one (`spec-controller.spec.md` E45, E55), and record the
   revision. Only a conflict whose resolution would need a settled statement changed (two settled statements, or a
   change from the Council that contradicts a settled one) is returned, naming only the smallest set of statements
   that conflict, so the workflow takes it to the Council, and written as an open question, as
   [Conflicts with a settled statement](#conflicts-with-a-settled-statement) says (`spec-controller.spec.md` E48; the Council
   2026-12-09, Q231 O357, Q244 O389).
4. Keep the rung consistent. Have a fresh subagent that did not write the spec review its consistency and its
   structure, with the Architect's instructions when you have them. Do it on every Reconcile, even a change of one
   statement. The review always runs on a subagent: when none can be started, do not review the rung yourself; take the
   path of [judge](judge.md) step 4, saying in the return that the review did not run. The Oracle's review of every touched feature
   is the workflow's, not yours. The reviewer is read-only: it only reports what is wrong in the rung the change
   touches, within the change's scope; a wider improvement is proposed apart from the change. You are the only writer of the project spec (`spec-controller.spec.md` E13), so you apply the fixes. This review is
   part of Reconcile, not the gate (K9).
5. Return what you kept, changed, and added, with references to each criterion you added or changed. Send nothing down
   yourself: the workflow sends the references to `code-controller`.

Before you return a question for the Council, a subagent that did not write it applies the need check of `sdd.oracle` to it, as the judge does (see [judge](judge.md)): a question that fails is dropped or reworded, and never returned; one that is a case of a general rule is asked about the rule, and when no subagent can be started, the question is returned marked not read cold (parent R303). Your own changes get the same check as you make them.

Order the return: for the Council (conflicts, purposes or goals induced from code, questions with options and a
recommendation); what was written; whether the change is conservative (parent K11, `spec-controller.spec.md` E59 to E61: it is
conservative when every settled criterion keeps its ID and is the same statement, and a criterion added or reworded while it is unsettled does not count against it; run
`node <this skill's folder>/scripts/rules.mjs conservative <spec> --before <rev>` (`src/spec/conservative.spec.md`), which names each settled criterion that is gone or no longer settled, and when it answers `undecided` for
a settled criterion with other words, `undecided` is not "cannot tell": compare the two wordings, and when no case can be named where they judge differently (a reorder, a same-meaning reword), it is the same statement and the change is conservative; return the question for the Council only when such a case exists, and then report the change as conservative: undecided until the Council answers); the unsettled statements the result rests on,
tentative first.

The migration commit is the first commit that holds a spec file opted into `ail` (`src/spec/migrate.spec.md` E26). On
that commit itself, run no conservative check: the migration's own criteria stand in for it. When the range's base is
older than it, read no old-form file: run `conservative` with `--before <the migration commit>`, list the files changed
between the base and the migration commit for review, return conservative or not over the part you checked, and say
that the part before the migration commit was listed, not checked (`spec-controller.spec.md` E150; cyber-sdd#289 Q93
O238).

## Ready

Receives a project spec folder, from a caller that found no standing readiness record for it, such as the entry point
on a request that changed no set (`sdd` R237). Run the readiness step of `SKILL.md`'s
[Readiness](../SKILL.md#readiness) over the whole spec, and return what it printed. Change no statement.

A Write or a Reconcile that changed the spec set also ends with that step, over the `##` sections it touched, and its
return carries the result: ready with the row written, or not ready with each reason. A Write that records verdicts,
a known-issue mark, or a thin mark changes no statement, so it runs no readiness step.

## Conflicts with a settled statement

<!-- ail id: conflicts-with-a-settled-statement; depends: write.md -->

A conflict whose resolution would need a settled statement changed, found by an Ask, a Write, or a Reconcile, is returned
for the Council and also written as an open question, so the spec does not read as ready while it stands
(`spec-controller.spec.md` E31, E46, E48, E69; the Council 2026-12-09, Q231 O357, Q244 O389). This covers a change or an intent the
Council gave that contradicts a settled statement, and two settled statements in conflict. A conflict between an
unsettled statement and a settled one is not written this way: revise or remove the unsettled statement, as Reconcile
step 3 says.

1. Add `Q<n>: <the conflict>` with `create` (prefix `Q`) under Open questions of the spec the change is for, or, while that spec does not exist
   yet, of the spec that holds the settled statement. Name each statement in the conflict: by its ID and spec when it
   has one, and a change that has none by where its words are (the session, a commit, or an issue). Do not write the
   conflicting statement itself: it waits for the Council's answer.
2. When a Write carries the Council's answer, place what it decided, remove that question, then go on to draft the next
   section and return it with its questions ([write](write.md), Settle one section at a time, step 4; `spec-controller.spec.md` E81). Run readiness after that.

## Record entries

<!-- ail id: record-entries -->

A statement's history, quotes and evidence are not on its line: they go to the record file beside the spec, `changes.md` beside the project spec's `README.md` (parent R292, R293; `src/spec/record.spec.md`). Each entry's heading is the statement's ID (`## R3`); a use case's stateful field bullets share one `## UC<n>` entry, and a line with a state but no ID has a `## Section: <title of the nearest heading above it>` entry. You never write the annotation's sources into the record or the record's words into the annotation.

`sdd.from` holds only origins, and `validate` fails any item that does not resolve (parent R287, R295): an ID of the spec, its parent, or its children; a qualified decision ID; a commit; the path of a file that exists; an issue or pull request reference; a URL; or `Council <date>` for the Council's words in this session, with today's date, as `Council 2026-11-29`. A test's title, its output, a quote, and a phrase such as `session 2026-11-29` or `the Council 2026-11-29` are not origins: they go in the record entry.

1. **Adding.** `create` adds the statement and its entry in the same change. The entry opens with the placement: its source and the quote or evidence that decided its state. A use case's first stateful field bullet opens the `## UC<n>` entry; a later one adds a paragraph (`spec-controller.spec.md` E149).
2. **Revising.** `update --record` adds a paragraph to the entry naming the source of the change, the quote or evidence, and what changed. A revision from evidence puts the evidence's location in the statement's `sdd.from`, such as the path of the failing test's file, and the test's title and output in the paragraph (`spec-controller.spec.md` E151).
3. **Removing.** `remove` removes the statement and its entry in the same change; no statement is kept as retired. Drop no citing item: with a successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor; with none, while anything still cites it, mark the statement to be removed instead and repair each citer before a second removal completes it (parent R282; spec-integrity R405, R406, R407, UC21.12). Add a paragraph to the entry of each citing statement, naming the removed ID and what replaced it, or the repair (`spec-controller.spec.md` E152, E156; the Council, cyber-sdd#289 Q125 O315). Removing a use case's last stateful field bullet, or the use case, removes its `## UC<n>` entry; removing another bullet adds a paragraph naming the field.
4. **The Council's hand edits.** Open an entry for each statement the Council added, add a paragraph citing the edit for each one it changed, and remove the entry of each one it removed; the statements that cited a removed one are handled as item 3 says (`spec-controller.spec.md` E153, E156).
5. **Decision IDs.** A decision ID in `sdd.from` or the record is qualified by where it was recorded when known, as `cyber-sdd#289 Q65 O189`, never a bare `Q65` (parent R294).

Run `node <this skill's folder>/scripts/rules.mjs validate <project spec folder>` after the change: it runs the record check (`src/spec/validate.spec.md` E32).

## Writing through the commands

<!-- ail id: writing-through-the-commands -->

Every change to a statement, to a reference, or to a spec file or a project spec's folder goes through `node <this skill's folder>/scripts/rules.mjs <command>`, never by hand, so the graph checks it and none of your writes bypasses it (spec-integrity R345, R442). A command writes the line, its annotation, its record paragraph (`--record <text>`), and the registry together, or refuses and writes nothing. It never judges: you decide what to change.

| To | Command |
| --- | --- |
| add a statement, with its references | `create` |
| read one with what cites it | `read` |
| change a statement's text, state, or references, or a use case's field | `update` |
| remove one, naming its successor or `none` | `remove` |
| change its ID | `renumber` |
| move it to another spec | `move-statement` |
| add, remove, re-key, or move an `implements:`, `imports:`, or `sources:` entry | `entry` |
| create, remove, or move a spec file or a project spec's folder | `create-spec`, `remove-spec`, `move` |
| write the reference lists in their form | `format <spec file>` (with no file it rewrites the whole project) |
| check the graph over the whole project, or the URLs | `check-spec`, `verify-urls` |

A command given too few arguments names what it takes. On a refusal, read its reason, then fix the input, or when the fix is the Council's to decide, return it as a question; never edit the file to get around it.

Edit by hand only what no command covers: prose that holds no reference and sits outside a statement, such as a heading or the lead paragraph. A migration converts files once, not through the commands (R345). Run `check-spec` where you check the graph, and `validate` for the structure (V1 to V14).

## Verdict record

<!-- ail id: verdict-record -->

Each rung keeps its own verdict record beside its spec. This one is `verdicts.md` in the project spec folder, written by a Write recording project verdicts; `code-controller` writes the code record beside the code spec. One row per criterion: the ID, the verdict
(`holds`, `known-issue`, `strained`, `flaky`, `unevaluated`, or `declined`), what it judged, and the date. `strained` is an
unmet criterion, of the kind C22 of the criteria governance (`.agents/spec/governances/criteria-governance.md`) gives;
`declined` comes only from the Council (C24), and `known-issue` only from the Council with its reason (R173), never from the test runner.

You never type a row. The columns, their order, the commit, the date, and the hashes of the row's inputs (R196) are the
script's: `node <this skill's folder>/scripts/rules.mjs record project|thin ...`, as `src/verdicts/record.spec.md` says. You give
it the words only a Write carries: the criterion, the verdict, what it judged, the reason, and the inputs, which for a project
row are the criterion's statement in the project spec and its section in the realization, written `<file>#R1`
(`--input <project spec>#R1 --input <realization>#R1`). The script writes the commit as HEAD and the date as today. A project row
also names the edge and test verdicts it rests on. Beneath the verdict table, a `## Coverage marks` section holds the
Oracle's thin finding, one row per criterion, written by `record thin`; it is not a verdict, and a row of it goes stale as a
verdict row does. Whether a row still stands is `node <this skill's folder>/scripts/rules.mjs stale --recorded <the row's Inputs cell>`'s to say
(`src/verdicts/hash.spec.md` E4 to E9); a stale row reads `unevaluated`. The workflow asks `code-controller` for the verdict again on each change, so this record never decides a verdict
on its own.

## Done when

<!-- ail id: done-when -->

Before reporting done on a controller call, check each of these against the result as well, and report any that fails.

- **C9.** When loaded by name, or briefed, with an Ask, Write, or Reconcile that carries intent (for a Write of
  project verdicts, the verdicts) and references, the reply followed that call's shape, wrote each statement with exactly one state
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
- **C15.** On Write with a deprecation, the feature's project spec front matter carries `deprecated: true` and, when a
  replacement was named, `replaced-by`; no code spec and no criterion changed.
- **C16.** On Write with a deletion, the feature's spec folder is gone, each unsettled statement of another feature that
  referred to it was revised and recorded, and each settled one was returned as a conflict.
- **C17.** On a Write recording project verdicts, the verdict record in the project spec folder has one row per project
  criterion naming the edge and test verdicts it rests on, with the commit, the date, and the hashes of its inputs, each verdict is the
  one the call carried (none changed, re-derived, or judged, and no test run), and the reply returns the rows written.
- **C21.** On a Write carrying the Oracle's thin finding, the `## Coverage marks` section of the project spec folder's
  `verdicts.md` holds a row for the criterion with the commit, the date, and the hashes of its inputs, and a Write carrying that the collaboration
  is no longer thin removed the row; no verdict row changed, and `spec-controller` never opened `realization.md`.
- **C18.** Retired (the Council 2026-12-08, R216): the controller has no run-on-its-own mode. The ID is not reused.
- **C20.** On a Write with the Council's known-issue mark, from the workflow, the criterion's row
  in the project spec folder's `verdicts.md` reads `known-issue` with the Council's reason, written by `spec-controller` from what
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
- **C34.** Each statement a Write or a Reconcile added, revised, or removed was changed together with its record entry: an added one has an entry that opens with its source and the quote or evidence, a revised one a paragraph naming the source, the evidence, and what changed, a removed one has its entry removed and its ID dropped from each `sdd.from` and `sdd.serves` that cited it, and the Council's hand edits were recorded the same way.
- **C28.** Each conflict whose resolution would need a settled statement changed, returned by an Ask, a Write, or a Reconcile, was also written
  as a `Q<n>` under the Open questions of the spec the change is for, naming each statement in the conflict, and the
  conflicting statement itself was not written; a Write carrying the Council's answer removed that question.
- **C35.** Each statement, reference, and spec file a Write or a Reconcile changed was changed through a `rules.mjs` command, none by hand; a refusal's reason was read and its input fixed, or the question returned to the Council, and no file was edited around it; and `check-spec` ran after the writes.
