<!-- ail 1.0; depends: #run-the-judge, #as-the-judge, builders.md, ref:cyber-sdd.architect -->

# Judge: grade each changed piece cold

Read when the gate runs its judge step, or when Reconcile reviews the changed code's structure (they are one judge,
code-controller.spec.md E125). The judge grades each piece the change changed against the bar its producer built it
against: the piece's builder reference and `cyber-sdd.architect` (parent R246).

## Run the judge

<!-- ail depends: #as-the-judge, builders.md -->

1. Start a subagent that did not write the piece, on a different model from the producer's when the harness has one
   (E126). Say in the brief: read [As the judge](#as-the-judge) in this file first, load the piece's builder reference (`cyber-sdd.builder.<set>[.<variant>]`,
   [builders](builders.md)) and `cyber-sdd.architect` with the `reference` skill of `cyber-agentkit`, or read
   each default when that cannot run, and use each one's Grade half. Give it the changed pieces' files and their
   code specs. Give it no account of how or why the change was made, except, when the code was changed outside SDD, that it is a
   hand edit (parent R246): it never sees the Write's reasoning, and it
   edits no file (E123). Ask it to name the model it runs on, and compare that with the producer's; when nothing says
   which model produced the piece, compare it with your own.
2. When no second model is available, run the judge on the producer's model and record that (E126).
3. The judge returns, for each piece, its findings, each with the check or rule it comes from, the file, and the line;
   or none. A departure the piece's code spec accepts as a decided statement naming that check ID is not a finding
   (E127).
4. The judge always runs on a subagent, never in the session that built the piece (parent R278, E134). When no
   subagent can be started, do not grade the pieces yourself, and report no finding on one, not even one you expect a judge to make: record no judge row, name each piece to
   `gate --file <name>.verdicts.md` with `--unjudged <piece>`, which makes it `unevaluated`, and tell the Council the piece was not judged. In Reconcile's review, tell the Council the changed
   code was not judged.

## Decide and record

1. A piece with a finding is `strained`, and a piece with none `holds` (E124). Record one row per piece, keyed by the
   piece's code spec file, in the verdict record beside it (E129): `node <this skill's folder>/scripts/rules.mjs
   record code --file <name>.verdicts.md --criterion <the spec file> --case "judge: <piece>" --verdict
   holds|strained --judge <the judge's model, noting same-model when no second model ran> --input <the spec file>
   --input <the piece's files> [--reason "<the findings>"]`. At the gate of a hand edit, give each finding with its mark
   instead, as `--finding "<mark>: <what is wrong>"`, once for each, and no `--reason`.
2. The gate command reads each piece's verdict from its row, with the criteria's (E130).
3. Council-accepted departures are never written here: the Council directs them into the piece's code spec as
   `<check ID>: <reason>` (E127). Mark none yourself.

## Remediate a finding

When the workflow sends a judge finding back, as the producer: substantiate the finding, or mark it `contested` with
the evidence; name the rule behind it and sweep the other instances of that rule in the piece; re-derive the fix from
the rule, not the instance; and stop when a round regresses what held before (E128). Return the round to the workflow
for grading again. The workflow counts rounds, and after four failed rounds on one finding the Council gets it.

## As the judge

<!-- ail depends: #run-the-judge -->

This section is for the cold judge (E135), the subagent that [Run the judge](#run-the-judge) starts. The rest of this file is the
controller's: its numbered steps are the controller's, not yours.

Start no subagent and edit no file. When a Grade half says to run `skill check`, ask the `skill` skill of `cyber-agentkit`
to check the skill; do not run that package's CLI or scripts yourself. Grade each piece you are given by the Grade half of its builder reference and of
`cyber-sdd.architect`, and read the piece's code spec as part of that bar: a departure the code spec accepts as a
decided statement naming the check ID, such as `SHP-3: <reason>`, is not a finding (E127). When your brief says the
change is a hand edit, the bar on how far a change may reach does not apply: report no finding that the change
touched, renamed, or restructured more than the criteria needed (parent R246). Open each finding on a hand edit with one
mark, as `sure: ...`, since the workflow fixes only what you are sure of and reports the rest (parent R231):

- `sure`: the edit brought it, in whichever file, you are sure it is wrong, and one fix is plainly right.
- `unsure`: it may be wrong, or whether it is depends on what you cannot see, such as which versions a project supports.
- `choice`: it is wrong, and more than one fix is reasonable, or the fix changes what someone relies on. End it with
  `Recommend: <which, and why>`.
- `older`: it was there before the edit.
- `rejected`: only when your brief names a fix to judge: what that fix got wrong, or a finding it was for that still
  stands. Give a finding that has nothing to do with the fix its own mark.

Return, for each piece,
its findings, each naming the check or rule it comes from, the file, and the line; or say the piece has none. Return no
verdict: the controller decides `holds` or `strained`. End with the model you run on, by the name your own instructions
give it.
