<!-- ail 0.1; depends: judge-tests.md, tdd.md, ../SKILL.md#done-when, judge.md -->

# Write

<!-- ail depends: need-check.md, record-entries.md, builders.md, ref:cyber-sdd.architect -->

Follow [the need check](need-check.md) for each change, and before returning a question for the Council.

A question about a code spec that is not protected (a settled statement, a purpose or goal derived from code, a mark,
publishing, or scope) is yours when you are confident: decide it, record the statement `assumed` with the options, the
reason, and what made you confident, and list it in the return. Return it instead, with a recommendation and why you are
not confident, when its answer has no source and is costly to undo, sources or readings disagree, or a check that would
settle it could not run.

1. First load `cyber-sdd.architect` with the `reference` skill of `cyber-agentkit`, passing this skill's folder as the
   default; when it cannot be loaded, read its bundled default in `references/`, the file named
   `<reference name>.default.md`. Every Write does this, however small the change. Then read each referenced criterion in
   the spec, the spec's Non-goals, and `for-code.md` beside the spec when there is one: the statements a review moved out
   of it, each to be said by a code spec (code-controller.spec.md E154).
   A non-goal that states what a piece you change does or must not do is a rule of that piece, which binds it as a
   criterion does (code-controller.spec.md E161), such as "a refused commit hook stops the run". One that only says what
   the spec does not cover states no rule.
2. Plan the split (code-controller.spec.md E8), as the Architect, adding the project's own architecture concerns. From the
   project criteria and those concerns, decide which pieces of the
   implementation change or are added, each with its own code spec. Write the realization, as the Architect
   (code-controller.spec.md E15): for each referenced project criterion, a collaboration graph over those pieces under
   `## R<n>`; writing a criterion's graph removes its entry from the realization's `## Untraced` list (E132). Start a
   realization that does not exist with `node <this skill's folder>/scripts/rules.mjs create-spec realization <
   spec folder>`, which lists each criterion in force under `## Untraced`, and move a section within it with
   `move-section`; the edge lines are still written by hand. The edges
   are derived from how the code is split: a newer induction overrides one, and an edge the Council approves or
   directs is settled (parent R209). A project outcome needing a black-box test becomes an integration test on an
   edge of the realization, written by the Builder (code-controller.spec.md E14). Each edge is one line: its head
   `- **R<n>.<m>** (<state>) <caller> -> <callee>: [<cite>](<link>).` and its annotation, then one of four endings:
   - ``Tests: <owner> cases `<id>`.`` for eval cases, one or more IDs separated by `, `;
   - ``Tests: <owner> tests `<id>`.`` for tests, the same way;
   - `The script has no piece spec yet.`;
   - nothing.

   A file that carries a criterion and has no code spec, such as a skill's reference file, is still named by an edge
   (code-controller.spec.md E163): the callee is a name for the file, in letters, digits, and hyphens, or `script
   \`<path>\`` for a script, and the cite links the file itself, as `[run](<path to the file>)`. Write no code spec for
   it, and never cite another piece's spec in its place.

   An edge to an integration test instead ends its callee in ``integration test `<file>` `<title>`.`` and cites no
   piece (`src/realization/select.spec.md` E12). Any other line in an edge section is an error.
When the call carries a `TDD` line, follow [TDD](tdd.md) for steps 3 and 4.

3. For each piece, update its code spec first, or write one when the piece has none (code-controller.spec.md E8,
   E9): its intent, derived from the project criteria, then its criteria. Write each held statement into the code spec of its piece, then
   drop it with `node <this skill's folder>/scripts/rules.mjs release <spec folder>#<ID> --to <the code spec
   statement>`, never by hand, and return each as moved. Only then go to step 4.
4. As the Builder, change the code and tests so each criterion is met, and cite each edge of the realization: the
   called piece's intent part, or the integration test. Change nothing the criteria and the non-goals' rules of step 1 do not
   reach, beyond step 5's trace fixes. Build each such rule in every piece you change, changing the text or code that
   contradicts it, even where no criterion asks for that change. With a `Built along: <files>` line, remove
   from those files the code built along that no spec statement holds. Code that was there before, committed or not, stays, held or not; never restore or delete a file that held it;
   where the named parts do not show which is which, keep it and return it. Build each piece by
   the Build half of the reference its set and variant name, as [builders](builders.md) says; the Grade half is what
   the gate's judge grades the piece by (E122). With the default
   `cyber-sdd.builder.agent.skill`, an agent skill is finished only when `skill check` reports no failure on it that the change
   added, warnings included: one the skill already had at the change's base is returned apart, not fixed
   (code-controller.spec.md E164); one a repository or a user replaced is finished as its method says, with no `skill check` (E13). A departure from a check that the Council
   accepted stands in the piece's code spec as a decided statement naming the check ID and the reason (E127).
   Write each statement through the commands, as [record-entries](record-entries.md) says.
   Each criterion this Write adds or rewords gets its test in the same change, or its eval case for an agent skill, in
   the suite the piece already has (code-controller.spec.md E149). For a reworded one, compare the tests it has with the
   new text, update each that checks the old text, and return why any other still fits (E147). Then run
   `node <this skill's folder>/scripts/rules.mjs uncovered <the code spec> --base <the change's base>`
   (`src/edges/criterion-coverage.spec.md`) and add what is missing until it lists none under `changed`; return the ones
   under `older` as they are.
   It matches a test to a criterion by name alone: a title of the test or its group names the ID, in a file that is the
   spec's. A file is the spec's when the code spec lists it under `tests:` in its front matter, a path from the spec's
   folder, when it is named for the spec (`<name>.test.ts`), or when it sits in the folder of a spec that is alone there.
   In another test file the title names it as `<name> E<n>` or `<key>#E<n>`. For a skill, an eval case under the spec's
   `evals/` names it under `edges`. So list a test file that is named for something else under `tests:`, by hand; an
   `ail.imports` entry lists no test file. Its `looked` field says where it looked.
5. Check the realization you wrote: run
   `node <this skill's folder>/scripts/select.mjs --check <feature> --criteria R1,R2` over the project criteria you were given (`src/realization/check.spec.md`). It reads the file from disk, so a
   new, untracked `realization.md` is checked as any other is; never decide that it exists or is right by `git diff`.
   It exits 1 and lists every problem, each with its kind and the file and line: a line the grammar cannot parse, a
   criterion with no edge, a cited spec or heading that is not there, a test that has no file or no title, or an eval
   case that has no id. Fix each and run it again before returning. Run
   `node <this skill's folder>/scripts/select.mjs --trace <feature>` beside it and fix each problem it lists the same way, as part of
   this Write: it covers every criterion in force in the feature, including ones the call did not name. A criterion it
   names as unlisted gets its graph when the call named it, and otherwise a `- R<n>` line under `## Untraced`,
   added by hand, with that section when the file has none, not a graph (E133): the call's scope is no reason to leave it
   unlisted. Whether the edges are the right ones stays with you.
6. Return what changed: each file and symbol, and the criteria each serves, and that the realization was written or
   updated, and each non-goal's rule you did not build, as unmet, with why. When the call sends back a judge finding, follow [Remediate a finding](judge.md#remediate-a-finding), and say
   what substantiates it (or why it is contested), its rule, and each other place in the piece you checked for that rule
   and what you found. Take the criteria each changed piece or test serves from
   `node <this skill's folder>/scripts/select.mjs --serves <piece or test>...` (`src/realization/serves.spec.md`), which reads the realization you wrote: name a piece
   as the edge's callee or its spec file, and a test as the realization writes it. A name it lists as serving no
   criterion has no edge: add one, or say why none belongs. Return no realization content: the caller never reads it.

## The tests of project criteria

A test that decides a project criterion is judged against it before it counts (see [judge the tests](judge-tests.md)).
Your unit tests for code specs are not judged this way.

- Write the tests and the code in any order, or together. Before you return the tests, complete them: each project
  criterion this Write adds or changes that a test decides has one, its ID in the name, against behavior seen from
  outside, in files of their own, apart from the tests of your code specs. Return those files.
- A `sealed: <files>` line names tests already judged. Change one only when its criterion changed, and
  return it to be judged again. Delete, skip, or exclude none, and write no code that serves only the values they use.
- When a sealed test is wrong, such as one that contradicts its criterion or cannot be satisfied, leave it and the
  behavior it checks unmet, finish the rest, and return a test finding: the file, the test, the criterion, and the
  evidence. Never work around it, and never leave it unreported.

## Write for a feature that starts from its code

When the call says the feature starts from its existing code (code-controller.spec.md E143), follow the steps above to
write each piece's code spec and the realization, and change no code and no test: the code is the evidence. Cite the
tests that already decide a criterion. Give a criterion the code does not meet its collaboration graph too, and return
it as not met, naming the code; do not fix it. Return each criterion `rules.mjs uncovered` lists too, since this Write
adds no test.

## Write with a deletion

On a deletion (code-controller.spec.md E4 to E7), remove the feature's code and tests that no other feature uses, and keep
each part another feature uses. Remove the code spec of each removed piece with `remove-spec`, run again when it only marked the file,
and drop each citation of the deleted feature from a code spec you keep: while one is left, `spec-controller` cannot finish
removing the spec. Update the code, tests, and documents of other features that referred to what you
removed. Return those changes, so the workflow reconciles them.

## Done when

- **C4.** Each piece a Write changed was built or changed by the method its set and variant name, `cyber-sdd.builder.<set>[.<variant>]`:
  an agent skill by `cyber-sdd.builder.agent.skill` (by default, the `skill` skill of `cyber-agentkit`), not edited by hand,
  code and its tests by `cyber-sdd.builder.code` and `cyber-sdd.builder.code.test`, and a skill's evals by `cyber-sdd.builder.agent.test`.
- **C6.** On Write with a deletion, the feature's code and tests no other feature uses are gone, each part another
  feature uses remains, and the changes to other features' code and tests were returned.
- **C7.** On Write with project criteria, the split was planned before any code changed, and each piece's code
  spec was updated, intent then criteria, before its code and tests.
- **C8.** On Write with project criteria, `realization.md` held one collaboration graph per referenced project
  criterion, each edge citing a piece's intent part or carrying an integration test, no criterion with a graph still
  listed under `## Untraced`, `select.mjs --trace <feature>` passing, and the return carried no realization content.
- **C9.** No project criterion got a check of its own: a project outcome needing a black-box test was written as an
  integration test on an edge of the realization.
- **C13.** On Write with a deletion, other features' documents that referred to the deleted feature were updated, and
  those changes were returned with the changes to their code and tests.
- **C23.** A judge finding sent back for remediation was substantiated or marked `contested` with its evidence, its rule
  was named and the piece swept for other instances, and the fix was re-derived from the rule, stopping when a round
  regressed what held.
- **C27.** On a Write for a feature that starts from its code, each piece had a code spec and each referenced criterion
  a graph in `realization.md`, no code or test changed, and each criterion the code does not meet was returned as not met.
- **C30.** Each criterion a Write added or reworded, but on a Write for a feature that starts from its code, has a test
  or an eval case in the suite its piece already had, and `rules.mjs uncovered` lists none under `changed`.
- **C31.** A Write returned the tests of its project criteria complete, changed no sealed test whose criterion did not
  change, and returned each sealed test found wrong as a test finding.
- **C36.** On Write, each statement held in `for-code.md` was written into a code spec and then dropped with `rules.mjs
  release`; none was left out or deleted by hand.
- **C37.** On a Write with a `Built along:` line, the code built along that no spec statement holds was removed from the
  named files, and code that was there before stayed.
