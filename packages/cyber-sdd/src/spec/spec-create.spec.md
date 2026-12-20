---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - spec-create.test.ts
metadata:
  ail: "1.0"
---

# Create a spec file through the spec reference graph

The functional spec of the commands that create a spec file (spec-integrity UC26, R377, R378, R379, R380, R438, R443, R446, R467, R498, R503, R504, R509), with their code in `src/spec/spec-create.ts` and their criteria in its vitest tests. `createDesignSpec` creates a design spec's `spec.md`, the project's root or a child of a design spec with its link to the parent's terms and its row in the parent's table of children; `createFunctionalSpec` creates a functional spec (`*.spec.md`) whose `implements:` declares a key and a path for each file it implements. The change is one edit set through the write step, which checks it whole and writes it with the registry, or writes nothing. The command adds no entry for a child's parent (R509), and writes no record entry, since the new file holds no statement with an ID.

- A1 (induced) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs create-spec` (spec-integrity A8).
  <!-- ail id: A1; sdd.from: src/spec/spec-create.ts, spec-integrity#R377 -->

## Use cases

### UC1 — Create a spec file (A1)

- **Trigger:** an agent adds a design spec, a child of one, or a functional spec.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `createDesignSpec(root, input)` and `createFunctionalSpec(root, input)` in `src/spec/spec-create.ts` and `rules.mjs create-spec` (primary).
- **Inputs:** for a design spec, its name, its parent, its title, and its outcome sentence; for a functional spec, its path, its title, and the files it implements, each with its key or none.
- **Success:** the file is in its place with its title, a child with its row in the parent's table of children, and the registry is written with it, or a refusal that names why and writes nothing.
- **serves:** spec-integrity#R377
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Create a spec file])
  U -->|E1: a child design spec| o1[A child with its link and its row, the table made when there is none]
  U -->|E2: a second child| o2[The row added after the rows the table has]
  U -->|E3: a child of a nested design spec| o3[A child of a nested design spec, a README.md parent found]
  U -->|E4: the root design spec| o4[The root design spec, no link and no table]
  U -->|E5: the registry| o5[The registry written with the files]
  U -->|E6: a folder that exists| o6[Refused, the folder named]
  U -->|E7: a root that exists| o7[Refused, the file named]
  U -->|E8: a parent that does not exist| o8[Refused, the parent named]
  U -->|E9: a parent that is no design spec| o9[Refused, nothing written]
  U -->|E10: a delivery or layer name| o10[Refused, nothing written]
  U -->|E11: a missing input| o11[Refused as usage, nothing written]
  U -->|E12: a functional spec| o12[A functional spec with a keyed implements: record]
  U -->|E13: an entry path| o13[Entry paths relative to the spec's folder]
  U -->|E14: no file to implement| o14[A title and the opt-in alone]
  U -->|E15: two derived keys alike| o15[Distinct keys, the same for the same input]
  U -->|E16: a key the agent gives| o16[The key given kept]
  U -->|E17: a file that exists| o17[Refused, the file named]
  U -->|E18: a bad path or title| o18[Refused as usage or outside, nothing written]
  U -->|E19: a key that breaks the rule| o19[Refused, the key named]
  U -->|E20: a key twice| o20[Refused, the key named]
  U -->|E21: a second entry for one file| o21[Refused, the entry named]
  U -->|E22: a path that names no file| o22[Refused by the write step, nothing written]
  U -->|E23: a file that is no spec file| o23[Refused, the entry named]
  U -->|E24: a file changed after it was read| o24[Refused, the file that changed named]
  U -->|E25: a failure before the writes| o25[Refused, nothing written, the registry named]
  U -->|E26: a failure during the writes| o26[The files written reported, none undone]
  U -->|E27: a project with no registry| o27[The registry made from the files]
  U -->|E28: the skill script and the command line| o28[The same result as the functions]
```

- E1 (induced) a child design spec is created in its place with its title, its outcome sentence, its link to the parent's terms, and its row in the parent's table of children, the table made when the parent has none, and no `imports:` or `implements:` entry for the parent; the check reports no invalid reference (UC26.8, R377, R438, R443, R509).
  <!-- ail id: E1; sdd.from: spec-integrity#UC26.8, spec-integrity#R377, spec-integrity#R438, spec-integrity#R443, spec-integrity#R509 -->
- E2 (induced) a second child adds its row after the rows the parent's table has, with the skill the agent gives, a `|` in a cell escaped, and an outcome state heavier than `assumed` carrying the sources the agent gives (R377, R438).
  <!-- ail id: E2; sdd.from: spec-integrity#R377, spec-integrity#R438 -->
- E3 (induced) a child of a design spec nested in the tree, named by its folder or its file, links the parent's own file, a parent written `README.md` is found beside one written `spec.md`, and no other spec file changes (R413, R438, R443).
  <!-- ail id: E3; sdd.from: spec-integrity#R377, spec-integrity#R413, spec-integrity#R438, spec-integrity#R443 -->
- E4 (induced) with no name and no parent, the project's root design spec is created, with no link to a parent and no table of children (R377, R413).
  <!-- ail id: E4; sdd.from: spec-integrity#R377, spec-integrity#R413 -->
- E5 (induced) the registry is written with the files, and the new file adds no statement to it (R320, R391).
  <!-- ail id: E5; sdd.from: spec-integrity#R320, spec-integrity#R391 -->
- E6 (induced) a child whose folder already exists is refused, the folder named, and no file is changed (UC26.1, R378).
  <!-- ail id: E6; sdd.from: spec-integrity#UC26.1, spec-integrity#R378 -->
- E7 (induced) a root design spec that already exists is refused, the file named, and no file is changed (UC26.1, R378).
  <!-- ail id: E7; sdd.from: spec-integrity#UC26.1, spec-integrity#R378 -->
- E8 (induced) a parent that does not exist, a folder or a file, or a project with no root design spec, is refused, the parent named, and no file is changed (UC26.2, R379).
  <!-- ail id: E8; sdd.from: spec-integrity#UC26.2, spec-integrity#R379 -->
- E9 (induced) a parent that is no design spec of the project's tree, a functional spec or a spec outside `.agents/spec/`, is refused and no file is changed (R413).
  <!-- ail id: E9; sdd.from: spec-integrity#R413 -->
- E10 (induced) a child named for a delivery or a layer (V13), in any case, is refused and no file is changed (UC26.3, R380).
  <!-- ail id: E10; sdd.from: spec-integrity#UC26.3, spec-integrity#R380 -->
- E11 (induced) no title, no outcome, one that holds a line break, an unknown state, a name that is no folder name, or a parent with no name is refused as usage and no file is changed (R377).
  <!-- ail id: E11; sdd.from: spec-integrity#R377 -->
- E12 (induced) a functional spec is created in its place with its title and an `implements:` that declares a key and a path for each file it implements, a key derived as R498 says when the agent gives none, and the check reports no invalid reference (R377, R446, R467, R498).
  <!-- ail id: E12; sdd.from: spec-integrity#R377, spec-integrity#R446, spec-integrity#R467, spec-integrity#R498 -->
- E13 (induced) an entry's path is written relative to the functional spec's folder, beginning `./` or `../`, and the file is made with the folders above it (R377, R446).
  <!-- ail id: E13; sdd.from: spec-integrity#R377, spec-integrity#R446 -->
- E14 (induced) a functional spec given no file to implement has its title and its opt-in alone (R377, R532).
  <!-- ail id: E14; sdd.from: spec-integrity#R377, spec-integrity#R532 -->
- E15 (induced) two files that derive one key are given distinct keys, the same for the same input (R498, R503).
  <!-- ail id: E15; sdd.from: spec-integrity#R498, spec-integrity#R503 -->
- E16 (induced) a key the agent gives is kept, and a key derived for another entry never takes it (R498, R503).
  <!-- ail id: E16; sdd.from: spec-integrity#R498, spec-integrity#R503 -->
- E17 (induced) a functional spec file, or a folder of its name, that already exists is refused, named, and no file is changed (UC26.1, R378).
  <!-- ail id: E17; sdd.from: spec-integrity#UC26.1, spec-integrity#R378 -->
- E18 (induced) a path that does not end `.spec.md`, a path outside the project, or no title is refused and no file is changed (R377).
  <!-- ail id: E18; sdd.from: spec-integrity#R377 -->
- E19 (induced) a key that breaks the key rule is refused, the key named, and no file is changed (UC26.11, R446, R467).
  <!-- ail id: E19; sdd.from: spec-integrity#UC26.11, spec-integrity#R446, spec-integrity#R467 -->
- E20 (induced) a key declared twice is refused, the key named, and no file is changed (UC26.11, R503).
  <!-- ail id: E20; sdd.from: spec-integrity#UC26.11, spec-integrity#R503 -->
- E21 (induced) a second entry for one file, written alike or through another path, is refused, the entry named, and no file is changed (UC26.11, R504).
  <!-- ail id: E21; sdd.from: spec-integrity#UC26.11, spec-integrity#R504 -->
- E22 (induced) an entry whose path names no file, or leaves the project, would create an invalid reference and is refused by the write step, with no file changed (UC26.5, R384).
  <!-- ail id: E22; sdd.from: spec-integrity#UC26.5, spec-integrity#R384 -->
- E23 (induced) an entry whose path names a file that is no spec file is refused, the entry named, and no file is changed (R446, R507).
  <!-- ail id: E23; sdd.from: spec-integrity#R446, spec-integrity#R507 -->
- E24 (induced) a file the change writes, the parent's table or another, that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC26.4, R364).
  <!-- ail id: E24; sdd.from: spec-integrity#UC26.4, spec-integrity#R364 -->
- E25 (induced) a failure found before the writes, such as a registry that cannot be read, leaves every file as it was and names the registry (UC26.5, R320, R397).
  <!-- ail id: E25; sdd.from: spec-integrity#UC26.5, spec-integrity#R320, spec-integrity#R397 -->
- E26 (induced) a failure during the writes is not undone, and the command reports the files it wrote (UC26.5, R320).
  <!-- ail id: E26; sdd.from: spec-integrity#UC26.5, spec-integrity#R320 -->
- E27 (induced) a project with no registry gets one made from the files with the creation, in the same write (R391, R396).
  <!-- ail id: E27; sdd.from: spec-integrity#R391, spec-integrity#R396 -->
- E28 (induced) `rules.mjs create-spec` of the `spec-controller` skill gives the result of `createDesignSpec` and `createFunctionalSpec` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail id: E28; sdd.from: spec-integrity#R342 -->
