<!-- ail 1.0; depends: ../SKILL.md#done-when, judge.md, reader.md -->

# Readiness

<!-- ail depends: #readiness, judge.md, reader.md -->

Spec readiness is the check a spec passes before any workflow builds code from it (parent K14, R238). It is not
the gate: a gate is decided from verdicts after `implement-workflow` has run. Readiness is decided by script, never by your
judgment of the spec. A spec is ready when, for the statements the change added or reworded, every check `check --ready` runs
passes, the independent reader's run is recorded where one is called for, the spec judge's pass is recorded (parent K14, R247), no open question is left, and no conflict with a settled statement waits on the Council, since each such
conflict (one that needs a settled statement changed) is held as an open question (`controller.md`). An open question the Council chose to keep open
carries `kept open` in the parenthetical after its ID, as in `Q65: (kept open by the Council's choice, ...)`, and does
not count; nor does one that only asks to confirm an assumed statement, ending with `It is assumed.`

The statements graded are the ones `Changed: <IDs>` names, with each statement they conflict with (parent K14); with no
`Changed:` line, so with no change to carry, grade every statement. A finding or an open question on
other text, or one the text before the change had too, is reported and does not hold the change, unless it is a conflict with a settled statement. The script tells
them apart by the statement each finding opens with, so record every finding, and give the ones it prints as `reported`
in your return.

1. Run one round of the spec judge, as [`judge.md`](judge.md#rounds) says, and, when `rounds` prints `"reader":"due"`, the
   independent reader ([`reader.md`](reader.md)): no run is recorded for the purpose, goals, and non-goals as they stand,
   and the change is not an edit of the code that left them alone. Before you record the round, write under Open questions each finding
   that needs a decision the Council has not made, with options and a recommendation
   ([rounds](judge.md#rounds) step 2), even when nobody can answer now. An open question is not a statement: this call
   edits no statement and nothing else in the spec, and a question written after the round is recorded would let another
   round run on a spec nobody fixed. Then record the round with every finding of both, and the reader's run.
   When the round leaves a finding that counts, return the findings and write no row: the caller sends them to Write. The script
   cannot grade V7, V8, or V12, so it writes no row without the judge's pass, or when the spec was edited after it.
2. Run `node <this skill's folder>/scripts/rules.mjs record ready --file <spec folder>/verdicts.md --spec <
   spec folder> --statements <ID>,<ID> --judge "<the judge's model>"`, naming the statements graded,
   or no `--statements` for every statement; the judge's model is the one it recorded, noting same-model when no second model ran. It
   runs the check (`src/spec/ready.spec.md`)
   and, only when the spec is ready, writes the readiness row into `verdicts.md` with the hash of the spec's statements
   and the judge (`src/verdicts/record.spec.md` E26, E30). You never type the row.
3. Return what it printed: ready, with the row it wrote, any question kept open, and any that only confirms an assumed statement; or not ready, with each reason by
   its check and line. A spec that is not ready is not presented as ready, and no readiness row is recorded.

Run it when a caller sends `Ready: <spec folder>`, and at no other time. Whether a recorded row still stands is `rules.mjs stale --file <record> --ready --spec
<spec folder>`'s to say, from any folder: it stands while the spec's statements hash as recorded, `ready` still
passes for the row's sections and statements, and the row records a judge's pass.

## Ready

Receives a spec folder, from a caller whose draft is complete or that found no standing readiness record for it
(`sdd` E142, E148), with `Changed: <IDs>` when it carries a change. Run the steps of [Readiness](#readiness) and return what they printed, with the
findings. A Write or a Reconcile checks no readiness: it returns the `##` sections it changed and the IDs of the
statements it added or reworded.

## Accepted by the Council

Only on the Council's own words, brought by the caller, that it accepts the spec with the findings left, given after it was told of them (E162). Write each
finding in `left` as an open question of its own, marked `kept open by the Council's choice`, then run step 2's command with
the last round's `judge` and `--accepted-by "<where the Council said so>" --left <those questions>`. The spec is then ready on the
Council's word, not by the judge's pass (parent R310): say so in the return, with the questions.

## Done when

- **C36.** When four rounds left findings, no further round ran and no readiness row was written, and the reply gave the
  Council the findings, each labeled as an outcome or as mechanics, what the rethink found, and the choices to accept as
  is, keep going, or change direction.
- **C37.** A spec the Council accepted with findings left holds each as an open question kept open, and its readiness row names
  them and the Council's words; no spec was accepted without those words.
- **C45.** After two rounds with findings, each earlier finding was sorted as an outcome or as mechanics, and when most were
  mechanics their statements left the spec through `rules.mjs hold`, none by hand, a settled one only on the Council's
  approval given when asked; a Ready call returned them instead of moving them; and the judge was given what was held,
  and each held statement an actor would notice was returned as moved by mistake.
