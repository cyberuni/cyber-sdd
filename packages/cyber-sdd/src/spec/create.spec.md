---
tests:
  - create.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.create: ./create.ts
  ail.imports.project-spec: ../../.agents/spec/README.md
  ail.imports.use-case-create: ./use-case-create.ts
---

# Create: a statement through the spec reference graph

The code spec of the command that creates a statement (spec-integrity UC18, R303, R304, R305, R306, R365, R403, R404, R412, R506, R512), with its code in `src/spec/create.ts` and its criteria in its vitest tests. The agent gives the spec file, the section, the prefix or the ID it asks for, the state, the text, and the references; the command allocates the ID, writes the line, the annotation, and the record entry through the write step (`write.ts`), which checks the set whole and writes it with the registry or refuses and writes nothing. It judges nothing the agent decides (N11): it refuses only what the graph's rules refuse. References are written through keys by `refwrite.ts`.

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs create` (spec-integrity A8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R303, create -->

## Use cases

- **E33** (derived) a statement created in a project or feature spec returns `next`, before the other fields: settle only what the words say, decide or ask each open choice, and return what each `assumed` statement rests on. It names no check, and a statement of a code spec returns no `next`.
  <!-- ail sdd.from: project-spec#R318; sdd.why: Text a writer never opened could not tell it what was left, and naming the next step in a command's result had fixed this before (cyber-sdd#394). -->

### **UC1** — Create a statement (A1)

<!-- ail sdd.from: create; sdd.serves: spec-integrity#R303 -->

(derived)

- **Trigger:** an agent adds a statement to a spec.
- **Entry node:** `C` in the flowchart.
- **Entry points:** `createStatement(root, input)` in `src/spec/create.ts` and `rules.mjs create` (primary) (primary).
- **Inputs:** the spec file, the section, the prefix or the ID asked for, the state, the text, the references, the record paragraph, and for an `E` ID its edge.
- **Success:** the statement, its annotation, and its record entry written with the registry, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  C([Create a statement])
  C -->|E1: a statement of a prefix| o1[Written with the next ID, its annotation, its record entry, and the registry]
  C -->|E2: a prefix that is an ID| o2[The next extension of it]
  C -->|E3: an E ID of a code spec| o3[Written with the edge label that defines it]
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
  C -->|E22: a use case| o22[Written as its heading, its annotation, its field bullets, and its record entry]
  C -->|E23: a use case the validator would fail| o23[Refused, what is missing or wrong named]
  C -->|E24: a use case or a field out of place| o24[Refused, nothing written]
  C -->|E25: a use case in a section| o25[Appended in order, the placeholder replaced]
  C -->|E26: an extension of a use case| o26[Written under its Extensions bullet]
  C -->|E27: an extension of no use case| o27[Refused, the use case named]
  C -->|E28: a criterion of a use case| o28[Written in the group of its use case, made when missing, or at the end of a plain list]
  C -->|E29: a criterion in place of the placeholder| o29[The placeholder replaced]
  C -->|E30: the use-case options of the command line| o30[The same result]
  C -->|E31: a statement in place of a placeholder| o31[The placeholder replaced]
  C -->|E32: the prefix of an open question| o32[Refused, nothing written]
  C -->|E33: a statement of a project or feature spec| next[Created, what is left to do returned]
  C -->|E34: a settled state, no Council decision| osc[Refused, nothing written]
  C -->|E35: an edge that defines no ID| oform[Refused, nothing written]
  C -->|E36: an edge of one of several charts| ochart[Written into the chart that holds its start node]
  C -->|E37: a start node of no chart, or of several| ono[Refused, the charts named]
  C -->|E20: a key and URL for a file of another project| oE20[Added to imports with the statement, and a bad key refused]
  C -->|E38: an edge for a statement that takes none| onone[Refused, nothing written]
  C -->|E39: a graph with no chart| orow[Written, its row or item asked for]
  C -->|E40: a code spec with no graph section| onograph[Refused, nothing written]
```

- **E1** (derived) the command writes the statement in the section the agent names with the next ID of its prefix, one past the highest number the prefix has in the file, its history, and the registry, its line, written as `- **<ID>** (<state>) <text>`, and its annotation, which has no `id` key, after the last statement of that prefix, its record entry under the heading that is its ID, and the registry, in one run (R303, R320).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R303, R320, R391} -->
- **E2** (derived) a prefix that is itself an ID, as `UC1`, gives the next extension of it at its level, `UC1.3` after `UC1.2`, written after the last extension the section holds, with its indentation (R303, R365).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R303, R365} -->
- **E3** (derived) a statement `E<n>` of a code spec, an extension such as `E6.1` included, is written with the decision-graph edge the agent gives, `{id}` replaced by the ID, in the same run, and one given with no edge is refused, except in a graph with no chart (E39) and except an accepted departure from a check, whose text opens with the check ID, as `SHP-25: <reason>`: it decides nothing, so it takes no edge (R365).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R365 -->
- **E4** (derived) an ID the agent asks for that is the next ID of its prefix is written as any other (R404).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R404 -->
- **E5** (derived) an ID the agent asks for that a statement of the file holds now is refused, the statement that holds it is named, the next ID is offered, and no file is changed (R403).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R403, R385} -->
- **E6** (derived) an ID the agent asks for that the file used before and removed, which the registry retires or its history shows, is refused, never offered or accepted again, and the next ID is offered (R306, R444).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R306, R444} -->
- **E7** (derived) an ID the agent asks for that no statement of the file holds or held, but that is not the next, is refused and offered the next ID, and no file is changed (R404).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R404 -->
- **E8** (derived) a reference the statement carries that does not resolve, names the statement itself, or cites an ID that names no statement is refused as the write step refuses it (R384), each such reference is named, and no file is changed (R304).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R304, R384} -->
- **E9** (derived) a line that breaks the statement form, with no state, a state that is none, or no source on a derived statement, or an annotation value `ail` cannot read back, is refused, what is wrong is said, and no file is changed (R305).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R305 -->
- **E10** (derived) a spec file or a section the agent names that does not exist is refused, what is missing is named, and no file is changed (R322).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R322 -->
- **E11** (derived) a spec file marked to be removed by `metadata.sdd.removing` in its front matter is refused, the file and its mark are named, and no file is changed (R506).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R506, R494} -->
- **E12** (derived) a reference to a statement marked to be removed is refused as the write step refuses it, naming the cited statement and its mark, and no file is changed (R412).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R412 -->
- **E13** (derived) an item that names another file by a path beginning `./` or `../` is written through the key the citing file already declares for that file, or, when it declares none, through an entry added to its `imports:` under the key derived from the file's name, and the command says which entry it added; when the key derived equals a key another entry holds or would derive, or does not begin with a letter, the command refuses under the reason `key-collision`, names them, and writes nothing; a path is never written in a reference list (R472, R473, R498).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R473, R498} -->
- **E14** (derived) the items of one key are written as one braced group, as `ctl#{E60, E61}`, one alone without braces, a range always in braces with its `..` form (R472, R481, R482).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R472, R481, R482} -->
- **E15** (derived) each valid `sdd.decided-by` item is written, the labels of one source as one braced group, and an item that is not valid, by its shape, by a key the file does not declare, or as a reference that does not resolve, is refused and named (R501, R512, R518).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R512, R501, R518} -->
- **E16** (derived) a URL item is written through an entry holding the URL under a key derived from its name, the key alone for the whole file, and one no key form carries without deriving a URL is written as given, and the command says so (R514, R529).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R514, R529} -->
- **E17** (derived) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (R364).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R364, R320} -->
- **E18** (derived) a registry that cannot be read refuses the command, names the registry, and changes no file (R397).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R397, R320} -->
- **E19** (derived) `rules.mjs create` of the `spec-controller` skill gives the result of `createStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1 (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R342 -->
- **E20** (derived) a key and a URL the agent gives for a file of another project are added to the file's `imports:`, with the statement in the same change, and the command says which entry it added; it never derives a URL, and a key given that no reference uses, that is declared for another file, or whose URL is none is refused and nothing is written (UC18, R519, R446, R503).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R519, R446, R503} -->
- **E21** (derived) a section the agent names by a use case's ID, as `UC27`, that two headings carry, the use case's own heading and the heading of its criteria group under `## Criteria`, is the criteria group for a statement of any prefix but the use case's own ID, so `R` under `UC27` goes under the group, and the use case's heading for a prefix that is its ID, so `UC27` gives the next extension `UC27.13` after `UC27.12` (R303, R540).
  <!-- ail sdd.from: spec-integrity#{R303, R540} -->
- **E22** (derived) a statement of the prefix `UC` in the `## Use cases` section is written as the use-case heading `### **UC<n>** — <title> (<actor IDs>)` with its annotation under it, after one blank line, its state alone on a line, `(<state>)`, after one more and with a blank line after it, then the field bullets Trigger, Entry node when given, Entry points, Inputs, Success, and Extensions, each written `- <Field> (<state>) <text>` with its own annotation holding the sources and decisions of the use case, the title from the text and the actors from the actors given, and its record entry, in one change, for a project or feature spec and a code spec alike
  <!-- ail sdd.from: project-spec#R199; sdd.decided-by: Council 2026-12-24 -->
- **E23** (derived) a use case that lacks a title, an actor, a Trigger, Entry points, Inputs, Success, or Extensions, or, in a spec with a Decision graph section, an Entry node; whose actor is not `A<n>` or `A<n>.<m>`; whose Entry node names no node of that graph; or whose Extensions is neither `none, <why>` nor `none yet`, is refused, what is missing or wrong is named, and no file is changed
  <!-- ail sdd.from: UC1 -->
- **E24** (derived) a use case asked for outside the `## Use cases` section, or a field or an actor given for a statement that is no use case, is refused and no file is changed
  <!-- ail sdd.from: UC1 -->
- **E25** (derived) a use case is written at the end of the `## Use cases` section, after the use cases it holds, and in place of the placeholder `None yet.` when the section holds only that
  <!-- ail sdd.from: UC1 -->
- **E26** (derived) an extension `UC<n>.<m>` of a use case that has its heading, asked for in the `## Use cases` section or by the use case ID, is written indented under the Extensions bullet of that use case, after its last extension; a `none` text on that bullet is replaced by `- Extensions:` or `- **Extensions:**`, and the record entry of the extension holds the line replaced
  <!-- ail sdd.from: project-spec#R199 -->
- **E27** (derived) an extension of a use case that the `## Use cases` section does not hold is refused, the use case is named, and no file is changed
  <!-- ail sdd.from: UC1 -->
- **E28** (derived) a criterion `R<n>` of a use case the spec holds, named by the section as `UC<n>`, or cited in `sdd.from` when the section is `Criteria` and the text names no use case, is written in the group `### UC<n>` under `## Criteria`, and the group is made at the end of that section when it is missing, except that a section `Criteria` that holds criteria and no heading keeps its plain list, and the criterion goes at its end
  <!-- ail sdd.from: project-spec#R199 -->
- **E29** (derived) a placeholder `None yet.` of the `## Criteria` section is removed by the first criterion written there
  <!-- ail sdd.from: UC1 -->
- **E30** (derived) `rules.mjs create` takes the actors as `--actor <ID>`, repeatable, and the fields as `--trigger`, `--entry-node`, `--entry-points`, `--inputs`, `--success`, and `--extensions`, and gives the result of `createStatement` for them
  <!-- ail sdd.from: E19 -->
- **E31** (derived) a statement written in a section, or in a group under it, removes the placeholder `None yet.` or `None.` of that section
  <!-- ail sdd.from: UC1 -->
- **E32** (derived) `create` with the prefix `Q` is refused and changes no file, and the message says to write the open question by hand: a question is not a statement (N19 of `spec-integrity`)
  <!-- ail sdd.from: UC1 -->
- **E34** (derived) a new statement given an approved, decided, or accepted state is refused unless it names the Council's decision in `sdd.decided-by`.
  <!-- ail sdd.from: project-spec#K10 -->
- **E35** (derived) an edge given that is not one edge between two nodes whose label opens with that ID alone and then gives its condition, in whatever way a chart writes an edge, is refused and no file is changed, whether it is for a new statement or a changed one (R578, R571).
  <!-- ail from: spec-integrity#R578 -->
- **E36** (derived) the edge goes at the end of the chart of the decision graph that declares or reaches the node it starts from: a chart declares a node it gives a shape or names on a line of its own, and reaches a node one of its edges ends in; a spec's only chart also takes an edge that declares its own start node (R579).
  <!-- ail from: spec-integrity#R579 -->
- **E37** (derived) an edge whose start node no chart holds, or more than one does, is refused, the charts are named by their lines and headings, and no file is changed (R579).
  <!-- ail from: spec-integrity#R579 -->
- **E38** (derived) an edge given for a statement that is no `E` statement of a code spec is refused and no file is changed (R578).
  <!-- ail from: spec-integrity#UC18.14 -->
- **E39** (assumed) in a code spec whose `## Decision graph` section holds no chart, an `E` statement is created with no edge, and the result says to write its row or item in the graph (R573).
  <!-- ail from: spec-integrity#R573 -->
- **E40** (assumed) a code spec with no `## Decision graph` section takes no `E` statement but an accepted departure from a check: the command refuses and changes no file (R573).
  <!-- ail from: spec-integrity#R573 -->
