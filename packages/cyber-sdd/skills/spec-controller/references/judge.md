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
2. The judge returns findings, not a verdict (parent R116): each names its label, the criterion or check, the file and
   line, and what would fix it; or none. It records the model it ran on.
3. When the harness has no second model, run the judge on the writer's model and say so in the model it records (parent
   Q215, recommended: run and record).
4. The judge always runs on a subagent, never in the session that wrote the spec (parent R278). When no subagent can be
   started, do not grade the spec yourself: record no judged pass, write no readiness row, and tell the Council the spec
   was not judged.
5. Give the judge what the program does, or the code, only when the change starts from code that is already built: it
   labels a program fault only when it knows what the program does.

## Rounds

<!-- ail depends: #run-the-judge, #as-the-judge, #moved-statements, write.md, ready.md#accepted-by-the-council -->

A spec is judged in rounds, which `node <this skill's folder>/scripts/rules.mjs` counts in the
`verdicts.md` beside the spec, so a later session goes on from there (`src/verdicts/rounds.spec.md`). Each command below
takes `--file <spec folder>/verdicts.md --spec <spec folder>`.

1. Before each round, run `rounds`. When it refuses, do what its `next` says first. Its `grade` is what the judge
   grades: `all` is everything the change touched; otherwise it is a command, and the judge grades only the text that
   command prints and any conflict that text causes. Give it `left` too, to say of each finding whether it is gone, and
   the lines of `moved`, when it prints them, to look for an outcome moved out by mistake. When `closing` is true, the
   round is a closing read (step 5).
2. The judge labels each finding ([As the judge](#as-the-judge)). Never change a label, nor what it says of data at
   risk; dispute one only as contested. By its label:

   | Label | What you do with it | Record it with |
   | --- | --- | --- |
   | case, no data at risk | it is to answer: [decide or ask](write.md#decide-or-ask) says who answers it, you or the Council | `--case` |
   | case, data at risk | the same, and it is the Council's unless its words or a settled statement give the answer; an `assumed` or `derived` statement, or the code, does not | `--data-case` |
   | program fault | it is to answer the same way, and the program is no source for the answer | `--fault` |
   | program fault against a settled statement | leave the statement, and return the finding for the build as a criterion that is not met | `--unmet` |
   | inside | take its statement out with `rules.mjs hold <statement>`, never `remove`, which loses it: `hold` keeps it for the code spec, whatever the other findings are ([Moved statements](#moved-statements)) | `--inside` |
   | wording | fix it | `--wording` |

   Write each one the Council must answer under Open questions first, with its two results and a recommendation, and
   begin its text with that question's ID, as `--data-case "Q5: <the finding>"`. Return it to the Council at once, and
   go on with the rest. Record the round with `record round --judge <its model>` and one flag for each finding, holding
   its check, its line, and what is wrong, a case with its two results; or `--none`. Report the judge's findings, or
   that it returned none; a pass is yours to state, never a grade you give as the judge's.

   Only what you have to answer fails the round. What waits for the Council fails none, and the spec is not ready while
   it waits. Do not stop for the answer: go on, and name each question in `waiting` again in every return, also when the
   review passed, with its two results and your recommendation, until the spec holds the answer.
3. In a Review of a spec you may edit, answer, move, and fix what step 2 says, then go on with the next round. A Ready
   call runs one round and fixes no statement: return the findings, which the caller sends to Write before it sends
   `Ready:` again. When the answer to a program fault is that the text stands, record it with `record round --stands
   <its number in left> --why "<the reason>"`: the finding needs no edit and no other round. Any other finding you hold
   to be wrong is contested: ask the Council, with your evidence, and when it rules that the text stands, add
   `--approved-by "<where it said so>"`.
4. When `rounds` prints `"rethinkDue":true`, after each second failed round while more may fail, rethink before any
   further fix. Write down in one sentence the assumption your fixes shared, test it with an observation that would come
   out differently if it were false, and change approach when it was wrong. `found` lists the findings so far. They
   differ from round to round, so the assumption is about the approach, such as that patching each finding will converge;
   the new approach may restructure or cut a section. Record it with `record round --assumption "<the sentence>" --showed
   "<what the test showed>"`. The script refuses the next round until then (parent R308).
5. No text becomes ready that no judge has read (parent R345). After you fix or answer what a round returned, though it
   passed, and after the last round that may fail, a **closing read** is due: a round by a judge that did not write the
   text, over only what changed and any conflict it causes. When it leaves nothing to answer, the review has passed:
   list its other findings in your return and leave them, since fixing one would call for another read. When it leaves
   you something to answer and more rounds may fail, it is a failed round like any other.
6. When `rounds` prints `"stop":true`, no more rounds may fail (`limit`, which the `specReviewRounds` setting sets): stop.
   Return, for the Council, in one message, everything in `left` that is to answer, also what you could answer yourself and what already waits,
   each with its two results and your recommendation, and what the rethinks found. Never accept it yourself, and take no
   approval given before the Council was told of this stop as its word (E162). By what it says:
   - **It answers them.** Write the answers, a finding it keeps open as a question `kept open by the Council's choice`,
     and run `record round --council "<where it said so>" --as answers`. The next round is a closing read of the
     answers. Record a case it returns under a kept question with that question's ID: the Council has answered it. A case it returns is yours to answer or the Council's, as step 2 says, and only the Council's stops the
     review again. After you answer yours, a judge checks only that the text says the answer and conflicts with nothing
     else, until it does.
   - **It asks for more rounds, or changes direction.** Run the same command with `--as more-rounds` or `--as direction`,
     which starts a new count over the whole change.
   - **It accepts the spec as it is.** Follow [Accepted by the Council](ready.md#accepted-by-the-council).

## Moved statements

<!-- ail depends: #rounds, controller.md#conflicts-with-a-settled-statement -->

A statement moves to the code spec by `node <this skill's folder>/scripts/rules.mjs hold <statement>`, never by `remove`
or by hand: it takes the statement out of the spec and keeps it in `for-code.md` beside it, whether or not the
feature has a code spec yet. You write no code spec. Name what is held in your return; `code-controller`'s Write puts it
in a code spec and then drops it (parent R336).

- A **settled** statement moves only with the Council's approval (parent R334). Ask, as an open question naming the
  statement and why no actor would notice it, and only on the Council's answer run `hold` with `--approved-by "<where it
  said so>"`.
- A Ready call edits no statement: it records the rethink, and returns each inside finding as `move <ID> to the code
  spec`, so the caller sends it to Write with the rest.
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
of [criteria](criteria.md), and by V7, V8, and V12 as `SKILL.md`'s Check lists them. Also report each statement
recorded `approved`, `decided`, or `accepted` that adds to the words its record entry quotes (`changes.md` beside the
spec): it adds when the Council could mean exactly what it said and still say no to the statement, such as a reach or a
case those words do not mention. A rewording into the project's vocabulary adds nothing and is not a finding. Report too
a settled statement whose record entry quotes no words of the Council to compare with, except an entry that holds only a
`Record before <date>:` line. A departure from a check that
the spec records as a decided statement naming that check ID is not a finding (parent R252). When the brief names the text that changed, grade only that text and any conflict it causes with the rest, and say of
each earlier finding it lists whether it is gone. When the brief lists moved statements, report as a finding each
one an actor would notice a different outcome of: it was moved out of the spec by mistake.

Give each finding one label, the first that fits (parent R343):

1. **case**: somebody can get two different results, from two builders who both follow the text, or from the text and the
   Council's words or a goal. Write the situation, both results, and whether one of them can lose or expose data; when
   unsure, say it can. These are cases too: a statement recorded as settled that says more than the Council's words; an
   actor or a use case the text leaves out; and clear text that can lose or expose data, or that adds behavior no goal
   needs, when neither the Council's words nor a settled statement says it. An `assumed` or `derived` statement that says
   it does not settle it.
2. **program fault**: the text is clear, and you were told, or given the code that shows, that the program does something
   else, which the change did not set out to change. Say whether the statement is settled.
3. **inside**: it is only about how the thing works inside, and no actor would notice a different outcome.
4. **wording**: anything else.

When you are unsure which one it is, it is a case. When the brief lists gaps the independent reader found, label each one
as a finding of yours. When the brief gives an answer of the Council or of the writer to check, check that the text says
that answer, and that it conflicts with nothing else.

Return the findings, each naming its label, the criterion or check, the file and line, and what would fix it; or say there are none. Name the model
you ran on. Return no verdict: whether the spec passes is the controller's to say.
