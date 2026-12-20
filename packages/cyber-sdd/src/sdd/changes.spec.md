---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/sdd/sdd.spec.md
tests:
  - changes.test.ts
imports:
  changes: ./changes.ts
  update: ../../skills/sdd/references/update.md
  sdd: ../../skills/sdd/sdd.spec.md
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Changes: what changed in a feature since a revision

The functional spec of the rule `sdd` runs as `scripts/rules.mjs changes` (parent R184, R194; sdd.spec.md E45
to E49; parent R14, R22, R28). `update` finds which end changed by the statements the Council
edited in the feature's spec, and the code changed since the spec last changed (sdd.spec.md E46 to E49). Listing
what differs and which end each difference sits at needs no judgment, so it is its own piece, with its code in
`src/sdd/changes.ts` and its criteria in its vitest tests. It reads git and files and edits nothing. What the
changed code induces (`code-controller`'s Reconcile), whether a changed statement conflicts with another, and what to do
with a change stay with the controllers and the Council.

- A1 (induced) `sdd`, the entry point, which finds which end changed on `update`, and what changed since a save on `resume`.
  <!-- ail id: A1; sdd.from: changes -->

## Use cases

### UC1 — List what changed in a feature (A1)

- **Trigger:** `update` finds which end changed, or `resume` finds what changed since the saved commit.
- **Entry node:** `Ch` in the changes flowchart.
- **Entry points:** `rules.mjs changes <feature> [--since <rev>]` (primary), run at the project root.
- **Inputs:** the feature, and optionally a revision to compare with.
- **Success:** the feature's changed files, each with its status, kind, and end; each design-spec or functional-spec
  statement added, removed, or changed; the files no edge of the feature's realization stands on; the design criteria
  the changed files touch; and whether the spec end, the code end, or both changed.
- **serves:** parent#R14, parent#R22, parent#R28
- **Extensions:**
  - UC1.1 (induced) Nothing changed: the lists are empty and neither end is marked.
    <!-- ail id: UC1.1; sdd.from: changes -->

## Decision graph

```mermaid
flowchart TD
  Ch([A feature and a revision, or none])
  Ch -->|E1: no revision| b[Code against the commit that last changed the design spec, statements against HEAD]
  Ch -->|E1: a revision| b2[Everything against that revision]
  b --> f[The files that differ from the working tree, untracked ones included]
  b2 --> f
  f -->|E2: a file under the feature's spec folder| sp[Design spec, realization, or verdict record]
  f -->|E2: another file| ot[Functional spec, test, or code]
  ot -->|E5: no edge of the feature's realization stands on it| un[unmatched, not the feature's]
  sp -->|E3: a design-spec or functional-spec file| st[Its statements, by ID: added, removed, or changed]
  ot -->|E3| st
  st -->|E4: a statement of the design spec changed| se[Spec end]
  ot -->|E4: a code, test, functional-spec, or realization file of the feature changed| ce[Code end]
  se --> bo{Both?}
  ce --> bo
  bo -->|E4: yes| both[both is true]
  Ch -->|E6: any call| pure[No file is written]
  Ch -->|E3: a revision that predates the migration| pm[Statements compared from the migration commit, and the files changed between the revision and the migration commit, listed for review]
```

- E1 (induced) without a revision, the code, tests, and functional specs are
  compared with the commit that last changed the design spec, and the design spec's statements with HEAD, so the
  statements changed since its last commit are found; with a revision, both are compared with it, as `resume` compares the
  saved commit with the working tree.
  <!-- ail id: E1; sdd.from: update, sdd#E46 -->
- E2 (assumed) a file under `.agents/spec/<feature>/` is the design spec when it is Markdown other than `realization.md`,
  the verdict records, and the record files (`changes.md`), and its end is the spec; `realization.md` is a realization, and a verdict record a verdict; a record file (`changes.md` beside a design spec, `<name>.changes.md` beside its `<name>.spec.md`, `record.spec.md` E4) is a record. A file the working tree no longer has is judged against the files of the revision it comes from (`record.spec.md` E4). None of them marks the spec end. Another file is a functional spec when it is a `*.spec.md`, a test or code by its
  name and place as `leftovers` reads them, and its end is the code, since the implementation set holds them;
  other files, such as documents, are not listed. The commit that last changed the design spec leaves out the
  realization, the verdict records, and the record files; `code-controller` writes the realization after it, and its record entries with it.
  <!-- ail id: E2 -->
- E3 (induced) the statements of each changed spec file, design or
  functional, a use-case heading that carries a state among them (`conservative.spec.md` E9), are compared with the file at the base revision by ID: a new ID is added, a missing one removed, and one
  whose state or words differ changed, saying whether the words differ (spaces and line breaks aside) and its state before
  and after. A change only to the annotation under a statement, its `sdd.from`, `sdd.serves`, or `sdd.why`, is not a change
  of its words, and is listed as changed with its words the same (parent R280); it is not an edit of the statement's words, as `conservative.spec.md` E1 and E5 read it. The Council's edits are the statements of the design spec whose words or state changed. When the base revision predates the migration (`migrate.spec.md` E26), the statements are compared from the migration commit instead, and the files changed between the base and the migration commit, read from git whatever their form, are listed for review with the statement that the base predates the migration (cyber-sdd#289 Q93 O238); no old-form file is read (parent R283).
  <!-- ail id: E3; sdd.from: update, sdd#E47 -->
- E4 (induced) the spec end changed when a statement of the
  design spec was added, removed, or its words or state changed (an annotation-only change, E3, is not one), and the code end when a code, test, functional-spec, or realization file of
  the feature changed; both is true when both did, and a verdict record or a record file changes neither end.
  <!-- ail id: E4; sdd.from: sdd#E49, project-spec#R28 -->
- E5 (assumed) a changed file counts as the feature's when an edge of its realization stands on it, as `select.mjs
  --reverse` reads the edges (the piece's folder, the cited spec's folder, an integration test, a cited source); the others are listed as
  `unmatched` and decide neither end. A feature with no realization has every changed file outside its spec folder
  unmatched, for the workflow to place. The design criteria the feature's files touch are listed.
  <!-- ail id: E5 -->
- E6 (assumed) the rule reads git and files and prints; it writes no file.
  <!-- ail id: E6 -->
