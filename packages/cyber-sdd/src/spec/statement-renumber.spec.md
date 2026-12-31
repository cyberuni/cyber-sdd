---
tests:
  - statement-renumber.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.statement-renumber: ./statement-renumber.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.rounds: ../verdicts/rounds.spec.md
---

# Renumber: a statement through the spec reference graph

The code spec of the command that renumbers a statement and repairs its citers (spec-integrity UC22, R320, R321, R322, R323, R324, R326, R349, R351, R353, R354, R364, R370, R402, R482, R483), with its code in `src/spec/statement-renumber.ts` and its criteria in its vitest tests. The agent names the statement and its new ID. The command writes the renumbering, every citer's rewrite, its record paragraphs, and the registry through the write step (`write.ts`), which checks the set whole and writes it or refuses and writes nothing. It finds the citers as the removal does (`citers.ts`), a statement is found by `locate.ts`, and a list is read by `list-items.ts`. It is not the registry's update (`update.ts`).

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs renumber` (spec-integrity A8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R323, statement-renumber -->

## Use cases

### **UC1** — Renumber a statement (A1)

<!-- ail sdd.from: statement-renumber; sdd.serves: spec-integrity#R323 -->

(derived)

- **Trigger:** an agent moves a statement to a new ID.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `renumberStatement(root, input)` in `src/spec/statement-renumber.ts` and `rules.mjs renumber` (primary).
- **Inputs:** the statement, its new ID.
- **Success:** the statement carries the new ID and the old ID is retired, with its citers citing the new ID, and the registry is written with it, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Renumber a statement])
  U -->|E1: a statement renumbered, its citers| o1[Renumbered, its old ID retired, each citer citing the new ID, no record paragraph]
  U -->|E2: a citer in another spec or a code spec| o2[Rewritten through its own key, in the item's place]
  U -->|E3: an E ID of a code spec| o3[Its decision-graph edge label carrying the new ID]
  U -->|E4: a new ID in use or used before| o4[Refused, nothing written]
  U -->|E5: a citation that is a range| o5[Refused when the ID is an end, the range named]
  U -->|E6: an ID inside a cited range| o6[The range left as it is, the check valid]
  U -->|E7: a statement that is not there or not named by an ID| o7[Refused, what is missing named]
  U -->|E8: a new ID of another prefix or another spec| o8[Refused, nothing written]
  U -->|E9: a new ID that is the old ID| o9[Said so, nothing changed]
  U -->|E10: a statement that holds others| o10[Refused, what it holds named]
  U -->|E11: a realization, a verdicts row| o11[The key, the edge lines, the row, and the annotation items carrying the new ID]
  U -->|E12: a test name that cites the ID| o12[Citing the new ID]
  U -->|E13: an item that keeps its place| o13[Rewritten in its list and group]
  U -->|E14: a use case's field bullet| o14[Rewritten, no record paragraph]
  U -->|E15: a reference invalid elsewhere| o15[Not blocking, still reported by the check]
  U -->|E16: a file changed after it was read| o16[Refused, nothing written]
  U -->|E17: a failure before or during the writes| o17[Nothing written, or the files written reported]
  U -->|E18: the skill script and the command line| o18[The same result]
  U -->|E19: a line address, <path>:<line>| o19[The statement at that line renumbered, or the line said]
  U -->|E20: a citer that is a code use case| o20[Its sdd.serves rewritten]
  U -->|E21: a finding of an open review on it| o21[The finding naming the new ID]
  U -->|E22: a state-list item names it| oitem[Renumbered, the item left to edit]
```

- **E1** (accepted) the statement carries the new ID in its line, written with the ID in bold, and in its record entry, its annotation holding no `id` key (statement.spec.md E15), each `from`, `sdd.serves`, and `sdd.decided-by` item that cited the old ID cites the new one, no citing statement's record entry gets a paragraph, the old ID is retired, and the check of the graph reports no reference to it, in the registry's same all-or-nothing write (UC22, R323, R326, R391).
  <!-- ail from: ../../.agents/spec/spec-integrity/README.md#{R323, R326, R391}; sdd.decided-by: Council 2026-12-25, Council 2026-12-28 -->
- **E2** (derived) a citing statement in another spec, in the parent, or in a code spec cites the new ID through the key it already uses for the statement's file; the item keeps its place and its group (UC22, R323, R482).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R323, R482} -->
- **E3** (derived) for an `E` ID of a code spec, an extension included, every edge label of the decision graph that defines it, in whatever way the chart writes an edge, carries the new ID, the other IDs a shared label holds kept (UC22, R323, R571). Each table row of the graph whose first cell is that ID alone carries the new ID too.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R323; sdd.decided-by: Council 2026-12-24 -->
- **E4** (derived) a new ID in use in the statement's spec file, or used there before and removed, is refused and no file is changed; the same ID in another spec file is no obstacle (UC22.1, R324).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R324 -->
- **E5** (derived) a citation that is a range with the ID as one of its ends is refused and the range named, and no file is changed (UC22.2, R321).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R321 -->
- **E6** (derived) an ID inside a cited range without being an end leaves the range as it is, and the check reports it valid (UC22.8, R351, R490).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R351, R490} -->
- **E7** (derived) an old ID that no spec file of the project holds, a name that is a key, a bare ID that more than one statement holds, a line with references and no ID, and an empty new ID are refused, what is wrong is named, and no file is changed (UC22.4, UC22.10, R322, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R322, R493} -->
- **E8** (derived) a new ID with another prefix or level than the old one, one that is no ID, and one that names a place in another spec are refused and no file is changed; the path of the statement's own spec file is accepted (UC22.5, R353).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R353 -->
- **E9** (derived) a new ID that is the old ID is reported as the statement's own and nothing is changed (UC22.6, R354).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R354 -->
- **E10** (derived) a use case with its extensions, or a statement that holds others, is refused and names what it holds; an extension alone is renumbered (UC22.7, R349).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R349 -->
- **E11** (derived) the statement's realization key and the edge lines under it carry the new ID, the edge line's head with its ID in bold and its annotation with no `id` key, (`R<old>.<m>` becomes `R<new>.<m>`), each item in the annotation of an edge line of any realization that cited the old ID cites the new one, its Untraced line and its `verdicts.md` row carry the new ID, and the record entries of the renamed edge lines follow (UC22, R370, R483, R484).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R370, R483, R484} -->
- **E12** (derived) each test name of a test file a code spec lists that cites the old ID, as a whole token anywhere in the name, cites the new ID, and the verdicts row of a code spec follows (UC22, R370, R387).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R370, R387} -->
- **E13** (accepted) an item the command rewrites keeps its place in the list and its qualifier, bare or in a braced group, in `from`, in `sdd.serves`, and in `sdd.decided-by` (UC22, R482).
  <!-- ail from: ../../.agents/spec/spec-integrity/README.md#R482; sdd.decided-by: Council 2026-12-25, Council 2026-12-28 -->
- **E14** (derived) a use case's field bullet that cites the old ID is rewritten with no record paragraph, and a field bullet is no statement to renumber (UC22, R402).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R402 -->
- **E15** (derived) a reference that is invalid elsewhere in the spec set does not block the renumbering, and the check goes on reporting it (UC22.3, R384).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R384 -->
- **E16** (derived) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC22.9, R364).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R364 -->
- **E17** (derived) a failure found before the writes, such as a registry that cannot be read, leaves every file as it was and names the file; a failure during the writes is not undone, and the command reports the files it wrote (UC22.3, R320, R397).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R397} -->
- **E18** (derived) `rules.mjs renumber` of the `spec-controller` skill gives the result of `renumberStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1 (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R342 -->
- **E19** (derived) a line address, `<path>:<line>`, names the statement to renumber when its ID is held by more than one statement of its file, and a line with no ID is refused as an ID-less address is (UC22, R402).
  <!-- ail sdd.from: spec-integrity#R402 -->
- **E20** (derived) renumbering a statement that the `sdd.serves` of a code spec's use case cites rewrites that item in the annotation under the use case's heading, and renumbering the use case itself writes its new ID on the heading and in the heading of its `## UC<n>` entry (spec-integrity R548, R323).
  <!-- ail sdd.from: spec-integrity#{R548, R323}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E21** (derived) the findings that an open review of the spec holds on the statement, in the `Left` and `Found` cells of its row, name the new ID, so they stay on it (`rounds.spec.md` E19); the rest of the row stays as it is.
  <!-- ail sdd.from: rounds#E19 -->
- **E22** (assumed) a renumbering in a code spec whose decision graph has no chart leaves a state-list item that names the statement as it is, and the result says under `toEdit` to edit it (R573).
  <!-- ail from: spec-integrity#R573 -->
