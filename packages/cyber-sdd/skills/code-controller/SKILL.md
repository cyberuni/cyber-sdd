---
name: code-controller
description: By name only
user-invocable: false
metadata:
  ail: "1.0"
  ail.depends: "#commands, #ask, #write, #reconcile, #project-criteria, #derive-tests, #done-when, references/need-check.md, references/gate.md"
  references: "sdd.builder.code sdd.builder.code.test sdd.builder.agent.skill sdd.builder.agent.test sdd.architect sdd.oracle"
---

# Code

The controller of a feature's implementation set: its code and agent configuration, each with its own tests. Only `implement-workflow`, the workflow, calls it, by name,
through Write, Reconcile, and the gate; the Council never runs it on its own. It returns the changes it made, the
statements it induced, and the verdicts it reached, as each part below says. A call carries intent and references to criteria (IDs and the spec
file), never the criteria's text; read the criteria from the spec. It decides how the code is split (Write) and updates the
code specs for it, and it holds the feature's realization, `.agents/spec/<feature>/realization.md`: for each
project criterion, a collaboration graph over the pieces that carry it out. Its Architect writes the realization; its
Builder writes each piece's spec, code, tests, and the edge citations. The caller never reads the realization, so it
asks about project criteria by reference and this skill reads the realization itself. Every other statement, such as one
induced from code, goes back to the caller for `spec-controller`. It loads `sdd.oracle` beside `sdd.architect` for the need check: follow [`references/need-check.md`](references/need-check.md) for its changes and before it returns any question.

## Route

<!-- ail id: commands; depends: #ask, #write, #reconcile, #project-criteria, #derive-tests, references/gate.md -->

A call from `implement-workflow` names one part:

| The call | Part |
| --- | --- |
| what deleting a feature would reach | [Ask](#ask) |
| write the code that meets the referenced criteria | [Write](#write) |
| code changed, or a feature starts from code | [Reconcile](#reconcile) |
| run the tests and evals that decide the criteria, or write the Council's known-issue mark | [Gate](references/gate.md) |
| verdicts for project criteria, such as `feature-a#R1, R2?`, or which project criteria a change touches | [Project criteria](#project-criteria) |
| derive tests from a spec, for the referenced criteria | [Derive tests](#derive-tests) |

## Ask

<!-- ail id: ask -->

On a feature to delete (code-controller.spec.md E1 to E3), change nothing. Return the feature's code and tests, each part
of that code another feature also uses, and each place in other features' code, tests, or documents that refers to
the feature.

## Write

<!-- ail id: write; depends: references/record-entries.md, ref:sdd.architect, ref:sdd.builder.code, ref:sdd.builder.code.test, ref:sdd.builder.agent.skill, ref:sdd.builder.agent.test -->

1. Read each referenced criterion in the spec, and the spec's Non-goals.
2. Plan the split (code-controller.spec.md E8), as the Architect. Load `sdd.architect` with the `reference` skill of
   `cyber-agentkit`, passing this skill's folder as the default; when it cannot be loaded, read its bundled default
   in `references/`, the file named `<reference name>.default.md`, and add the project's own architecture concerns. From the project criteria and those concerns, decide which pieces of the
   implementation change or are added, each with its own code spec. Write the realization, as the Architect
   (code-controller.spec.md E15): for each referenced project criterion, a collaboration graph over those pieces under
   `## R<n>`; writing a criterion's graph removes its entry from the realization's `## Untraced` list (E132). The edges
   are induced from how the code is split: a newer induction overrides one, and an edge the Council approves or
   directs is settled (parent R209). A project outcome needing a black-box test becomes an integration test on an
   edge of the realization, written by the Builder (code-controller.spec.md E14). Each edge is one line: its head
   `- **R<n>.<m>** (<state>) <caller> -> <callee>: [<cite>](<link>).` and its annotation, then one of four endings:
   - ``Tests: <owner> cases `<id>`.`` for eval cases, one or more IDs separated by `, `;
   - ``Tests: <owner> tests `<id>`.`` for tests, the same way;
   - `The script has no piece spec yet.`;
   - nothing.

   An edge to an integration test instead ends its callee in ``integration test `<file>` `<title>`.`` and cites no
   piece (`src/realization/select.spec.md` E12). Any other line in an edge section is an error.
3. For each piece, update its code spec first, or write one when the piece has none (code-controller.spec.md E8,
   E9): its intent, derived from the project criteria, then its criteria. Only then go to step 4.
4. As the Builder, change the code and tests so each criterion is met, and cite each edge of the realization: the
   called piece's intent part, or the integration test. Change nothing the criteria do not reach, beyond step 5's trace fixes. Build each piece by
   the Build half of the reference its set and variant name, `sdd.builder.<set>[.<variant>]`, loading it with the
   `reference` skill of `cyber-agentkit`, or, when that cannot run, reading its bundled default; the Grade half is what
   the gate's judge grades the piece by (E122):

   | The piece | Reference | Bundled default |
   | --- | --- | --- |
   | code (set `code`) | `sdd.builder.code` | `references/sdd.builder.code.default.md` |
   | the code's tests (set `code`, variant `test`) | `sdd.builder.code.test` | `references/sdd.builder.code.test.default.md` |
   | an agent skill, a `SKILL.md` and its folder (set `agent`, variant `skill`) | `sdd.builder.agent.skill` | `references/sdd.builder.agent.skill.default.md` |
   | a skill's evals (set `agent`, variant `test`) | `sdd.builder.agent.test` | `references/sdd.builder.agent.test.default.md` |

   A stack, such as a language or a framework, is no set: read it from the repository. An agent skill is finished
   only when `skill check` reports no failure on it, warnings included. A departure from a check that the Council
   accepted stands in the piece's code spec as a directed statement naming the check ID and the reason (E127).
   Write each statement through the commands, as [record-entries](references/record-entries.md) says.
5. Validate the realization you wrote: run
   `node <this skill's folder>/scripts/select.mjs --check <feature> --criteria R1,R2` over the project criteria you were given (`src/realization/check.spec.md`). It reads the file from disk, so a
   new, untracked `realization.md` is checked as any other is; never decide that it exists or is right by `git diff`.
   It exits 1 and lists every problem, each with its kind and the file and line: a line the grammar cannot parse, a
   criterion with no edge, a cited spec or heading that is not there, a test that has no file or no title, or an eval
   case that has no id. Fix each and run it again before returning. Run
   `node <this skill's folder>/scripts/select.mjs --trace <feature>` beside it and fix each problem it lists the same way, as part of
   this Write: it covers every criterion in force in the feature, including ones the call did not name. A criterion it
   names as unlisted gets its graph when the call named it, and otherwise a `- R<n>` line under `## Untraced`,
   not a graph (E133). Whether the edges are the right ones stays with you.
6. Return what changed: each file and symbol, and the criteria each serves, and that the realization was written or
   updated. Take the criteria each changed piece or test serves from
   `node <this skill's folder>/scripts/select.mjs --serves <piece or test>...` (`src/realization/serves.spec.md`), which reads the realization you wrote: name a piece
   as the edge's callee or its spec file, and a test as the realization writes it. A name it lists as serving no
   criterion has no edge: add one, or say why none belongs. Return no realization content: the caller never reads it.

### Write with a deletion

On a deletion (code-controller.spec.md E4 to E7), remove the feature's code and tests that no other feature uses, and keep
each part another feature uses. Update the code, tests, and documents of other features that referred to what you
removed. Return those changes, so the workflow reconciles them.

## Reconcile

<!-- ail id: reconcile; depends: references/record-entries.md, references/judge.md, ref:sdd.architect -->

Record the Council's hand edit of a code spec first, as [record-entries](references/record-entries.md) says (E139).

1. Induce statements from the code that changed. Give each statement the state `induced`, its source file in `sdd.from`, and the symbol in its record entry. A newer induction of a statement outweighs an older one.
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
   the gate's judge already graded these pieces, do not ask a second reader. When no subagent can be started, review
   nothing yourself and tell the Council the changed code was not judged, as judge step 4 says (E134).
6. Decide whether the change is conservative: it is when the induced statements agree with every settled statement.
   Conservative or not, the induced statements still go to `spec-controller` (step 7): conservative only says none of them
   conflicts.
7. Return, in order: what is for the Council (conflicts with settled statements, each naming only the smallest set of
   statements that conflict, as code-controller.spec.md E22 says, and induced purposes and goals), the
   induced statements with their sources, and whether the change is conservative. Return every statement you
   induced, each with the spec statement it matches, if any: one that agrees with an existing statement is still
   returned, so `spec-controller` reconciles it.

## Project criteria

<!-- ail id: project-criteria -->

On references to project criteria, such as `feature-a#R1, R2?` (the key is the citation ID), or an Ask for the project
criteria a change touches (code-controller.spec.md E65 to E77). Read the realization yourself; the caller does not.

1. For each referenced project criterion, read its collaboration graph in `realization.md`. A project criterion with no
   collaboration graph is `unevaluated`, listed as untraced (E68).
2. Select the tests involved from the realization's edges:
   `node <this skill's folder>/scripts/select.mjs <feature>#R1,R2` (several references may follow one another, and `--criteria <ref>` is the same). It prints JSON: for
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
4. Roll up each project criterion by script:
   `node <this skill's folder>/scripts/rules.mjs roll-up [--thin] <verdict>...`, over the edge and test verdicts of its realization. Pass `--thin` when step 3 found the mark, and
   no verdicts for an untraced criterion. It prints the criterion's `verdict`, `untraced`, and `thin` (E68 to E76).
   Never work out the worst verdict from the text.
5. Return one verdict per project criterion, keyed by its citation ID, with the edge and test verdicts as evidence
   (E67), and whether the gate passes, from `node <this skill's folder>/scripts/rules.mjs gate <verdict>...` over
   those project verdicts. Return no verdict per code criterion for a project reference.
6. For an Ask about a change that began in the code (the ask-code-first return), run
   `node <this skill's folder>/scripts/select.mjs --touches <changed file>...` (or `--since <rev>`, or `--piece <name>`) and return the project criteria it prints under
   `touches`, the reverse index of the realizations (E77); the caller then asks for their verdicts. Mention the
   `unmatched` files, which no edge stands on, so the caller can ask the Architect whether the realization lacks an edge.
   It prints the criteria refs only (`--edges` would add the edges and `via`, which this step never asks for); return
   them with no edges, no `via`, and no realization content.

## Derive tests

<!-- ail id: derive-tests; depends: #write, references/derive-tests.md, ref:sdd.builder.code.test, ref:sdd.builder.agent.test -->

On a Write that asks for the tests of referenced criteria, derived from their spec (code-controller.spec.md E116 to E118), follow
[`references/derive-tests.md`](references/derive-tests.md). Each test is built by `sdd.builder.code.test`, or by
`sdd.builder.agent.test` for a skill's eval cases, as step 4 of Write says. Change no code but tests, and return each criterion that
cannot become a test, or whose test would change, to the caller.

## Done when

<!-- ail id: done-when; depends: references/record-entries.md, ref:sdd.architect, ref:sdd.builder.code, ref:sdd.builder.code.test, ref:sdd.builder.agent.skill, ref:sdd.builder.agent.test -->

- **C1.** No statement induced from code was written to a project spec; induced statements were returned to the caller.
- **C2.** Each induced statement has its file in `sdd.from`, its symbol in its record entry, and each induced purpose or goal is marked for the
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
- **C7.** On Write with project criteria, the split was planned before any code changed, and each piece's code
  spec was updated, intent then criteria, before its code and tests.
- **C8.** On Write with project criteria, `realization.md` held one collaboration graph per referenced project
  criterion, each edge citing a piece's intent part or carrying an integration test, no criterion with a graph still
  listed under `## Untraced`, `select.mjs --trace <feature>` passing, and the return carried no realization content.
- **C9.** No project criterion got a check of its own: a project outcome needing a black-box test was written as an
  integration test on an edge of the realization.
- **C10.** A failure a rerun did not reproduce was recorded `flaky`, and a criterion whose standing row read `flaky`
  had its check run on its own `flakyReruns` times in a row: it left `flaky` only when every run passed, and the
  gate did not pass while any referenced criterion stayed `flaky`.
- **C11.** No criterion got `declined` or `known-issue` from the run: a declined criterion stayed `declined` with the
  run's verdict recorded beside it, a failing criterion the Council marked `known-issue` stayed `known-issue`, and
  neither failed the gate.
- **C12.** Each verdict row names the test or eval case it records.
- **C13.** On Write with a deletion, other features' documents that referred to the deleted feature were updated, and
  those changes were returned with the changes to their code and tests.
- **C14.** Each rule that needs no judgment (a check's verdict from its results, leaving `flaky`, the verdict a
  `declined` or `known-issue` row takes, a failure already there, a stale row, a project criterion's roll-up, and
  whether the gate passes, with the project's script and the standing rows) was decided by
  `scripts/rules.mjs`, not worked out from the text, and the tests a project criterion involves, by `scripts/select.mjs`.
- **C15.** On a known-issue mark, from the workflow, the criterion's row in `<name>.verdicts.md` reads `known-issue` with the Council's reason, written by `code-controller` from
  what the Council marked, and no criterion was marked `known-issue` that the Council did not mark.
- **C16.** On references to project criteria, `code-controller` read the realization itself, selecting the tests with
  `scripts/select.mjs`, and returned one verdict per project criterion with the edge and test verdicts as evidence: a
  criterion with no collaboration graph or named in the Ask's thin mark was `unevaluated`, and the rest were the worst
  verdict over their realization.
- **C17.** On an Ask for the project criteria a change touches, the reply came from
  `scripts/select.mjs --touches`, the reverse index of the realizations, and no realization content went to the caller.
- **C18.** After Derive tests, every referenced criterion ID except those of a skill-instruction use case names a test
  or group in the project's own suite, no `.feature` file was added for an agent to run, and no existing test's
  assertion changed.
- **C19.** At the gate, each changed piece was graded by a subagent that did not write it, from the Grade half of its
  builder reference and of `sdd.architect`, which edited nothing and was given none of the Write's reasoning, and the
  Reconcile review of structure was that same judge, not a second reader.
- **C20.** A judge finding made its piece `strained` and the gate did not pass; a departure accepted in the piece's
  code spec by check ID was not reported as a finding.
- **C21.** Each piece's verdict was recorded as one row keyed by the piece's spec file, with the judge's model, the
  judge ran on a model other than the producer's when one was available, and the record said when it did not.
- **C22.** A skill built by `sdd.builder.agent.skill` ended only when `skill check` reported no failure on it, warnings
  included, and the judge's grade of it was `skill check`'s result.
- **C23.** A judge finding sent back for remediation was substantiated or marked `contested` with its evidence, its rule
  was named and the piece swept for other instances, and the fix was re-derived from the rule, stopping when a round
  regressed what held.
- **C24.** When no subagent could be started for the judge, at the gate or in Reconcile's review, no piece was graded
  in the session, no judge row was recorded, the gate did not pass on an unjudged piece, and the reply told the
  Council the piece was not judged.
- **C25.** Each statement a Write changed was changed with its record entry ([record-entries](references/record-entries.md)).
