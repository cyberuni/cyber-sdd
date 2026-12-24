---
tests:
  - spec-move.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.spec-move: ./spec-move.ts
---

# Move or rename a spec file or a project spec's folder through the spec reference graph

The code spec of the command that moves or renames a spec file or a project spec's folder (spec-integrity UC30, R320, R364, R380, R391, R415, R416, R417, R436, R438, R440, R442, R443, R460, R461, R462, R463, R464, R472, R473, R509), with its code in `src/spec/spec-move.ts` and its criteria in its vitest tests. The agent names a code spec (`*.spec.md`) or a project spec's folder and its new path; the command moves the file or the folder with the record files, the other files it holds, and the project specs nested in it, writes each path of a record that names a moved file as its new path, writes each reference that names one by a path through a key, moves the project spec's row from the old parent's table of children to the new parent's and its link to the new parent's terms, and the registry follows. A project spec's `README.md` is renamed to `spec.md` in its own folder the same way. The change is one edit set through the write step, which checks it whole and writes it with the registry, or writes nothing. The command refuses a missing source, a new path that exists, a new path that cannot hold what moves, a folder named for a delivery or a layer, and a move that would make a project spec's `implements:` name its parent.

- **A1** (induced) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs move` (spec-integrity A8).
  <!-- ail sdd.from: spec-integrity#R415, spec-move -->

## Use cases

### **UC1** (induced) — Move or rename a spec file or a project spec's folder (A1)

<!-- ail sdd.from: spec-move; sdd.serves: spec-integrity#R415 -->

- **Trigger:** an agent moves or renames a project spec's folder, or a code spec, or names a project spec's `README.md` as `spec.md` in its own folder.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `moveSpec(root, input)` in `src/spec/spec-move.ts` and `rules.mjs move` (primary).
- **Inputs:** the spec file or the project spec's folder, its new path, and the record paragraph's source.
- **Success:** the file or the folder is at the new path with its records and the project specs nested in it, each reference that named it names the same file or item, the parent's table of children follows, and the registry is written with the files, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Move or rename a spec file or folder])
  U -->|E1: a code spec moved| o1[At the new path with its records, IDs kept]
  U -->|E2: the moved spec's own records| o2[Their paths read from the new path, keys kept]
  U -->|E3: another file's record that names it| o3[Its path names the new path, keys kept]
  U -->|E4: an item that names it by a path| o4[Written through a key, an entry added when none]
  U -->|E5: a relative reference it carries| o5[Written through a key when it would not resolve]
  U -->|E6: the registry| o6[The file's statements and retired IDs under the new path]
  U -->|E7: a project spec's folder| o7[At the new path with its records and nested project specs]
  U -->|E8: a project spec under another parent| o8[Its row in the new parent's table, its link to the new terms]
  U -->|E9: a record that names a moved project spec| o9[Its path names the new path]
  U -->|E10: a realization and a link| o10[Paths and links follow the move]
  U -->|E11: a parent's last child, or first| o11[The table of children lost or gained]
  U -->|E12: a project spec renamed| o12[Its row, children, and citers follow]
  U -->|E13: a destination and a project spec's file| o13[Moved as its folder]
  U -->|E14: a spec not there| o14[Said so, nothing changed]
  U -->|E15: a new path that exists| o15[Refused, the path named]
  U -->|E16: a new path that cannot hold it| o16[Refused, which said]
  U -->|E17: a move that makes its parent an implements: entry| o17[Refused, the entry named]
  U -->|E18: a folder named for a delivery or a layer| o18[Refused]
  U -->|E19: a folder with a file that is no Markdown| o19[The file moves with it]
  U -->|E20: a file changed after it was read| o20[Refused, the file named]
  U -->|E21: a failure before or during the writes| o21[Nothing written, or the files written reported]
  U -->|E22: a reference invalid before the move| o22[Not refused, reported at the new path]
  U -->|E23: a README.md renamed to spec.md| o23[Every path, link, and row follows]
  U -->|E24: a project spec named spec.md| o24[Read as one named README.md]
  U -->|E25: the skill script and the command line| o25[The same result as the function]
  U -->|E26: a path naming a carried file that is no Markdown| o26[Names the new path]
  U -->|E27: a key derived for an added entry that is taken| o27[Refused, the entries named]
  U -->|E28: a decided-by path the move would break| o28[Written through a key]
  U -->|E29: a test name that names a file by a path| o29[Written through a key]
  U -->|E30: the path it has now| o30[Refused, no effect]
  U -->|E31: a child gains its first child| o31[It gains References]
```

- **E1** (induced) a code spec moved or renamed is at its new path with its changes and verdicts records and gone from the old, each statement keeping its ID, and the check reports no invalid reference (UC30, R415).
  <!-- ail sdd.from: spec-integrity#R415 -->
- **E2** (induced) the moved spec's own `implements:`, `imports:`, and `tests:` paths name the same files from its new path, its keys and its URLs staying (UC30.10, R440).
  <!-- ail sdd.from: spec-integrity#{UC30.10, R440} -->
- **E3** (induced) a path another spec file's record names the moved file by names its new path, each key and each `<key>#<ID>` reference staying, and a test name staying (UC30.10, R440, R445).
  <!-- ail sdd.from: spec-integrity#{UC30.10, R440, R445} -->
- **E4** (induced) an item that names the moved file by a path, over an ID, a group, or the whole file, is written through the key the citing file declares, or through an `imports:` entry the command adds under a derived key and never to `implements:`, and the citing statement's record names the old reference and the new one (UC30, R460, R464, R472, R473).
  <!-- ail sdd.from: spec-integrity#{R460, R464, R472, R473} -->
- **E5** (induced) a relative reference the moved spec carries that would no longer resolve is written through a key, an entry added when no record declares the file, and one that still resolves is left as it is (UC30.11, R436, R463).
  <!-- ail sdd.from: spec-integrity#{UC30.11, R436, R463} -->
- **E6** (induced) the registry holds the moved file under its new path with its statements and its retired IDs and none under the old, and a reference to it names the new path (R391).
  <!-- ail sdd.from: spec-integrity#R391 -->
- **E7** (induced) a project spec's folder with its records and the project spec nested in it is at the new path and gone from the old, with its folder removed, each statement keeping its ID, and the check reports no invalid reference (UC30, R415).
  <!-- ail sdd.from: spec-integrity#R415 -->
- **E8** (induced) a project spec moved under another parent leaves the old parent's table of children, gets a row in the new parent's holding the cells it had, and links to the new parent's terms; no entry for a parent is added or re-pointed, and an entry its `imports:` holds keeps its key and its file (UC30, R462, R438, R443).
  <!-- ail sdd.from: spec-integrity#{R462, R438, R443} -->
- **E9** (induced) a path another spec file's record names the moved project spec, or a project spec nested in it, by names the new path, and an item that names one by a path is written through a key (UC30.10, UC30.11, R440, R460).
  <!-- ail sdd.from: spec-integrity#{UC30.10, UC30.11, R440, R460} -->
- **E10** (induced) a realization's `implements:` and `imports:` paths name the same files from the new folder, its key, its criterion keys, and a verdict row staying, and a link to a moved file in a spec file's text follows it (UC30, R461, R440).
  <!-- ail sdd.from: spec-integrity#{R461, R440} -->
- **E11** (induced) a project spec that moves away from the last child of its parent leaves it without a table of children, and one that moves under a parent with none gives it one holding its row (UC30.9, R438).
  <!-- ail sdd.from: spec-integrity#{UC30.9, R438} -->
- **E12** (induced) a project spec renamed under its parent keeps the cells of its row, its link and its name following the new folder, and the links and entries of its children and of the files that name it follow (UC30, R462, R440).
  <!-- ail sdd.from: spec-integrity#{R462, R440} -->
- **E13** (induced) a project spec moved to the project's `.agents/spec/` folder or into a project spec's folder, and one the agent names by its file, is moved as its folder (UC30.3, R415).
  <!-- ail sdd.from: spec-integrity#{UC30.3, R415} -->
- **E14** (induced) a spec file or folder that does not exist, or that is no spec file or project spec's folder of the project, is said so and no file is changed (UC30.1, R322).
  <!-- ail sdd.from: spec-integrity#{UC30.1, R322} -->
- **E15** (induced) a new path that exists already, or a record file the move would write over, is refused, named, and no file is changed (UC30.2, R416).
  <!-- ail sdd.from: spec-integrity#{UC30.2, R416} -->
- **E16** (induced) a new path that cannot hold what moves is refused and says which, and no file is changed: for a project spec a folder that is neither `.agents/spec/` nor a project spec's folder in it, or one inside the folder being moved; for a code spec a name that does not end in `.spec.md` or a path outside the project; or the root project spec (UC30.3, R417).
  <!-- ail sdd.from: spec-integrity#{UC30.3, R417} -->
- **E17** (induced) a move that would make a project spec its `implements:` declares its parent is refused, the entry named, and no file is changed (UC30.3, R417, R509).
  <!-- ail sdd.from: spec-integrity#{UC30.3, R417, R509} -->
- **E18** (induced) a project spec's new folder named for a delivery or a layer is refused and no file is changed (UC30.4, R380).
  <!-- ail sdd.from: spec-integrity#{UC30.4, R380} -->
- **E19** (induced) a project spec's folder that holds a file that is no Markdown file, in the folder or in a project spec nested in it, such as a `.feature`, `.json`, or image file, is moved with the folder, the file's bytes unchanged and the file gone from the old path, as its spec files and records are, in the same all-or-nothing change (UC30.15, R415, R320).
  <!-- ail sdd.from: spec-integrity#{R320, UC30.15, R415} -->
- **E20** (induced) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC30.5, R364).
  <!-- ail sdd.from: spec-integrity#{UC30.5, R364} -->
- **E21** (induced) a failure found before the writes, an unreadable registry or a reference the move would leave invalid, leaves every file as it was and names the cause, and a failure during the writes is not undone and the files written are reported (UC30.6, R320, R397).
  <!-- ail sdd.from: spec-integrity#{UC30.6, R320, R397} -->
- **E22** (induced) an invalid reference the files held before the move is not refused, and the check goes on reporting it at the new path (UC30.6, R320, R384).
  <!-- ail sdd.from: spec-integrity#{UC30.6, R320, R384} -->
- **E23** (induced) a project spec's `README.md` renamed to `spec.md` in its own folder keeps its folder and records, and each path, link, and row that names it names `spec.md`, the root project spec's file included (UC30, R440, R462, R443).
  <!-- ail sdd.from: spec-integrity#{R440, R462, R443} -->
- **E24** (induced) a project spec named `spec.md` is read as one named `README.md`: its children and their link to its terms, its record file, its folder as a spec file, the project spec beside a realization, and the statement a folder names (R443, R484, R413).
  <!-- ail sdd.from: spec-integrity#{R443, R484, R413} -->
- **E25** (induced) `rules.mjs move` of the `spec-controller` skill gives the result of `moveSpec` for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2 (R342).
  <!-- ail sdd.from: spec-integrity#R342 -->
- **E26** (induced) a path an `implements:`, `imports:`, or `tests:` entry of a spec file or of a realization names a file the move carries that is no Markdown file by, such as a `.feature` file or an image, names its new path, each key staying, and a link to it in a spec file's text follows it (UC30.15, R440, R461).
  <!-- ail sdd.from: spec-integrity#{UC30.15, R440, R461} -->
- **E27** (induced) an entry the move adds so an item can name a file through a key, when the key derived for it equals a key another entry of the citing file holds or would derive, is refused, the entries named, no number added, and no file changed (UC30, R498, R460).
  <!-- ail sdd.from: spec-integrity#{R498, R460} -->
- **E28** (induced) an `sdd.decided-by` item that names a file by a path and would no longer resolve after the move, one a moved file carries or one elsewhere that names a moved file, is written through a key as any other reference list item is (R436).
  <!-- ail sdd.from: spec-integrity#R436 -->
- **E29** (induced) a test name of a test file a code spec lists that names a spec file, or a file the move moves, by a path, over an ID, a braced group, or the whole file, which would no longer resolve from that code spec after the move, is rewritten where it stands through the key the code spec declares, or through an entry the command adds, and as the bare ID when it names an item of that code spec; any other path in a test name is the test's own words (R460, R461, R472, R473).
  <!-- ail sdd.from: spec-integrity#{R460, R461} -->
- **E30** (induced) a new path that is the path the spec file or folder has now is refused as a move with no effect, and no file is changed (UC30.16, R535).
  <!-- ail sdd.from: spec-integrity#{R535, UC30.16} -->
- **E31** (induced) a project spec that has a parent and gains its first child by the move gains a `## References` section beside its table of children (R443, R438).
  <!-- ail sdd.from: spec-integrity#R443 -->
