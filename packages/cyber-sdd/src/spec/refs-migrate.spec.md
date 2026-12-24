---
tests:
  - refs-migrate.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.refs-migrate: ./refs-migrate.ts
  ail.imports.rules: ../skill-scripts/rules.ts
---

# Refs-migrate: the dry-run plan of the migration to the keyed forms

The code spec of the one-shot plan of spec-integrity unit 8 (spec-integrity R341, R345, R472, R502), with its code in `src/spec/refs-migrate.ts` and its criteria in its vitest tests. It reads a package's spec files with the legacy read on and with it off, and for each item that fails with it off it plans the keyed item or items the legacy read of it names: a decision moves to `sdd.decided-by`, and each other form becomes the path of the file it names, with its IDs, which the `update` command writes through the key of the file (R472, R473). The plan writes nothing; the apply (`--apply --kind <kind>`) writes only through the command libraries and the write step, and spec-integrity unit 8f deletes this piece with `legacy.ts`.

- **A1** (induced) The caller of the migration, who reads the plan, settles the Council list, and has a later unit apply the rest through the commands.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#R345 -->

## Use cases

### **UC1** (induced) — Plan the migration of a project (A1)

<!-- ail sdd.from: refs-migrate; sdd.serves: spec-integrity#R345 -->

- **Trigger:** a caller wants the work of the migration to the keyed forms, per file and per kind, before any file is changed.
- **Entry node:** `P` in the flowchart.
- **Entry points:** `planRefsMigration(root, { parts, repoUrl })` in `src/spec/refs-migrate.ts` (primary), and `rules.mjs refs-migrate --dry-run [--summary] [--root <dir>] [<part>]...`.
- **Inputs:** the package root, and optionally the spec files or folders to plan for.
- **Success:** each item that fails with the legacy read off, grouped by file and counted by kind, with the rewrite planned for it, the items for the Council, and the decisions written with no source.
- **Extensions:** none, every failing item is planned or listed.

## Decision graph

```mermaid
flowchart TD
  P([A package root])
  P -->|E1: a decision in a reference list| d[Removed from the list and added to sdd.decided-by, with its source entry]
  P -->|E2: parent R1, a bare ID or range of the parent, a qualified item| k[The path of the file that declares it, and its IDs]
  P -->|E3: a path from the package root| f[The path of the file from the citing file, or a URL for a file outside the package]
  P -->|E4: an item that names nothing, several files, or no keyed item| c[Listed for the Council, nothing planned]
  P -->|E5: a decision written with no source| a[Listed for its source to be named]
  P -->|E6: an item that fails with the legacy read on as well| r[Left to the step of the removed IDs]
  P -->|E7: the plan| w[Counts per kind, files in order, nothing written]
  P -->|E8: rules.mjs refs-migrate| s[The plan as JSON, and a usage error without --dry-run]
  P -->|E9: rules.mjs refs-migrate --apply --kind decision| m[Each decision moved to sdd.decided-by through the commands, and read back with the legacy read off]
  P -->|E10: a decision with no source, named by the attribution| n[Written under the named source, or left and listed]
  P -->|E11: rules.mjs refs-migrate --apply --kind reference| q[Each other item rewritten to its keyed item through the commands, and read back with the legacy read off]
  P -->|E12: an ID a project spec and the realization beside it both name| dr[Planned through the project spec]
  P -->|E13: a bare ID, or parent R1, of a project spec| fm[Planned through the specs above and under it, or listed for the Council]
```

- **E1** (induced) a decision in `sdd.from` or `sdd.serves`, as `cyber-sdd#289 Q1 O2` or `Council 2026-12-09 Q3`, is planned to be removed from its list and added to `sdd.decided-by` one item for each of its labels, with the `imports:` entry for its repository when the file declares none and none for `Council <date>`.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#{R501, R502} -->
- **E2** (induced) `parent R1`, a bare ID of the parent, a range written `R1 to R3`, and an item qualified by a path or a file name are each planned as the path of the one file that declares its IDs, read from the citing file, with the ID, or with the range as `{R1..R3}`; a range or an ID the citing file declares itself is planned as a bare ID or `R1..R3`.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#{R437, R472, R490} -->
- **E3** (induced) a path read from the package root is planned as the path of the file read from the citing file, and a file outside the package as its URL on the default branch of the repository the project is checked out from, read from its `origin` on GitHub or GitLab, never on another repository; when the project is in no repository, or its `origin` names neither, the item is listed for the Council.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#{R435, R500, R514} -->
- **E4** (induced) an item whose legacy read names no statement, names the IDs in several files (a realization beside a project spec that declares the ID not counted, E12), or whose planned item does not resolve with the legacy read off (as an item of a file that declares none), is listed for the Council with its reason and the files it names, and nothing is planned for it.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#R502 -->
- **E5** (induced) a decision with no source, as `Q226 O346`, is listed apart for its source to be named from the dated record, and nothing is planned for it (cyber-sdd#289 Q-U8-1).
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#R502 -->
- **E6** (induced) an item that fails with the legacy read on as well, as the citation of a removed ID, is counted as `removed` and planned for no rewrite.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#R331 -->
- **E7** (induced) the plan names the failures with the legacy read off, the items it covers, the count of each kind and of each action, and the items by file in the order of the files and of the lines; a part the caller names limits it to its files, a part that names no spec file or folder is an error, and no file is written.
  <!-- ail sdd.from: ./refs-migrate.ts, spec-integrity#R345 -->
- **E8** (induced) `rules.mjs refs-migrate --dry-run [--summary] [--root <dir>] [<part>]...` prints the plan as JSON, without its files and its decisions to be sourced for `--summary`, and with neither `--dry-run` nor `--apply` it is a usage error that writes nothing.
  <!-- ail sdd.from: ../skill-scripts/rules.ts, spec-integrity#R345 -->
- **E9** (induced) rules.mjs refs-migrate --apply --kind decision [--attribution <file.json>] [--summary] [--root <dir>] [<part>]... moves the decisions of sdd.from to sdd.decided-by through the commands, and writes no file itself: each imports entry the file needs through changeEntry, then each statement through updateStatement, once for all of its decisions, with the use case field bullets and the statements with no ID named by their line; files run in sorted order and statements in file order, and each file is read back with the legacy read off, where every rewritten decision must name the same source and labels it named before, or the run is not ok; a rerun finds nothing to move, and --apply with no --kind decision, or with --dry-run, is a usage error that writes nothing.
  <!-- ail sdd.from: refs-migrate, rules, spec-integrity#{R345, R472, R502, R512} -->
- **E10** (induced) a decision written with no source, which the apply moves only when the attribution file the caller gives names a source for it, by its file, its statement (or `the line`), and its item, as `cyber-sdd#289` or `Council <date>` with the evidence that settles it; it is then written under that source, one item for each of its labels, and the evidence goes in the record paragraph of its statement; a decision the attribution does not name is left as written and listed in the result as left.
  <!-- ail sdd.from: refs-migrate, spec-integrity#R502 -->
- **E11** (induced) rules.mjs refs-migrate --apply --kind reference rewrites each item the plan rewrites, other than a decision, to its keyed item through updateStatement, once for all of the items of a statement, with the imports entry the command adds; a statement with no ID is found again by its line after each write, since the entries move the lines; each file is read back with the legacy read off, where every rewritten item must name the statements the legacy read named and nothing else may fail but the items the plan left for the Council, or the run is not ok.
  <!-- ail sdd.from: refs-migrate, rules -->
- **E12** (induced) an ID that a project spec declares, and a realization beside it names by its own `## R<n>` heading, is planned through the project spec: a realization's IDs name the project spec beside it (spec-integrity R484), so its heading never makes the item name several files; a realization with no project spec beside it that declares the ID stays a candidate.
  <!-- ail sdd.from: refs-migrate, spec-integrity#R484 -->
- **E13** (induced) a bare ID, or a range written `R1 to R3`, that a project spec does not declare itself is planned through its own family only: the specs of the folders above it, up to the root spec, and the specs of the folders under it. One that the family does not declare, and that another spec of the project does, is listed for the Council with that spec named, and nothing is planned for it; so is one that several specs of the family declare. `parent R1` in a nested project spec is planned through the nearest spec above it, when that one declares the ID.
  <!-- ail sdd.from: refs-migrate, spec-integrity#{R437, R472} -->
