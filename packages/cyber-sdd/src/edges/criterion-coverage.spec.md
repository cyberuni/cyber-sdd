---
tests:
  - criterion-coverage.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.criterion-coverage: ./criterion-coverage.ts
  ail.imports.uncovered-edges: ./uncovered-edges.spec.md
  ail.imports.derive-tests: ../../skills/code-controller/references/derive-tests.md
  ail.imports.changes: ../sdd/changes.spec.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Criterion coverage: the criteria of a code spec nothing checks

The code spec of the rule `code-controller` runs as `scripts/rules.mjs uncovered` (parent R167, R184, R194). A criterion
that no test and no eval case names can read as met though nothing checks it. Finding one needs no judgment, so it is its
own piece, with its code in `src/edges/criterion-coverage.ts` and its criteria in its vitest tests. It differs from
[uncovered-edges](uncovered-edges.spec.md), this repository's own check: it ships with the skill, reads any project's
layout, and tells the change's own gaps from the older ones. It reads names only: whether a test decides the criterion
it names is the judge's to say (parent R246).

- **A1** (derived) `code-controller`, which runs it when it writes criteria and before it decides a gate.
  <!-- ail sdd.from: criterion-coverage -->

## Use cases

### **UC1** — List the criteria nothing checks, the change's own apart from the older ones (A1)

<!-- ail sdd.from: criterion-coverage -->

(derived)

- Trigger (derived) a Write that adds or rewords criteria, or a gate call.
  <!-- ail sdd.from: criterion-coverage -->
- Entry node (derived) `S` in the coverage flowchart.
  <!-- ail sdd.from: criterion-coverage -->
- Entry points (derived) `rules.mjs uncovered <code spec> --base <rev|none>` (primary).
  <!-- ail sdd.from: criterion-coverage -->
- Inputs (derived) the code spec, the change's base, and the test files and eval cases of the spec's package, as they are now.
  <!-- ail sdd.from: criterion-coverage -->
- Success (derived) as JSON, how many criteria the spec has, the uncovered ones the change added or reworded, and the older uncovered ones; nothing is edited and no test is run.
  <!-- ail sdd.from: criterion-coverage -->
- Extensions:
  - **UC1.1** (derived) The base is no revision, or the path is no code spec: a usage error (E14).
    <!-- ail sdd.from: criterion-coverage -->

## Decision graph

```mermaid
flowchart TD
  S([A code spec]) -->|E1: its decision graph, or its statements when it has none| crit[Its criteria]
  S -->|E2: an accepted departure| no[No criterion]
  crit -->|E3: a title in a test file of the spec names it| cov[Covered]
  crit -->|E4: a title that opens with the spec's name and the ID, in any test file| cov
  crit -->|E5: a title that cites it through a key| cov
  crit -->|E6: a bare ID in another spec's test file| unc[Uncovered]
  crit -->|E7: a test file of a language whose titles are not read names it| cov
  crit -->|E8: only a skipped or a to-do test names it| unc
  crit -->|E9: an eval case beside the spec names or grades it| cov
  unc -->|E10: the base does not have it| ch[Listed as changed]
  unc -->|E11: its words differ from the base| ch
  unc -->|E12: its words are the same at the base| old[Listed as older]
  B([The base]) -->|E13: none, or the spec is not in it| ch
  B -->|E14: no such revision, or no such spec| err[A usage error]
  unc -->|E16: only its state or its annotation differs| old
  unc -->|E17: the result says where it looked| looked[Which files count a bare ID, which only a named one, and the eval files]
```

- **E1** (derived) the criteria of a code spec are the edges its decision graph declares; with no graph, they are its statements labeled `E`.
  <!-- ail sdd.from: uncovered-edges#E1 -->
- **E2** (derived) a statement that accepts a departure from a check, by naming the check ID, is no criterion, since it says what does not apply and leaves nothing for a test to cover.
  <!-- ail sdd.from: code-controller#E127 -->
- **E3** (derived) a test covers a criterion when its title, or its group's, names the ID and its file is the spec's: a file `tests:` lists, one named for the spec, beside it or anywhere in its package, or one in the folder of a spec that is alone there.
  <!-- ail sdd.from: derive-tests -->
- **E4** (derived) a title that opens with the spec's name and the ID (`archive E3: ...`) covers the criterion from any test file of the package.
  <!-- ail sdd.from: uncovered-edges#E15 -->
- **E5** (derived) a title that writes the ID as `<key>#E3` covers it when the spec whose test file it is declares that key for this spec.
  <!-- ail sdd.from: criterion-coverage -->
- **E6** (derived) a bare ID in a test file that another spec lists, or that sits beside another spec under its name, is that spec's, and covers nothing here.
  <!-- ail sdd.from: criterion-coverage -->
- **E7** (derived) in the spec's own test file of a language other than JavaScript or TypeScript, any mention of the ID covers it, `test_e3_merged` included, so a project is not told of gaps it does not have.
  <!-- ail sdd.from: project-spec#R167 -->
- **E8** (derived) a skipped or a to-do test covers nothing, since it checks nothing.
  <!-- ail sdd.from: criterion-coverage -->
- **E9** (derived) an eval case under the spec's `evals/` covers each ID its `edges` names and each its `criteria` or `checks` grade. A `C` ID there is a criterion of the skill's `## Done when`: it stands for no `E` criterion, and only `edges` links the case to one.
  <!-- ail sdd.from: uncovered-edges#E6 -->
- **E10** (decided) an uncovered criterion the base does not have is listed under `changed` as `added`.
  <!-- ail sdd.from: changes#E3; sdd.decided-by: cyber-sdd#314 {Q27, O30} -->
- **E11** (decided) an uncovered criterion whose words differ from the base is listed under `changed` as `reworded`.
  <!-- ail sdd.from: changes#E3; sdd.decided-by: cyber-sdd#314 {Q27, O30} -->
- **E12** (decided) any other uncovered criterion is listed under `older`, and the command succeeds either way: what blocks the gate is `code-controller`'s to say.
  <!-- ail sdd.from: criterion-coverage; sdd.decided-by: cyber-sdd#314 {Q27, O30} -->
- **E13** (derived) with the base `none`, or a base that does not hold the spec, every criterion counts as added; a spec the change moved is compared with its text under the old path.
  <!-- ail sdd.from: criterion-coverage -->
- **E14** (derived) a base that is no revision, and a path that is no code spec, is a usage error, never an empty list.
  <!-- ail sdd.from: criterion-coverage -->
- **E16** (derived) a change to a state or an annotation alone rewords nothing, and an edge with no statement of its own is worded by its label.
  <!-- ail sdd.from: changes#E3 -->
- **E17** (assumed) when a criterion is uncovered, the result says where it looked: the test files whose titles cover it by its bare ID, that a title in any other test file covers it only as `<spec name> E<n>` or `<key>#E<n>`, the eval files, and that an `ail.imports` entry lists no test file.
  <!-- ail from: cyber-sdd#492; sdd.why: an uncovered criterion gave no way to tell which test would cover it -->
