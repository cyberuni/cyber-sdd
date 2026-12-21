---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - spec-entry.test.ts
imports:
  spec-entry: ./spec-entry.ts
metadata:
  ail: "1.0"
---

# Change a spec file's keyed records through the spec reference graph

The implementation spec of the command that changes a spec file's keyed records (spec-integrity UC32, R320, R364, R387, R391, R446, R465, R466, R467, R468, R469, R497, R498, R503, R504, R507, R509, R513, R514, R515, R518), with its code in `src/spec/spec-entry.ts` and its criteria in its vitest tests. The agent adds an entry to `implements:`, `imports:`, or `sources:`, removes one, gives one a new key, moves one between `implements:` and `imports:`, or keys the records that are lists. A new key replaces the old one in each item that cites through it, in every reference list of the file and in the test names of the test files it lists, each citing statement getting a record paragraph. The change is one edit set through the write step, which checks it whole and writes it with the registry, or writes nothing. The command refuses a key that breaks the key rule or that the file declares, a reference not valid for its record, a second entry for one file, a child project spec's entry for its parent in `implements:`, and the removal of an entry an item cites through.

- **A1** (induced) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs entry` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R465, spec-entry -->

## Use cases

### **UC1** (induced) — Change a spec file's keyed record (A1)
<!-- ail sdd.from: spec-entry; sdd.serves: spec-integrity#R465 -->

- **Trigger:** an agent adds an entry to a spec file's `implements:`, `imports:`, or `sources:`, removes one, gives one a new key, or moves one to the other of `implements:` and `imports:`.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `changeEntry(root, input)` in `src/spec/spec-entry.ts` and `rules.mjs entry` (primary).
- **Inputs:** the spec file, and for an addition the record, the reference, and the key or none, for a removal or a move the key, for a re-key the key and the new key, and the record paragraph's source.
- **Success:** the record holds the change with every key unique across the three records, each item that cited through a re-keyed entry citing the new key, and the registry is written with it, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Change a spec file's keyed record])
  U -->|E1: an entry added| o1[Written under a derived key, the path read from the spec file's folder]
  U -->|E2: a key given or derived| o2[The given key kept, derived keys distinct]
  U -->|E3: a URL entry| o3[Written with a key derived from the URL's name]
  U -->|E4: a key that breaks the rule| o4[Refused, the key named]
  U -->|E5: a key the file declares| o5[Refused, the key named]
  U -->|E6: a reference not valid| o6[Refused, the entry named]
  U -->|E7: a file that is no spec file| o7[Refused for implements:, accepted for imports: and sources:]
  U -->|E8: a second entry for one file| o8[Refused, the declaring entry named]
  U -->|E9: a child's entry for its parent| o9[Added to imports:, refused for implements:]
  U -->|E10: an entry removed| o10[Removed, the record too when empty]
  U -->|E11: an entry that is cited| o11[Refused, each citing item named with its file and line]
  U -->|E12: a file or key not there| o12[Said so, nothing changed]
  U -->|E13: a key renamed, its citers| o13[Each item cites the new key, each citing statement's record entry saying so]
  U -->|E14: a URL entry or source re-keyed| o14[Rewritten like any other key]
  U -->|E15: a re-key's reach| o15[Nothing but the key's own items rewritten]
  U -->|E16: an entry moved| o16[In the other record with its key and reference]
  U -->|E17: a URL entry moved| o17[Moved with its URL as written]
  U -->|E18: a realization| o18[Changed as a spec file's, the project spec's entry kept]
  U -->|E19: a file changed after it was read| o19[Refused, the file that changed named]
  U -->|E20: a failure before the writes| o20[Refused, nothing written]
  U -->|E21: a failure during the writes| o21[The files written reported, none undone]
  U -->|E22: the registry| o22[The registry written with the files]
  U -->|E23: the skill script and the command line| o23[The same result as the function]
  U -->|E24: an entry that names a spec file marked to be removed| o24[Refused as the write step refuses it]
  U -->|E26: two list entries that derive one key| o26[Refused, the entries named]
  U -->|E27: a statement whose text opens on the next line| o27[Read whole, its lines kept]
```

- **E1** (induced) an entry added to `implements:`, `imports:`, or `sources:` is written under the key R498 derives when the agent gives none, with its path read from the spec file's folder and written `./` or `../`, and the rest of the file is as it was; the check reports no invalid reference (R465, R467, R498).
  <!-- ail sdd.from: spec-integrity#{R465, R467, R498} -->
- **E2** (induced) a key the agent gives is kept, and a key derived for another entry that equals a key the file declares refuses, the entries named, the file keeps every key it has, and the command adds no number, the same for the same input (R467, R498, R503).
  <!-- ail sdd.from: spec-integrity#{R467, R498, R503} -->
- **E3** (induced) an entry written as a URL is added to any of the three records, checked by its form, with a key derived from the name the URL ends in and never a URL derived from a key (UC24.31, R513, R514, R498).
  <!-- ail sdd.from: spec-integrity#{UC24.31, R513, R514, R498} -->
- **E4** (induced) a key that breaks the key rule, to add or to re-key to, is refused, the key named, and no file is changed (UC32.1, R446, R467).
  <!-- ail sdd.from: spec-integrity#{UC32.1, R446, R467} -->
- **E5** (induced) a key the file declares in any of its three records, to add or to re-key to, is refused, the key named, and no file is changed (UC32.4, R468, R503).
  <!-- ail sdd.from: spec-integrity#{UC32.4, R468, R503} -->
- **E6** (induced) a reference that names no file, one that leaves the project, or an absolute path is refused, the entry named, and no file is changed (UC32.5, R469, R500, R517).
  <!-- ail sdd.from: spec-integrity#{UC32.5, R469, R500, R517} -->
- **E7** (induced) an `implements:` entry names a spec file and is refused for any other file, while an `imports:` or `sources:` entry may name any file (UC32.5, R446, R507).
  <!-- ail sdd.from: spec-integrity#{UC32.5, R446, R507} -->
- **E8** (induced) an entry added to `implements:` or `imports:` whose file either of those records already declares, under any key, in any form of reference, is refused, the entry that declares it named, and no file is changed; an entry for a file only `sources:` declares, or a `sources:` entry for a file the others declare, is added (UC32.9, R504).
  <!-- ail sdd.from: spec-integrity#{UC32.9, R504} -->
- **E9** (induced) a child project spec's entry for its parent is added to its `imports:`, and added to or moved to its `implements:` is refused, the entry named, and no file is changed (UC24.29, R509).
  <!-- ail sdd.from: spec-integrity#{UC24.29, R509} -->
- **E10** (induced) an entry no item cites through is removed, its record too when it holds none after, and the check reports no invalid reference (UC32, R465).
  <!-- ail sdd.from: spec-integrity#R465 -->
- **E11** (induced) an entry an item cites through, in any reference list of the file or a test name of a test file it lists, is refused, each such item named with its file and line, and no file is changed (UC32.2, R466, R387, R518).
  <!-- ail sdd.from: spec-integrity#{UC32.2, R466, R387, R518} -->
- **E12** (induced) a spec file that does not exist, or a key no record declares, is said so, and no file is changed (UC32.3, R322).
  <!-- ail sdd.from: spec-integrity#{UC32.3, R322} -->
- **E13** (induced) a new key replaces the old one in each item that cites through it, in its place in `sdd.from`, `sdd.serves`, and `sdd.decided-by`, alone or in a braced group, in a decision source, and in a test name of the test files the spec lists, each citing statement getting a record paragraph naming the old item and the new one (R465, R387, R518, R320).
  <!-- ail sdd.from: spec-integrity#{R465, R387, R518, R320} -->
- **E14** (induced) a key whose entry is a URL, or a decision source's key, is re-keyed as any other, the item written as it was but for the key, in whatever form its entry is written (UC24.31, R514, R465).
  <!-- ail sdd.from: spec-integrity#{UC24.31, R514, R465} -->
- **E15** (induced) a re-key changes no item through another key, no key of another file, and no test name that only ends like the key, and re-keying back restores the file (R465, R387).
  <!-- ail sdd.from: spec-integrity#{R465, R387} -->
- **E16** (induced) an entry moves from `implements:` to `imports:` or back with its key and its reference, each `<key>#<ID>` reference that uses it stays as it is and resolves as before, and the check reports no invalid reference (UC32.8, R497).
  <!-- ail sdd.from: spec-integrity#{UC32.8, R497} -->
- **E17** (induced) an entry written as a URL moves with its reference as it was written (UC32.8, R497, R513).
  <!-- ail sdd.from: spec-integrity#{UC32.8, R497, R513} -->
- **E18** (induced) a project spec's realization changes its `implements:` and `imports:` as a spec file does, and the entry of its `implements:` that declares the project spec beside it is not removed or moved to `imports:`, the entry named (UC32.11, R515).
  <!-- ail sdd.from: spec-integrity#{UC32.11, R515} -->
- **E19** (induced) a file the change writes, a test file among them, that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC32.6, R364).
  <!-- ail sdd.from: spec-integrity#{UC32.6, R364} -->
- **E20** (induced) a failure found before the writes, a registry that cannot be read or a record written as a list, leaves every file as it was and names the cause (UC32.7, R320, R397).
  <!-- ail sdd.from: spec-integrity#{UC32.7, R320, R397} -->
- **E21** (induced) a failure during the writes is not undone, and the command reports the files it wrote (UC32.7, R320).
  <!-- ail sdd.from: spec-integrity#{UC32.7, R320} -->
- **E22** (induced) the registry is written with the files, and a project with no registry gets one made from the files (R391, R396).
  <!-- ail sdd.from: spec-integrity#{R391, R396} -->
- **E23** (induced) `rules.mjs entry` of the `spec-controller` skill gives the result of `changeEntry` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#R342 -->
- **E24** (induced) an entry to add that names a spec file marked to be removed (`metadata.sdd.removing`) is refused with the reason `marked-file` as the write step refuses it, naming the file and its mark, and no file is changed; the entries the file holds already do not block another change (UC27.11, R496).
  <!-- ail sdd.from: spec-integrity#{R496, UC27.11} -->
- **E25** (induced) a spec file's records written as lists, the form before the keyed one, are written as keyed records in place, each entry under the key R498 derives (the root project spec as `project-spec`); a file `imports:` declares already keeps that entry's key in `implements:` and its `imports:` entry is removed, so the file is declared once and no item that cites through the key changes; a file with no record written as a list is refused with `unchanged`, and no file is changed (R446, R498, R504).
  <!-- ail sdd.from: spec-integrity#{R446, R498, R504} -->
- **E26** (induced) the lists of a spec file written in the form before the keyed one, when two entries derive one key, or one equals a key the file holds, are refused, the entries named, no key is derived for any of them, no number is added, and no file changes (UC32, R498).
  <!-- ail sdd.from: spec-integrity#R498 -->
- **E27** (induced) a statement whose words open on the line after its ID and state, `- **R259** (induced)` with the text on the lines below, is read whole when a rewrite of the lists of its annotation checks it (`statement.spec.md` E12): it is no statement with no text after its state, so a re-key of an entry that an item of it cites through writes, and its lines stay as they were (UC32, R320).
  <!-- ail sdd.from: spec-integrity#R320; sdd.why: found by the Builder in unit 9l: a re-key refused the root project spec because R259 opens its text on the next line -->
