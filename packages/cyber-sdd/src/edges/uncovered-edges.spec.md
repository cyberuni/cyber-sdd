---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/code-controller/code-controller.spec.md
tests:
  - parse-graph.test.ts
  - coverage.test.ts
  - uncovered-edges.test.ts
---

# Uncovered edges: the decision-graph edges no test or eval names

The functional spec of the script `check:edges` runs from its source, `src/edges/uncovered-edges.ts` (parent R167, R168,
R194). It is the repository's check, and no skill runs it, so no skill ships it (moved out of the `code-controller`
skill's `scripts/` by an agent 2026-12-14 to fix J138; was: `scripts/uncovered-edges.mjs`). A
functional spec's criteria are its tests, and the chain inside it runs from the decision graph's edges to the tests that
cover them (parent R168). Whether each edge has a test that names it needs no judgment, so it is its own piece, with its
code in `src/edges/` (`parse-graph.ts`, `coverage.ts`) and its entry in `src/edges/uncovered-edges.ts`,
and its criteria in its vitest tests (parent R194). It reads files and edits nothing. The same two modules serve the
piece-spec test (`piece-spec.test.ts`), which holds every piece spec under `src/` to the same rule with its vitest titles
as the coverage source. A vitest test can also cover an edge of a skill's functional spec when the test decides exactly
what the edge says; its title then names the spec as well as the edge (parent R214). Whether a test that names an edge decides it is not read here: the Builder that writes the test attests it by the name, and the judge that grades the piece grades it (parent R214, R246).

- A1 (induced, from `coverage.ts`) The repository's `verify`, which fails a change that leaves an edge of a functional spec uncovered or names one the
  graph does not declare.
- A2 (induced, from `coverage.ts`) `code-controller`, which reads an eval case's `edges` to know what the case decides.

## Use cases

### UC1 — List the edges of each functional spec that no eval case or vitest test covers (A1, A2)

- **Trigger:** `pnpm check:edges`, as part of `verify`, or a Builder checking its work.
- **Entry node:** `U` in the edges flowchart.
- **Entry points:** `uncovered-edges.ts [--json] [<skill folder>...]` (primary), run by `tsx` at the package root.
- **Inputs:** skill folders (by default every `skills/*/` folder holding a `*.spec.md`), each functional spec in them,
  the `evals.yaml` files under their `evals/` folder, and the `*.test.ts` files under `src/`.
- **Success:** for each spec, its declared edges, the uncovered ones, and the unknown ones, as lines or as JSON; exit 0
  when no spec has an uncovered or unknown edge, 1 otherwise.
- **Extensions:**
  - UC1.1 (induced, from `coverage.ts`) No spec declares any edge: a line says so and the exit is 0 (E13).

### UC2 — Read the edges a spec declares and the edges a test source names (A1)

- **Trigger:** the script reads a spec and its coverage source, or the piece-spec test reads a piece spec and its vitest
  files.
- **Entry node:** `P` in the edges flowchart.
- **Entry points:** `parseGraph(spec)`, `evalsCoverage(yaml)`, `testTitleCoverage(source)`, and `compare(declared,
  covered)` of `src/edges/` (primary).
- **Inputs:** a spec's text, and the text of an evals file or of a vitest file.
- **Success:** the declared edge IDs in numeric order, the covered IDs, and the declared, uncovered, and unknown lists.
- **Extensions:** none.

## Decision graph

```mermaid
flowchart TD
  P([A spec's text])
  P -->|E1: a label in a Mermaid block of the Decision graph section| de[Declared]
  P -->|E2: a table row or a bullet opening with an edge ID| de
  P -->|E3: the same ID twice| once[Declared once, in numeric order]
  P -->|E4: no Decision graph section, or text after its section| none[Nothing declared from there]
  P -->|E5: a heading line inside a code fence| sec[Does not end the section]
  C([A coverage source])
  C -->|E6: an edges field of an eval case| cv[Covered]
  C -->|E7: a vitest title that starts E and a number, a colon| pc[Covered, for a piece spec only]
  C -->|E15: a vitest title that starts the spec's name, E and a number, a colon| cv
  C -->|E16: a title that starts a name no checked spec has| ig[Ignored]
  C -->|E17: a test file under src/| cv
  U([The declared and the covered edges])
  U -->|E8: declared and not covered| un[Uncovered]
  U -->|E9: covered and not declared| uk[Unknown]
  U -->|E10: neither| ok[Clean]
  S([The script's run])
  S -->|E11: a folder given, or none given| dirs[The given folders, or each skills folder holding a spec]
  S -->|E12: any spec uncovered or unknown| ex1[Lists them, exit 1]
  S -->|E13: no spec declares an edge, none unknown| ex0[Says so, exit 0]
  S -->|E14: --json| js[The reports as JSON]
```

- E1 (induced, from `src/edges/parse-graph.ts` and the `check:edges` changeset): the edges a spec declares are the IDs
  in the labels of the Mermaid blocks of its `## Decision graph` section, in the forms `-->|E3: x|`, `-- E3: x -->`, and
  `-.->|E4|`.
- E2 (induced, from `parse-graph.ts`): a table row or a bullet that opens with an edge ID, in that section outside the
  Mermaid blocks, declares it too, since a spec may state its graph as a decision table or a state list.
- E3 (induced, from `parse-graph.ts`): an ID that the flowchart and the legend both name is declared once, and the IDs
  are in numeric order.
- E4 (induced, from `parse-graph.ts`): a spec with no `## Decision graph` section declares nothing, and a line after
  the next `## ` heading is not read.
- E5 (assumed): a line that starts with `## ` inside a code fence does not end the section, so a Mermaid block or an
  example cannot cut the graph short.
- E6 (induced, from `src/edges/coverage.ts`, parent R167; revised as directed by the Council 2026-12-08, Q169 O191: an eval case is not the only coverage of a functional spec's edge, see E15): an eval case covers the edges its `edges` field names, in any
  list of cases of the evals file (`trigger`, `outcome`, or another).
- E7 (induced, from `coverage.ts` and `piece-spec.test.ts`, parent R194; revised as directed by the Council 2026-12-08, Q169 O191): a vitest test whose title starts with an edge ID and a colon (`E4: ...`) covers that edge of a piece spec,
  so a piece spec's tests are its coverage source, and it covers no edge of a functional spec: the piece-spec test does
  not count a title that starts with a spec's name.
- E8 (induced, from the `check:edges` changeset): a declared edge no case or test names is uncovered.
- E9 (induced, from the `check:edges` changeset): an edge a case or test names that the graph does not declare is
  unknown, so a renumbered or deleted edge cannot leave a case pointing at nothing.
- E10 (induced, from `coverage.ts`): a spec is clean when it has no uncovered and no unknown edge, and a spec with no
  edges and no cases is clean.
- E11 (induced, from `uncovered-edges.ts`): with skill folders given, the script checks them; with none, it checks each
  `skills/*/` folder of the current directory that holds a `*.spec.md`, and it reads the `evals.yaml` files at any depth
  under the folder's `evals/` folder.
- E12 (induced, from `uncovered-edges.ts` and the `check:edges` changeset): the script prints each spec's edge count,
  each uncovered and unknown edge, and `ok` for a clean spec, and exits 1 when any spec is not clean, so `verify` fails.
- E13 (assumed): when no spec declares an edge and no case names one, the script prints that no spec declares edges
  and how many it checked, and exits 0, so a repository that has not yet written a decision graph does not fail.
- E14 (assumed): `--json` prints the reports (the spec, its declared, uncovered, and unknown edges) as one JSON array
  in place of the lines, with the same exit code.
- E15 (directed, the Council 2026-12-08, Q169 O191, amends O79; parent R214): a vitest test covers an edge of a
  functional spec when the test decides exactly what the edge says. Its title starts with the spec's name (the spec
  file's base name, so `spec-controller.spec.md` is `spec-controller`), a space, an edge ID, and a colon (`spec-controller E57: ...`), and it covers
  that edge of that spec. An edge such a title names that the spec does not declare is unknown, by E9.
- E16 (assumed): a title that starts with a name no checked spec has is ignored, since it is taken to be some other
  statement, not a coverage claim.
- E17 (directed, the Council 2026-12-08, Q169 O191): the script reads every `*.test.ts` file under `src/` of the
  current directory, at any depth, as a source of those titles, alongside the eval cases.
