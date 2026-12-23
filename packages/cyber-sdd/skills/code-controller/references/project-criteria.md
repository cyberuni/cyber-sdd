<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Project criteria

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
   or `vitest -t`), passing it the `pattern` the script prints for a test, never a pattern of your own, and never the project's whole test script, and report no other test's result (E66); a criterion the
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

## Done when

- **C16.** On references to project criteria, `code-controller` read the realization itself, selecting the tests with
  `scripts/select.mjs`, and returned one verdict per project criterion with the edge and test verdicts as evidence: a
  criterion with no collaboration graph or named in the Ask's thin mark was `unevaluated`, and the rest were the worst
  verdict over their realization.
- **C17.** On an Ask for the project criteria a change touches, the reply came from
  `scripts/select.mjs --touches`, the reverse index of the realizations, and no realization content went to the caller.
