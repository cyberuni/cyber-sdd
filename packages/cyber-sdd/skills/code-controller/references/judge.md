<!-- ail 0.1; depends: #run-the-judge, #as-the-judge, builders.md, ref:cyber-sdd.architect -->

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
   code specs, the `## Non-goals` section of each spec the call references (code-controller.spec.md E162), and the
   change's base, when there is a change to compare. Give it no
   account of how or why the change was made: it never sees the Write's reasoning, and it edits no file (E123). Ask it to name the model it runs on, and compare that with the producer's; when nothing says
   which model produced the piece, compare it with your own.
2. When no second model is available, run the judge on the producer's model and record that (E126).
3. The judge returns, for each piece, its findings, each with the check or rule it comes from, the file, and the line;
   or none. A departure the piece's code spec accepts as a decided statement naming that check ID is not a finding
   (E127).
4. The judge always runs on a subagent, never in the session that built the piece (parent R278, E134). When no
   subagent can be started, do not grade the pieces yourself, and report no finding on one, not even one you expect a judge to make: record no judge row, name each piece to `rules.mjs gate` with
   `--unjudged`, which makes it `unevaluated`, and tell the Council the piece was not judged. In Reconcile's review, tell the Council the changed
   code was not judged.

## Decide and record

1. A piece with a finding is `strained`, and a piece with none `holds` (E124), but for a skill the change's base holds
   (code-controller.spec.md E164): write the judge's findings now and its findings on the base to two JSON files outside
   the project, each a list of `{"check": "<ID>", "file": "<path in the repository>", "subject": "<what it names>"}`, with
   `subject` only where the finding names something, worded the same in both. Then run `node <this skill's
   folder>/scripts/rules.mjs split-findings --now <file> --base <file>`, or `--base none` with no change to compare, and
   take its `verdict` and `reason` for the row. A `known-failing` piece passes the gate: report its findings apart from
   the change's own. Record one row per piece, keyed by the
   piece's code spec file, in the verdict record beside it (E129): `node <this skill's folder>/scripts/rules.mjs
   record code --file <name>.verdicts.md --criterion <the spec file> --case "judge: <piece>" --verdict
   holds|strained|known-failing --judge <the judge's model, noting same-model when no second model ran> --input <the spec file>
   --input <the piece's files> [--reason "<the findings>"]`.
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
to check the skill; do not run that package's CLI or scripts yourself. When you are given the change's base and it holds
the skill, check the skill as it stands there too: copy the whole repository at the base into a temporary folder outside the
project, as `git -C <repository root> archive <base> | tar -x -C <folder>`, so that a link out of the skill's folder
reads as it did then, run the same check on the skill in that copy, return those
findings apart, named by their path in the repository, and remove the copy. Grade each piece you are given by the Grade half of its builder reference and of
`cyber-sdd.architect`, and read the piece's code spec as part of that bar: a departure the code spec accepts as a
decided statement naming the check ID, such as `SHP-3: <reason>`, is not a finding (E127).
Grade it by the non-goals you are given too (E162): a non-goal that states what the piece does or must not do is a rule
of the piece, and a piece that breaks it or leaves it out is a finding that names the non-goal's ID. One that only says
what the spec does not cover states no rule. Return, for each piece,
its findings, each naming the check or rule it comes from, the file, and the line; or say the piece has none. Return no
verdict: the controller decides `holds` or `strained`. End with the model you run on, by the name your own instructions
give it.
