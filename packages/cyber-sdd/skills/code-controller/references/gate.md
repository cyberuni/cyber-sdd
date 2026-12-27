<!-- ail 1.0; depends: ../SKILL.md#done-when, builders.md, judge.md, need-check.md -->

# Gate: decide the criteria's verdicts

Read when a call from `implement-workflow` asks to run the tests and evals that decide the criteria, or to write the
Council's known-issue mark.

Only the test runner decides whether a criterion is met; no subagent judges one. A judge grades each changed piece
against its builder and architect bar (step 10), a further verdict that the gate reads, not a criterion's.

A gate call ends when step 11's command has printed `passes`. Reply only then, even when the call says only to decide
the criteria or a verdict already fails the gate. A call that only carries the Council's mark ends with step 9.

It runs the check of each criterion it is asked about, touched by the change or not, stale row or not, and writes a
row for each (step 8): a standing row is a base (step 7) or Council (step 5) verdict, never this run's result. Only a
piece no judge graded gets no row (step 10).

Follow [the need check](need-check.md) for each change, and before returning a question for the Council.

A gate on a change of the code comes with the statements its Reconcile derived. Mark each failing criterion it returns
as **old spec** only when one of those statements contradicts or replaces the criterion and the check fails at an
assertion about the behavior that statement changes. Every other failure is **other**: a build, type, or lint failure, a
crash the statements do not state, or a criterion none of them bears on (code-controller.spec.md E156).

1. Before running a check, find each criterion whose statement changed: one the change reworded, with a row or without,
   and one with a row where step 8's `stale` lists its own statement (`<spec file>#<ID>`) under `changed` or reads
   `unknown`. Compare each of its tests or eval cases with the statement as it reads now: update one that checks the old
   text, by the method [builders](builders.md) names, or say why it still fits (code-controller.spec.md E147). A test
   that passes on the old text shows nothing about the new one.

   That update is the only change a gate makes to code or tests, and it is made whether or not the spec is ready. Add no
   test or eval case, also for a statement just derived from the code, and change no code: a criterion nothing checks
   stays `unevaluated` until a Write gives it its test (E155).

   Then, in this call, run the project's verify or test script, and each eval it does not run, by the method
   [builders](builders.md) names, over each code criterion referenced from above.
2. Turn each check's results into the criterion's verdict by script, never by reading them
   (`src/verdicts/check.spec.md`): `node <this skill's folder>/scripts/rules.mjs verdict --kind test|eval --run
   pass|fail|error|none [--rerun pass|fail]... [--base <verdict|none|pass|fail>] [--touched yes|no]`. A criterion holds
   when its tests or evals pass, and one with no test or eval is `unevaluated` (`--run none`). Steps 6 and 7 say what
   to give it for a failure. Return each verdict to the caller.
   A criterion that no test and no eval case names has no check to run: step 11 finds each one.
3. An eval whose verdict a model decides uses a judge model that did not write the work, and its row records that
   judge model (code-controller.spec.md E45).
4. A criterion whose standing row reads `flaky`: run its check on its own, one run after another, until it fails once
   or has run `flakyReruns` times, passing every result so far to
   `node <this skill's folder>/scripts/rules.mjs flaky --result pass|fail ...` after each run. It reads `flakyReruns` from the config files (default 5)
   and prints `needed` and `ran`, so you know how many runs are left: stop when a run failed or `ran` reaches `needed`.
   Its `verdict` then reads: `passing` means the criterion leaves `flaky` and is decided as a passing check, `flaky`
   means it stays (code-controller.spec.md E54 to E56).
5. Keep the Council's verdicts. Never give `declined` or `known-issue` yourself (E57, E58). Such a row stands until its
   criterion's own statement changes (E115). For a criterion whose
   standing row reads `declined` or `known-issue`, take the verdict the script prints (a failing check takes the standing
   verdict as its `--base`, since that failure is already accepted, `verdicts.spec.md` E11), then run `node <this skill's
   folder>/scripts/rules.mjs next --standing <verdict> --run <verdict the check gave>` and record its `verdict` as step 8 does, with `run` beside it in `--reason`, and note
   `cleared` there when it prints one (E57, E58, E62; `record.spec.md` E25).
6. A failing eval-checked criterion, or a flaky test (its verdict changes on an unchanged state), counts only with a
   reproducing run attached: run it again and pass each result as `--rerun pass|fail` to `verdict`. A failing
   deterministic test is its own evidence. A failure a rerun does not reproduce makes the criterion `flaky`, which
   `verdict` prints (code-controller.spec.md E36).
7. Charging a failure to the change or to its base is `verdict`'s call (`already-failing`, `src/verdicts/verdicts.spec.md`
   UC3; `check.spec.md` E8 to E10); you give it what only a run can show. A failure already there is one that also fails at the change's base. Run a deterministic test at the change's base.
   For an eval, do not run it at the base: its row standing at the base is its base verdict, even when this run
   disagrees with it (E39). Judge which of the criterion's inputs (its spec file, its mapped code, its check) the change
   touched. A base row that `node <this skill's folder>/scripts/rules.mjs stale --file <name>.verdicts.md --criterion <ID>`
   reports stale, `unknown` included, counts as no base verdict (use `none`). Pass what you found to `verdict` as `--base`
   (a test run at the base: `pass` or `fail`; an eval: its standing row's verdict, or `none`) and `--touched yes|no`
   (needed with `none`). When it prints `known-failing`, record it with its reason, which this run always has: what the
   check printed when it failed, and what shows the failure was there before the change (the failing run at the base, or
   that the change touched none of its inputs). Report it apart from the change's own
   failures, and do not let it fail the gate; `strained` is the change's own failure, of a kind per C22 of the criteria governance.
8. Record one row per criterion in the verdict record beside the code spec (`<name>.verdicts.md` beside
   `<name>.spec.md`) by script, as `src/verdicts/record.spec.md` says: `node <this skill's folder>/scripts/rules.mjs record code
   --file <name>.verdicts.md --criterion <ID> --case "<the test's file, or the eval case's id>" --verdict <v> --input <path>... [--judge
   <model>] [--unsettled "<statements>"] [--reason "<reason>"]`. The verdict is `holds`, `strained` with its kind per
   C22 of the criteria governance, `flaky`, `known-failing`, or `unevaluated`; `declined` and `known-issue` come only
   from the Council, per C24 of the criteria governance and parent R173. Give `--judge` for a verdict a model decided, and `--unsettled` for any
   other unsettled statement a `holds` rests on. The script adds the test's full title and a criterion that is itself
   unsettled. Your reply names each `holds` that rests on an unsettled statement, as the `reply` line it prints. `--reason` is step 7's for
   `known-failing`, which the script takes from a standing row that shows it, and carries the Council's reason for `known-issue`. For a criterion step 1 compared, add
   `--recheck "<what you found>"`: the script refuses a `holds` over a changed statement without it. Name each criterion's inputs with `--input` (its own statement as `<spec file>#<ID>`, its mapped
   code, its check). The script fills the commit (HEAD) the check ran at, the date, and the hashes of the
   inputs as they are now; never type those or the columns. Before using a row as base or Council verdict, run
   `node <this skill's folder>/scripts/rules.mjs stale --file <name>.verdicts.md --criterion <ID>`
   (`src/verdicts/read.spec.md` E1, which rests on `hash.spec.md` E4 to E6): a stale row reads `unevaluated`. A `declined` or `known-issue` row is
   the exception: it stands until its criterion's own statement changes; when stale, return the
   criterion to the caller as needing the Council's decision again (E115).
9. The Council's known-issue mark: when the call carries one (the criterion, the mark, and the Council's reason), write `known-issue` with
   the reason to that criterion's row in `<name>.verdicts.md`, with `record code --verdict known-issue --reason "<the
   Council's reason>"` as step 8 records a row (code-controller.spec.md E63).
   A call that only carries the mark asks about no criterion: write that row and decide nothing. Write it only from what the Council marked; never mark one yourself (E58).
10. Have each changed piece graded by a cold judge, as [judge](judge.md) says (E123 to E129). A changed piece is one the call names, or one the change's diff from its base touches (a verdict record is no piece); when there is neither, start no judge and pass no `--unjudged`. A finding
    makes the piece `strained`, and a piece with none `holds`. Record one row per piece, keyed by its spec file, with the
    judge's model. When no subagent can be started, a piece is `unevaluated` with no row, and the Council is told it
    was not judged (judge step 4, E134).
    At the gate of a hand edit, a departure from a tentative statement of a code spec about how something is built,
    which nothing above settles, is not a finding: it is the question of parent R342, which stops nothing.
    At the gate of a hand edit, the judge marks each finding `sure`, `unsure`, `choice`, `older`, or `rejected`, as
    [judge](judge.md#as-the-judge) says. Record them on the piece's `strained` row word for word, one
    `--finding "<mark>: <what is wrong>"` each: the workflow reads them there. Never add, change, or drop a mark
    yourself; when the judge gave none, ask it. When the call names a fix, name it in the judge's brief. Give the
    findings in the return with their marks, and change no code here. They stop nothing: the workflow fixes what the
    judge is sure of and reports the rest (parent R231).
11. Decide the gate from the rows (E153, `src/verdicts/gate-record.spec.md`): `node <this skill's folder>/scripts/rules.mjs gate
   --file <name>.verdicts.md --script pass|fail --base <rev|none> [--criterion <ID>]... [--unjudged <changed piece>]...`,
   with the project's script result from step 1, the change's base (`none` when there is no change to compare), each
   criterion asked about when the call names only some, and each changed piece step 10 left unjudged. It refuses while a
   criterion has no verdict of this run, and prints what to run for each: do that, then call it again. Do also what `next`
   in its result says. The script also finds each criterion nothing checks (E148): return an `unevaluated` one as needing
   the test a Write adds, and report each one under `older`, which does not block. The gate passes only when this prints
   `"passes":true`; write the reply from its result, and return its `blocking` verdicts to the caller.

    **A hand edit where no code spec covers the changed code has no record to decide from**, so run no `gate` command and
    type no verdict: the gate passes when the project's script of step 1 passes, or fails only as old spec, and step 10's
    judge's findings stop nothing: return each with its mark. List each criterion nothing checks as `unevaluated`; one older than the edit does not block
    (code-controller.spec.md E148).

## Done when

- **C38.** At the gate of a hand edit, each finding was recorded on the piece's row with the mark the judge gave it, with
  no code changed, and a departure from a tentative how-built statement was
  asked, not reported as a finding.
- **C3.** No subagent judged a criterion, each criterion the call decided has its row in the verdict record, whether
  or not the gate passed, the gate's verdict rows carry the commit the check ran at and the hashes
  of their inputs, and no failure without a reproducing run, where one is required, counted.
- **C10.** A failure a rerun did not reproduce was recorded `flaky`, and a criterion whose standing row read `flaky`
  had its check run on its own `flakyReruns` times in a row: it left `flaky` only when every run passed, and the
  gate did not pass while any referenced criterion stayed `flaky`.
- **C11.** No criterion got `declined` or `known-issue` from the run: a declined criterion stayed `declined` with the
  run's verdict recorded beside it, a failing criterion the Council marked `known-issue` stayed `known-issue`, and
  neither failed the gate.
- **C12.** Each verdict row names the test or eval case it records.
- **C15.** On a known-issue mark, from the workflow, the criterion's row in `<name>.verdicts.md` reads `known-issue` with the Council's reason, written by `code-controller` from
  what the Council marked, and no criterion was marked `known-issue` that the Council did not mark.
- **C20.** A judge finding made its piece `strained` and the gate did not pass; a departure accepted in the piece's
  code spec by check ID was not reported as a finding.
- **C21.** Each piece's verdict was recorded as one row keyed by the piece's spec file, with the judge's model, the
  judge ran on a model other than the producer's when one was available, and the record said when it did not.
- **C28.** Each criterion whose statement had changed since its row had its tests or eval cases compared with the new
  text, each updated or said to still fit, and its row carries that note.
- **C29.** A criterion the change added or reworded that no test or eval case names kept the gate from passing, and an
  older one was reported without blocking it.
