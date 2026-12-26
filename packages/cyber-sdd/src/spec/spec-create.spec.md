---
tests:
  - spec-create.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.spec-create: ./spec-create.ts
  ail.imports.project-spec: ../../.agents/spec/README.md
---

# Create a spec file through the spec reference graph

The code spec of the commands that create a spec file (spec-integrity UC26, R377, R378, R379, R380, R438, R443, R446, R467, R498, R503, R504, R509), with their code in `src/spec/spec-create.ts` and their criteria in its vitest tests. `createProjectSpec` creates a project spec's `spec.md`, the project's root or a child of a project spec with its link to the parent's terms and its row in the parent's table of children; `createCodeSpec` creates a code spec (`*.spec.md`) whose `implements:` declares a key and a path for each file it implements. The change is one edit set through the write step, which checks it whole and writes it with the registry, or writes nothing. The command adds no entry for a child's parent (R509). Each new file holds its sections, ready for `create`, and a project spec's outcome line has its entry in the record beside it.

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs create-spec` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R377, spec-create -->

## Use cases

### **UC1** — Create a spec file (A1)

<!-- ail sdd.from: spec-create; sdd.serves: spec-integrity#R377 -->

(derived)

- **Trigger:** an agent adds a project spec, a child of one, or a code spec.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `createProjectSpec(root, input)` and `createCodeSpec(root, input)` in `src/spec/spec-create.ts` and `rules.mjs create-spec` (primary).
- **Inputs:** for a project spec, its name, its parent, its title, and its outcome sentence; for a code spec, its path, its title, and the files it implements, each with its key or none.
- **Success:** the file is in its place with its title, a child with its row in the parent's table of children, and the registry is written with it, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Create a spec file])
  U -->|E1: a child project spec| o1[A child with its link and its row, the table made when there is none]
  U -->|E2: a second child| o2[The row added after the rows the table has]
  U -->|E3: a child of a nested project spec| o3[A child of a nested project spec, a README.md parent found]
  U -->|E4: the root project spec| o4[The root project spec, no link and no table]
  U -->|E5: the registry| o5[The registry written with the files]
  U -->|E6: a folder that exists| o6[Refused, the folder named]
  U -->|E7: a root that exists| o7[Refused, the file named]
  U -->|E8: a parent that does not exist| o8[Refused, the parent named]
  U -->|E9: a parent that is no project spec| o9[Refused, nothing written]
  U -->|E10: a delivery or layer name| o10[Refused, nothing written]
  U -->|E11: a missing input| o11[Refused as usage, nothing written]
  U -->|E12: a code spec| o12[A code spec with a keyed implements: record]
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
  U -->|E29: the record of the outcome| o29[The entry written beside the new spec]
  U -->|E30: the sections of a root project spec| o30[Every section V1 requires, with its placeholder]
  U -->|E31: the sections of a child project spec| o31[The child sections, with their placeholders]
  U -->|E32: the sections of a code spec| o32[Use cases and an empty Decision graph]
  U -->|E33: a child gains its first child| o33[It gains References]
  U -->|E34: a realization| oE34[The spec declared, each criterion untraced]
  U -->|E35: a realization that cannot be made| oE35[Refused]
```

- **E1** (derived) a child project spec is created in its place with its title, its outcome sentence, whose annotation is on the next line, at the margin, its link to the parent's terms, and its row in the parent's table of children, the table made when the parent has none, and no `imports:` or `implements:` entry for the parent; the check reports no invalid reference (UC26.8, R377, R438, R443, R509).
  <!-- ail sdd.from: spec-integrity#{UC26.8, R377, R438, R443, R509}; sdd.decided-by: Council 2026-12-24 -->
- **E2** (derived) a second child adds its row after the rows the parent's table has, with the skill the agent gives, a `|` in a cell escaped, and an outcome state heavier than `assumed` carrying the sources the agent gives (R377, R438).
  <!-- ail sdd.from: spec-integrity#{R377, R438} -->
- **E3** (derived) a child of a project spec nested in the tree, named by its folder or its file, links the parent's own file, a parent written `README.md` is found beside one written `spec.md`, and no other spec file changes (R413, R438, R443).
  <!-- ail sdd.from: spec-integrity#{R377, R413, R438, R443} -->
- **E4** (derived) with no name and no parent, the project's root project spec is created, with no link to a parent and no table of children (R377, R413).
  <!-- ail sdd.from: spec-integrity#{R377, R413} -->
- **E5** (derived) the registry is written with the files, and the new file adds no statement to it (R320, R391).
  <!-- ail sdd.from: spec-integrity#{R320, R391} -->
- **E6** (derived) a child whose folder already exists is refused, the folder named, and no file is changed (UC26.1, R378).
  <!-- ail sdd.from: spec-integrity#{UC26.1, R378} -->
- **E7** (derived) a root project spec that already exists is refused, the file named, and no file is changed (UC26.1, R378).
  <!-- ail sdd.from: spec-integrity#{UC26.1, R378} -->
- **E8** (derived) a parent that does not exist, a folder or a file, or a project with no root project spec, is refused, the parent named, and no file is changed (UC26.2, R379).
  <!-- ail sdd.from: spec-integrity#{UC26.2, R379} -->
- **E9** (derived) a parent that is no project spec of the project's tree, a code spec or a spec outside `.agents/spec/`, is refused and no file is changed (R413).
  <!-- ail sdd.from: spec-integrity#R413 -->
- **E10** (derived) a child named for a delivery or a layer (V13), in any case, is refused and no file is changed (UC26.3, R380).
  <!-- ail sdd.from: spec-integrity#{UC26.3, R380} -->
- **E11** (derived) no title, no outcome, one that holds a line break, an unknown state, a name that is no folder name, or a parent with no name is refused as usage and no file is changed (R377).
  <!-- ail sdd.from: spec-integrity#R377 -->
- **E12** (derived) a code spec is created in its place with its title and an `implements:` that declares a key and a path for each file it implements, a key derived as R498 says when the agent gives none, and the check reports no invalid reference (R377, R446, R467, R498).
  <!-- ail sdd.from: spec-integrity#{R377, R446, R467, R498} -->
- **E13** (derived) an entry's path is written relative to the code spec's folder, beginning `./` or `../`, and the file is made with the folders above it (R377, R446).
  <!-- ail sdd.from: spec-integrity#{R377, R446} -->
- **E14** (derived) a code spec given no file to implement has its title, its opt-in, and its Use cases and Decision graph sections alone
  <!-- ail sdd.from: spec-integrity#{R377, R532} -->
- **E15** (derived) two files that derive one key are refused, both named, and no key is derived for either, the same for the same input (R498, R503).
  <!-- ail sdd.from: spec-integrity#{R498, R503} -->
- **E16** (derived) a key the agent gives is kept, and a key derived for another entry that equals it refuses, the entries named, and the command adds no number (R498, R503).
  <!-- ail sdd.from: spec-integrity#{R498, R503} -->
- **E17** (derived) a code spec file, or a folder of its name, that already exists is refused, named, and no file is changed (UC26.1, R378).
  <!-- ail sdd.from: spec-integrity#{UC26.1, R378} -->
- **E18** (derived) a path that does not end `.spec.md`, a path outside the project, or no title is refused and no file is changed (R377).
  <!-- ail sdd.from: spec-integrity#R377 -->
- **E19** (derived) a key that breaks the key rule is refused, the key named, and no file is changed (UC26.11, R446, R467).
  <!-- ail sdd.from: spec-integrity#{UC26.11, R446, R467} -->
- **E20** (derived) a key declared twice is refused, the key named, and no file is changed (UC26.11, R503).
  <!-- ail sdd.from: spec-integrity#{UC26.11, R503} -->
- **E21** (derived) a second entry for one file, written alike or through another path, is refused, the entry named, and no file is changed (UC26.11, R504).
  <!-- ail sdd.from: spec-integrity#{UC26.11, R504} -->
- **E22** (derived) an entry whose path names no file, or leaves the project, would create an invalid reference and is refused by the write step, with no file changed (UC26.5, R384).
  <!-- ail sdd.from: spec-integrity#{UC26.5, R384} -->
- **E23** (derived) an entry whose path names a file that is no spec file is refused, the entry named, and no file is changed (R446, R507).
  <!-- ail sdd.from: spec-integrity#{R446, R507} -->
- **E24** (derived) a file the change writes, the parent's table or another, that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC26.4, R364).
  <!-- ail sdd.from: spec-integrity#{UC26.4, R364} -->
- **E25** (derived) a failure found before the writes, such as a registry that cannot be read, leaves every file as it was and names the registry (UC26.5, R320, R397).
  <!-- ail sdd.from: spec-integrity#{UC26.5, R320, R397} -->
- **E26** (derived) a failure during the writes is not undone, and the command reports the files it wrote (UC26.5, R320).
  <!-- ail sdd.from: spec-integrity#{UC26.5, R320} -->
- **E27** (derived) a project with no registry gets one made from the files with the creation, in the same write (R391, R396).
  <!-- ail sdd.from: spec-integrity#{R391, R396} -->
- **E28** (derived) `rules.mjs create-spec` of the `spec-controller` skill gives the result of `createProjectSpec` and `createCodeSpec` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#R342 -->
- **E29** (derived) a new project spec, the root or a child, gets in the same change the entry `## Section: <title>` of its outcome sentence in the `changes.md` beside it
  <!-- ail sdd.from: spec-integrity#R377 -->
- **E30** (derived) a new root project spec holds the sections What, Key terms, Goals, Non-goals, Actors, Use cases, Criteria, Open questions, and References, in the order folder-check V1 asks for, each holding the placeholder `None yet.`, and no What it serves, Decision graph, or Causes section, which a spec has only when it holds their items
  <!-- ail sdd.from: spec-integrity#R377 -->
- **E31** (derived) a new child project spec holds the sections Use cases, Criteria, and Open questions, in that order, each holding the placeholder `None yet.`, the terms and actors staying in its parent
  <!-- ail sdd.from: spec-integrity#R377 -->
- **E32** (derived) a new code spec holds the section Use cases with the placeholder `None yet.`, then the section Decision graph with an empty flowchart, so `create` can write its use cases and its edges
  <!-- ail sdd.from: project-spec#R168 -->
- **E33** (derived) a project spec that has a parent and gains its first child gains a `## References` section beside its table of children (R443, R438).
  <!-- ail sdd.from: spec-integrity#R443 -->
- **E34** (derived) a realization is created beside its project spec, declaring it in `implements:` and listing each criterion in force under `## Untraced`, and the check and the trace pass (R553).
  <!-- ail sdd.from: spec-integrity#R553 -->
- **E35** (derived) a realization that exists already, or a path that names no project spec of the project, is refused and no file is changed (R554).
  <!-- ail sdd.from: spec-integrity#R554 -->
