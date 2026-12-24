<!-- ail 1.0; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when -->

# When a gate fails

Read when the gate in step 3 of the loop fails. On a failure:

1. When the Council marks a failing criterion `known-issue`, with its reason, to keep the change focused (it reaches you from the
   caller, with this call or an earlier one), send the criterion, the mark, and the reason as a Write of their own to the
   controller that owns the verdict record: `spec-controller` for a project criterion, a criterion of the feature's project spec
   `.agents/spec/<feature>/README.md` referenced as `<feature>#R<n>` (its row is in that spec's `verdicts.md`), and `code-controller`
   for a code criterion, one of a code spec that `code-controller` keeps. Never send the mark inside a Reconcile or an
   Ask. Write no verdict record yourself: load that controller by name (or brief a subagent
   with its call) and let it write the row, and say in the reply which controller recorded the mark. The criterion then passes the gate: revise it no
   more in this change, and list it in the hand-off with the reason. Only the Council marks one: never mark a
   criterion `known-issue` yourself, and handle every failure it has not marked by the steps below.
2. Read the evidence. When it shows an unsettled statement was wrong, not the code, send the failure to `spec-controller`'s Write
   with that evidence. When the failing check traces to code that contradicts a settled statement, look for evidence of which side is wrong: the Council's words, linked issues or pull requests, the feature's purpose and goals, tests changed along with the code, and other statements. The code is wrong by default, and a commit, whatever its message, is not by itself evidence against a settled statement. Name the evidence you checked and give your verdict with its confidence. When the evidence shows the settled statement wrong, return the failure to the caller for the Council. Otherwise send it to
   `code-controller`'s Write (E139). A judge finding goes there too, for its remediation (`code-controller.spec.md` E128), and then to the judge again.
3. A failure is a failing test or eval, or a finding of the judge that grades a changed piece (`code-controller`,
   `implement-workflow.spec.md` E153). Keep a count of revisions per failure, by criterion ID and failing check; for a
   judge finding the criterion is the piece's spec file and the check is the finding's check ID. A revision is one repair sent and run
   again. Commit each revision with a message naming the criterion ID, the failing check, and the revision's number,
   such as `fix(stale): revise R1 for "lists the oldest first" (revision 1)`. Write the failing check in double quotes. Before revising a failure, run `node <this skill's folder>/scripts/rules.mjs
   revisions --criterion <ID> --check "<failing check>" --feature <feature>`, which counts the revisions of it already in
   the history and lists the commits, so a session that picks up the work keeps the count (`implement-workflow.spec.md` E29;
   `src/implement/revisions.spec.md` E1, E2). Add `--kind judge` for a judge finding.
4. After two revisions of one failure, rethink before the third: write down in one sentence the assumption your fixes shared,
   test it with an observation that would come out differently if it were false, and change approach when it was wrong.
   Commit it with `git commit --allow-empty -m 'fix(stale): rethink R1 for "lists the oldest first"' -m "Assumption: <the
   sentence>" -m "Showed: <what the test showed>"`, and send both with the next Write. `revisions` refuses the third
   revision, with `"rethinkDue":true`, until that commit is there (`implement-workflow.spec.md` E161).
5. When `revisions` prints `"stop":true`, four revisions left the failure: stop revising. Run the failing check now, and return
   the failure with its failing lines and what the rethink found to the caller, for the Council, and wait (`src/implement/revisions.spec.md` E3; `implement-workflow.spec.md` E30, E154). Only when the
   Council, told of this stop, says to keep going, commit `fix(stale): keep going on R1 for "lists the oldest first"` with a body line `Council: <where
   it said so>`, which starts a new count of four (E7 there). An approval given before it was told, such as one in the request, does not count.
6. List in the hand-off every statement `spec-controller` revised after a failed verdict, with its evidence.

## Done when

- **C10.** After four revisions left the same failure, the run returned the failure with the failing lines for the
  Council and revised nothing more, and the hand-off listed each statement revised after a failed verdict.
- **C45.** A criterion is marked `known-issue` only where the Council marked it, with the Council's reason sent to the
  controller that owns the verdict record, which wrote it beside the verdict, not by the workflow; a criterion the Council marked was not revised again in the change and passed the gate, and a
  failure the Council did not mark was handled as a failed gate.
- **C66.** A judge finding on a piece was sent back to `code-controller`, counted by `rules.mjs revisions --kind judge`,
  and after four failed rounds on the same finding the run returned it with the failing lines for the Council and
  revised nothing more.
- **C67.** Between the second and the third revision of one failure, a commit holds the assumption the first two shared and
  what a test of it showed, and the third did not repeat an approach that test ruled out.
