---
tests:
  - spec-remove.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.spec-remove: ./spec-remove.ts
---

# Remove a spec file through the spec reference graph

The code spec of the command that removes a spec file (spec-integrity UC27, R320, R342, R364, R381, R383, R391, R406, R418, R438, R494, R495, R496), with its code in `src/spec/spec-remove.ts` and its criteria in its vitest tests. The agent names a code spec or a project spec, or the folder of one. When nothing cites a statement of it and no other file's `implements:` or `imports:` names it, the command takes the file away with the records beside it (its changes, realization, and verdict files) and, for a child project spec, its row in the parent's table of children, and the registry retires its IDs. When another file's entry names it, the command marks the file to be removed in its front matter, names each entry and citer, and a second removal completes it, dropping each entry that names it. A citer of a statement of it, a project spec with project specs nested below it, a file another writer changed, and a failure in the writes each refuse. The change goes through the write step (`write.ts`, `commit.ts`), which checks the set whole and writes it with the registry, or refuses and writes nothing. It is not the registry's update (`update.ts`), and not the removal of a statement (`statement-remove.ts`).

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs remove-spec` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R381, spec-remove -->

## Use cases

### **UC1** — Remove a spec file (A1)

<!-- ail sdd.from: spec-remove; sdd.serves: spec-integrity#R381 -->

(derived)

- **Trigger:** an agent removes a spec file that no longer holds, as the deletion of a feature does.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `removeSpec(root, input)` in `src/spec/spec-remove.ts` and `rules.mjs remove-spec` (primary).
- **Inputs:** the spec file or the project spec's folder, a reason when an entry names the file, whether to keep a file marked to be removed, and the record paragraph's source.
- **Success:** the file is gone with the records beside it, its row in the parent's table of children, and each entry that names it, and the registry retires its IDs; or the file is marked to be removed, naming each entry and citer; or the mark is gone; or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Remove a spec file])
  U -->|E1: A code spec nothing cites is removed| o1[Gone with its records, IDs retired]
  U -->|E2: A project spec nothing cites is removed| o2[Gone with its records, folder, and row]
  U -->|E3: A project spec named by its folder or its file| o3[The same removal]
  U -->|E4: A parent's last child is removed| o4[The parent loses its table of children]
  U -->|E5: A citer among the records removed with the file| o5[Does not hold the removal back]
  U -->|E6: A statement cited from another spec file| o6[Refused, each citer named]
  U -->|E7: A statement cited from another project spec or a realization| o7[Refused, each citer named]
  U -->|E8: A test name cites a statement of the file| o8[Refused, the test named]
  U -->|E9: An entry names the file and it is not marked| o9[Marked, each entry and citer named]
  U -->|E10: The front matter the mark is written into| o10[Kept, or made in place of the opt-in line]
  U -->|E11: The reason of the mark| o11[Free text, one line, never empty]
  U -->|E12: A file marked to be removed| o12[Keeps its statements, entries, and citers]
  U -->|E13: The second removal of a marked file| o13[Removed, each entry dropped]
  U -->|E14: The second removal while a citer remains| o14[Refused, the file stays marked]
  U -->|E15: A key's test name, a marked project spec| o15[Held back, then removed with its row]
  U -->|E16: A marked file is kept| o16[The mark gone, the file as it was]
  U -->|E17: A spec file not there| o17[Said so, nothing changed]
  U -->|E18: A project spec with project specs nested| o18[Refused, each nested one named]
  U -->|E19: A file changed after it was read| o19[Refused, the file named]
  U -->|E20: A failure before or during the writes| o20[Nothing written, or the files written reported]
  U -->|E21: The skill script and the command line| o21[The same result as the function]
  U -->|E22: The root project spec| o22[Refused, nothing changed]
```

- **E1** (derived) a code spec nothing cites is gone with its changes and verdicts records and every statement ID of it is retired in the registry, which is written with the files, and the check reports no invalid reference (R381, R391).
  <!-- ail sdd.from: spec-integrity#R381 -->
- **E2** (derived) a project spec nothing cites is gone with its realization, changes, and verdicts records and with its folder, once the folder holds nothing else, and its row is gone from the parent's table of children (R381, R438).
  <!-- ail sdd.from: spec-integrity#{R381, R438} -->
- **E3** (derived) a project spec the agent names by its folder or by its `spec.md` or `README.md` is removed as one and the same file (UC27, R381).
  <!-- ail sdd.from: spec-integrity#R381 -->
- **E4** (derived) a project spec removed that is its parent's last child leaves the parent without its table of children, with the child's row (UC27.7, R438).
  <!-- ail sdd.from: spec-integrity#{UC27.7, R438} -->
- **E5** (derived) a statement of the file cited only from the file itself, or from a record removed with it, such as its realization's edge or key, does not hold the removal back (R381, R383).
  <!-- ail sdd.from: spec-integrity#{R381, R383} -->
- **E6** (derived) a statement of the file that another spec file cites by a path refuses the removal, names each such statement with its citers, each with its file and line, and changes no file (UC27.2, R383).
  <!-- ail sdd.from: spec-integrity#{UC27.2, R383} -->
- **E7** (derived) a statement of the file cited from another project spec, or from an item in the annotation of a realization's edge line outside the records removed with the file, refuses the removal and names each citer (UC27.2, R383).
  <!-- ail sdd.from: spec-integrity#{UC27.2, R383} -->
- **E8** (derived) a test name of the test files the spec lists that cites one of its statements holds the removal back, since the test files are no record removed with the file, and the refusal names the test and its line (UC27.2, R383).
  <!-- ail sdd.from: spec-integrity#{UC27.2, R383} -->
- **E9** (derived) an entry of another file's `implements:` or `imports:` that names the file, outside the records removed with it, marks the file to be removed: `metadata.sdd.removing` in its front matter, beside `metadata.ail`, the reason as a quoted one-line string; the command names each entry, each item that cites through its key, and each citer of a statement of it, writes the mark and its record paragraph, and changes no other file, and `next` says in one sentence that a second removal finishes it, once no item cites the file when one does (UC27.9, R494).
  <!-- ail sdd.from: spec-integrity#{UC27.9, R494} -->
- **E10** (derived) the mark is written into the front matter the file holds, keeping its other keys, and a spec file with no front matter, opted in by the `<!-- ail 1.0 -->` line, is given front matter that carries `metadata.ail: "1.0"` and the mark in place of that line (UC27.9, R494, R532).
  <!-- ail sdd.from: spec-integrity#{UC27.9, R494, R532} -->
- **E11** (derived) the reason is free text, never empty, holding no `;` and no `-->` and no line break, and an entry that names the file with no reason is refused, each entry named, and no file changes (UC27.9, R494, R406).
  <!-- ail sdd.from: spec-integrity#{UC27.9, R494, R406} -->
- **E12** (derived) a file marked to be removed keeps its statements, its entries, and its citers, and the check reports no invalid reference (UC27.9, R494).
  <!-- ail sdd.from: spec-integrity#{UC27.9, R494} -->
- **E13** (derived) a second removal of a file marked to be removed, with no item citing through the key of an entry that names it and no statement of it cited from another file, removes the file with its records and its row, drops each `implements:` or `imports:` entry that names it, and retires its IDs, in one change (UC27.10, R495, R320).
  <!-- ail sdd.from: spec-integrity#{UC27.10, R495, R320} -->
- **E14** (derived) a second removal while an item cites through the key of an entry that names the file, or a statement of it is cited from another file, is refused, names each with its file and line, changes no file, and the file stays marked (UC27.10, R495).
  <!-- ail sdd.from: spec-integrity#{UC27.10, R495} -->
- **E15** (derived) a test name that cites through the key of an entry that names a marked project spec holds its second removal back as an item does, and the second removal of a project spec removes its row from the parent's table of children (UC27.10, R495, R438).
  <!-- ail sdd.from: spec-integrity#{UC27.10, R495} -->
- **E16** (derived) the agent directs the command to keep a file marked to be removed and the command takes the mark off, the file keeping its statements, entries, and citers, and writes a record paragraph; a file that is not marked, or a keep given with a reason, is refused (UC27.11, R496).
  <!-- ail sdd.from: spec-integrity#{UC27.11, R496, R408} -->
- **E17** (derived) a spec file that does not exist, or is no spec file of the project, is said so and no file changes (UC27.1).
  <!-- ail sdd.from: spec-integrity#UC27.1 -->
- **E18** (derived) a project spec whose folder holds project specs nested below it is refused, each nested project spec named, and no file changes; the agent removes or moves each one first (UC27.5, R418).
  <!-- ail sdd.from: spec-integrity#{UC27.5, R418} -->
- **E19** (derived) a file the change writes or removes that another writer changed between the read and the write stops the write, which names the file and writes none (UC27.3, R364).
  <!-- ail sdd.from: spec-integrity#{UC27.3, R364} -->
- **E20** (derived) a failure found before the writes, an unreadable registry among them, leaves every file as it was and names the cause, and a failure during the writes is not undone and the files written are reported (UC27.4, R320, R397).
  <!-- ail sdd.from: spec-integrity#{UC27.4, R320, R397} -->
- **E21** (derived) `rules.mjs remove-spec` of the `spec-controller` skill gives the result of `removeSpec` for the same input, printing it and exiting 0 for a removal, a mark, or a keep, printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#R342 -->
- **E22** (derived) the root project spec, the one `.agents/spec/README.md` or `spec.md`, asked to be removed is refused before the nested project specs (R418) and the entries that name it (R494) are looked at, whatever they hold, the refusal names it, and no file changes (UC27.12, R547).
  <!-- ail sdd.from: spec-integrity#{UC27.12, R547} -->
