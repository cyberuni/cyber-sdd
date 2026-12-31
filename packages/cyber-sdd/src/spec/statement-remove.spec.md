---
tests:
  - statement-remove.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.statement-remove: ./statement-remove.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.project-spec: ../../.agents/spec/README.md
  ail.imports.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.rounds: ../verdicts/rounds.spec.md
---

# Remove: a statement through the spec reference graph

The code spec of the command that removes a statement and repairs its citers (spec-integrity UC21, R315, R316, R317, R318, R319, R321, R349, R351, R367, R369, R406, R407, R408, R409, R412, R482, R483), with its code in `src/spec/statement-remove.ts` and its criteria in its vitest tests. The agent names the statement and the statement that succeeds it, or none. The command writes the removal, every citer's rewrite, its record paragraphs, and the registry through the write step (`write.ts`), which checks the set whole and writes it or refuses and writes nothing. It judges nothing the agent decides (N11, R343): with no successor it removes only what nothing cites, and otherwise marks the statement and names the citers; it never drops a citing item itself. References are written through keys by `refwrite.ts`, a statement is found by `locate.ts`, and a list is read by `list-items.ts`. It is not the registry's update (`update.ts`).

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs remove` (spec-integrity A8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R315, statement-remove -->

## Use cases

### **UC1** — Remove a statement (A1)

<!-- ail sdd.from: statement-remove; sdd.serves: spec-integrity#R315 -->

(derived)

- **Trigger:** an agent removes a statement that no longer holds, naming the statement that succeeds it, or none; or keeps a statement marked to be removed.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `removeStatement(root, input)` in `src/spec/statement-remove.ts` and `rules.mjs remove` (primary).
- **Inputs:** the statement, its successor or the word `none`, the reason of the mark, whether to keep it, and the record paragraph.
- **Success:** the statement is gone and its ID retired with its citers citing the successor, or it is marked or kept, and the registry is written with it, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Remove a statement])
  U -->|E1: a statement removed with a successor named| o1[Removed, its ID retired, each citer citing the successor, each citer's record entry saying what replaced it]
  U -->|E2: a citer in another spec or a code spec| o2[Rewritten as one in the same spec is, through a key, an entry added when none is declared]
  U -->|E3: no successor and nothing citing it| o3[Removed, its ID retired, no citing item dropped]
  U -->|E4: no successor and a citer| o4[Marked with its reason, its state kept, each citer named and left as it is]
  U -->|E5: a removal of a marked statement that a citer still cites| o5[Refused, each remaining citer named, the mark kept; once nothing cites it, removed]
  U -->|E6: keeping a marked statement| o6[The mark removed, the ID, the state, and the citers kept]
  U -->|E7: a successor that is not valid| o7[Refused, the successor named]
  U -->|E8: a successor marked to be removed, or one that cites the statement| o8[Refused, the successor and its mark named]
  U -->|E9: a statement that is not there or not named by an ID| o9[Refused, what is missing named]
  U -->|E10: a statement that holds others| o10[Refused, what it holds named]
  U -->|E11: a citation that is a range| o11[Refused when the ID is an end, the range left as it is when the ID lies inside]
  U -->|E12: a list that already holds the successor| o12[The successor kept once, as the list held it, the item dropped named in the record]
  U -->|E13: an item that keeps its place| o13[Rewritten in its group, or placed in the group of the successor's key]
  U -->|E14: a realization, a verdicts row, a successor| o14[The statement's key, row, and edge lines gone, other edge lines citing the successor once]
  U -->|E15: the edge lines of its own realization section| o15[Not citers, and removed with the statement]
  U -->|E16: a test name that cites the statement| o16[Citing the successor, named once; a citer when there is no successor]
  U -->|E17: an E ID of a code spec| o17[Its decision-graph edge label gone with it]
  U -->|E18: a file changed after it was read| o18[Refused, nothing written]
  U -->|E19: a failure before or during the writes| o19[Nothing written, or the files written reported]
  U -->|E20: the skill script and the command line| o20[The same result]
  U -->|E21: a successor whose entry key collides| o21[Refused under key-collision, the entries named]
  U -->|E22: a citer that is a code use case| o22[Its sdd.serves repaired or kept]
  U -->|E23: evidence or a reason given with a successor| o23[Kept in the successor's record entry]
  U -->|E24: a statement already gone from its file| oE24[Its removal finished: the entry, the registry value, and the citers, or refused while one still cites it]
  U -->|E25: a settled statement, no Council decision| osc[Refused, nothing written]
  U -->|E26: a finding of a review to answer on it, and no successor| oE26[Refused, the finding and what to do instead named, unless its own words say no goal needs the outcome, or the Council decided the removal]
  U -->|E27: a defining line holds another edge| oshared[Refused, nothing written]
  U -->|E28: an edge left failing the check| ofail[Removed, each such edge named]
  U -->|E29: a state-list item names it| oitem[Removed, the item left to edit]
```

- **E1** (accepted) the statement, its annotation, and its record entry are gone and its ID is retired, each `from`, `sdd.serves`, and `sdd.decided-by` item that cited it cites the successor instead, each citing statement's record entry names the removed ID and what replaced it, and the check of the graph reports no reference to the removed ID, in the registry's same all-or-nothing write (UC21, R315, R317, R318, R320).
  <!-- ail from: ../../.agents/spec/spec-integrity/README.md#{R315, R317, R318}; sdd.decided-by: Council 2026-12-25, Council 2026-12-28 -->
- **E2** (derived) a citing statement in another spec, in the parent, or in a code spec is rewritten as one in the same spec is, with no `id` key in the annotation it writes, the successor written through the key the citing file declares for its file, an entry added to its `imports:` when it declares none (UC21.2, R318, R473).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R318, R473} -->
- **E3** (derived) with no successor named and nothing citing the statement, it is removed as E1 says and its ID is retired; the command drops no citing item itself (UC21, R316, R406).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R316 -->
- **E4** (derived) with no successor named and something still citing the statement, the command marks it with `sdd.removing: <reason>`, keeps its state, names every citer with its kind, file, and line, and changes no citer; it refuses an empty reason and one that holds `;`, `-->`, or a line break, and never completes the removal on its own (UC21.12, R406).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R406 -->
- **E5** (derived) a removal with no successor of a statement marked to be removed, while a citer of it remains, is refused, names each remaining citer, and changes no file; the statement stays marked, and a second removal completes it once nothing cites it (UC21.13, R407, R406).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R407, R406} -->
- **E6** (derived) when the agent directs the command to keep a statement marked to be removed, the mark is removed and the statement keeps its ID, its state, and its citers, a statement that is not marked refused (UC21.14, R408).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R408 -->
- **E7** (derived) a successor that does not resolve, is the statement being removed, was itself removed, or is named by a key or an ambiguous bare ID is refused, with the candidates named when there are some, and no file is changed (UC21.1, UC21.16, R319, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R319, R493} -->
- **E8** (derived) a successor marked to be removed is refused with the successor and its mark named, as is one that cites the statement, which would then cite itself, and no file is changed (UC21.15, R412, R384).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R412, R384} -->
- **E9** (derived) a statement that no spec file of the project holds, and none still records (E24), a name that is a key, a bare ID that more than one statement holds, and a line with references and no ID are refused, what is wrong is named, and no file is changed (UC21.5, UC21.16, R322, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R322, R493} -->
- **E10** (derived) a use case with its extensions, or a statement that holds others, is refused and names what it holds; an extension alone is removed (UC21.6, R349). The field bullets of a use case that carry no state are part of it and go with it.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R349 -->
- **E11** (derived) a citation that is a range of IDs with the removed ID as one of its ends is refused and the range named, with or without a successor, and a range that spans the ID without ending on it is left as it is and is no citer (UC21.3, UC21.8, R321, R351).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R321, R351} -->
- **E12** (derived) a list that cited the removed ID and already holds the successor, in the same form or another, or in a braced group, ends with the successor once, in the form it already held, and the citing statement's record paragraph names the item dropped (UC21.9, R367).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R367 -->
- **E13** (derived) an item the command rewrites keeps its place while it still names an item of the file its group's qualifier names, and one that no longer does goes into the first braced group of its file under its key, or at the end of the list (UC21, R482).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R482 -->
- **E14** (derived) the statement's realization key and its `verdicts.md` row go with it, each edge line of another section of any realization that cites it cites the successor, naming it once, and the successor's record entry names what was dropped (UC21, R369, R409, R483, R484).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R369, R409, R483, R484} -->
- **E15** (derived) the edge lines of the statement's own realization section do not count as its citers, never hold its removal back, and go with it when it has no successor, while an edge line of another section that cites it counts (UC21.12, R409, R483, R316).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R409, R483, R316} -->
- **E16** (derived) each test name of a test file a code spec lists that cites the statement, as a whole token anywhere in the name, cites the successor, naming it once when it already names it, a braced group left with no member going whole, and counts as a citer when no successor is named; a range written in a test name, as `E1..E3`, is not read, so neither of its ends is a citer; a member of a braced group whose successor is under another key refuses the removal, naming the test file and line (UC21, R369, R387, R472).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R369, R387, R472} -->
- **E17** (derived) for an `E` ID of a code spec, an extension included, its ID is gone from every edge label of the decision graph that defines it, in whatever way the chart writes an edge: a line whose label defines that ID alone is gone, and a line whose label other IDs share stays, defining those (UC21, R317, R571). Each table row of the graph whose first cell is that ID alone is gone too, whether or not the graph has a chart.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R317; sdd.decided-by: Council 2026-12-24 -->
- **E18** (derived) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC21.10, R364).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R364 -->
- **E19** (derived) a failure found before the writes, such as a registry that cannot be read, leaves every file as it was and names the file; a failure during the writes is not undone, and the command reports the files it wrote (UC21.4, R320, R397).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R397} -->
- **E20** (derived) `rules.mjs remove` of the `spec-controller` skill gives the result of `removeStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1 (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R342 -->
- **E21** (derived) a successor that a citing file would write through a new entry whose derived key equals a key another entry holds or would derive is refused under the reason `key-collision`, the entries named, and no file is changed (UC21, R498).
  <!-- ail sdd.from: spec-integrity#R498 -->
- **E22** (derived) removing a statement that the `sdd.serves` of a code spec's use case cites, with a successor, writes the successor in that item, and with none, marks the statement and leaves the item to repair, as for any citer (spec-integrity R548, R315, R316).
  <!-- ail sdd.from: spec-integrity#{R548, R315, R316}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E23** (derived) when a removal names a successor and gives a record paragraph or a reason, the successor's record entry gets a paragraph that names the removed statement and holds both, whether or not anything cited the statement, since the removed statement's own entry is gone; with neither given and nothing dropped, the successor's entry gets nothing (R369).
  <!-- ail sdd.from: spec-integrity#R369 -->
- **E24** (derived) a statement its spec file no longer holds, such as one the Council deleted by hand, but whose record entry or live registry value is still there, is removed as any other from what is left: the entry is dropped, the ID retired, and the citers rewritten to a successor; with `none` and a citer the command refuses, names each citer, and changes no file, since there is no line to mark; with neither an entry nor a value left it is refused as E9 says (UC21.5, R322).
  <!-- ail sdd.from: spec-integrity#{R317, R322, R391} -->
- **E25** (derived) removing an approved, decided, or accepted statement is refused unless the command names the Council's decision with `--decided-by`.
  <!-- ail sdd.from: project-spec#K10 -->
- **E26** (derived) while the review of its spec holds a finding to answer on a statement (`rounds.spec.md` E19), removing it with no successor is refused, whether or not something cites it, unless `--decided-by` names where the Council decided it, or `--unneeded` gives words of such a finding that say no goal needs the outcome. Of `--unneeded`, the script checks that the finding holds those words, three or more of them after the fields it begins with, and not what they mean. A finding on the statement that waits for the Council holds it until that one says so too, or is answered, or `--decided-by` is given. The decision is written on each finding to answer that the statement had, in the row of the review, or in the record entry of a statement only marked, since something cites it. The refusal gives the finding, and says to make the statement exact, to name the statement that keeps its outcome, to give those words, or to name the decision when the Council made it. A finding the Council answered holds no statement: its question left the spec, or, when it waits under none, the answers to a review that stopped are recorded. A finding that is not to answer, one on another statement, and a spec with no review open change nothing, and neither do `hold` and a move to another spec, which keep the statement, and finishing the removal of a statement already gone from its file (E24).
  <!-- ail sdd.from: spec-controller#E179, rounds#E19 -->
- **E27** (assumed) a removal is refused and no file is changed when the line of an edge that defines the ID also holds another edge (R576, UC21.19).
  <!-- ail from: spec-integrity#R576 -->
- **E28** (assumed) a removal that makes an edge that passed the check of the code spec fail it is written, and the result names each such edge under `failing` (R574).
  <!-- ail from: spec-integrity#R574 -->
- **E29** (assumed) a removal in a code spec whose decision graph has no chart leaves a state-list item that names the statement as it is, and the result says under `toEdit` to edit it (R573).
  <!-- ail from: spec-integrity#R573 -->
