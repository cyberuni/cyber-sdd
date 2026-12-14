---
name: code-controller
description: By name only
user-invocable: false
metadata:
  references: "sdd.builder.code sdd.builder.code.test sdd.builder.agent.skill sdd.builder.agent.test sdd.architect"
---

# Code

The controller of a feature's implementation set: its code and agent configuration, each with its own tests. Only `implement-workflow`, the workflow, calls it, by name,
through Write, Reconcile, and the gate; the Council never runs it on its own. It returns the changes it made, the
statements it induced, and the verdicts it reached, as each part below says. A call carries intent and references to criteria (IDs and the spec
file), never the criteria's text; read the criteria from the spec. It decides how the code is split (Write) and updates the
functional specs for it, and it holds the feature's realization, `.agents/spec/<feature>/realization.md`: for each
design criterion, a collaboration graph over the pieces that carry it out. Its Architect writes the realization; its
Builder writes each piece's spec, code, tests, and the edge citations. The caller never reads the realization, so it
asks about design criteria by reference and this skill reads the realization itself. Every other statement, such as one
induced from code, goes back to the caller for `spec-controller`.

## Route

A call from `implement-workflow` names one part:

| The call | Part |
| --- | --- |
| what deleting a feature would reach | [Ask](#ask) |
| write the code that meets the referenced criteria | [Write](#write) |
| code changed, or a feature starts from code | [Reconcile](#reconcile) |
| run the tests and evals that decide the criteria, or write the Council's known-issue mark | [Gate](#gate) |
| verdicts for design criteria, such as `feature-a#R1, R2?`, or which design criteria a change touches | [Design criteria](#design-criteria) |
| derive tests from a spec, for the referenced criteria | [Derive tests](#derive-tests) |

## Ask

On a feature to delete (code-controller.spec.md E1 to E3), change nothing. Return the feature's code and tests, each part
of that code another feature also uses, and each place in other features' code, tests, or documents that refers to
the feature.

## Write

1. Read each referenced criterion in the spec, and the spec's Non-goals.
2. Plan the split (code-controller.spec.md E8), as the Architect. Load `sdd.architect` with the `reference` skill of
   `cyber-agentkit`, passing this skill's folder as the default
   ([default](references/sdd.architect.default.md)); when it cannot be loaded, read the default, and add the
   project's own architecture concerns. From the design criteria and those concerns, decide which pieces of the
   implementation change or are added, each with its own functional spec. Write the realization, as the Architect
   (code-controller.spec.md E15): for each referenced design criterion, a collaboration graph over those pieces. The edges
   are induced from how the code is split: a newer induction overrides one, and an edge the Council approves or
   directs is settled (parent R209). A design outcome that needs a black-box test becomes an integration test on an
   edge of the realization, written by the Builder (code-controller.spec.md E14). Each edge is one line,
   `- R<n>-E<m> (<state>[, <source>]...) <caller> -> <callee>: ` and the cite as a Markdown link, then `.`, ending in `Tests: <owner> cases|tests
   `<id>`, ...`, in `The script has no piece spec yet.`, or in nothing; an edge to an integration test ends its callee in
   ``integration test `<file>` `<title>`.`` and cites no piece (`src/realization/select.spec.md` E12). Any other line in an
   edge section is an error.
3. For each piece, update its functional spec first, or write one when the piece has none (code-controller.spec.md E8,
   E9): its intent, derived from the design criteria, then its criteria. Only then go to step 4.
4. As the Builder, change the code and tests so each criterion is met, and cite each edge of the realization: the
   called piece's intent part, or the integration test. Change nothing the criteria do not reach. Build each piece by
   the Build half of the reference its set and variant name, `sdd.builder.<set>[.<variant>]`, loading it with the
   `reference` skill of `cyber-agentkit`, or, when that cannot run, reading its default; the Grade half is what the
   gate's judge grades the piece by (E122):

   | The piece | Reference | Default |
   | --- | --- | --- |
   | code (set `code`) | `sdd.builder.code` | [default](references/sdd.builder.code.default.md) |
   | the code's tests (set `code`, variant `test`) | `sdd.builder.code.test` | [default](references/sdd.builder.code.test.default.md) |
   | an agent skill, a `SKILL.md` and its folder (set `agent`, variant `skill`) | `sdd.builder.agent.skill` | [default](references/sdd.builder.agent.skill.default.md) |
   | a skill's evals (set `agent`, variant `test`) | `sdd.builder.agent.test` | [default](references/sdd.builder.agent.test.default.md) |

   A stack, such as a language or a framework, is no set: read it from the repository. An agent skill is finished
   only when `skill check` reports no failure on it, warnings included. A departure from a check that the Council
   accepted stands in the piece's functional spec as a directed statement naming the check ID and the reason (E127).
5. Validate the realization you wrote: run `node <this skill's folder>/scripts/select.mjs --check <feature> --design
   R1,R2` over the design criteria you were given (`src/realization/check.spec.md`). It reads the file from disk, so a
   new, untracked `realization.md` is checked as any other is; never decide that it exists or is right by `git diff`.
   It exits 1 and lists every problem, each with its kind and the file and line: a line the grammar cannot parse, a
   criterion with no edge, a cited spec or heading that is not there, a test that has no file or no title, or an eval
   case that has no id. Fix each and run it again before returning. Whether the edges are the right ones stays with
   you.
6. Return what changed: each file and symbol, and the criteria each serves, and that the realization was written or
   updated. Take the criteria each changed piece or test serves from `node <this skill's folder>/scripts/select.mjs
   --serves <piece or test>...` (`src/realization/serves.spec.md`), which reads the realization you wrote: name a piece
   as the edge's callee or its spec file, and a test as the realization writes it. A name it lists as serving no
   criterion has no edge: add one, or say why none belongs. Return no realization content: the caller never reads it.

### Write with a deletion

On a deletion (code-controller.spec.md E4 to E7), remove the feature's code and tests that no other feature uses, and keep
each part another feature uses. Update the code, tests, and documents of other features that referred to what you
removed. Return those changes, so the workflow reconciles them.

## Reconcile

1. Induce statements from the code that changed. Name each source as a file and a symbol, and give each statement the
   state `induced`. A newer induction of a statement outweighs an older one.
2. Match each induced statement to the spec's statements: it is the same statement while it serves the same use case
   and judges the same thing (code-controller.spec.md E18). One that no spec statement matches is a new statement: return it
   as new (E19). When you cannot tell, return it as a conflict for the Council (E20).
3. Mark each purpose or goal you induced for the Council's approval before the spec's readiness check.
4. Keep the rung consistent: the code's interfaces stay consistent with the rest of the code, and the code that uses a
   changed interface is updated to it. Return those updates with the change.
   What the change got wrong against a settled architecture concern is reconciled within the change: the concern
   outranks the code, so bring the changed code back in line with it and return what you changed (code-controller.spec.md
   E26). A departure the change did not cause, such as one already in other code, is proposed apart from the change
   and left unchanged (E27).
5. Check the changed code's structure against the architecture with the judge (E25, E125), one cold reader, as
   [judge](references/judge.md) says: it grades each changed piece against its builder reference and `sdd.architect`,
   and reports each departure it finds, with the file and the concern. Reconcile what it reports as step 4 says; when
   the gate's judge already graded these pieces, do not ask a second reader.
6. Decide whether the change is conservative: it is when the induced statements agree with every settled statement.
   Conservative or not, the induced statements still go to `spec-controller` (step 7): conservative only says none of them
   conflicts.
7. Return, in order: what is for the Council (conflicts with settled statements, each naming only the smallest set of
   statements that conflict, as code-controller.spec.md E22 says, and induced purposes and goals), the
   induced statements with their sources, and whether the change is conservative. Return every statement you
   induced, each with the spec statement it matches, if any: one that agrees with an existing statement is still
   returned, so `spec-controller` reconciles it.

## Gate

Only the test runner decides whether a criterion is met; no subagent judges one. A judge grades each changed piece
against its builder and architect bar (step 10), a further verdict that the gate reads, not a criterion's.

1. Run the project's verify or test script, and the evals, over each functional criterion referenced from above.
2. Turn each check's results into the criterion's verdict by script, never by reading them
   (`src/verdicts/check.spec.md`): `node <this skill's folder>/scripts/rules.mjs check --kind test|eval --run
   pass|fail|error|none [--rerun pass|fail]... [--base <verdict|none|pass|fail>] [--touched yes|no]`. A criterion holds
   when its tests or evals pass, and one with no test or eval is `unevaluated` (`--run none`). Steps 6 and 7 say what
   to give it for a failure. Return each verdict to the caller.
3. An eval whose verdict a model decides uses a judge model that did not write the work, and its row records that
   judge model (code-controller.spec.md E45).
4. A criterion whose standing row reads `flaky`: run its check on its own, one run after another, until it fails once
   or has run `flakyReruns` times, passing every result so far to
   `node <this skill's folder>/scripts/rules.mjs flaky --result pass|fail ...` after each run. It reads `flakyReruns` from the config files (default 5)
   and prints `needed` and `ran`, so you know how many runs are left: stop when a run failed or `ran` reaches `needed`.
   Its `verdict` then reads: `passing` means the criterion leaves `flaky` and is decided as a passing check, `flaky`
   means it stays (code-controller.spec.md E54 to E56).
5. Keep the Council's verdicts. Never give `declined` or `known-issue` yourself (E57, E58). Such a row stands until its
   criterion's own statement changes, whatever changed in the code or tests (E115). For a criterion whose
   standing row reads `declined` or `known-issue`, take the verdict `check` prints (a failing check takes the standing
   verdict as its `--base`, since that failure is already accepted, `verdicts.spec.md` E11), then run `node <this skill's
   folder>/scripts/rules.mjs next --standing <verdict> --run <verdict the check gave>` and record its `verdict` as step 8 does, with `run` beside it in `--reason`, and note
   `cleared` there when it prints one (E57, E58, E62; `record.spec.md` E25).
6. A failing eval-checked criterion, or a flaky test (its verdict changes on an unchanged state), counts only with a
   reproducing run attached: run it again and pass each result as `--rerun pass|fail` to `check`. A failing
   deterministic test is its own evidence. A failure a rerun does not reproduce makes the criterion `flaky`, which
   `check` prints (code-controller.spec.md E36).
7. Charging a failure to the change or to its base is `check`'s call (`already-failing`, `src/verdicts/verdicts.spec.md`
   UC3; `check.spec.md` E8 to E10); you give it what only a run can show. A failure already there is one that also fails at the change's base. Run a deterministic test at the change's base.
   For an eval, do not run it at the base: its row standing at the base is its base verdict, even when this run
   disagrees with it (E39). Judge which of the criterion's inputs (its spec file, its mapped code, its check) the change
   touched. A base row that `node <this skill's folder>/scripts/rules.mjs stale --file <name>.verdicts.md --criterion <ID>`
   reports stale, `unknown` included, counts as no base verdict (use `none`). Pass what you found to `check` as `--base`
   (a test run at the base: `pass` or `fail`; an eval: its standing row's verdict, or `none`) and `--touched yes|no`
   (needed with `none`). When it prints `known-failing`, record it with its reason, report it apart from the change's own
   failures, and do not let it fail the gate; `strained` is the change's own failure, of a kind per C22.
8. Record one row per criterion in the verdict record beside the functional spec (`<name>.verdicts.md` beside
   `<name>.spec.md`) by script, as `src/verdicts/record.spec.md` says: `node <this skill's folder>/scripts/rules.mjs record functional
   --file <name>.verdicts.md --criterion <ID> --case "<the test or eval case it records>" --verdict <v> --input <path>... [--judge
   <model>] [--unsettled "<statements>"] [--reason "<reason>"]`. The verdict is `holds`, `strained` with its kind per
   C22 of the criteria governance, `flaky`, `known-failing`, or `unevaluated`; `declined` and `known-issue` come only
   from the Council, per C24 and parent R173. Give `--judge` for a verdict a model decided, and `--unsettled` for the
   unsettled statements a `holds` rests on (the script writes `none` when you give none). A criterion that is itself
   unsettled, such as an `assumed` one, counts as a statement its own `holds` rests on. `--reason` is required for
   `known-failing`, and carries the Council's reason for `known-issue`. Name each criterion's inputs with `--input` (its own statement as `<spec file>#<ID>`, its mapped
   code, its check). The script fills the commit (HEAD) the check ran at, the date, and the hashes of the
   inputs as they are now; never type those or the columns. Before trusting a standing row, run `node <this skill's
   folder>/scripts/rules.mjs stale --file <name>.verdicts.md --criterion <ID>` (`src/verdicts/read.spec.md` E1, which
   rests on `hash.spec.md` E4 to E6): when `stale` is true, the row reads as `unevaluated`. A `declined` or `known-issue` row is
   the exception: it stands until its criterion's own statement changes, and when `stale` is true for it, return the
   criterion to the caller as needing the Council's decision again (E115).
9. The Council's known-issue mark: when the call carries one (the criterion, the mark, and the Council's reason), write `known-issue` with
   the reason to that criterion's row in `<name>.verdicts.md`, with `record functional --verdict known-issue --reason "<the
   Council's reason>"` as step 8 records a row (code-controller.spec.md E63).
   Write it only from what the Council marked; never mark one yourself (E58).
10. Have each changed piece graded by a cold judge, as [judge](references/judge.md) says (E123 to E129): a finding
    makes the piece `strained`, and a piece with none `holds`. Record one row per piece, keyed by its spec file, with the
    judge's model.
11. Decide the gate in one call (`src/verdicts/verdicts.spec.md` UC6): `node <this skill's folder>/scripts/rules.mjs gate
   --script pass|fail [--row <standing>:<run>]... <verdict>...`, with the project's script result from step 1, each
   criterion whose standing row reads `declined` or `known-issue` as a `--row` (its standing verdict, then the verdict
   its check gave, as step 5 passes to `next`), and the verdicts of every other referenced functional criterion and of the judge's verdict on each changed piece. The
   gate passes only when this prints `"passes":true`; return its `blocking` verdicts to the caller.

## Design criteria

On references to design criteria, such as `feature-a#R1, R2?` (the key is the citation ID), or an Ask for the design
criteria a change touches (code-controller.spec.md E65 to E77). Read the realization yourself; the caller does not.

1. For each referenced design criterion, read its collaboration graph in `realization.md`. A design criterion with no
   collaboration graph is `unevaluated`, listed as untraced (E68).
2. Select the tests involved from the realization's edges: `node <this skill's folder>/scripts/select.mjs
   <feature>#R1,R2` (several references may follow one another, and `--design <ref>` is the same). It prints JSON: for
   each criterion, `traced` and its `edges` (ID, caller, callee, cite, and the tests each carries), its `tests` with the
   edges each comes from, and `involved`, every test once. Eval cases are `<skill> cases`, vitest tests are
   `vitest tests` as `<file>#<edge ID of its spec>`, and an integration test on an edge is an `integration` test as
   `<file>#<title>` (`src/realization/select.spec.md` E12). Run only the involved tests, each by name with the runner's own filter (such as `node --test --test-name-pattern`
   or `vitest -t`), never the project's whole test script, and report no other test's result (E66); a criterion the
   script prints `traced: false` is the untraced one of step 1. A realization line the script cannot parse is an
   error (exit 1 with the file and line): stop and report it, never select by reading the file. Never select by
   judgment what the script can decide.
3. When the Ask carries the Oracle's thin mark for the criterion (`thin: R1` after the references, such as
   `feature-a#R1, R2? thin: R1`), return the criterion `unevaluated` whatever its test verdicts are, listed as marked
   thin. A criterion the mark does not name is decided from its verdicts, so a mark that is gone from the Ask has
   cleared (E69). Take the mark from the Ask alone: do not read `verdicts.md` for it, write no mark, and the Oracle
   writes no verdict.
4. Roll up each design criterion by script: `node <this skill's folder>/scripts/rules.mjs roll-up [--thin]
   <verdict>...`, over the edge and test verdicts of its realization. Pass `--thin` when step 3 found the mark, and
   no verdicts for an untraced criterion. It prints the criterion's `verdict`, `untraced`, and `thin` (E68 to E76).
   Never work out the worst verdict from the text.
5. Return one verdict per design criterion, keyed by its citation ID, with the edge and test verdicts as evidence
   (E67), and whether the gate passes, from `node <this skill's folder>/scripts/rules.mjs gate <verdict>...` over
   those design verdicts. Return no verdict per functional criterion for a design reference.
6. For an Ask about a change that began in the code (the ask-code-first return), run `node <this skill's folder>/scripts/select.mjs --touches
   <changed file>...` (or `--since <rev>`, or `--piece <name>`) and return the design criteria it prints under
   `touches`, the reverse index of the realizations (E77); the caller then asks for their verdicts. Mention the
   `unmatched` files, which no edge stands on, so the caller can ask the Architect whether the realization lacks an edge.
   It prints the criteria refs only (`--edges` would add the edges and `via`, which this step never asks for); return
   them with no edges, no `via`, and no realization content.

## Derive tests

On a Write that asks for the tests of referenced criteria, derived from their spec (code-controller.spec.md E116 to E118), follow
[`references/derive-tests.md`](references/derive-tests.md). Each test is built by `sdd.builder.code.test`, or by
`sdd.builder.agent.test` for a skill's eval cases, as step 4 of Write says. Change no code but tests, and return each criterion that
cannot become a test, or whose test would change, to the caller.

## Done when

- **C1.** No statement induced from code was written to a design spec; induced statements were returned to the caller.
- **C2.** Each induced statement names a file and a symbol, and each induced purpose or goal is marked for the
  Council.
- **C3.** No subagent judged a criterion, the gate's verdict rows carry the commit the check ran at and the hashes
  of their inputs, and no failure without a reproducing run, where one is required, counted.
- **C4.** Each piece a Write changed was built or changed by the method its set and variant name, `sdd.builder.<set>[.<variant>]`:
  an agent skill by `sdd.builder.agent.skill` (by default, the `skill` skill of `cyber-agentkit`), not edited by hand,
  code and its tests by `sdd.builder.code` and `sdd.builder.code.test`, and a skill's evals by `sdd.builder.agent.test`.
- **C5.** On Ask with a feature to delete, the reply gave the feature's code and tests, each part another feature also
  uses, and each reference to the feature in other features' code, tests, or documents, and nothing changed.
- **C6.** On Write with a deletion, the feature's code and tests no other feature uses are gone, each part another
  feature uses remains, and the changes to other features' code and tests were returned.
- **C7.** On Write with design criteria, the split was planned before any code changed, and each piece's functional
  spec was updated, intent then criteria, before its code and tests.
- **C8.** On Write with design criteria, `realization.md` held one collaboration graph per referenced design
  criterion, each edge citing a piece's intent part or carrying an integration test, and the return carried no
  realization content.
- **C9.** No design criterion got a check of its own: a design outcome needing a black-box test was written as an
  integration test on an edge of the realization.
- **C10.** A failure a rerun did not reproduce was recorded `flaky`, and a criterion whose standing row read `flaky`
  had its check run on its own `flakyReruns` times in a row: it left `flaky` only when every run passed, and the
  gate did not pass while any referenced criterion stayed `flaky`.
- **C11.** No criterion got `declined` or `known-issue` from the run: a declined criterion stayed `declined` with the
  run's verdict recorded beside it, and a failing criterion the Council marked `known-issue` stayed `known-issue` and
  did not fail the gate.
- **C12.** Each verdict row names the test or eval case it records.
- **C13.** On Write with a deletion, other features' documents that referred to the deleted feature were updated, and
  those changes were returned with the changes to their code and tests.
- **C14.** Each rule that needs no judgment (a check's verdict from its results, leaving `flaky`, the verdict a
  `declined` or `known-issue` row takes, a failure already there, a stale row, a design criterion's roll-up, and
  whether the gate passes, with the project's script and the standing rows) was decided by
  `scripts/rules.mjs`, not worked out from the text, and the tests a design criterion involves, by `scripts/select.mjs`.
- **C15.** On a known-issue mark, from the workflow, the criterion's row in `<name>.verdicts.md` reads `known-issue` with the Council's reason, written by `code-controller` from
  what the Council marked, and no criterion was marked `known-issue` that the Council did not mark.
- **C16.** On references to design criteria, `code-controller` read the realization itself, selecting the tests with
  `scripts/select.mjs`, and returned one verdict per design criterion with the edge and test verdicts as evidence: a
  criterion with no collaboration graph or named in the Ask's thin mark was `unevaluated`, and the rest were the worst
  verdict over their realization.
- **C17.** On an Ask for the design criteria a change touches, the reply came from `scripts/select.mjs
  --touches`, the reverse index of the realizations, and no realization content went to the caller.
- **C18.** After Derive tests, every referenced criterion ID except those of a skill-instruction use case names a test
  or group in the project's own suite, no `.feature` file was added for an agent to run, and no existing test's
  assertion changed.
- **C19.** At the gate, each changed piece was graded by a subagent that did not write it, from the Grade half of its
  builder reference and of `sdd.architect`, which edited nothing and was given none of the Write's reasoning, and the
  Reconcile review of structure was that same judge, not a second reader.
- **C20.** A judge finding made its piece `strained` and the gate did not pass; a departure accepted in the piece's
  functional spec by check ID was not reported as a finding.
- **C21.** Each piece's verdict was recorded as one row keyed by the piece's spec file, with the judge's model, the
  judge ran on a model other than the producer's when one was available, and the record said when it did not.
- **C22.** A skill built by `sdd.builder.agent.skill` ended only when `skill check` reported no failure on it, warnings
  included, and the judge's grade of it was `skill check`'s result.
- **C23.** A judge finding sent back for remediation was substantiated or marked `contested` with its evidence, its rule
  was named and the piece swept for other instances, and the fix was re-derived from the rule, stopping when a round
  regressed what held.
