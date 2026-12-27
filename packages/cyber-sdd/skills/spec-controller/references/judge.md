<!-- ail 1.0; depends: #run-the-judge, #rounds, #as-the-judge, ready.md#accepted-by-the-council, ../SKILL.md#check, criteria.md, ref:cyber-sdd.oracle -->

# Judge: grade the spec cold

Read when a spec is reviewed, and by a Ready call. A Write starts no judge. The
spec judge grades the spec against the bar its writer built it against: the `cyber-sdd.oracle` lens and the spec's criteria,
C1 to C10 ([criteria](criteria.md)), plus the structural checks the script leaves to a reader, V7, V8, and V12 (parent
R247). The writer never grades its own draft.

## Run the judge

<!-- ail depends: #as-the-judge, criteria.md -->

1. Start a subagent that did not write the spec, on a different model from the writer's when the harness has one
   (parent R249). Brief it: read [As the judge](#as-the-judge) in this file first, load `cyber-sdd.oracle` as that section says and
   use its Grade half, read [criteria](criteria.md), and grade the spec folder
   against C1 to C10 and V7, V8, and V12 as `SKILL.md`'s Check lists them. Give it the spec folder and nothing of how or
   why the spec was written: it never sees the writer's reasoning, and it edits no file. A departure from a check that
   the spec records as a decided statement naming the check ID is not a finding (parent R252).
2. The judge returns findings, not a verdict (parent R116): each names the criterion or check, the file and line, and
   what would fix it; or none. It records the model it ran on.
3. When the harness has no second model, run the judge on the writer's model and say so in the model it records (parent
   Q215, recommended: run and record).
4. The judge always runs on a subagent, never in the session that wrote the spec (parent R278). When no subagent can be
   started, do not grade the spec yourself: record no judged pass, write no readiness row, and tell the Council the spec
   was not judged.

## Rounds

<!-- ail depends: #run-the-judge, #moved-statements, write.md, ready.md#accepted-by-the-council -->

A spec is judged in rounds, which `node <this skill's folder>/scripts/rules.mjs` counts in the
`verdicts.md` beside the spec, so a later session goes on from there (`src/verdicts/rounds.spec.md`). Each command below
takes `--file <spec folder>/verdicts.md --spec <spec folder>`.

1. Before each round, run `rounds`. When it refuses, do what its `next` says first. Its `grade` is what the judge
   grades: `all` is everything the change touched; otherwise it is a command, and the judge grades only the text that
   command prints and any conflict that text causes. Give it `left` too, to say of each finding whether it is gone, and
   the lines of `moved`, when it prints them, to look for an outcome moved out by mistake.
   When it prints `brief`, put that line in the judge's brief, in every round.
2. Put a finding that needs a decision the Council has not made under Open questions, with the options and a
   recommendation. Every other finding counts until a later round no longer returns it. Record the ones that count with
   `record round --judge <its model>` and a `--finding "<ID>: <check, line, and what is wrong>"` for each, or `--none`. The
   `<ID>` is the one statement the finding is on, and a conflict gives both, as `R1 conflicts with N2: ...`. When the spec
   holds a change, record every finding, on whatever text: the script counts the ones that hold the change and prints the
   rest as `reported`, for your return (parent K14). Add `--changed <IDs>` when the change is committed already. After the
   rethink, give each as `--outcome` or `--mechanics` instead, by the placement test of step 4. Give each one the judge
   marked `older` as `--older "<ID>: <what is missing>"`, in every round: it holds nothing. The
   spec is judged passing when a round leaves none. Report the judge's findings, or that it returned none; a pass is
   yours to state, never a grade you give as the judge's.
3. In a Review of a spec you may edit, fix every finding you recorded, then start the next round. A Ready call runs one
   round and fixes no statement: return the findings, which the caller sends to Write before it sends `Ready:` again.
4. After two rounds with findings, rethink before any further fix. First sort each finding in `toSort` by the placement
   test ([write](write.md), Spec versus code spec): `outcome` when the actor would notice a different one,
   `mechanics` when it is only how the thing works inside. When most are mechanics, the statements they are about
   [move to the code spec](#moved-statements);
   when they are not, the sort moves no statement, and each finding is fixed in the spec. Then write down in one sentence the assumption your fixes shared, test it
   with an observation that would come out differently if it were false, and change approach when it was wrong. Findings
   differ from round to round, so the assumption is about the approach, such as that patching each finding will converge;
   the new approach may restructure or cut a section. Record it with `record round --assumption "<the sentence>" --showed
   "<what the test showed>" --sort "<outcome|mechanics>,..."`, one label for each finding in the order of `toSort`. The
   script refuses the third round until then (parent R308, R337).
5. When `rounds` prints `"stop":true`, four rounds left findings: stop. Return, for the Council, the findings in `left`,
   each with its label, what the rethink found, and its three choices: accept the spec as is, keep going, or change
   direction (parent R309). Never accept it yourself, and take no approval given before the Council was told of this stop
   as its choice (E162). When it says to keep going or to change direction, run `record round --council "<where it said
   so>"`, which starts a new count of four; when it accepts, follow [Accepted by the Council](ready.md#accepted-by-the-council).

## Moved statements

<!-- ail depends: #rounds, controller.md#conflicts-with-a-settled-statement -->

A statement moves to the code spec by `node <this skill's folder>/scripts/rules.mjs hold <statement>`, never by `remove`
or by hand: it takes the statement out of the spec and keeps it in `for-code.md` beside it, whether or not the
feature has a code spec yet. You write no code spec. Name what is held in your return; `code-controller`'s Write puts it
in a code spec and then drops it (parent R336).

- A **settled** statement moves only with the Council's approval (parent R334). Ask, as an open question naming the
  statement and why no actor would notice it, and only on the Council's answer run `hold` with `--approved-by "<where it
  said so>"`.
- A Ready call edits no statement: it records the rethink, and returns each statement to move as one more finding,
  `move <ID> to the code spec`, so the caller sends it to Write with the rest.
- When `hold` refuses a statement that is still cited, repair each citing statement through `update`, then hold it
  again. A test that names it is `code-controller`'s: return it, and leave the statement in the spec.
- When a judge reports a moved statement as an outcome, create it again in the spec, then drop the held line with
  `release <spec folder>#<ID> --to <the new statement>`.

## As the judge

<!-- ail depends: #run-the-judge, criteria.md -->

This section is for the cold spec judge (E147), the subagent that [Run the judge](#run-the-judge) starts. The rest of this file is the
controller's: its numbered steps are the controller's, not yours.

Start no subagent and edit no file. First load `cyber-sdd.oracle` by name with the `reference` skill of `cyber-agentkit`,
giving this skill's folder, the one whose `references/` holds this file, as the caller's folder. When that cannot run,
or reports the name missing, read `cyber-sdd.oracle.default.md` in this skill's `references/` instead, and say which you used.
Grade the spec folder you are given by the Grade half of `cyber-sdd.oracle`, by C1 to C10
of [criteria](criteria.md), and by V7, V8, and V12 as `SKILL.md`'s Check lists them. Apply each
rule below while you grade, before you write a finding or an open question:

- A settled statement, approved, decided, or accepted, that names a value its record entry quotes from the Council's own words, such as a prefix they
  asked for, is no V7 finding.
- When the brief names the changed statements, a value that another statement of the spec, or a changed one before the
  change, already names, such as a prefix, is no V7 finding on a changed statement, and a changed statement that uses it
  is no C7 finding for that: the change did not bring the value.
- When the brief names the changed statements, a finding or an open question on any other statement, such as a question
  on a goal that stood before the change, is no finding unless it conflicts with a named one: list it apart under
  `Reported, not holding`, and write no open question for it.
- When the brief names the changed statements, a conflict a changed one has only because it uses what an older statement
  of the spec says, such as its prefix, is the older one's: open it with the two older statements, as `R2 conflicts with
  K3: ...`, list it apart under `Reported, not holding`, and write no open question for it.
- When the brief names changed statements, compare each finding with the text before the change. One that text had too is
  older: a case no statement ever covered, such as an empty list, or a restatement that was there already. List it apart
  under `Reported, not holding`, marked `older`, even when it is on a changed statement or a use case the change
  touched. A gap the change itself opened, by words it brought or took away, is not older.
- When the brief names changed statements, a use case that does not state the outcome of a criterion citing it is a finding
  on that field, `UC1 Success: ...`, and none on the criterion.
- When the brief names changed statements, the wording of an entry in the record file (`changes.md`) is a finding on the
  entry, `record R1: ...`, and none on the statement: it holds nothing unless the statement is settled.
- A term a statement takes from a settled statement, such as "character codes", has the same readings there. The
  second-reading rule below covers it: write no open question for it.

A
second reading a statement has only because a settled statement it serves has it is a finding on that settled
statement: report it as one, write no open question for it, have nothing reworded, and pick no reading. A statement
that uses the settled statement's own words as they are is right to. Also report each statement
recorded `approved`, `decided`, or `accepted` that adds to the words its record entry quotes (`changes.md` beside the
spec): it adds when the Council could mean exactly what it said and still say no to the statement, such as a reach or a
case those words do not mention. A rewording into the project's vocabulary adds nothing and is not a finding. Report too
a settled statement whose record entry quotes no words of the Council to compare with, except an entry that holds only a
`Record before <date>:` line. A departure from a check that
the spec records as a decided statement naming that check ID is not a finding (parent R252). When the brief names the text that changed, grade only that text and any conflict it causes with the rest, and say of
each earlier finding it lists whether it is gone. When the brief lists moved statements, report as a finding each
one an actor would notice a different outcome of: it was moved out of the spec by mistake. Return the findings,
each opening with the one statement, use case, or section it is on, as `R1: ...`, or with both sides of a conflict, as `R1 conflicts with N2: ...`, then naming the criterion or check, the file and line, and what would fix it; or say there are none. Name the model
you ran on. Return no verdict: whether the spec passes is the controller's to say.
