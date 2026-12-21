---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - spec-format.test.ts
imports:
  spec-format: ./spec-format.ts
metadata:
  ail: "1.0"
---

# Format the reference lists of the spec set through the spec reference graph

The implementation spec of the command that formats the `sdd.from`, `sdd.serves`, and `sdd.decided-by` lists of the spec set (spec-integrity UC33, R320, R322, R342, R364, R374, R384, R391, R402, R470, R474, R475, R476, R477, R478, R479, R481, R482, R484, R490, R491, R518), with its code in `src/spec/spec-format.ts` and its criteria in its vitest tests. The agent names the spec files or folders to format, or none for the whole set. The command reads each list as the atoms of `list-items.ts`, drops what repeats or what a range covers, writes a resolving hyphen range with `..`, merges ranges that overlap or lie next to each other, and gathers the items of one qualifier into one braced group, until nothing more changes, and writes each list back through the shared rewrite of `rewrite-cites.ts`, as the entry and move commands do. It reads the result before it writes anything and refuses if a list would name anything it did not, then writes the files, the record paragraphs, and the registry through the write step (`write.ts`, `commit.ts`), which checks the set whole and writes it or refuses and writes nothing. It is not the registry's update (`update.ts`).

- **A1** (induced) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs format` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R474, spec-format -->

## Use cases

### **UC1** (induced) — Format the reference lists of the spec set (A1)
<!-- ail sdd.from: spec-format; sdd.serves: spec-integrity#R474 -->

- **Trigger:** an agent formats the reference lists of the spec set, or of the spec files or folders it names, as after the check reported a duplicate.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `formatLists(root, input)` in `src/spec/spec-format.ts` and `rules.mjs format` (primary).
- **Inputs:** the spec files or folders to format, none for the whole set, and the record paragraph's source.
- **Success:** each list holds each item once, a resolving hyphen range is written `..`, ranges that overlap or lie next to each other are one, the items of one qualifier are one braced group, every item resolves to what it did, and the registry is written with the files, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Format the reference lists])
  U -->|E1: An item written twice or alike| o1[Duplicates leave the first]
  U -->|E2: An ID or a range that a range covers| o2[Covered or inside a range, dropped]
  U -->|E3: A range written with a hyphen| o3[A hyphen range written with .., a malformed one left as written]
  U -->|E4: Ranges that overlap, an ID next to a range| o4[Ranges that overlap or touch, one]
  U -->|E5: An item that cannot join a range| o5[No merge across a level, prefix, file, or a missing statement]
  U -->|E6: Items of one file under one qualifier| o6[Items of one file, one braced group]
  U -->|E7: Labels of one decision source| o7[A decision source with its labels gathered]
  U -->|E8: A member of a braced group| o8[Members of a group counted as items]
  U -->|E9: An item that does not resolve| o9[An item that does not resolve kept apart]
  U -->|E10: A list already formatted| o10[Formatted again, nothing changes]
  U -->|E11: A statement whose list changed| o11[A record paragraph for each changed statement]
  U -->|E12: No list needs a change| o12[Nothing to format, said, no file written]
  U -->|E13: A part the caller names| o13[A part that names nothing, or a part named]
  U -->|E14: A spec file that is not statements| o14[A spec file not readable, refused]
  U -->|E15: A file another writer changed| o15[A file changed after it was read, refused]
  U -->|E16: A file that cannot be written| o16[A failure before or during the writes]
  U -->|E17: A realization, an implementation spec, a use case| o17[A realization, an implementation spec, a use case]
  U -->|E18: The skill script| o18[The skill script and the command line]
```

- **E1** (induced) an item written alike twice, two items that name one statement in different forms, and two ranges that cover the same IDs leave the first in list order, in a `sdd.from` or `sdd.serves` list, an item that names no statement counting as alike only when its key or path and its label are written alike (UC33, R374, R474, R518).
  <!-- ail sdd.from: spec-integrity#{R374, R474, R518} -->
- **E2** (induced) an ID that a range of the list covers is dropped wherever it sits, whether or not it names a statement, and a range inside another range is dropped, the range that holds it kept (UC33, R474, R478).
  <!-- ail sdd.from: spec-integrity#{R474, R478} -->
- **E3** (induced) a range written with a hyphen that resolves is written with `..` in the place it sits, bare or in a braced group, and one that does not resolve, a reversed one or one across prefixes, is left as written and never merged (UC33.3, UC24.21, R474, R490).
  <!-- ail sdd.from: spec-integrity#{UC33.3, UC24.21, R474, R490} -->
- **E4** (induced) two ranges of one file that overlap are one range, and an ID or a range next to a range's first or last ID, at the same level and use case, is merged into it, the merged range at the place of the first item merged, an ID next to two ranges joining the earlier of them (UC24.21, R475, R490).
  <!-- ail sdd.from: spec-integrity#{UC24.21, R475, R490} -->
- **E5** (induced) an ID that names no statement is never merged into a range, a range never reaches across a level, a prefix, or a file, and IDs alone never form a range (R475, R478, R490).
  <!-- ail sdd.from: spec-integrity#{R475, R478, R490} -->
- **E6** (induced) the items of one file under qualifiers written alike, a key among them, are one braced group at the place of the first, in list order, a group of one written without braces unless it is a range, qualifiers written differently are not gathered, and a group the command does not change is as it was (UC24.18, R476, R481, R482).
  <!-- ail sdd.from: spec-integrity#{UC24.18, R476, R481, R482} -->
- **E7** (induced) a `sdd.decided-by` source, a Council source with no date among them, and its labels are items, each label gathered into its source's braced group, a label written twice dropped, and none merged into a range (R476, R518).
  <!-- ail sdd.from: spec-integrity#{R476, R518, R501} -->
- **E8** (induced) each member of a braced group is an item of its list, so a member written twice or covered by a range is dropped and the group keeps its other members, a group left with one member written without braces unless it is a range (R482, R491).
  <!-- ail sdd.from: spec-integrity#{R482, R491} -->
- **E9** (induced) an item that does not resolve is dropped only when another item is written alike or a range of the list covers it, is never merged into a range, and is never gathered with another item, a group with a member that does not resolve kept as written, and the check goes on reporting each item kept (UC33.3, R470, R478).
  <!-- ail sdd.from: spec-integrity#{UC33.3, R470, R478} -->
- **E10** (induced) a list the command formats is as formatted as it can be, so formatting the result changes nothing, every item it keeps resolves to what it resolved to before, the check reports no invalid reference, and the registry is written with the files (UC33, R391, R470, R476).
  <!-- ail sdd.from: spec-integrity#{R391, R470, R476} -->
- **E11** (induced) each statement whose list changed has a record paragraph naming each item rewritten, dropped, merged, or gathered, after the source the agent gives, and a statement whose lists did not change has none (R402, R476).
  <!-- ail sdd.from: spec-integrity#{R402, R476} -->
- **E12** (induced) a set in which no list holds a duplicate, an ID or a range next to a range, a range written with a hyphen, or items to gather says so and writes no file, the registry and the record among them (UC33.1, R477).
  <!-- ail sdd.from: spec-integrity#{UC33.1, R477} -->
- **E13** (induced) a part that names no spec file or folder is named and no file changes, and the parts the agent names limit the format to the spec files they name, a folder naming the spec files under it (UC33.2, R322, R474).
  <!-- ail sdd.from: spec-integrity#{UC33.2, R322, R474} -->
- **E14** (induced) a spec file that cannot be read as statements is refused with its file and line, and no file changes (UC33.5, R479).
  <!-- ail sdd.from: spec-integrity#{UC33.5, R479} -->
- **E15** (induced) a file another writer changed after it was read stops the write, which names it and writes none (UC33.6, R364).
  <!-- ail sdd.from: spec-integrity#{UC33.6, R364} -->
- **E16** (induced) a failure found before the writes leaves every file as it was, and a failure during them is reported with the files written and not undone (UC33.7, R320, R384).
  <!-- ail sdd.from: spec-integrity#{UC33.7, R320, R384} -->
- **E17** (induced) the lists of a realization, read against the project spec beside it, of an implementation spec through its keys, of a use case, and of an outcome sentence are formatted as those of a project spec's statement (UC24.17, R474, R484).
  <!-- ail sdd.from: spec-integrity#{UC24.17, R474, R484} -->
- **E18** (induced) `rules.mjs format` of the `spec-controller` skill gives the result of `formatLists` for the same input, printing it and exiting 0 for a format or for nothing to format, printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#{R342} -->
