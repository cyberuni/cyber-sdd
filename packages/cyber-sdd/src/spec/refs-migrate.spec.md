---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - refs-migrate.test.ts
metadata:
  ail: "1.0"
---

# Refs-migrate: the dry-run plan of the migration to the keyed forms

The functional spec of the one-shot plan of spec-integrity unit 8 (spec-integrity R341, R345, R472, R502), with its code in `src/spec/refs-migrate.ts` and its criteria in its vitest tests. It reads a package's spec files with the legacy read on and with it off, and for each item that fails with it off it plans the keyed item or items the legacy read of it names: a decision moves to `sdd.decided-by`, and each other form becomes the path of the file it names, with its IDs, which the `update` command writes through the key of the file (R472, R473). It writes nothing; the apply is built later through the command libraries and the write step, and spec-integrity unit 8f deletes this piece with `legacy.ts`.

- A1 (induced) The caller of the migration, who reads the plan, settles the Council list, and has a later unit apply the rest through the commands.
  <!-- ail id: A1; sdd.from: ./refs-migrate.ts, spec-integrity#R345 -->

## Use cases

### UC1 — Plan the migration of a project (A1)

- **Trigger:** a caller wants the work of the migration to the keyed forms, per file and per kind, before any file is changed.
- **Entry node:** `P` in the flowchart.
- **Entry points:** `planRefsMigration(root, { parts, repoUrl })` in `src/spec/refs-migrate.ts` (primary), and `rules.mjs refs-migrate --dry-run [--summary] [--root <dir>] [<part>]...`.
- **Inputs:** the package root, and optionally the spec files or folders to plan for.
- **Success:** each item that fails with the legacy read off, grouped by file and counted by kind, with the rewrite planned for it, the items for the Council, and the decisions written with no source.
- **serves:** spec-integrity#R345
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
```

- E1 (induced) a decision in `sdd.from` or `sdd.serves`, as `cyber-sdd#289 Q1 O2` or `Council 2026-12-09 Q3`, is planned to be removed from its list and added to `sdd.decided-by` one item for each of its labels, with the `sources:` entry for its repository when the file declares none and none for `Council <date>`.
  <!-- ail id: E1; sdd.from: ./refs-migrate.ts, spec-integrity#{R501, R502} -->
- E2 (induced) `parent R1`, a bare ID of the parent, a range written `R1 to R3`, and an item qualified by a path or a file name are each planned as the path of the one file that declares its IDs, read from the citing file, with the ID, or with the range as `{R1..R3}`; a range or an ID the citing file declares itself is planned as a bare ID or `R1..R3`.
  <!-- ail id: E2; sdd.from: ./refs-migrate.ts, spec-integrity#{R437, R472, R490} -->
- E3 (induced) a path read from the package root is planned as the path of the file read from the citing file, and a file outside the package as its URL on the repository's `main` branch, or, when the project is in no repository, is listed for the Council.
  <!-- ail id: E3; sdd.from: ./refs-migrate.ts, spec-integrity#{R435, R500, R514} -->
- E4 (induced) an item whose legacy read names no statement, names the IDs in several files, or whose planned item does not resolve with the legacy read off (as an item of a file that declares none) is listed for the Council with its reason and the files it names, and nothing is planned for it.
  <!-- ail id: E4; sdd.from: ./refs-migrate.ts, spec-integrity#R502 -->
- E5 (induced) a decision with no source, as `Q226 O346`, is listed apart for its source to be named from the dated record, and nothing is planned for it (cyber-sdd#289 Q-U8-1).
  <!-- ail id: E5; sdd.from: ./refs-migrate.ts, spec-integrity#R502 -->
- E6 (induced) an item that fails with the legacy read on as well, as the citation of a removed ID, is counted as `removed` and planned for no rewrite.
  <!-- ail id: E6; sdd.from: ./refs-migrate.ts, spec-integrity#R331 -->
- E7 (induced) the plan names the failures with the legacy read off, the items it covers, the count of each kind and of each action, and the items by file in the order of the files and of the lines; a part the caller names limits it to its files, a part that names no spec file or folder is an error, and no file is written.
  <!-- ail id: E7; sdd.from: ./refs-migrate.ts, spec-integrity#R345 -->
- E8 (induced) `rules.mjs refs-migrate --dry-run [--summary] [--root <dir>] [<part>]...` prints the plan as JSON, without its files and its decisions to be sourced for `--summary`, and without `--dry-run` it is a usage error that writes nothing.
  <!-- ail id: E8; sdd.from: ../skill-scripts/rules.ts, spec-integrity#R345 -->
