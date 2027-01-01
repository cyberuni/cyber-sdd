<!-- ail 0.1; depends: ../SKILL.md#done-when, judge.md, reader.md -->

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
other text is reported and does not hold the change, unless it is a conflict with a settled statement: write it in your
return, and leave it out of the findings the round records.

1. Run `rounds` ([Rounds](judge.md#rounds)). When it prints `"readerDue":true`, run the independent reader first
   ([`reader.md`](reader.md)), over what `readerItems` names: `all` of the intent at first, later only the items that
   changed; when false, run none. Then run one round of the spec judge,
   as [`judge.md`](judge.md#rounds) says, with the reader's gaps in its brief, so the judge labels them too. Step 2
   there says what happens to each finding, and in which order you write the Council's questions, also when nobody can
   answer now, and record the round. An open question is not a
   statement: this call edits no statement and nothing else in the spec, and a question written after the round is
   recorded would let another round run on a spec nobody fixed. Then record the round with every finding of both, and the
   reader's run. Return the findings and write no row when the round left something to answer, or when it was no closing
   read and left any finding: the caller sends them to Write, and the next `Ready:` reads what changed. A closing read
   that left nothing to answer goes on to step 2, with its other findings listed in the return and left as they are. The
   script cannot grade V7, V8, or V12, so it writes no row without the judge's pass, or when the spec was edited after it.
2. Run `node <this skill's folder>/scripts/rules.mjs record ready --file <spec folder>/verdicts.md --spec <
   spec folder> --statements <ID>,<ID> --judge "<the judge's model>"`, naming the statements graded,
   or no `--statements` for every statement; the judge's model is the one it recorded, noting same-model when no second model ran. It
   runs the check (`src/spec/ready.spec.md`)
   and, only when the spec is ready, writes the readiness row into `verdicts.md` with the hash of the spec's statements
   and the judge (`src/verdicts/record.spec.md` E26, E30). You never type the row.
3. Return what it printed: ready, with the row it wrote, any question kept open, and any that only confirms an assumed statement; or not ready, with each reason by
   its check and line, and each finding that waits for the Council, again, with its two results and a recommendation. A spec that is not ready is not presented as ready, and no readiness row is recorded.

Run it when a caller sends `Ready: <spec folder>`, and at no other time. Whether a recorded row still stands is `rules.mjs stale --file <record> --ready --spec
<spec folder>`'s to say, from any folder: it stands while the spec's statements hash as recorded, `ready` still
passes for the row's sections and statements, and the row records a judge's pass.

## Ready

Receives a spec folder, from a caller whose draft is complete or that found no standing readiness record for it
(`sdd` E142, E148), with `Changed: <IDs>` when it carries a change and `Built:` lines when a build-along showed something of the draft. Run the steps of [Readiness](#readiness) and return what they printed, with the
findings. A Write or a Reconcile checks no readiness: it returns the `##` sections it changed and the IDs of the
statements it added or reworded.

## Accepted by the Council

Only on the Council's own words, brought by the caller, that it accepts the spec, given after it was told
what is left, and of the stop when the review stopped (E162). Write each
finding in `left` that is to answer as an open question of its own, marked `kept open by the Council's choice`, then run step 2's command with
the last round's `judge` and `--accepted-by "<where the Council said so>" --left <those questions>`. When the last reading
left nothing to answer, leave `--left` out: the script takes that only once the review has stopped since its count began.
After such a stop it also needs no reader run, though `rounds` prints `"readerDue":true`, so run none, and the row names
each intent item the reader has not read. It refuses the row while the spec holds an edit no judge has read, beyond the
questions `--left` names, under Open questions too; then do what the refusal says. You can always take the edit out. To
keep it: at a stop, record the Council's answers, then have their closing read made; after a pass that ended its count, a
read of the edit starts a new count, so when it leaves nothing run step 2 without `--accepted-by`, on the judge's pass; in
any other case, have the edit read, then accept. The spec is then ready on the
Council's word, not by the judge's pass (parent R310): say so in the return, with the questions and the items the row
names as not read.

## Done when

- **C36.** When no more rounds, or no more closing reads of the Council's answers, may fail and the last one left something to answer, no further round ran and no
  readiness row was written, and the reply gave the Council, in one message, each finding to answer with its two results
  and a recommendation, and what the rethinks found, to answer, keep open, ask for more rounds, or change direction.
- **C37.** A spec the Council accepted with findings left holds each one that is to answer as an open question kept open,
  and its readiness row names them and the Council's words; one accepted with nothing left had stopped before, and the
  reply named each intent item its row says the reader has not read; no spec was accepted without those words.
- **C45.** Each finding was recorded with the label the judge gave it; the statement of each inside finding left the spec
  through `rules.mjs hold`, none by hand, a settled one only on the Council's approval given when asked, and no other
  statement was moved; no outcome left the spec on a finding but one that says no goal needs it, or when another statement keeps it, and the return named it; a Ready call returned them instead of moving them; and the judge was given what was held, and each
  held statement an actor would notice was returned as moved by mistake.
- **C46.** Text changed after the last round, whether that one passed or was the last that may fail, was read by a judge
  before the spec was called ready, that read was made without asking the Council whether to make it, and what it left
  that is not to answer was listed and not fixed.
- **C47.** A case with data at risk that neither the Council's words nor a settled statement answers was put to the
  Council, also when an `assumed` statement or the code answers it; one with no data at risk, which the leash leaves to
  the agent, was answered, recorded `assumed`, and named in the reply. Each case that still waited for the Council was
  named again, with its two results and a recommendation, also when a later round did not return it. A gap of the
  independent reader got a criterion only when a goal needs the behavior; one that only behavior no goal needs could
  fill was put to the Council, all such in one open question that proposes non-goals; and one labeled inside or wording
  followed its label.
- **C49.** A Ready call with `Built:` lines gave them to the judge.
