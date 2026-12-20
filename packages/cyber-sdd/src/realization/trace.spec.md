---
implements:
  - ../../.agents/spec/README.md
tests:
  - trace.test.ts
sources:
  cyber-sdd: https://github.com/cyberuni/cyber-sdd
imports:
  trace: ./trace.ts
  project-spec: ../../.agents/spec/README.md
  select: ./select.ts
  check: ./check.spec.md
metadata:
  ail: "1.0"
---

# Trace: each criterion in force is graphed or listed untraced

The functional spec of the script `check:trace` and `code-controller`'s Write run as `scripts/select.mjs --trace
[<feature>]` (parent R254, R190, R195). A design spec's realization holds a collaboration graph for some of its criteria; R254 makes the rest visible,
in every design spec of the repository: each criterion in force either has a graph or is named in the realization's
list of untraced criteria, no graph or entry names a criterion that is not in force, and no section holds no edge.
Which criteria are in force, which have a graph, and which are listed is
read off two files without judgment, so it is its own piece (parent R194), with its code in
`src/realization/trace.ts` beside the realization's parse, and its criteria in its vitest tests. It reads the files and
edits nothing. Whether a graph is the right one stays with the Architect, and whether `select.mjs --check` accepts its
edges stays with that check (`check.spec.md`).

- A1 (induced) The repository's `verify`, which runs `check:trace` over every design spec, so a change
  that leaves a criterion in force untraced and unlisted fails.
  <!-- ail id: A1; sdd.from: trace -->
- A2 (induced) The Council, which runs it by hand over a design spec and its realization.
  <!-- ail id: A2; sdd.from: trace -->
- A3 (directed) `code-controller`'s Write, which runs it over the
  feature it wrote a realization for, before it returns, and fixes each problem it lists (`code-controller.spec.md`
  E133), so the rule holds in any repository that uses SDD.
  <!-- ail id: A3; sdd.from: project-spec#R254; sdd.decided-by: Council 2026-12-14 {Q32, O79} -->

## Use cases

### UC1 — Check that each criterion in force is graphed or listed untraced (A1, A2, A3)

- **Trigger:** `pnpm check:trace`, as part of `verify`, `code-controller`'s Write before it returns, or the Council
  checking a realization.
- **Entry node:** `T` in the trace flowchart.
- **Entry points:** `select.mjs --trace [<feature>] [--root <dir>] [--verbose]` (primary).
- **Inputs:** a feature's key, or none for every design spec (E11), and the root holding `.agents/spec/`; the key
  `parent` is the spec root, as `check.spec.md` E10 says.
- **Success:** exit 0 and `ok`, with each spec's criteria in force, its graphed ones, and its untraced ones, when each
  criterion in force is in exactly one of the two, nothing else is named, and every section holds an edge; otherwise
  exit 1 and every problem, each with its kind, the criterion, and the file and line.
- **serves:** parent#R254
- **Extensions:**
  - UC1.1 (induced) The design spec does not exist, or the realization holds a line its form does
    not accept: one problem naming the file and the first malformed line, and nothing else in that spec is checked
    (E5).
    <!-- ail id: UC1.1; sdd.from: trace -->
  - UC1.2 (induced) The key is not a feature key such as `parent`, or there is more than one: a usage
    error, and nothing is printed (E9).
    <!-- ail id: UC1.2; sdd.from: select -->

## Decision graph

```mermaid
flowchart TD
  A([No feature key])
  A -->|E11: each design spec under .agents/spec/, as its key| T
  T([A feature key])
  T -->|E1: the statements under the spec's Criteria| inforce[The criteria in force]
  T -->|E2: each section with at least one edge| graphed[The graphed criteria]
  T -->|E3: each entry line under Untraced| listed[The listed criteria]
  T -->|E5: no spec, or a line the form rejects| mal[One problem, and nothing else is checked]
  T -->|E9: not a feature key, or more than one| use[A usage error, and nothing is printed]
  inforce --> cmp{Compare}
  graphed --> cmp
  listed --> cmp
  cmp -->|E4: a criterion in force neither graphed nor listed| p1[A problem: unlisted]
  cmp -->|E6: a section or entry naming no criterion in force| p2[A problem: not in force]
  cmp -->|E7: a criterion both graphed and listed| p3[A problem: graphed and listed]
  cmp -->|E10: a section holding no edge| p4[A problem: no edge]
  cmp -->|E8: every problem is listed, and any fails the command| out[Exit 1 with the problems, or exit 0 and ok]
```

- E1 (induced) the criteria in force are the statements of the feature's design spec, the file in the folder
  `check.spec.md` E10 names that the realization's front matter declares (E2), or `README.md` there when the feature
  has no realization, whose ID is `R<n>`, that sit under its level-2 heading
  `## Criteria`, down to the next level-2 heading, at any depth of its subsections, and every one is in force, since no statement is kept as retired (cyber-sdd#289 Q125 O315).
  This holds on the spec root, where the criteria sit under both `### UC*` and `### The plugin's use cases`. A statement whose state cannot be read is in force.
  <!-- ail id: E1; sdd.from: project-spec#R254; sdd.decided-by: Council 2026-12-20, cyber-sdd#289 {Q413, O771, Q402, O747} -->
- E2 (directed) a criterion is graphed when the realization has a section
  `## R<n>`, as `select.spec.md` E12 to E15 read it, holding at least one edge; a section with no edge is no
  graph, as `check.spec.md` E1 says, and is a problem of its own (E10). The bare `R<n>` names a criterion of the design
  spec the realization's front matter declares in `implements:`, under any key that follows the key rule, as
  `spec-integrity: ./README.md` or `spec: ./README.md`, a file beside it (the first entry that names one, when it holds
  several); a realization with no such front matter is a file the form rejects (E5).
  <!-- ail id: E2; sdd.decided-by: Council 2026-12-14 D7, Council 2026-12-20, cyber-sdd#289 {Q413, O771, Q402, O747} -->
- E3 (directed) the list of untraced criteria is
  the section `## Untraced` of the realization, down to the next level-2 heading or the end of the file. It holds blank
  lines and entry lines only, each entry `- R<n>` naming one criterion of the design spec the front matter declares (E2),
  with nothing after it. Any other line in it, such as an entry written `- <feature>#R<n>`, or an entry that appears
  twice is a line the form rejects (E5). A realization with no `## Untraced` section lists no criterion. Prose about the list goes in
  the file's opening prose, before the first section. `select.mjs` reads no line of it (`select.spec.md` E16).
  <!-- ail id: E3; sdd.from: project-spec#R254; sdd.decided-by: Council 2026-12-20, cyber-sdd#289 {Q413, O771, Q402, O747} -->
- E4 (directed) a criterion in force that is neither graphed nor listed is a problem naming the
  criterion.
  <!-- ail id: E4; sdd.from: project-spec#R254 -->
- E5 (directed) a design spec that does not exist, or a realization holding a line that
  `select.spec.md`'s grammar or E3 rejects, is one problem naming the file and the first malformed line, and nothing
  else in that spec is checked against files that cannot be read. A realization that does not exist is read as an
  empty one: it graphs and lists nothing, so each criterion in force is unlisted (E4).
  <!-- ail id: E5; sdd.decided-by: Council 2026-12-14 D8 -->
- E6 (directed) a section or an entry that names a criterion that is not in force, one the spec
  does not hold, is a problem naming the line.
  <!-- ail id: E6; sdd.from: project-spec#R254 -->
- E7 (assumed) a criterion both graphed and listed is a problem naming the entry's line, since the list claims it has
  no graph; the entry is removed when its graph is written.
  <!-- ail id: E7 -->
- E8 (assumed) the check lists every problem it finds, not the first, and exits 1
  when it finds any, so one pass fixes them all; a clean check exits 0 and reports the criteria in force, the graphed
  ones, and the listed ones.
  <!-- ail id: E8; sdd.from: check#E8 -->
- E9 (directed) a key that is not a feature key,
  lowercase letters, digits, and hyphens such as `parent`, or more than one key, is a usage error (exit 2) that prints
  nothing.
  <!-- ail id: E9; sdd.from: check#E9; sdd.decided-by: Council 2026-12-14 D8 -->
- E10 (directed) a section `## R<n>` that holds no edge is a problem naming its
  line, since a collaboration graph has at least one edge, whether or not the criterion is also listed; E4 and E6 judge
  the criterion it names as they would without the section.
  <!-- ail id: E10; sdd.decided-by: Council 2026-12-14 D7, Council 2026-12-20, cyber-sdd#289 {Q413, O771, Q402, O747} -->
- E11 (directed) with no key, the check runs over every design spec under `.agents/spec/`:
  `parent` when the spec root holds a `README.md` or a `realization.md`, then each folder under it that holds either,
  each against its own realization. It lists each spec's result, as `{ ok, traces }`, and fails when any spec has a
  problem; a spec with no criteria and no realization passes, as nothing is in force and nothing is named.
  <!-- ail id: E11; sdd.decided-by: Council 2026-12-14 D8 -->
