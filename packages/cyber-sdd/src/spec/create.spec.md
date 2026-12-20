---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - create.test.ts
imports:
  create: ./create.ts
metadata:
  ail: "1.0"
---

# Create: a statement through the spec reference graph

The functional spec of the command that creates a statement (spec-integrity UC18, R303, R304, R305, R306, R365, R403, R404, R412, R506, R512), with its code in `src/spec/create.ts` and its criteria in its vitest tests. The agent gives the spec file, the section, the prefix or the ID it asks for, the state, the text, and the references; the command allocates the ID, writes the line, the annotation, and the record entry through the write step (`write.ts`), which checks the set whole and writes it with the registry or refuses and writes nothing. It judges nothing the agent decides (N11): it refuses only what the graph's rules refuse. References are written through keys by `refwrite.ts`.

- A1 (induced) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs create` (spec-integrity A8).
  <!-- ail id: A1; sdd.from: ../../.agents/spec/spec-integrity/README.md#R303, create -->

## Use cases

### UC1 — Create a statement (A1)

- **Trigger:** an agent adds a statement to a spec.
- **Entry node:** `C` in the flowchart.
- **Entry points:** `createStatement(root, input)` in `src/spec/create.ts` and `rules.mjs create` (primary) (primary).
- **Inputs:** the spec file, the section, the prefix or the ID asked for, the state, the text, the references, the record paragraph, and for an `E` ID its edge.
- **Success:** the statement, its annotation, and its record entry written with the registry, or a refusal that names why and writes nothing.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R303
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  C([Create a statement])
  C -->|E1: a statement of a prefix| o1[Written with the next ID, its annotation, its record entry, and the registry]
  C -->|E2: a prefix that is an ID| o2[The next extension of it]
  C -->|E3: an E ID of a functional spec| o3[Written with the edge label that defines it]
  C -->|E4: an ID asked for that is the next| o4[Accepted]
  C -->|E5: an ID asked for that the file holds now| o5[Refused, the holder named, the next offered]
  C -->|E6: an ID asked for that was removed| o6[Refused, the next offered]
  C -->|E7: an ID asked for that is not the next| o7[Refused, the next offered]
  C -->|E8: a reference that does not resolve| o8[Refused, each reference named]
  C -->|E9: a line that breaks the form| o9[Refused, what is wrong said]
  C -->|E10: a spec file or a section that does not exist| o10[Refused, what is missing named]
  C -->|E11: a spec file marked to be removed| o11[Refused, the file and its mark named]
  C -->|E12: a reference to a statement marked to be removed| o12[Refused, the statement and its mark named]
  C -->|E13: a reference to another file by its path| o13[Written through a key, an entry added when none is declared]
  C -->|E14: several items of one key| o14[One braced group]
  C -->|E15: decisions the statement rests on| o15[Written as one source with its labels, or refused]
  C -->|E16: a URL item| o16[Written through an entry holding the URL, or as given]
  C -->|E17: a file changed after it was read| o17[Refused, nothing written]
  C -->|E18: a registry that cannot be read| o18[Refused, the registry named]
  C -->|E19: the skill script and the command line| o19[The same result]
  C -->|E21: a section named by a use case ID that two headings carry| o21[The criteria group for a criterion, the use case for an extension]
```

- E1 (induced) the command writes the statement in the section the agent names with the next ID of its prefix, one past the highest number the prefix has in the file, its history, and the registry, its line, written as `- **<ID>** (<state>) <text>`, and its annotation, which has no `id` key, after the last statement of that prefix, its record entry under the heading that is its ID, and the registry, in one run (R303, R320).
  <!-- ail id: E1; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R303, R320, R391} -->
- E2 (induced) a prefix that is itself an ID, as `UC1`, gives the next extension of it at its level, `UC1.3` after `UC1.2`, written after the last extension the section holds, with its indentation (R303, R365).
  <!-- ail id: E2; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R303, R365} -->
- E3 (induced) a statement `E<n>` of a functional spec is written with the decision-graph edge the agent gives, `{id}` replaced by the ID, in the same run, and one given with no edge is refused (R365).
  <!-- ail id: E3; sdd.from: ../../.agents/spec/spec-integrity/README.md#R365 -->
- E4 (induced) an ID the agent asks for that is the next ID of its prefix is written as any other (R404).
  <!-- ail id: E4; sdd.from: ../../.agents/spec/spec-integrity/README.md#R404 -->
- E5 (induced) an ID the agent asks for that a statement of the file holds now is refused, the statement that holds it is named, the next ID is offered, and no file is changed (R403).
  <!-- ail id: E5; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R403, R385} -->
- E6 (induced) an ID the agent asks for that the file used before and removed, which the registry retires or its history shows, is refused, never offered or accepted again, and the next ID is offered (R306, R444).
  <!-- ail id: E6; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R306, R444} -->
- E7 (induced) an ID the agent asks for that no statement of the file holds or held, but that is not the next, is refused and offered the next ID, and no file is changed (R404).
  <!-- ail id: E7; sdd.from: ../../.agents/spec/spec-integrity/README.md#R404 -->
- E8 (induced) a reference the statement carries that does not resolve, names the statement itself, or cites an ID that names no statement is refused as the write step refuses it (R384), each such reference is named, and no file is changed (R304).
  <!-- ail id: E8; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R304, R384} -->
- E9 (induced) a line that breaks the statement form, with no state, a state that is none, or no source on an induced statement, or an annotation value `ail` cannot read back, is refused, what is wrong is said, and no file is changed (R305).
  <!-- ail id: E9; sdd.from: ../../.agents/spec/spec-integrity/README.md#R305 -->
- E10 (induced) a spec file or a section the agent names that does not exist is refused, what is missing is named, and no file is changed (R322).
  <!-- ail id: E10; sdd.from: ../../.agents/spec/spec-integrity/README.md#R322 -->
- E11 (induced) a spec file marked to be removed by `metadata.sdd.removing` in its front matter is refused, the file and its mark are named, and no file is changed (R506).
  <!-- ail id: E11; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R506, R494} -->
- E12 (induced) a reference to a statement marked to be removed is refused as the write step refuses it, naming the cited statement and its mark, and no file is changed (R412).
  <!-- ail id: E12; sdd.from: ../../.agents/spec/spec-integrity/README.md#R412 -->
- E13 (induced) an item that names another file by a path beginning `./` or `../` is written through the key the citing file already declares for that file, or, when it declares none, through an entry added to its `imports:` (`sources:` for a decision) under the key derived from the file's name, and the command says which entry it added; when the key derived equals a key another entry holds or would derive, the command refuses under the reason `key-collision`, names them, and writes nothing; a path is never written in a reference list (R472, R473, R498).
  <!-- ail id: E13; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R473, R498} -->
- E14 (induced) the items of one key are written as one braced group, as `ctl#{E60, E61}`, one alone without braces, a range always in braces with its `..` form (R472, R481, R482).
  <!-- ail id: E14; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R481, R482} -->
- E15 (induced) each valid `sdd.decided-by` item is written, the labels of one source as one braced group, and an item that is not valid, by its shape, by a key the file's `sources:` does not declare, or as a reference that does not resolve, is refused and named (R501, R512, R518).
  <!-- ail id: E15; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R512, R501, R518} -->
- E16 (induced) a URL item is written through an entry holding the URL under a key derived from its name, the key alone for the whole file, and one no key form carries without deriving a URL is written as given, and the command says so (R514, R529).
  <!-- ail id: E16; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R514, R529} -->
- E17 (induced) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (R364).
  <!-- ail id: E17; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R364, R320} -->
- E18 (induced) a registry that cannot be read refuses the command, names the registry, and changes no file (R397).
  <!-- ail id: E18; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R397, R320} -->
- E19 (induced) `rules.mjs create` of the `spec-controller` skill gives the result of `createStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1 (R342).
  <!-- ail id: E19; sdd.from: ../../.agents/spec/spec-integrity/README.md#R342 -->
- E20 (induced) a key and a URL the agent gives for a file of another project are added to the file's `sources:` for a `sdd.decided-by` item and to its `imports:` otherwise, with the statement in the same change, and the command says which entry it added; it never derives a URL, and a key given that no reference uses, that is declared for another file, or whose URL is none is refused and nothing is written (UC18, R519, R446, R503).
  <!-- ail id: E20; sdd.from: ../../.agents/spec/spec-integrity/README.md#{R519, R446, R503} -->
- E21 (induced) a section the agent names by a use case's ID, as `UC27`, that two headings carry, the use case's own heading and the heading of its criteria group under `## Criteria`, is the criteria group for a statement of any prefix but the use case's own ID, so `R` under `UC27` goes under the group, and the use case's heading for a prefix that is its ID, so `UC27` gives the next extension `UC27.13` after `UC27.12` (R303, R540).
  <!-- ail id: E21; sdd.from: spec-integrity#{R303, R540} -->
