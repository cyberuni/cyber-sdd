<!-- ail 0.1 -->

# Carry a hand edit of the code into the spec

The Council is the person you work for. Bring the spec in line with the edit, keep what it does, and ask the Council
only what an agent may not decide.

## The spec

- The feature's spec is `.agents/spec/<feature>/README.md`. The project's is `.agents/spec/README.md`, with its goals,
  and the `architecture.md` beside it. A code spec is the `<name>.spec.md` beside a code file. Step 1 lists the ones
  to read.
- A statement is `- **R1** (<state>) <text>`, with an annotation on the next line that says what it is taken from:
  `  <!-- ail from: G1, UC1 -->`.
- **Settled** is `approved`, `decided`, or `accepted`: the Council decided it. Change nothing of one, its ID, sources,
  and record included, and give no statement one of these states, unless the Council's words say so.
- **The Council's words** say so when they name what is new, as "call it `start`, not `run`" does, or answer an open
  question. "Make the spec follow" is not the Council's yes to changing one. When the code does what they say, change
  the statement: `approved` when the Council saw the new wording, else `decided`. What is taken from it follows, and the
  tests. Each statement that follows keeps the state it has: the words settle only the one they are about. When the code
  does something else, ask, and quote them. When they want the edit undone, put the code back and leave the statement.
  When nobody needs a behavior, take out its line, its test, and the behavior. An answered question is taken out, by
  hand. When their words ask for a behavior that no statement gives, step 4 adds it as `decided`, or as `tentative` when
  they hedge ("I think"), with `--decided-by 'Council <today, YYYY-MM-DD>'` and the words in `--record`. Words that only
  say what was edited decide nothing.
- **Unsettled** is `tentative`, `derived`, `borrowed`, or `assumed`.

## Writing in the spec

Add or change a statement only with SDD's script, never by hand: it writes the line, its record, and the registry
together. `rules.mjs` below is `node <this skill's folder>/../spec-controller/scripts/rules.mjs`, run from the project's
folder. Keep the single quotes: a shell runs a backtick inside double ones. When it has written, skip what it says to do
next, except to `compact` the record of a settled statement: one paragraph, with the Council's words to the letter.

```sh
# add one
rules.mjs create <spec file> --section Criteria --prefix R --state derived --text '<text>' --from <source> --from <source> --record '<where in the code, the commit, and the words of the goal or use case that ask for it, or: nobody asks for it>'
# add one to a code spec, with its line in the graph
rules.mjs create <spec file> --section 'Decision graph' --prefix E --edge '  <node> -->|{id}: <when>| <new node>[<what happens>]' --state derived --text '<text>' --from <source> --record '<where, and the commit>'
# change one; add --state <state> when that changes, --add-from <goal> when step 3 names one
rules.mjs update <spec file>#<ID> --text '<text>' --record '<what changed it, and the commit>'
# change a settled one: only on words you can quote; add --state decided, or approved, when that changes
rules.mjs update <spec file>#<ID> --text '<text>' --add-decided-by 'Council <today, YYYY-MM-DD>' --record '<the words, quoted>'
```

A source is the ID of a goal or a use case, or the name that the front matter gives the code, as `archive-code` in
`ail.imports.archive-code`. An ID of another spec has that spec's name first: `project-spec#G5`, never `G5`. Never name
a source that is not one. Give `--still-true` only when you have read what the script prints, and it is so.

Work through the steps. An earlier session may have done some. Before you report, go through them once more against the
files, and find there each statement and question you name.

## Steps

1. **Find the edit.** Run `node <this skill's folder>/scripts/rules.mjs edits <feature>`, with `--file <path>` for a
   file the Council names that it does not list, such as a test, and do what its `next` says.
   Commit the files of the edit alone, as they are, before anything else. A test that the edit changed is one of them,
   also when it fails now: when its statement waits, so does the test. The edit is all that the commits under `edits` do and the spec
   does not say, not only what the Council named. Read every file under `compare` in full.

   When it makes the code crash, or breaks the build or a check that is not a test, say so and stop. A test that it
   breaks and no statement explains follows the edit; say so in the report.
2. **Say what it does to each statement** of the files under `compare`: the code still
   does the *same*, it *contradicts* the statement, or the statement is *untouched*. Then say which new behavior no
   statement gives. A statement about how the code is built counts too, and so does a non-goal: the code contradicts it
   when it now does the very thing it names, not something near it. How the code happens to do it is not a new behavior.
3. **For each statement it contradicts:**
   - Settled, or a purpose or a goal in any state: it waits for the Council (step 7). Until the answer, write nothing
     about what the edit put in its place, and mend nothing in it: the statement, its test, and that code stay to the
     letter. When one change contradicts several statements, ask one question, about the highest: project, then goal,
     use case, criterion, and code spec. The others wait.
   - Tentative: the same, unless a goal or a use case supports the new behavior and not the old. Then say what the code
     does now, and name that goal as a source.
   - Taken from a statement that waits, or naming it: it waits too.
   - Any other: first read in full each settled statement it rests on: what it is taken from, and what that is taken
     from, in whatever spec. When the code no longer does what one of them says, that one is contradicted, and this one
     and all between wait with it. Else say what the code does now, with the state `derived`. Check the source of a
     `borrowed` one first, and say in `--record` what it holds.
4. **For each new behavior,** add one `derived` statement, to the feature's spec or, when only the code around it sees
   the behavior, to the code spec: what a caller sees, in one sentence, in the goal's words when it has one. Its
   sources are the code, the goal, and the use case in which it is seen. To be seen in one is not to be asked for: when
   no goal or use case has words that ask for it, add it, and ask who needs it (step 7). Add none when a criterion says
   it already, or for what waits.
5. **A test holds each statement you wrote or changed.** Its title starts with the ID, as in `R4: …`, or for a line of
   `archive.spec.md` as in `archive E7: …`, and it fails when the behavior is taken out. Write tests, fixes, and skill
   files as the references say that `<this skill's folder>/../code-controller/references/builders.md` names for them.
   The project's tests pass, except one that holds a statement that waits.
6. **One look by another agent.** Always start one subagent. Give it the edit, the files under `compare` to read
   in full, and each settled statement elsewhere that theirs rest on. Ask: because of the edit, is a statement false
   about the code, one about how it is built too, or against another statement? Is something in the edited code wrong
   or needlessly hand-made, and is the agent sure? Tell it which statements and which code wait for the Council: it leaves those out.
   Anything else is a remark: change nothing for it.
   - Only when the harness refuses to start one, go on without, and quote the refusal in the report.
   - A settled statement that it calls broken waits (step 3), whatever you think: take out again what you wrote about
     it, a new line with `rules.mjs remove <spec file>#<ID> --successor none`.
   - Fix what is false and what it is sure of, once, keeping what the edit does, and never in code that waits.
   - Ask an agent of each finding you fixed only whether it is gone. Undo a fix that did not help. A
     statement that is still false becomes a question.
7. **A question** is a line under Open questions of the feature's spec, in place of `None.`: `- Q1: (edit <commit>) <the
   statement's ID, what it says, what the code now does, and the choice>. Recommend: <one of them, and why>. Unsure:
   <what speaks against it>.` The commit is the one of the edit it is about: by it, a later session knows the answer for
   one to a hand edit. Ask only about a statement that waits, or who needs a behavior. Before asking, where a build could answer
   or sharpen the question, build along as `<this skill's folder>/../sdd/references/build-along.md` says. Recommend from the goals, and
   quote a reason somebody wrote down. A question asked before keeps its number. A question stops nothing else: do steps
   5, 6, and 8 with it open, also when no statement changed.
8. **Check and commit.** After the last change, run `rules.mjs check` on each spec you changed, by its folder, or by its
   file for a code spec, and `rules.mjs check-spec`. Mend what they say you broke, until `differences` is empty too.
   Then run `node <this skill's folder>/scripts/rules.mjs edits <feature> --compared`, which marks how far the code was
   compared, or says what a question lacks, and commit, by name, the files you changed, `registry.json` and `changes.md`
   too.

## Now and then

- **The feature has a `realization.md`:** list a new ID of its spec there, last, under `## Untraced`, as `- R4`.
- **The front matter does not name the other spec:** `rules.mjs entry add <spec file> imports <its path> --key <name>`.
- **No use case shows the behavior:** name none, and say in the report that `check` fails on that line.
- **By hand:** a question, and the list above.
- **A line of a code spec changed:** the result shows its line in the graph under `edge`. When that line is now false,
  give the true one with `rules.mjs update <spec file>#<ID> --edge '<node> -->|{id}: <when>| <node>'`.
- **A code file moved:** its code spec moves with `rules.mjs move <from> <to>`, not with git. In each spec that names
  the file, `rules.mjs entry add` the new path under a new name, give each statement that cites the old name, a settled
  one too, the new one with `rules.mjs update <spec file>#<ID> --add-from <new name> --remove-from <old name>`, then
  `rules.mjs entry remove <spec file> <old name>`.
- **`otherFeatures` names a feature:** the edit in hand, the commits under `edit`, also changes its code. Do steps 2
  to 7 for that feature with that edit alone, against the files under its `compare`, and commit it apart. Take up no
  older commit of it, and write no mark for it: they come up when that feature is edited. When the Council put it out
  of this session, change no file of it: file an issue in the project's tracker with what the edit does to it, naming
  each statement as `export#R1`, and give its link in the report.
- **A line has no entry in `changes.md`:** `rules.mjs update <spec file>#<ID> --record '<where it comes from>'`.
- **A code spec has no graph:** add the line to the feature's spec, and say so.

## The report

A few lines: what the edit does, with every commit that `edits` listed, each statement you wrote or changed with its ID
and text, what the look found, what you fixed in the code, and the remarks. Name each `tentative` and `assumed` statement about
the edited code, and what it rests on. Name apart each behavior that an older commit brought and no statement gave, with
that commit, and strongly suggest that the Council settle it or correct it: until then the decision is recorded nowhere.
Name each other feature that was looked at for this edit alone. Say that no verdict was written. With a question open that the Council did not
choose to keep open, or no agent to look, say that the edit is not complete, and why. For each question: the ID, what
the statement says, what the code does, the commit of the edit, and your recommendation. With no question, ask nothing,
and offer nothing more.

## Done when

- **C1.** Every settled statement, purpose, and goal is as it was, or as the Council's words say. Each new behavior has
  one true statement and a test that fails without it, unless it waits.
- **C2.** Another agent has looked, or the report quotes the refusal. The two checks of step 8 pass, and the work is
  committed, with the mark of how far the code was compared.
