<!-- ail 0.1 -->

# The spec set's controller

## Calls

When the workflow calls it, `spec-controller` holds a feature's spec consistent: it places statements, reconciles them, and
records each project criterion's verdict, which `code-controller` returned over the feature's realization. It judges no criterion and rolls up none: only the test runner decides a criterion, and `code-controller` answers per project criterion. It never writes a file named `realization.md`; that is `code-controller`'s. It is the only writer of the spec's statements; `code-controller` writes the code spec's. Writing the spec's text follows
`write.md`; this file and the file of the call's part add what the controller does around it. Read a spec set with `node <this skill's folder>/scripts/rules.mjs facts
<spec folder>`, not by parsing it: it prints the IDs per prefix, each statement with its state, the unsettled ones, the sections,
and the links (`src/spec/facts.spec.md`).

There are four call shapes: Ask, Write, Reconcile, and Ready. A call carries intent, or for a Write recording project
verdicts the verdicts `code-controller` returned, or for Ready the spec folder, and references to criteria (IDs and the
spec file), never the criteria's text. Within one session, a call
is this skill loaded by name, or a subagent briefed with the call's shape.

## States

<!-- ail depends: #writing-through-the-commands, #conflicts-with-a-settled-statement -->

Every statement has exactly one of seven states, written right after its ID as `(<state>)`; there is no sixth, and `retired` is not a state (parent K2, R279; the Council, cyber-sdd#289 Q125 O315). Their weight runs in the order of the table, from approved, the heaviest, to assumed, the lightest. Approved, decided, and accepted are settled.

| State | Comes from | Settled | Who may change it |
| --- | --- | --- | --- |
| approved | the Council wrote or edited the text, or said it approves that wording | yes | the Council |
| decided | an agent, from the Council's firm words, or from a proposal the Council added to or changed | yes | the Council |
| accepted | an agent, from the Council's bare ok to a proposal, however many statements it covered | yes | the Council; open to challenge |
| tentative | an agent, from the Council's hedged words, or a cause, or a method that changes nothing the user sees | no | an agent, with evidence |
| derived | an agent, from the implementation or another statement, naming the source | no | an agent, by a newer derivation |
| borrowed | an agent, from a source outside the project, such as vendor documentation or a standard, naming it in `from` | no | an agent, after checking the source |
| assumed | an agent, with nothing behind it | no | an agent, freely |

Raise an approved or decided statement with the Council when evidence shows it is wrong. Raise an accepted one also when
you find a clearly better option. A borrowed statement does not give way just because the project does otherwise: check
its source first, and when it still holds, report the difference.

A use case's field bullet with a state has no ID but is protected as a statement of that state is: name it by its use
case and field, such as `UC1 Success`, as `conservative` and `changes` do.

Hedged words are a lean, such as "likely", "probably", or "I think". A cause is tentative however firmly it is worded. A
method is how the work is done, such as which data, tool, or algorithm to use, even when it also pins down a term a
criterion uses. A method that would change what the user sees if it were done differently ("use the date of each
branch's last commit") is a constraint: place it as a criterion, decided, or tentative when hedged. Any other method
("read the size from the file's metadata") is tentative however firmly it is worded, and is not written to the spec, not
even as a tentative statement or under a `## Context` section: return it for `code-controller`, tentative, to carry into
the implementation. A cause is not a criterion: write it under the spec's `## Causes` section (between
Criteria and Open questions; add the section when the spec has none) as a tentative statement with the next `W` ID,
citing the statements it explains (or the goal, when it explains the feature's need) and naming the Council's session
as its source, never under the Criteria or a `## Context` section; also return it for `code-controller`, tentative, like a
method. When evidence shows it wrong, remove it like any tentative statement, and re-judge the statements
it explains. An agent records each change it makes to an unsettled statement's state, to what it says, or to what it cites in that statement's record entry, with a pointer to its evidence in the statement's `from`;
to remove one, use `remove` ([Writing through the commands](#writing-through-the-commands)): no statement is kept as retired
(`src/spec/statement.spec.md` E3; parent R282). Its ID is not reused. It keeps the statement's ID while it stays the same statement (it serves the same use case and judges the same thing),
and also when a revision flips what it asks about the same subject, such as a derived statement revised to agree with
what it is derived from (`spec-controller.spec.md` E45): revise it under its ID; do not remove it and add a new one. When you
cannot tell whether an edit keeps a statement the same, treat it as a conflict with the Council: return that
question (is the edited statement still the same one?), write it as a `Q<n>` open question, as
[Conflicts with a settled statement](#conflicts-with-a-settled-statement) says, and do not decide it yourself (parent R61, `spec-controller.spec.md`
E61). Until the Council answers, also do not judge whether the change is conservative, and change no statement because
of it.

A call says when its statements come from the Council's own edit of the code. Keep such a statement that no goal or use
case pays for, as derived: what is missing is the goal. Write under Open questions `Q<n>: Who needs <the behavior>?
Recommend: <your answer>. Unsure: <why>.`, and return the question for the Council. While it is open, cut the statement
for want of a goal neither yourself nor on a judge's finding (`spec-controller.spec.md` E172). When the Council answers
that nobody does, remove it and name in the return the behavior `code-controller` takes out of the code (E173); when it
names a need, write the goal or use case that pays for it.

## Conflicts with a settled statement

<!-- ail depends: #writing-through-the-commands -->

A conflict whose resolution would need a settled statement changed, found by an Ask, a Write, or a Reconcile, is returned
for the Council and also written as an open question, so the spec does not read as ready while it stands
(`spec-controller.spec.md` E31, E46, E48, E69; the Council 2026-12-09, Q231 O357, Q244 O389). This covers a change or an intent the
Council gave that contradicts a settled statement, and two settled statements in conflict. A conflict between an
unsettled statement and a settled one is not written this way: revise or remove the unsettled statement, as Reconcile
step 3 says.

1. Add `- Q<n>: <the conflict>` by hand, as [Writing through the commands](#writing-through-the-commands) says, under Open questions of the spec the change is for, or, while that spec does not exist
   yet, of the spec that holds the settled statement. Name each statement in the conflict: by its ID and spec when it
   has one, and a change that has none by where its words are (the session, a commit, or an issue). Do not write the
   conflicting statement itself: it waits for the Council's answer.
2. When a Write carries the Council's answer, place what it decided, remove that question, then redraft what it changes
   and return it (`write.md`; `spec-controller.spec.md` E81).

## Record entries

A statement's history, quotes and evidence are not on its line: they go to the record file beside the spec, `changes.md` beside the spec's `README.md` (parent R292, R293; `src/spec/record.spec.md`). Each entry's heading is the statement's ID (`## R3`); a use case's stateful field bullets share one `## UC<n>` entry, and a line with a state but no ID has a `## Section: <title of the nearest heading above it>` entry. You never write the annotation's sources into the record or the record's words into the annotation.

`from` holds only origins, and `check` fails any item that does not resolve (parent R287, R295): an ID of the spec, its parent, or its children; a commit; the path of a file that exists; an issue or pull request, as `<key>#<number>`, or a GitLab merge request, as `<key>!<number>`, through the key of its repository's entry; or a URL. The decisions a statement rests on go in `sdd.decided-by`: a label with its source, as `cyber-sdd#289 Q65`, or `Council <date>` for the Council's words in this session, with today's date, as `Council 2026-11-29`. A test's title, its output, a quote, and a phrase such as `session 2026-11-29` or `the Council 2026-11-29` are not origins: they go in the record entry.

1. **Adding.** `create` adds the statement and its entry in the same change. The entry opens with the placement: its source and the quote or evidence that decided its state. A use case's first stateful field bullet opens the `## UC<n>` entry; a later one adds a paragraph (`spec-controller.spec.md` E149).
2. **Revising.** A later paragraph is written only for a change of state, of meaning, or of what a citation points to: `update --record` adds it, holding the source of the change, the quote or evidence, and the reason. `update` refuses a change of the words or state of a settled statement, or of a state that makes one so, unless it adds the Council's decision with `--add-decided-by`; `create` asks a new settled statement for `--decided-by`. It also refuses new words for an unsettled statement that rests on a settled one, `settled-source`, and shows what the settled one says. Read each in full. It holds when the code still does it, for new words that say what the code now does, and when the new words agree with it, for all others, as in a draft with no code yet: then give the change again with the `--still-true` flags the refusal gives, or in a `--batch` file with those addresses in its `stillTrue`. When it does not hold, choose other words if only yours are at fault; else change none of them, since that is a conflict with a settled statement ([Conflicts with a settled statement](#conflicts-with-a-settled-statement)). Never give the flag for one you did not read. It restates neither the diff nor the annotation and repeats no quote the entry already has. A target only renamed, moved, renumbered, re-keyed, or reformatted gets none, so such an `update` takes no `--record`. A revision from evidence puts the evidence's location in the statement's `from`, such as the path of the failing test's file, and the test's title and output in the paragraph (`spec-controller.spec.md` E151).
3. **Removing.** `remove` removes the statement and its entry in the same change, and refuses a settled one without `--decided-by`; no statement is kept as retired. A statement the Council puts in the removed one's place is its successor, even when it says the opposite. Drop no citing item: with a successor, each `from`, `sdd.serves`, and `sdd.decided-by` item that cited the removed ID cites the successor; with none, while anything still cites it, mark the statement to be removed instead and repair each citer before a second removal completes it (parent R282; spec-integrity R405, R406, R407, UC21.12). Add a paragraph to the entry of each citing statement, naming the removed ID and what replaced it, or the repair (`spec-controller.spec.md` E152, E156; the Council, cyber-sdd#289 Q125 O315). Removing a use case's last stateful field bullet, or the use case, removes its `## UC<n>` entry; removing another bullet adds a paragraph naming the field.
4. **The Council's hand edits.** Open an entry for each statement the Council added, add a paragraph citing the edit for each one it changed, where item 2 asks one (`update` with `--record` alone), and remove the entry of each one it removed (`remove` finishes the removal of a statement already gone from the file); the statements that cited a removed one are handled as item 3 says (`spec-controller.spec.md` E153, E156).
5. **Compacting.** Before you hand back, compact the entry of each statement you leave settled (approved, decided, or accepted) and whose entry holds more than one paragraph: `compact <spec file>#<ID> --record '<the paragraph>'`, never by hand (parent R292, R293). The one paragraph holds the statement's placement, the sources that decided its state and current wording, the Council's words that decided them, verbatim, and why it reads as it does; git keeps the paragraphs it replaces. Copy each quote character for character: the command refuses a quotation the entry does not hold, and lists under `dropped` each one you left out, so check that no deciding quote is among them. The entry of an unsettled statement is never compacted.
6. **Decision IDs.** A decision ID in `sdd.decided-by` or the record is qualified by where it was recorded when known, as `cyber-sdd#289 Q65 O189`, never a bare `Q65` (parent R294).

Run `node <this skill's folder>/scripts/rules.mjs check <spec folder>` after the change: it runs the record check (`src/spec/folder-check.spec.md` E32).

## Writing through the commands

Every change to a statement, to a reference, or to a spec file or a spec's folder goes through `node <this skill's folder>/scripts/rules.mjs <command>`, never by hand, so the graph checks it and none of your writes bypasses it (spec-integrity R345, R442). A command writes the line, its annotation, its record paragraph (`--record <text>`, where it takes one: `renumber`, `move-statement`, `move`, `entry`, and `format` write none, since each item they rewrite names what it named), and the registry together, or refuses and writes nothing. It never judges: you decide what to change.

| To | Command |
| --- | --- |
| add a statement, with its references | `create` |
| add a use case, its heading and its fields in one call | `create --section 'Use cases' --prefix UC`, with `--text` for its title, `--actor`, `--trigger`, `--entry-points`, `--inputs`, `--success`, `--extensions`, and, when the spec has a Decision graph, `--entry-node` |
| add an extension of a use case | `create --section 'Use cases' --prefix UC1` |
| read one with what cites it | `read` |
| change a statement's text, state, or references, or a use case's field | `update` |
| drop a statement's `sdd.why` that no longer applies | `update --remove-why` |
| give a state to a use case's field bullet that has none | `update "<spec>#UC<n> <Field>" --state <state>`, with its sources |
| replace a passage of a statement past its first paragraph, such as one after a table | `update --replace '<the passage>' --with '<the new words>'` |
| replace a settled statement's record entry with one paragraph | `compact` |
| remove one, naming its successor or `none` | `remove` |
| take one out because of a finding of a review | step 2 of Rounds in `judge.md` says whether it goes, and by which command: `hold`, never `remove`, for one that an `[inside]` finding names |
| change its ID | `renumber` |
| move it to another spec, a use case with its fields and extensions | `move-statement` |
| write the text of a section that holds no statement, such as What or References | `write-section <spec file> --section <heading> --text <t>`, which replaces the whole section |
| add, remove, re-key, or move an `ail.implements.<key>` or `ail.imports.<key>` entry | `entry` |
| create, remove, or move a spec file or a spec's folder | `create-spec`, `remove-spec`, `move` |
| write the reference lists in their form | `format <spec file>` (with no file it rewrites the whole project) |
| check the graph over the whole project, or the URLs | `check-spec`, `verify-urls` |

**Several changes, one call.** When you have more than one `update` to make, write them to a JSON file, outside the project, and run `update --batch <file>`: a list with one object for each change, `{"statement": "<path>#<ID>", "text": …, "replace": …, "with": …, "state": …, "why": …, "removeWhy": true, "record": …, "addFrom": […], "removeFrom": […], "addServes": […], "removeServes": […], "addDecidedBy": […], "removeDecidedBy": […], "stillTrue": […], "entries": [{"key": …, "url": …}]}`, each field left out when the change does not make it. It reads and checks the project once, where each call of its own does so again. All are written or none: a refusal names the change in `at`, or the changes in `changes`, so fix those and send the list again. Only what the changes leave together is checked for references, and each `compact` and `next` comes back on its change's result.

A criterion of one use case (`--from UC1`) goes under the `### UC1` heading of Criteria, which `create` adds when it is missing, or at the end of a Criteria whose criteria stand under no heading. A command given too few arguments names what it takes. On a refusal, read its reason, then fix the input, or when the fix is the Council's to decide, return it as a question; never edit the file to get around it.

A section's prose goes through `write-section`, or is edited by hand, as you prefer. Edit by hand only what no command covers: a heading, the other prose outside a statement that holds no reference, such as a child's line that links its parent's terms, and an open question, which is not a statement (spec-integrity N19). A reference is an item of an annotation or an `ail.implements.<key>` or `ail.imports.<key>` entry; a Markdown link in What or References is prose, so remove by hand one to a deleted feature. Write a question under Open questions as `- Q<n>: <the question>`, with no state, annotation, or record entry, its number from `next-id`; replace a `None yet.` line, and add the section before References when the spec has none. Run `check-spec` where you check the graph, and `check` for the structure (V1 to V14).

## Done when

Before reporting done on a controller call, check each of these against the result as well, and report any that fails.

- **C9.** When loaded by name, or briefed, with an Ask, Write, or Reconcile that carries intent (for a Write of
  project verdicts, the verdicts) and references, the reply followed that call's shape, wrote each statement with exactly one state
  and the words that decided it, and changed no settled statement.
- **C18.** Retired (the Council 2026-12-08, R216): the controller has no run-on-its-own mode. The ID is not reused.
- **C34.** Each statement a Write or a Reconcile added, revised, or removed was changed together with its record entry: an added one has an entry that opens with its source and the quote or evidence, a revised one, where the change is of state, meaning, or citation target, a paragraph holding the source, the evidence, and the reason, each settled one left with an entry of one paragraph, compacted through `compact`, a removed one has its entry removed and its ID dropped from each `from`, `sdd.serves`, and `sdd.decided-by` that cited it, and the Council's hand edits were recorded the same way.
- **C28.** Each conflict whose resolution would need a settled statement changed, returned by an Ask, a Write, or a Reconcile, was also written
  as a `Q<n>` under the Open questions of the spec the change is for, naming each statement in the conflict, and the
  conflicting statement itself was not written; a Write carrying the Council's answer removed that question.
- **C35.** Each statement, reference, and spec file a Write or a Reconcile changed was changed through a `rules.mjs` command, none by hand but the open questions; a refusal's reason was read and its input fixed, or the question returned to the Council, and no file was edited around it; and `check-spec` ran after the writes.
