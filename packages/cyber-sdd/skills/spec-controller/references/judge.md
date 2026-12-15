# Judge: grade the spec cold

Read when a draft section is judged (Write step 2), when a spec is reviewed, and before a spec is recorded ready. The
spec judge grades the spec against the bar its writer built it against: the `sdd.oracle` lens and the spec's criteria,
C1 to C10 ([criteria](criteria.md)), plus the validate checks the script leaves to a reader, V7, V8, and V12 (parent
R247). The writer never grades its own draft.

## Run the judge

1. Start a subagent that did not write the spec, on a different model from the writer's when the harness has one
   (parent R249). Brief it: read [As the judge](#as-the-judge) in this file first, load `sdd.oracle` with the `reference` skill of `cyber-agentkit` (or
   read the default that `implement-workflow` ships as `sdd.oracle.default.md` when that cannot run) and use its Grade half, read [criteria](criteria.md), and grade the spec folder
   against C1 to C10 and V7, V8, and V12 as `SKILL.md`'s Validate lists them. Give it the spec folder and nothing of how or
   why the spec was written: it never sees the writer's reasoning, and it edits no file. A departure from a check that
   the spec records as a directed statement naming the check ID is not a finding (parent R252).
2. The judge returns findings, not a verdict (parent R116): each names the criterion or check, the line, and what would
   fix it; or none. It records the model it ran on.
3. When the harness has no second model, run the judge on the writer's model and say so in the model it records (parent
   Q215, recommended: run and record).
4. The judge always runs on a subagent, never in the session that wrote the spec (parent R278). When no subagent can be
   started, do not grade the spec yourself: record no judged pass, write no readiness row, and tell the Council the spec
   was not judged.

## As the judge

This section is for the subagent the steps above start; the rest of this file is the controller's. You are the cold
spec judge (E147): start no subagent, and skip the controller's steps. Grade the spec folder by the Grade half of
`sdd.oracle` and by C1 to C10, V7, V8, and V12, edit no file, and return the findings as step 2 says, each by its
criterion or check, or none. Return no verdict: whether the spec passes is the controller's to say.

## Use the findings

Fix each finding the spec and its sources settle, then have the judge grade again, as Review's iteration says. A finding
that needs a decision the Council has not made goes under Open questions with the options and a recommendation. The
spec is judged passing when a round returns no finding that counts.
