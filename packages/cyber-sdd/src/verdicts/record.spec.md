---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/code-controller/code-controller.spec.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - record.test.ts
metadata:
  ail: "1.0"
---

# Record: the rows of a verdict record

The functional spec of the rule `code-controller` and `spec-controller` run as `scripts/rules.mjs record` (parent R173, R183, R184,
R196, R212, R229). A verdict record, a `verdicts.md` or `<name>.verdicts.md`, holds one row per criterion, and each row
records the verdict, the commit it ran at, the date, and the hashes of its inputs. The format of a row needs no
judgment, so it is its own piece, with its code in `src/verdicts/record.ts` and its criteria in its vitest tests
(parent R194). The skills pass what only they know, the verdict and the words, and the script fills the rest, so a row
reads the same whichever skill, eval setup, or session wrote it.

- A1 (induced) `code-controller`, which writes the functional record beside a functional spec.
  <!-- ail id: A1; sdd.from: src/verdicts/record.ts -->
- A2 (induced) `spec-controller`, which writes the design spec's record, including the coverage mark rows.
  <!-- ail id: A2; sdd.from: src/verdicts/record.ts -->

## Use cases

### UC1 — Record a functional verdict (A1)

- **Trigger:** the gate decided a functional criterion's verdict, or the Council marked one `known-issue`.
- **Entry node:** `F` in the record flowchart.
- **Entry points:** `rules.mjs record functional --file <path> --criterion <id> --case <test or eval case> --verdict <v>
  --input <path>... [--reason <text>] [--judge <model>] [--unsettled <text>]` (primary).
- **Inputs:** the record's path, the criterion, the case, the verdict, the paths the row rests on, and the optional
  words.
- **Success:** the criterion's row in the record, with the commit, the date, and the hashes filled in.
- **serves:** implement#R102
- **Extensions:**
  - UC1.1 (induced) The verdict is `known-issue` or `known-failing` and no reason came: nothing is written (E15).
    <!-- ail id: UC1.1; sdd.from: src/verdicts/record.ts -->

### UC2 — Record a design verdict (A2)

- **Trigger:** a Write carries a design criterion's verdict from `code-controller`, or the Council's `known-issue` mark.
- **Entry node:** `D` in the record flowchart.
- **Entry points:** `rules.mjs record design --file <path> --criterion <id> --verdict <v> --judged <text> --input
  <path>... [--reason <text>]` (primary).
- **Inputs:** the record's path, the design criterion, the verdict, the edge and test verdicts that are its evidence, and
  the paths the row rests on.
- **Success:** the criterion's row in the design spec's record, with the commit, the date, and the hashes filled in.
- **serves:** implement#R102
- **Extensions:** none.

### UC3 — Record or clear the Oracle's thin finding (A2)

- **Trigger:** a Write carries that a collaboration is thin, or no longer thin.
- **Entry node:** `T` in the record flowchart.
- **Entry points:** `rules.mjs record thin --file <path> --criterion <id> --found <text> --input <path>...`, and
  `rules.mjs record thin --remove --file <path> --criterion <id>` (primary).
- **Inputs:** the record's path, the criterion, what the Oracle found, and the criterion's statement and realization
  section.
- **Success:** the criterion's row in the `## Coverage marks` section, or the row gone.
- **serves:** implement#R102
- **Extensions:** none.

### UC4 — Record a passing readiness check (A2)

- **Trigger:** `spec-controller` checked a design spec's readiness after a Write or Reconcile, and it passed (parent K14, R238).
- **Entry node:** `Y` in the record flowchart.
- **Entry points:** `rules.mjs record ready --file <design spec folder>/verdicts.md --spec <design spec> [--sections
  <title>,...] --judge <model>` (primary).
- **Inputs:** the record's path, the design spec, the sections the change touched, and the model of the spec judge that
  passed it (parent R247, R249, R278).
- **Success:** the spec's row in the `## Readiness` section, carrying the hash of the spec's statements and the judge
  that passed it, or nothing written when the spec is not ready.
- **serves:** parent#R238
- **Extensions:**
  - UC4.1 (directed) The spec is not ready: no row is written, and the reasons are
    printed (E27).
    <!-- ail id: UC4.1; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
  - UC4.2 (directed) No
    judge's model is named: no row is written, and the usage error says so (E30).
    <!-- ail id: UC4.2; sdd.from: parent R278; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77} -->

## Decision graph

```mermaid
flowchart TD
  F([A functional verdict])
  F -->|E1: columns| fr[One row in the functional table]
  D([A design verdict])
  D -->|E3: columns| dr[One row in the design table]
  T([The Oracle's thin finding])
  T -->|E4: columns| tr[One row in the Coverage marks section]
  T -->|E17: no longer thin| rm[The criterion's row removed]
  Y([A passing readiness check])
  Y -->|E26: columns| yr[One row in the Readiness section, keyed by the spec]
  Y -->|E27: the spec is not ready| rej2[Nothing written]
  Y -->|E30: no judge model named| rej2
  Y -->|E29: any folder the command runs in| yp[Paths read from the record's folder]
  W([Any row to write])
  W -->|E10: HEAD and today's date| fill[The commit and date filled in by the script]
  W -->|E11: input paths| h[The Inputs cell, hashed by hash.ts]
  W -->|E12: no input path| rej[Refused]
  W -->|E13: not a verdict| rej
  W -->|E14: a functional row with no case| rej
  W -->|E15: known-issue or known-failing with no reason| rej
  W -->|E7: the criterion has a row| rep[Replaced in its place, no other row touched]
  W -->|E9: the criterion has no row| add[Appended]
  P([An existing record])
  P -->|E21: a column of the format is missing| rd[Read as empty, rendered with the whole format]
  P -->|E21: a column the format does not name| er[An error, nothing written]
  P -->|E22: the other kind of record| er
```

- E1 (induced) a functional row has the columns `Criterion | Case | Verdict | Commit | Date |
  Judge | Unsettled | Reason | Inputs`, in that order, with `Inputs` last: the ID, the test or eval case it records,
  the verdict, the commit its check ran at, the date, the judge model of a verdict a model decided, the unsettled
  statements a `holds` rests on, the reason, and the hashes of its inputs.
  <!-- ail id: E1; sdd.from: parent R178, parent R196, skills/code-controller/code-controller.spec.md -->
- E2 (assumed) the judge model of E1 has a column named `Judge`, placed after `Date` as the `code-controller` text lists it,
  and is empty when a script or another deterministic check decided the verdict (`code-controller.spec.md` E44, E45 name the
  record of the model, not a column).
  <!-- ail id: E2 -->
- E3 (induced) a design verdict row has the columns `Criterion | Verdict | Judged | Date |
  Commit | Reason | Inputs`, in that order: the design criterion's ID, the verdict, what it judged (the edge and test
  verdicts it rests on, or `marked by the Council`), the date, the commit, the reason, and the hashes.
  <!-- ail id: E3; sdd.from: skills/spec-controller/references/controller.md, `spec-controller.spec.md` E77, parent R173, parent R196 -->
- E4 (induced) the Oracle's thin finding
  is a row of the table in the `## Coverage marks` section, below the verdict table, with the columns `Criterion | Mark
  | Found | Date | Commit | Inputs`, the mark always `thin`.
  <!-- ail id: E4; sdd.from: skills/spec-controller/references/controller.md, `spec-controller.spec.md` E79, parent R212 -->
- E5 (induced) the `Inputs` cell is the last column of every
  row and holds the hashes of its inputs as `hash.spec.md` formats them.
  <!-- ail id: E5; sdd.from: parent R196, skills/code-controller/code-controller.spec.md -->
- E6 (assumed) a record starts with `# Verdicts: <name>`, then a blank line and its table. A design
  record's verdict table is always there, even with no row, and its `## Coverage marks` section follows it when it has a
  row.
  <!-- ail id: E6 -->
- E7 (induced) the key of a row is its criterion ID,
  such as `R1` or `E1`, so a record has one row per criterion. A row written for a criterion that has one replaces it
  in its place and changes no other row, so a verdict and a mark each keep one row per criterion.
  <!-- ail id: E7; sdd.from: skills/spec-controller/references/controller.md, parent R195 -->
- E8 (induced) a row written changes no statement of a spec and no other row, and the
  script reads a realization only to hash it.
  <!-- ail id: E8; sdd.from: skills/spec-controller/references/controller.md -->
- E9 (assumed) a row for a criterion with no row is appended after the last row of its table.
  <!-- ail id: E9 -->
- E10 (induced) the script fills the
  `Commit` with the short hash of the repository's `HEAD` at the moment it writes, and the `Date` with that day as
  `YYYY-MM-DD`, so no skill types either. A caller of the library may pass both, as an eval setup does for a fixed
  date; the command line takes neither (E23).
  <!-- ail id: E10; sdd.from: skills/spec-controller/references/controller.md, parent R196 -->
- E11 (induced) each `--input <path>` is one input of the row, and the script
  writes the `Inputs` cell as `hash.spec.md` does, hashing the paths as they are at the moment of writing. For a design
  row they are the criterion's statement and section, `<design spec>#R1` and `<realization>#R1`.
  <!-- ail id: E11; sdd.from: parent R196, `hash.spec.md` UC1 -->
- E12 (assumed) a row written with no input is refused, since a row with no hashes reads as stale and unknown
  (`hash.spec.md` E5) the moment it is written.
  <!-- ail id: E12 -->
- E13 (induced) a verdict is one of `holds`, `strained`,
  `flaky`, `known-failing`, `known-issue`, `unevaluated`, or `declined`; any other is refused.
  <!-- ail id: E13; sdd.from: parent R173, parent R174, skills/spec-controller/references/controller.md -->
- E14 (induced) a functional row names its test or eval case, so one with no case is refused.
  <!-- ail id: E14; sdd.from: parent R178 -->
- E15 (induced) a `known-issue` row carries the Council's reason, and a
  `known-failing` row carries its reason, so either with no reason is refused.
  <!-- ail id: E15; sdd.from: parent R173 -->
- E16 (induced) a mark row records the criterion, `thin`, what the
  Oracle found (it is required), the date, the commit, and the hashes, and a criterion that already has a mark row has
  it replaced.
  <!-- ail id: E16; sdd.from: skills/spec-controller/references/controller.md, parent R208, parent R212 -->
- E17 (induced) `record thin --remove` removes the criterion's mark
  row and changes no verdict row; with no such row, nothing changes and the script says so.
  <!-- ail id: E17; sdd.from: skills/spec-controller/references/controller.md, `spec-controller.spec.md` E79 -->
- E18 (induced) the `## Coverage marks` section is added when it is missing.
  <!-- ail id: E18; sdd.from: skills/spec-controller/references/controller.md -->
- E19 (induced) a `holds` functional row with no unsettled statement given reads `none` in
  `Unsettled`; any other verdict leaves it empty unless the caller gives them.
  <!-- ail id: E19; sdd.from: skills/code-controller/SKILL.md -->
- E20 (assumed) the section is left out of the record when no mark row is left, and a text cell is one line, so a
  newline is written as a space and a `|` as `\|`.
  <!-- ail id: E20 -->
- E21 (assumed) an existing record is read by its column names: a column of the format that the table lacks reads as
  empty, and the record is written back with the whole format; a column the format does not name is an error and
  nothing is written, so no cell is dropped silently.
  <!-- ail id: E21 -->
- E22 (assumed) a record whose verdict table has a `Case` column is a functional record, and one without it is a
  design record; asking `functional` of a design record, or `design` or `thin` of a functional one, is an error.
  <!-- ail id: E22 -->
- E23 (assumed) the command line cannot set the commit or the date, and prints the row it wrote, or the action taken,
  as JSON.
  <!-- ail id: E23 -->
- E24 (assumed) the name in the title of a new record is the feature's folder for a `verdicts.md` and the file's name
  without `.verdicts.md` for a `<name>.verdicts.md`.
  <!-- ail id: E24 -->
- E25 (assumed) the reason of a `declined` row carries the verdict of the run beside it (parent R177), and the reason of
  a row that cleared a `known-issue` carries the issue cleared (parent R182), as the caller words them.
  <!-- ail id: E25 -->
- E26 (directed) a passing readiness check is a row of the
  table in the `## Readiness` section of the design spec's record, after the verdict table and any `## Coverage marks`,
  with the columns `Spec | Sections | Judge | Date | Commit | Inputs`: the design spec's `README.md`, the sections the check was
  scoped to (`all` for the whole spec), the model of the spec judge that passed it, the date, the commit, and the hash of the spec's statements, which is the hash of
  that `README.md` as `hash.spec.md` E1 gives it, so writing the row into `verdicts.md` never changes it. A spec has one
  row; a later passing check replaces it.
  <!-- ail id: E26; sdd.from: parent K14, parent R238, parent R247, parent R249; sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-13 {Q214, O11} -->
- E27 (directed) `record ready` checks readiness itself (`src/spec/ready.spec.md`)
  and writes the row only when the spec is ready; otherwise it writes nothing, prints the reasons, and fails, so no
  record says a spec is ready that is not.
  <!-- ail id: E27; sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- E28 (assumed) `--file` may be a path relative to the repository root or an absolute path inside it; either way the
  row is written to that file, never to the absolute path joined under the root again.
  <!-- ail id: E28 -->
- E29 (assumed) a readiness row's `Spec` and `Inputs` paths are read from the record's own folder, whatever folder
  the command ran in: `record ready` writes `README.md` and `README.md@<hash>` for a record beside its spec, run from
  the spec folder or from the repository root alike.
  <!-- ail id: E29; sdd.from: parent R238; sdd.why: a row written from the spec folder was not found from the repository root -->
- E30 (directed) `record ready` names the spec judge that passed the spec by its model, `--judge <model>`; with none, or with
  `self-judged`, which names no judge, it writes nothing and fails as a usage error.
  <!-- ail id: E30; sdd.from: parent R247, parent R278; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77} -->
