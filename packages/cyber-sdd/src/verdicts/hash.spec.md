---
tests:
  - hash.test.ts
  - paths.test.ts
  - ../skill-scripts/rules.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.hash: ./hash.ts
  ail.imports.paths: ./paths.ts
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Hash: the input hashes of a verdict row

The code spec of the rule `code-controller` and `spec-controller` run as `scripts/rules.mjs hash` and `stale --recorded` (parent
R176, R196). Each verdict row records the hashes of its inputs, and a row is stale when one of them no longer
hashes as recorded, so staleness no longer depends on which commit a row was written at. The rule needs no judgment,
so it is its own piece, with its code in `src/verdicts/hash.ts` and its criteria in its vitest tests (parent R194).

- **A1** (derived) `code-controller`, which records a row's hashes and checks a standing row.
  <!-- ail sdd.from: hash -->
- **A2** (derived) `spec-controller`, which does the same for the project or feature spec's `verdicts.md`.
  <!-- ail sdd.from: hash -->

## Use cases

### **UC1** — Record the hashes a row rests on (A1, A2)

<!-- ail sdd.from: hash; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a verdict or coverage-mark row is written.
- **Entry node:** `H` in the hash flowchart.
- **Entry points:** `rules.mjs hash --input <path>...` (primary).
- **Inputs:** the paths the row rests on: its spec file, its code, its check; for a project row, its statement in the
  spec and its section in the realization (`README.md#R7`, `realization.md#R7`), or the whole files.
- **Success:** the `Inputs` cell of the row, `<path>@<hash>` entries separated by `; `.
- **Extensions:** none.

### **UC2** — Decide whether a standing row still stands (A1, A2)

<!-- ail sdd.from: hash; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a row is about to be trusted.
- **Entry node:** `S` in the hash flowchart.
- **Entry points:** `rules.mjs stale --recorded <the row's Inputs cell>` (primary).
- **Inputs:** the row's `Inputs` cell.
- **Success:** whether the row is stale, which inputs changed, and whether the row could not be checked.
- **Extensions:**
  - **UC2.1** (derived) The row records no hashes, as a row written before R196 records only its commit: it is stale and unknown, and
    reads `unevaluated` (E5).
    <!-- ail sdd.from: hash -->

## Decision graph

```mermaid
flowchart TD
  H([An input of a row])
  H -->|E1: a file| f[Its bytes' hash]
  H -->|E2: a folder| d[The hash of the name and bytes of every file under it, without .git and node_modules]
  H -->|E8: a statement, such as spec.md#R7| st[The text of the statement and its indented lines]
  H -->|E9: a section, such as realization.md#R7| se[The text of the section whose heading ends in R7]
  H -->|E3: no such path, or no such statement or section| m[missing]
  H -->|E10: written with a leading ./ or a trailing /| same[The same input, named without them]
  S([A row's Inputs cell])
  S -->|E4: each recorded hash matches the hash now| stand[The row stands]
  S -->|E6: one differs, or an input was deleted or created| stale[Stale, naming the inputs that changed]
  S -->|E5: no hashes recorded| unk[Stale and unknown]
  S -->|E7: an entry is malformed| err[An error, never a standing row]
  S -->|E11: its criterion's own statement, apart from its other inputs| own[Same or changed]
  S -->|E12: no entry of its own statement| who[Unknown, unless its whole code spec is unchanged]
  P([A path a command reads or writes])
  P -->|E13: a command run from any folder of the project| top[Read and written as from the project folder]
  P -->|E14: a path the caller gives| two[The current folder first, then the project folder]
  P -->|E15: a record not written yet| side[Beside its spec]
  P -->|E16: a case naming a test file from the current folder| full[The file named from the project folder]
  H -->|E17: a spec file, named statements:| sa[What it says, without front matter, annotations, or blank lines]
```

- **E1** (decided) a file hashes by its bytes, so the same text
  hashes the same wherever it sits and a commit that does not change it leaves the hash alone.
  <!-- ail sdd.from: project-spec#R196; sdd.decided-by: Council 2026-12-03 {Q135, D11} -->
- **E2** (derived) a folder hashes by the name and bytes of every file under it, so adding, removing,
  renaming, or editing a file changes it; `.git` and `node_modules` are left out.
  <!-- ail sdd.from: project-spec#R196 -->
- **E3** (derived) a path, statement, or section that does not exist hashes as `missing`, so deleting an input and
  creating a missing one both change it.
  <!-- ail sdd.from: hash -->
- **E4** (decided) a row stands while every input hashes as recorded, whatever commits came since.
  <!-- ail sdd.from: project-spec#{R196, R176} -->
- **E5** (derived) a row with no hashes cannot be checked, so it is stale and unknown, and reads
  `unevaluated` until it is run again.
  <!-- ail sdd.from: project-spec#R196, code-controller#E41 -->
- **E6** (decided) a row is stale when an input hashes differently, and the inputs that changed are
  named.
  <!-- ail sdd.from: project-spec#{R196, R176} -->
- **E7** (derived) a malformed `Inputs` entry is an error, so a garbled cell never reads as a standing row.
  <!-- ail sdd.from: hash -->
- **E8** (decided) an input written `<file>.md#R7` hashes the text of the statement `- **R7** (state) ...` and the lines indented under it, so a project row rests on its own criterion, and a change to another statement of the same spec leaves it standing. The hash covers only the visible line and its indented lines, and leaves out the `ail` annotation comment under it.
  <!-- ail sdd.from: project-spec#{R196, R212, R280}; sdd.decided-by: cyber-sdd#289 {Q97, O245, Q100, O253}, Council 2026-12-24, cyber-sdd#340 -->
- **E9** (derived) an input written `<file>.md#R7` where the file holds no such statement hashes
  the section whose heading is, or ends in, `R7`, as `## R7` does in a realization, so a project row rests on
  its own collaboration.
  <!-- ail sdd.from: project-spec#{R196, R212} -->
- **E10** (derived) an input written with a leading `./` or a
  trailing `/` is the same input as the path without them, hashes the same, and its `Inputs` entry names it without
  them, so one input never reads as two.
  <!-- ail sdd.from: hash; sdd.decided-by: Council 2026-12-14 J126 -->
- **E11** (derived) whether a criterion's own statement still reads as its row recorded it is told by the row's `<spec file>#<ID>` entries alone, so a changed test or a changed file is not taken for a changed statement.
  <!-- ail sdd.from: hash -->
- **E12** (derived) a row with no such entry, no hashes at all, or an entry recorded as `missing` leaves it unknown whether the statement changed; one that hashed its whole code spec shows the statement is the same while that file is.
  <!-- ail sdd.from: hash -->
- **E13** (derived) a verdict command run from any folder of a project gives what it gives from the project's folder, the nearest folder above it, or it, that holds `.agents/spec/`, or the folder the repository declares (config R1): it reads each row's paths from there and writes them from there. With neither, it works on the current folder, and with a declaration that cannot be used it is refused (config R4, R5).
  <!-- ail sdd.from: hash -->
- **E14** (derived) a path the caller gives, with or without `#<ID>`, may be written from the current folder or from the project folder: it is read from the current folder when it exists there, and from the project folder otherwise.
  <!-- ail sdd.from: hash -->
- **E15** (derived) a record file that does not exist yet goes beside its spec, whether the path to it is written from the current folder or from the project folder.
  <!-- ail sdd.from: hash -->
- **E16** (derived) a test file a case names from a folder under the project folder is written into the row by its path from the project folder.
  <!-- ail sdd.from: hash -->
- **E17** (derived) an input written `statements:<file>.md` hashes what the spec file says: the file without its front matter, its `ail` comment lines, and its blank lines, each line of a code fence kept as it is, and in place of an annotation the use cases and edges its `sdd.from` and `sdd.serves` cite, if any. A removal mark is not hashed, since the readiness script fails on one (`read.spec.md` E13). A row written before this form names the file itself and keeps the whole-file rule (E1).
  <!-- ail sdd.from: E1; sdd.decided-by: cyber-sdd#376 {O1, O4, O9} -->
