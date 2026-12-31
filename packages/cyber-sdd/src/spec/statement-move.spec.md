---
tests:
  - statement-move.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.statement-move: ./statement-move.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Move a statement through the spec reference graph

The code spec of the command that moves a statement to another spec (spec-integrity UC25, R303, R320, R322, R349, R357, R359, R364, R365, R369, R376, R384, R391, R402, R412, R436, R442, R451, R452, R453, R454, R455, R456, R458, R459, R470, R472, R473, R482, R483, R485, R493, R506), with its code in `src/spec/statement-move.ts` and its criteria in its vitest tests. The agent names the statement and the spec it moves to. The command writes the statement under the next ID of its prefix in the destination, every citer's rewrite, the rows, keys, lines, and labels that go with it, its record paragraphs, and the registry through the write step (`write.ts`, `commit.ts`), which checks the set whole and writes it or refuses and writes nothing. It finds the citers as the removal and the renumbering do (`citers.ts`), a statement is found by `locate.ts`, and each item is written for its citing file by `retarget.ts`, so a list is read and written back one way (`list-items.ts`). It is not the move of a spec file (`spec-move.ts`).

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs move-statement` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R357, statement-move -->

## Use cases

### **UC1** — Move a statement to another spec (A1)

<!-- ail sdd.from: statement-move; sdd.serves: spec-integrity#R357 -->

(derived)

- **Trigger:** an agent moves a statement from one spec to another of the project's tree, or from one code spec to another.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `moveStatement(root, input)` in `src/spec/statement-move.ts` and `rules.mjs move-statement` (primary).
- **Inputs:** the statement, the spec it moves to, the section it goes under when none is implied.
- **Success:** the statement is in the destination under its next ID with its annotation and record entry, every reference to it names the new ID, what it carries resolves from the destination, and the registry is written with the files, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Move a statement to another spec])
  U -->|E1: a statement moved, its record entry| o1[In the destination under its next ID, retired in the source]
  U -->|E2: a citer in the source or another spec| o2[Written through a key, an entry added when none]
  U -->|E3: a citer in the destination or in a group| o3[Bare, or in its group, the other items as they were]
  U -->|E4: a path or relative reference to it| o4[Written through a key, an entry added when none]
  U -->|E5: an item it carries that no longer resolves| o5[Written from the destination, entries added, the no record paragraph]
  U -->|E6: a test name, a verdicts row| o6[Citing the new ID, the row in the destination's record]
  U -->|E7: a realization, an Untraced line| o7[The key section and the line in the destination's realization]
  U -->|E8: a code spec's statement| o8[Moved with its edge label, rows, and test names]
  U -->|E9: a statement or a destination that is not there| o9[Refused, which is missing named]
  U -->|E10: a destination of the wrong kind| o10[Refused, the source and the destination named]
  U -->|E11: a statement that holds others| o11[Refused, what it holds named]
  U -->|E12: a cited range that holds it| o12[Refused, the range named]
  U -->|E13: an ambiguous or a key name| o13[Refused, the candidates named]
  U -->|E14: a destination marked to be removed| o14[Refused, the mark named]
  U -->|E15: the destination's section| o15[Placed, or refused when none]
  U -->|E16: a file changed after it was read| o16[Refused, nothing written]
  U -->|E17: a failure before or during the writes| o17[Nothing written, or the files written reported]
  U -->|E18: a file that cannot take its entry| o18[Refused, the file named]
  U -->|E19: the skill script and the command line| o19[The same result as the function]
  U -->|E20: a citer that is a code use case| o20[Its sdd.serves rewritten]
  U -->|E21: a use case of a project or feature spec| o21[Moved whole, its extensions under its new ID]
  U -->|E22: a criterion of a use case in the destination| o22[In that use case's group, an emptied group gone]
  U -->|E23: ranges in the way| o23[Refused, each range named]
  U -->|E24: several verdict rows| o24[Every row moves]
  U -->|E25: an E statement with its edge| ochart[Put in the chart that holds its start node]
  U -->|E26: a shared line, or several edges or rows| oshared[Refused, nothing written]
  U -->|E27: an edge left failing the check| ofail[Written, each such edge named]
  U -->|E28: a state-list item names it| oitem[Moved, the item left to edit]
  U -->|E29: a statement no edge defines and no row names| ounnamed[Moved, the statement named]
```

- **E1** (derived) a statement moved to another spec of the project's tree is in it under the next ID of its prefix there, its line written with the ID in bold, its annotation with no `id` key, and its record entry, and gone from the source, whose old ID is retired, and the check reports no invalid reference (UC25, R303, R357, R391).
  <!-- ail sdd.from: spec-integrity#{R303, R357, R391} -->
- **E2** (derived) an item that cites the statement bare in the source, or qualified by the source in another spec file, names its new ID in the destination through the key the citing file declares for it, an `imports:` entry added when it declares none, and the citing statement's record entry gets no paragraph (UC25, R451, R452, R455, R473).
  <!-- ail sdd.from: spec-integrity#{R451, R452, R455, R473} -->
- **E3** (derived) a citation in the destination's own file becomes the bare new ID with no entry added, an item that leaves a braced group leaves its other members as they are and joins the first group of its new key, and an item the moved statement carries that still resolves from the destination is left as it is (UC25.10, UC25.12, R456, R470, R482).
  <!-- ail sdd.from: spec-integrity#{UC25.10, UC25.12, R456, R470, R482} -->
- **E4** (derived) a relative reference, or a path read from the citing file's folder, that names the statement is written through a key, an entry added when the citing file declares none (UC25, R436, R453).
  <!-- ail sdd.from: spec-integrity#{R436, R453} -->
- **E5** (derived) each item the moved statement carries, in a reference list, `sdd.decided-by` among them, that would no longer resolve from the destination, a bare ID or range of the source, a relative reference, a path, or an item through a key the destination does not declare, is written to name what it named, an entry added to the destination's `imports:` when it declares none, and no record paragraph is written (UC25.7, R454, R455, R473).
  <!-- ail sdd.from: spec-integrity#{UC25.7, R454, R455, R473} -->
- **E6** (derived) each test name of a test file a code spec lists that cites the statement, as a whole token anywhere in the name, cites the new ID as that spec writes it, and its `verdicts.md` row is in the destination's verdict record under the new ID and gone from the source's; a member of a braced group whose key would change refuses the move, naming the test file and line (UC25, R376, R387).
  <!-- ail sdd.from: spec-integrity#{R376, R387} -->
- **E7** (derived) its realization key moves to the destination's realization, its edge lines renamed `R<new>.<m>`, the head with its ID in bold, with their annotations written from there and their record entries, the annotation items of any realization that cite it name the new ID, its Untraced line moves too, and a realization or verdict record the destination lacks is made (UC25, R376, R483).
  <!-- ail sdd.from: spec-integrity#{R376, R483} -->
- **E8** (derived) a code spec's statement moves to another code spec of the project as the project or feature spec's does, under the next `E` number, with its decision-graph edge label, its test names, its verdicts row, and a `<key>#<ID>` citation rewritten through the key of each citer, or bare in the destination's own file (UC25.8, UC25.10, R365, R458). A statement that only a row of a decision graph written as a table names, its first cell being that ID alone, has the row moved to the end of the destination's table, and the move is refused when the destination has no such table with as many columns (R569, R571).
  <!-- ail sdd.from: spec-integrity#{UC25.8, UC25.10, R365, R458}; sdd.decided-by: Council 2026-12-24 -->
- **E9** (derived) a statement or a destination spec that does not exist is named, with the way to create a destination, and no file changes (UC25.1, R322).
  <!-- ail sdd.from: spec-integrity#{UC25.1, R322} -->
- **E10** (derived) a project or feature spec's statement moved to a spec that is no project or feature spec of the project's tree, a move between a project or feature spec and a code spec, a code spec's statement moved to a destination that is no code spec, and a move to the statement's own spec are each refused, the source and the destination named, and no file changes (UC25.2, UC25.9, R359, R459).
  <!-- ail sdd.from: spec-integrity#{UC25.2, UC25.9, R359, R459} -->
- **E11** (derived) a statement that holds others, a list item with items under it, a heading over criteria, or a use case that is not under `## Use cases` of a project or feature spec, is refused with what it holds named, and an extension alone moves (UC25.4, R349).
  <!-- ail sdd.from: spec-integrity#{UC25.4, R349} -->
- **E12** (derived) a cited range that has the statement as an end, or holds it between its ends, refuses the move with the range named and no file changed, and a range that holds it in neither way is left as it is (UC25.13, R485).
  <!-- ail sdd.from: spec-integrity#{UC25.13, R485} -->
- **E13** (derived) a bare ID that more than one statement of the project holds is refused with the candidates named, and so is a `<key>#<ID>` or a destination named by a key, which name nothing on the command line (UC25.14, R493).
  <!-- ail sdd.from: spec-integrity#{UC25.14, R493} -->
- **E14** (derived) a destination marked to be removed is refused, its mark named, and no file changes (UC25.15, R506).
  <!-- ail sdd.from: spec-integrity#{UC25.15, R506} -->
- **E15** (derived) the statement goes under the section the agent names, else the section that holds the last statement of its prefix in the destination, else the section of the heading it was under, else, for a criterion of a project or feature spec, Criteria, and a destination with none of them is refused with the need to name the section; a name that two headings carry, a use case's and its criteria group's, is read as create E21 says; and the placeholder of the section it goes in is removed (R303, R365).
  <!-- ail sdd.from: spec-integrity#{R303, R365, R540} -->
- **E16** (derived) a file another writer changed after the command read it stops the write, which names it and writes none (UC25.5, R364).
  <!-- ail sdd.from: spec-integrity#{UC25.5, R364} -->
- **E17** (derived) a failure found before the writes leaves every file as it was, and a failure during them is reported with the files written and not undone (UC25.3, R320, R384).
  <!-- ail sdd.from: spec-integrity#{UC25.3, R320, R384} -->
- **E18** (derived) a move that cannot be completed for one citing file, as one whose front matter can hold no entry, is refused before any write, naming the file (UC25.3, R320, R384).
  <!-- ail sdd.from: spec-integrity#{UC25.3, R320, R384} -->
- **E19** (derived) `rules.mjs move-statement` of the `spec-controller` skill gives the result of `moveStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#R342 -->
- **E20** (derived) moving a statement that the `sdd.serves` of a code spec's use case cites rewrites that item to the statement's new ID through the key of its new spec, adding the `imports:` entry when the code spec declares none (spec-integrity R548, R456).
  <!-- ail sdd.from: spec-integrity#{R548, R456}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E21** (derived) a use case under `## Use cases` of a project or feature spec moves whole to another project or feature spec, its heading, fields, and extensions under its new ID there, each extension keeping its number under it, with their record entries, and each item that cites the use case or an extension names its new ID; a cited range that holds any of them refuses the move.
  <!-- ail sdd.from: spec-integrity#R349 -->
- **E22** (derived) a criterion moved to a project or feature spec under no named section, or under Criteria, goes in the `### UC<n>` group of the use case of that spec its `sdd.from` cites, made when missing, or at the end of a Criteria that holds criteria and no heading, and a group left with no criterion in the source goes with the last one.
  <!-- ail sdd.from: spec-integrity#R349 -->
- **E23** (derived) a move refused because ranges cover what moves names each of them, with the file, the line, and the ID each covers, not only the first (R485).
  <!-- ail sdd.from: spec-integrity#R485 -->
- **E24** (derived) every row of the source verdict record whose first cell is the ID moves to the destination record under the new ID (R376, R536).
  <!-- ail sdd.from: spec-integrity#R536 -->
- **E25** (derived) the edge of a moved `E` statement, written in any way a chart writes one, goes into the one chart of the destination that takes it, else into its first chart, and the command says in what it carried which chart it went into, matched by the node's name, and, when no one chart takes it, that none does, so it is read; a destination with no chart is refused (R569, R571, R574).
  <!-- ail from: spec-integrity#R569 -->
- **E26** (assumed) a move is refused and no file is changed when the line of an edge that defines the ID also defines another ID or holds another edge, or when the edges that define the ID and the table rows that name it are more than one in all (R575).
  <!-- ail from: spec-integrity#R575 -->
- **E27** (assumed) a move that makes an edge that passed the check of its code spec fail it, in the source or the destination, is written, and the result names each such edge under `failing` (R574).
  <!-- ail from: spec-integrity#R574 -->
- **E28** (assumed) a move in a code spec whose decision graph has no chart leaves a state-list item that names the statement as it is, and the result says under `toEdit` to edit it (R573).
  <!-- ail from: spec-integrity#R573 -->
- **E29** (assumed) a move of an `E` statement that no edge label defines and no table row names, into a code spec whose decision graph has a chart, is written, and the result names the statement under `failing`; an accepted departure from a check is not named (R574).
  <!-- ail from: spec-integrity#R574 -->
