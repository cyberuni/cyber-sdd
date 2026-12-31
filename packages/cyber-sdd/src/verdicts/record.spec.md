---
tests:
  - record.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.record: ./record.ts
  ail.imports.controller: ../../skills/spec-controller/references/controller.md
  ail.imports.hash: ./hash.spec.md
  ail.imports.code-controller-skill: ../../skills/code-controller/SKILL.md
  ail.imports.implement: ../../.agents/spec/implement/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Record: the rows of a verdict record

The code spec of the rule `code-controller` and `spec-controller` run as `scripts/rules.mjs record` (parent R173, R183, R184,
R196, R212, R229). A verdict record, a `verdicts.md` or `<name>.verdicts.md`, holds one row per criterion, and each row
records the verdict, the commit it ran at, the date, and the hashes of its inputs. The format of a row needs no
judgment, so it is its own piece, with its code in `src/verdicts/record.ts` and
`src/verdicts/settle.ts` and its criteria in its vitest tests
(parent R194). The skills pass what only they know, the verdict and the words, and the script fills the rest, so a row
reads the same whichever skill, eval setup, or session wrote it.

- **A1** (derived) `code-controller`, which writes the code record beside a code spec.
  <!-- ail sdd.from: record -->
- **A2** (derived) `spec-controller`, which writes the spec's record, including the coverage mark rows.
  <!-- ail sdd.from: record -->

## Use cases

- **E46** (assumed) `record reader --file <record> --spec <spec> --reader <model>` keeps one row of the spec in the `## Reader runs` section, with the columns `Spec | Reader | Intent | Date | Commit`. `Intent` holds one `key@hash` for each item of the spec's intent: the outcome sentence, the What, and each block of the Goals and the Non-goals, bulleted or prose, with `None yet.` left out. A hash leaves out states, annotations, comments, and spacing, and an item's key is its section and its ID, or its section and its hash when it has no ID. `Commit` holds the commit of the run and, as `(text <blob>, ...)`, the git blob of each text the items of `Intent` came from, since that text is often not committed; an earlier version reads neither. The words an item had are read from the blobs, then from that commit, then from each later commit of the spec, only where they hash as `Intent` says. A reader run is called for when no row of the spec stands. A row stands while no item its `Intent` holds is gone or changed and each item new to it is a non-goal the Council settled (approved, decided, or accepted). A row whose `Intent` is one hash of the whole intent, as an earlier version wrote, stands while that hash matches. An earlier version reads the list as a hash that does not match, and runs the reader again. A first run reads the whole intent, as does one after a row of one hash that no longer matches; a later one reads only the items that changed since the row, a removed one among them (spec-controller E165). `record round` with a round's findings adds each newly settled non-goal to `Intent`, and replaces one hash that still matches with the list. `record ready` writes no row while a run is called for, on the Council's acceptance too, save once the review has stopped since its count began (`rounds.spec.md` E8), when the row names each intent item the reader has not read as it now stands; and when it writes one it moves the reader row's `Intent` and `Commit` to the accepted spec.
  <!-- ail from: project-spec#K14, cyber-sdd#492; sdd.why: Readiness reads the independent reader's recorded result where one is called for (spec-controller E165), and a baseline of each item tells a change the reader has to read from one the Council settled. -->

### **UC1** — Record a code verdict (A1)

<!-- ail sdd.from: record; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** the gate decided a code criterion's verdict, or the Council marked one `known-issue`.
- **Entry node:** `F` in the record flowchart.
- **Entry points:** `rules.mjs record code --file <path> --criterion <id> --case <test or eval case> --verdict <v>
  --input <path>... [--reason <text>] [--recheck <note>] [--judge <model>] [--unsettled <text>]` (primary).
- **Inputs:** the record's path, the criterion, the case, the verdict, the paths the row rests on, and the optional
  words.
- **Success:** the criterion's row in the record, with the commit, the date, and the hashes filled in.
- **Extensions:**
  - **UC1.1** (derived) The verdict is `known-issue` or `known-failing` and no reason came: nothing is written (E15).
    <!-- ail sdd.from: record -->
  - **UC1.2** (derived) The verdict is `holds`, the criterion's statement changed since its row, and no recheck note came: nothing is written, and the error says to compare the tests with the new text (E32, E35).
    <!-- ail sdd.from: record -->

### **UC2** — Record a project verdict (A2)

<!-- ail sdd.from: record; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a Write carries a project criterion's verdict from `code-controller`, or the Council's `known-issue` mark.
- **Entry node:** `D` in the record flowchart.
- **Entry points:** `rules.mjs record project --file <path> --criterion <id> --verdict <v> --judged <text> --input
  <path>... [--reason <text>]` (primary).
- **Inputs:** the record's path, the project criterion, the verdict, the edge and test verdicts that are its evidence, and
  the paths the row rests on.
- **Success:** the criterion's row in the spec's record, with the commit, the date, and the hashes filled in.
- **Extensions:** none.

### **UC3** — Record or clear the Oracle's thin finding (A2)

<!-- ail sdd.from: record; sdd.serves: implement#R102 -->

(derived)

- **Trigger:** a Write carries that a collaboration is thin, or no longer thin.
- **Entry node:** `T` in the record flowchart.
- **Entry points:** `rules.mjs record thin --file <path> --criterion <id> --found <text> --input <path>...`, and
  `rules.mjs record thin --remove --file <path> --criterion <id>` (primary).
- **Inputs:** the record's path, the criterion, what the Oracle found, and the criterion's statement and realization
  section.
- **Success:** the criterion's row in the `## Coverage marks` section, or the row gone.
- **Extensions:** none.

### **UC4** — Record a passing readiness check (A2)

<!-- ail sdd.from: record; sdd.serves: project-spec#R238 -->

(derived)

- **Trigger:** `spec-controller` checked a spec's readiness after a Write or Reconcile, and it passed (parent K14, R238).
- **Entry node:** `Y` in the record flowchart.
- **Entry points:** `rules.mjs record ready --file <spec folder>/verdicts.md --spec <spec> [--sections
  <title>,...] --judge <model>` (primary).
- **Inputs:** the record's path, the spec, the sections the change touched, and the model of the spec judge that
  passed it (parent R247, R249, R278).
- **Success:** the spec's row in the `## Readiness` section, carrying the hash of the spec's statements and the judge
  that passed it, or nothing written when the spec is not ready.
- **Extensions:**
  - **UC4.1** (decided) The spec is not ready: no row is written, and the reasons are
    printed (E27).
    <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
  - **UC4.2** (decided) No
    judge's model is named: no row is written, and the usage error says so (E30).
    <!-- ail sdd.from: project-spec#R278; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77} -->

## Decision graph

```mermaid
flowchart TD
  F([A code verdict])
  F -->|E1: columns| fr[One row in the code table]
  D([A project verdict])
  D -->|E3: columns| dr[One row in the project table]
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
  W -->|E14: a code row with no case| rej
  W -->|E15: known-issue or known-failing with no reason| rej
  W -->|E7: the criterion has a row| rep[Replaced in its place, no other row touched]
  W -->|E9: the criterion has no row| add[Appended]
  P([An existing record])
  P -->|E21: a column of the format is missing| rd[Read as empty, rendered with the whole format]
  P -->|E21: a column the format does not name| er[An error, nothing written]
  P -->|E22: the other kind of record| er
  W -->|E31: the spec no longer declares a row's criterion| drop[That row dropped and named]
  W -->|E32: a holds, and its statement changed since its row, with no recheck note| rej
  W -->|E33: a recheck note| rk[Kept in the Reason, after recheck:]
  W -->|E34: another verdict over a changed statement, with no note| due[Written, its Reason saying a recheck is due]
  W -->|E35: a holds over a row that does not record its statement, with no note| rej
  RV([The rounds of a spec's review]) -->|E36: columns| rvr[One row in the Review rounds section, keyed by the spec]
  Y -->|E37: written| rve[The review row of that spec removed]
  W -->|E38: the criterion named with the path of its spec| bare[Its bare ID, and a row in either form replaced]
  W -->|E39: a case names a test file and no full title, and one title cites the criterion| ttl[The file with that title]
  W -->|E40: a case names a test file, and no title or several cite the criterion| rej
  W -->|E41: a holds that rests on unsettled statements| rp[One line for the reply]
  W -->|E42: an input names no file or folder| rej
  W -->|E43: an eval case with a judge check, and no judge given| rej
  W -->|E44: known-failing with no reason, over a row that stood at the base| kf[The reason filled in from that row]
  W -->|E45: known-failing with no reason and no such row| rej
  Y -->|E46: the reader's run| rdr[One row in the Reader runs section, which readiness needs save on an acceptance after a stop]
  F -->|E2: the judge model| oE2[In the Judge column, empty when a script decided the verdict]
  W -->|E5: a row other than the review one| oE5[Inputs cell last, holding the hashes of the inputs]
  W -->|E6: the record is new| oE6[Starts with the Verdicts heading, a blank line and the table]
  W -->|E8: a row is written| oE8[Changes no spec statement and no other row but those E31 and E37 drop]
  T -->|E16: a mark row is written| oE16[Records criterion, thin, finding, date, commit and hashes, replacing an earlier mark]
  T -->|E18: the Coverage marks section is missing| oE18[It is added]
  F -->|E19: a holds code row| oE19[Unsettled names the unsettled statements it rests on]
  T -->|E20: no mark row is left| oE20[The section is left out of the record]
  W -->|E23: the command line writes a row| oE23[Cannot set commit or date, and prints the row as JSON]
  W -->|E24: the record is new and needs a title| oE24[Named by the feature folder or the file name]
  W -->|E25: a declined or cleared known-issue row| oE25[The reason is carried as the caller words it]
  W -->|E28: the --file path is relative or absolute inside the repository| oE28[The row is written to that file, never joined under the root twice]
```

- **E1** (derived) a code row has the columns `Criterion | Case | Verdict | Commit | Date |
  Judge | Unsettled | Reason | Inputs`, in that order, with `Inputs` last: the ID, the test or eval case it records,
  the verdict, the commit its check ran at, the date, the judge model of a verdict a model decided, the unsettled
  statements a `holds` rests on, the reason, and the hashes of its inputs.
  <!-- ail sdd.from: project-spec#{R178, R196}, code-controller -->
- **E2** (assumed) the judge model of E1 has a column named `Judge`, placed after `Date` as the `code-controller` text lists it,
  and is empty when a script or another deterministic check decided the verdict (`code-controller.spec.md` E44, E45 name the
  record of the model, not a column).
  <!-- ail -->
- **E3** (derived) a project verdict row has the columns `Criterion | Verdict | Judged | Date |
  Commit | Reason | Inputs`, in that order: the project criterion's ID, the verdict, what it judged (the edge and test
  verdicts it rests on, or `marked by the Council`), the date, the commit, the reason, and the hashes.
  <!-- ail sdd.from: controller, spec-controller#E77, project-spec#{R173, R196} -->
- **E4** (derived) the Oracle's thin finding
  is a row of the table in the `## Coverage marks` section, below the verdict table, with the columns `Criterion | Mark
  | Found | Date | Commit | Inputs`, the mark always `thin`.
  <!-- ail sdd.from: controller, spec-controller#E79, project-spec#R212 -->
- **E5** (derived) the `Inputs` cell is the last column of every row but a review's (E36) and holds the hashes of its inputs as `hash.spec.md` formats them.
  <!-- ail sdd.from: project-spec#R196, code-controller -->
- **E6** (assumed) a record starts with `# Verdicts: <name>`, then a blank line and its table. A project
  record's verdict table is always there, even with no row, and its `## Coverage marks` section follows it when it has a
  row.
  <!-- ail -->
- **E7** (derived) the key of a row is its criterion ID, such as `R1` or `E1`, so a record has one row per criterion. A row written for a criterion that has one replaces it in its place and changes no other row but those E31 drops, so a verdict and a mark each keep one row per criterion.
  <!-- ail sdd.from: controller, project-spec#R195 -->
- **E8** (derived) a row written changes no statement of a spec and no other row but those E31 and E37 drop and the reader row E46 updates, and the script reads a realization only to hash it.
  <!-- ail sdd.from: controller -->
- **E9** (assumed) a row for a criterion with no row is appended after the last row of its table.
  <!-- ail -->
- **E10** (derived) the script fills the
  `Commit` with the short hash of the repository's `HEAD` at the moment it writes, and the `Date` with that day as
  `YYYY-MM-DD`, so no skill types either. A caller of the library may pass both, as an eval setup does for a fixed
  date; the command line takes neither (E23).
  <!-- ail sdd.from: controller, project-spec#R196 -->
- **E11** (derived) each `--input <path>` is one input of the row, and the script writes the `Inputs` cell as `hash.spec.md` does, hashing the paths as they are at the moment of writing. For a project row they are the criterion's statement and section, `<spec>#R1` and `<realization>#R1`.
  <!-- ail sdd.from: project-spec#R196, hash#UC1 -->
- **E12** (assumed) a row written with no input is refused, since a row with no hashes reads as stale and unknown
  (`hash.spec.md` E5) the moment it is written.
  <!-- ail -->
- **E13** (derived) a verdict is one of `holds`, `strained`,
  `flaky`, `known-failing`, `known-issue`, `unevaluated`, or `declined`; any other is refused.
  <!-- ail sdd.from: project-spec#{R173, R174}, controller -->
- **E14** (derived) a code row names its test or eval case, so one with no case is refused.
  <!-- ail sdd.from: project-spec#R178 -->
- **E15** (derived) a `known-issue` row carries the Council's reason, and a
  `known-failing` row carries its reason, so either with no reason is refused.
  <!-- ail sdd.from: project-spec#R173 -->
- **E16** (derived) a mark row records the criterion, `thin`, what the
  Oracle found (it is required), the date, the commit, and the hashes, and a criterion that already has a mark row has
  it replaced.
  <!-- ail sdd.from: controller, project-spec#{R208, R212} -->
- **E17** (derived) `record thin --remove` removes the criterion's mark
  row and changes no verdict row; with no such row, nothing changes and the script says so.
  <!-- ail sdd.from: controller, spec-controller#E79 -->
- **E18** (derived) the `## Coverage marks` section is added when it is missing.
  <!-- ail sdd.from: controller -->
- **E19** (derived) a `holds` code row names in `Unsettled` the unsettled statements it rests on: those the caller gives, and its own criterion, with its state, when the spec beside the record holds it unsettled and the caller did not name it. With neither it reads `none`; any other verdict leaves it empty unless the caller gives them.
  <!-- ail sdd.from: code-controller-skill -->
- **E20** (assumed) the section is left out of the record when no mark row is left, and a text cell is one line, so a
  newline is written as a space and a `|` as `\|`.
  <!-- ail -->
- **E21** (assumed) an existing record is read by its column names: a column of the format that the table lacks reads as
  empty, and the record is written back with the whole format; a column the format does not name is an error and
  nothing is written, so no cell is dropped silently.
  <!-- ail -->
- **E22** (assumed) a record whose verdict table has a `Case` column is a code record, and one without it is a
  project record; asking `code` of a project record, or `project` or `thin` of a code one, is an error.
  <!-- ail -->
- **E23** (assumed) the command line cannot set the commit or the date, and prints the row it wrote, or the action taken,
  as JSON.
  <!-- ail -->
- **E24** (assumed) the name in the title of a new record is the feature's folder for a `verdicts.md` and the file's name
  without `.verdicts.md` for a `<name>.verdicts.md`.
  <!-- ail -->
- **E25** (assumed) the reason of a `declined` row carries the verdict of the run beside it (parent R177), and the reason of
  a row that cleared a `known-issue` carries the issue cleared (parent R182), as the caller words them.
  <!-- ail -->
- **E26** (decided) a passing readiness check is a row of the table in the `## Readiness` section of the spec's record, after the verdict table and any `## Coverage marks`, with the columns `Spec | Sections | Statements | Judge | Date | Commit | Inputs`: the spec's `README.md`, the sections the check was scoped to (`all` for the whole spec), the statements graded (`all` for the whole spec), the model of the spec judge that passed it, the date, the commit, and the hash of what that `README.md` says, as `hash.spec.md` E17 gives it, so a change of form alone leaves the hash as it is, and writing the row into `verdicts.md` never changes it. A spec has one row; a later passing check replaces it.
  <!-- ail sdd.from: project-spec#{K14, R238, R247, R249}; sdd.decided-by: Council 2026-12-09 {Q230, O354}, Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77}, cyber-sdd#376 {O1, O4, O9, O10}, Council 2026-12-26 -->
- **E27** (decided) `record ready` checks readiness itself (`src/spec/ready.spec.md`)
  and writes the row only when the spec is ready; otherwise it writes nothing, prints the reasons, and fails, so no
  record says a spec is ready that is not.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q230, O354} -->
- **E28** (assumed) `--file` may be a path relative to the repository root or an absolute path inside it; either way the
  row is written to that file, never to the absolute path joined under the root again.
  <!-- ail -->
- **E29** (assumed) a readiness row's `Spec` and `Inputs` paths are read from the record's own folder, whatever folder the command ran in: `record ready` writes `README.md` and `statements:README.md@<hash>` for a record beside its spec, run from the spec folder or from the repository root alike.
  <!-- ail sdd.from: project-spec#R238; sdd.why: a row written from the spec folder was not found from the repository root -->
- **E30** (decided) `record ready` names the spec judge that passed the spec by its model, `--judge <model>`; with none, or with
  `self-judged`, which names no judge, it writes nothing and fails as a usage error.
  <!-- ail sdd.from: project-spec#{R247, R278}; sdd.decided-by: Council 2026-12-13 {Q214, O11}, Council 2026-12-14 {Q27, O77} -->
- **E31** (derived) a verdict or mark row written drops each other row of the record whose criterion is an ID that the spec beside the record no longer declares, a removed criterion's row left by a hand edit or an older version, and the result names them under `dropped`. A row keyed by a file, as a judge's is, stays, and nothing is dropped when no spec is beside the record or the spec declares no ID.
  <!-- ail sdd.from: record; sdd.why: a row for a removed criterion can never match its input again, so it reads as stale for good and nothing says why -->
- **E32** (decided) a `holds` for a criterion that has a row is refused when the criterion's statement changed since that row, unless the call says what comparing its tests with the new text found, `--recheck "<note>"`. The refusal says what to do, and nothing is written. A first row, an unchanged statement, and any other verdict need no note.
  <!-- ail sdd.from: hash#E11; sdd.decided-by: cyber-sdd#314 {Q26, O28} -->
- **E33** (derived) a recheck note is kept in the row's `Reason`, after any reason the call gives, as `recheck: <note>`. An empty note, and a note for a row that is no code row, is refused.
  <!-- ail sdd.from: record -->
- **E34** (derived) a verdict other than `holds` written over a changed statement says in its `Reason` that a recheck is due, and so does each such row after it, until a row carries the note: the new row hashes the new statement, so without that a later `holds` would pass unnoted.
  <!-- ail sdd.from: record, E32 -->
- **E35** (derived) a `holds` over a row that cannot tell whether the statement changed (`hash.spec.md` E12), such as one with no hashes, needs the note as well, since nothing shows the tests still match.
  <!-- ail sdd.from: hash#E12 -->
- **E36** (derived) the rounds of a spec's review are one row of the table in the `## Review rounds` section of the spec's record, after `## Readiness`, with the columns `Spec | Findings | Left | Judge | Assumption | Showed | Found | Limit | Closing | Council | Graded | Date | Commit`; `rounds.spec.md` says what each holds. It rests on no verdict, so it has no `Inputs`. The column `Sorted`, which an earlier version wrote, is read and dropped, since a review may be open when the new version arrives.
  <!-- ail sdd.from: project-spec#R309 -->
- **E37** (derived) a readiness row written removes the spec's row of `## Review rounds`, since it ends the review, and leaves the row of any other spec.
  <!-- ail sdd.from: project-spec#R309 -->
- **E38** (derived) a criterion given with the path of the spec the record sits beside, or of a spec's folder, such as `src/archive.spec.md#E2`, is written as its bare ID, and the path may be read from any folder above the spec. A row that an older version wrote with the path is the same criterion's row: a write replaces it, folding two rows of both forms into one, and compares its statement (E32). A row keyed by the spec file itself, as a judge's is, or by an ID of another file stays as it is.
  <!-- ail sdd.from: E7 -->
- **E39** (derived) a case that names a test file and no full title of a test in it gets the full title when exactly one title there cites the criterion, read as `src/edges/criterion-coverage.spec.md` reads titles; a `describe` counts only when no test in it cites the criterion. A case that gives a full title, one that names no test file, such as an eval case's ID, and the case of a judge's row stay as given.
  <!-- ail sdd.from: E14, project-spec#R178 -->
- **E40** (derived) a case that names a test file and no full title is refused when no title there or more than one cites the criterion, or when it names several test files; the refusal lists the titles that cite it, or every title when none does. A file whose titles cannot be read refuses only a case that adds nothing but the ID, and an `unevaluated` row is never refused for its case, since it may have no test.
  <!-- ail sdd.from: E14, project-spec#R178 -->
- **E41** (derived) the result of a `holds` that rests on unsettled statements gives in `reply` one line that names them, for the caller to carry to its own reply.
  <!-- ail sdd.from: E19 -->
- **E42** (derived) `rules.mjs record` refuses an `--input` whose file or folder is found neither from the current folder nor from the project folder, names it, and writes nothing, so a mistyped path never reads as an input that is missing. A statement or section missing from a file that is there still hashes as `missing` (`hash.spec.md` E3).
  <!-- ail sdd.from: record -->
- **E43** (derived) a row of an eval case whose `evals.yaml` is among its inputs and gives the case a `judge` check is refused when it names no judge: the caller gives the model that judged it, or `none` when no model did, which leaves the cell empty. A row no run decided (`unevaluated`, `known-issue`, `declined`) is not refused.
  <!-- ail sdd.from: code-controller#E45 -->
- **E44** (derived) a `known-failing` code row given no reason takes it from the standing row when none of that row's inputs changed: the reason of a `known-failing` one as it is, and for a `strained` one of an earlier commit, that the row there already read `strained`, with its commit and its reason. A `strained` row of the current commit may be this run's own, so it gives none.
  <!-- ail sdd.from: E15, code-controller#E39 -->
- **E45** (derived) the refusal says what the reason is and that the caller has it: what the check printed when it failed, and what shows the failure was there before the change.
  <!-- ail sdd.from: E15, code-controller#E37 -->
