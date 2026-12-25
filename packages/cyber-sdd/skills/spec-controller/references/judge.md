<!-- ail 1.0; depends: #run-the-judge, #rounds, #as-the-judge, ready.md#accepted-by-the-council, ../SKILL.md#validate, criteria.md, ref:sdd.oracle -->

# Judge: grade the spec cold

Read when a spec is reviewed, and by a Ready call. A Write starts no judge. The
spec judge grades the spec against the bar its writer built it against: the `sdd.oracle` lens and the spec's criteria,
C1 to C10 ([criteria](criteria.md)), plus the validate checks the script leaves to a reader, V7, V8, and V12 (parent
R247). The writer never grades its own draft.

## Run the judge

<!-- ail depends: #as-the-judge, criteria.md -->

1. Start a subagent that did not write the spec, on a different model from the writer's when the harness has one
   (parent R249). Brief it: read [As the judge](#as-the-judge) in this file first, load `sdd.oracle` as that section says and
   use its Grade half, read [criteria](criteria.md), and grade the spec folder
   against C1 to C10 and V7, V8, and V12 as `SKILL.md`'s Validate lists them. Give it the spec folder and nothing of how or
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

<!-- ail depends: #run-the-judge, ready.md#accepted-by-the-council -->

A spec is judged in rounds, which `node <this skill's folder>/scripts/rules.mjs` counts in the
`verdicts.md` beside the spec, so a later session goes on from there (`src/verdicts/rounds.spec.md`). Each command below
takes `--file <project spec folder>/verdicts.md --spec <project spec folder>`.

1. Before each round, run `rounds`. When it refuses, do what its `next` says first. Its `grade` is what the judge
   grades: `all` is everything the change touched; otherwise it is a command, and the judge grades only the text that
   command prints and any conflict that text causes. Give it `left` too, to say of each finding whether it is gone.
2. Put a finding that needs a decision the Council has not made under Open questions, with the options and a
   recommendation. Every other finding counts until a later round no longer returns it. Record the ones that count with
   `record round --judge <its model>` and a `--finding "<check, line, and what is wrong>"` for each, or `--none`. The
   spec is judged passing when a round leaves none. Report the judge's findings, or that it returned none; a pass is
   yours to state, never a grade you give as the judge's.
3. In a Review of a spec you may edit, fix every finding you recorded, then start the next round. A Ready call runs one
   round and fixes nothing: return the findings, which the caller sends to Write before it sends `Ready:` again.
4. After two rounds with findings, rethink before the third: write down in one sentence the assumption your fixes shared,
   test it with an observation that would come out differently if it were false, and change approach when it was wrong.
   Findings differ from round to round, so the assumption is about the approach, such as that patching each finding will
   converge; the new approach may restructure or cut a section. Record it with `record round --assumption "<the sentence>" --showed
   "<what the test showed>"`. The script refuses the third round until then (parent R308).
5. When `rounds` prints `"stop":true`, four rounds left findings: stop. Return, for the Council, the findings in `left`,
   what the rethink found, and its three choices: accept the spec as is, keep going, or change direction (parent R309).
   Never accept it yourself, and take no approval given before the Council was told of this stop as its choice (E162). When it says to keep going or to change direction, run `record round --council "<where it
   said so>"`, which starts a new count of four; when it accepts, follow
   [Accepted by the Council](ready.md#accepted-by-the-council).

## As the judge

<!-- ail depends: #run-the-judge, criteria.md -->

This section is for the cold spec judge (E147), the subagent that [Run the judge](#run-the-judge) starts. The rest of this file is the
controller's: its numbered steps are the controller's, not yours.

Start no subagent and edit no file. First load `sdd.oracle` by name with the `reference` skill of `cyber-agentkit`,
giving this skill's folder, the one whose `references/` holds this file, as the caller's folder. When that cannot run,
or reports the name missing, read `sdd.oracle.default.md` in this skill's `references/` instead, and say which you used.
Grade the spec folder you are given by the Grade half of `sdd.oracle`, by C1 to C10
of [criteria](criteria.md), and by V7, V8, and V12 as `SKILL.md`'s Validate lists them. Also report each statement
recorded `approved`, `decided`, or `accepted` that adds to the words its record entry quotes (`changes.md` beside the
spec): it adds when the Council could mean exactly what it said and still say no to the statement, such as a reach or a
case those words do not mention. A rewording into the project's vocabulary adds nothing and is not a finding. Report too
a settled statement whose record entry quotes no words of the Council to compare with, except an entry that holds only a
`Record before <date>:` line. A departure from a check that
the spec records as a decided statement naming that check ID is not a finding (parent R252). When the brief names the text that changed, grade only that text and any conflict it causes with the rest, and say of
each earlier finding it lists whether it is gone. Return the findings,
each naming the criterion or check, the file and line, and what would fix it; or say there are none. Name the model
you ran on. Return no verdict: whether the spec passes is the controller's to say.
