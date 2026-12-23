<!-- ail 1.0; depends: ../SKILL.md#done-when, judge.md -->

# Readiness

<!-- ail id: readiness; depends: #readiness, judge.md -->

Spec readiness is the check a project spec passes before any workflow builds code from it (parent K14, R238). It is not
the gate: a gate is decided from verdicts after `implement-workflow` has run. Readiness is decided by script, never by your
judgment of the spec. A spec is ready when, for the sections the change touched, every check `validate --ready` runs
passes, the spec judge's pass is recorded (parent K14, R247), no open question is left, and no conflict with a settled statement waits on the Council, since each such
conflict (one that needs a settled statement changed) is held as an open question (`controller.md`). An open question the Council chose to keep open
carries `kept open` in the parenthetical after its ID, as in `Q65: (kept open by the Council's choice, ...)`, and does
not count; nor does one that only asks to confirm an assumed statement, ending with `It is assumed.`

1. Have the spec judged in rounds, as [`judge.md`](judge.md#rounds) says, until a round leaves no finding that counts or
   the review stops for the Council. The script cannot grade V7, V8, or V12, so it writes no row without that pass, or when the spec was edited after it.
2. Run `node <this skill's folder>/scripts/rules.mjs record ready --file <project spec folder>/verdicts.md --spec <project
   spec folder> --sections "<title>,<title>" --judge "<the judge's model>"`, naming the `##` sections the change touched,
   or none for the whole spec; the judge's model is the one it recorded, noting same-model when no second model ran. It
   runs the check (`src/spec/ready.spec.md`)
   and, only when the spec is ready, writes the readiness row into `verdicts.md` with the hash of the spec's statements
   and the judge (`src/verdicts/record.spec.md` E26, E30). You never type the row.
3. Return what it printed: ready, with the row it wrote, any question kept open, and any that only confirms an assumed statement; or not ready, with each reason by
   its check and line. A spec that is not ready is not presented as ready, and no readiness row is recorded.

Run it at the end of every Write or Reconcile that changed the spec set, and when a caller sends `Ready: <project spec
folder>`, over the whole spec. Whether a recorded row still stands is `rules.mjs stale --file <record> --ready --spec
<project spec folder>`'s to say, from any folder: it stands while the spec's statements hash as recorded and the row
records a judge's pass; a row without one is stale.

## Ready

Receives a project spec folder, from a caller that found no standing readiness record for it, such as the entry point
on a request that changed no set (`sdd` R237). Run the readiness step of
[Readiness](#readiness) over the whole spec, and return what it printed. Change nothing in the spec, so run at most one round,
record what it found, and return that.

A Write or a Reconcile that changed the spec set also ends with that step, over the `##` sections it touched, and its
return carries the result: ready with the row written, or not ready with each reason.

## Accepted by the Council

<!-- ail id: accepted-by-the-council -->

Only on the Council's own words, brought by the caller, that it accepts the spec with the findings left, given after it was told of them (E162). Write each
finding in `left` as an open question of its own, marked `kept open by the Council's choice`, then run step 2's command with
the last round's `judge` and `--accepted-by "<where the Council said so>" --left <those questions>`. The spec is then ready on the
Council's word, not by the judge's pass (parent R310): say so in the return, with the questions.

## Done when

- **C36.** When four rounds left findings, no further round ran and no readiness row was written, and the reply gave the
  Council the findings, what the rethink found, and the choices to accept as is, keep going, or change direction.
- **C37.** A spec the Council accepted with findings left holds each as an open question kept open, and its readiness row names
  them and the Council's words; no spec was accepted without those words.
