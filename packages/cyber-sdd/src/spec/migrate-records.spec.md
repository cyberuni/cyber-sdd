---
tests:
  - migrate-records.test.ts
metadata:
  ail: "1.0"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.migrate-records: ./migrate-records.ts
  ail.imports.rules: ../skill-scripts/rules.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Migrate-records: the records of a front matter in their present form

The code spec of the pass that writes the keyed records of a project in the form spec-integrity R446 gives, one line under `metadata` for each entry, with its code in `src/spec/migrate-records.ts` and its criteria in its vitest tests. It reads each spec file and realization of the project, moves the entries of a top-level `implements:`, `imports:`, or `sources:` record, a source going to `imports:`, and rewrites the citations of an entry whose key changes. It stands alone, since a project that adopts the form runs it once: each refusal says what to do. The commands and the check read the present form only (`entries.spec.md`).

- **A1** (induced) the maintainer of an SDD project, or an agent for them, who runs `rules.mjs migrate --records` once when the project adopts the form.
  <!-- ail sdd.from: migrate-records, spec-integrity#R446 -->

## Use cases

### **UC1** (induced) — Write the records of a project in their present form (A1)

<!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52}; sdd.serves: spec-integrity#R446 -->

- Trigger (induced) a project holds a record of the form before the present one, which the check reports.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- Entry node (induced) `P` in the flowchart.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- Entry points (induced) `migrateRecords(root, { dryRun, keys })` in `src/spec/migrate-records.ts` and `rules.mjs migrate --records [--key <key>=<new key>]... [--dry-run] [<root>]` (primary).
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- Inputs (induced) the project root, the new key of each entry to re-key, and whether to write.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- Success (induced) every entry is one line under `metadata`, every citation resolves to what it did, and the files are written with the registry, or nothing is written and each thing that stops the run is named.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- Extensions (induced) none, every input has an outcome.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->

## Decision graph

```mermaid
flowchart TD
  P([A project's spec files and realizations])
  P -->|E1: an entry of an old record| o1[Written as a line under metadata, a source among the imports]
  P -->|E2: its quotes and comments| o2[Kept at the entry]
  P -->|E3: a project already in the present form| o3[Nothing changed]
  P -->|E4: an entry of a list with no other entry of its target| o4[Written under a derived key, or refused]
  P -->|E5: entries of one target| o5[One entry, the citations following]
  P -->|E6: an entry given a new key| o6[Written under it, the citations following]
  P -->|E7: a key that breaks the rule| o7[Refused, each listed with the option to give]
  P -->|E8: a key of two targets, or a new key that cannot be given| o8[Refused]
  P -->|E9: a dry run| o9[Told, nothing written]
  P -->|E10: a failure during the writes| o10[Every file restored]
  P -->|E11: a failure the project had| o11[Left as it was]
  P -->|E12: an item read through a list| o12[Refused, refs-migrate named]
  P -->|E13: the skill script| o13[The same result as the function]
  P -->|E14: a file with the ail 1.0 comment line| o14[Opted in by its front matter alone]
```

- **E1** (induced) each entry of a top-level `implements:`, `imports:`, or `sources:` record of a spec file or a realization is written as one line under `metadata`, `ail.implements.<key>` or `ail.imports.<key>`, a source among the imports, its record gone and the rest of the file as it was; a file that is opted in by neither `metadata.ail` nor the comment line gets its lines and no `ail`.
  <!-- ail sdd.from: migrate-records, spec-integrity#R446; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E2** (induced) a reference keeps the quotes it was written with, and the comments of an entry and of its record stay at the entry.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E3** (induced) a second run finds no record of the old form, changes nothing, and says so.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E4** (induced) an entry of a record written as a list, when no other entry of the file names its target under a key, gets the key R498 derives; when the derived key is the key of an entry that names another target or does not begin with a letter, the run is refused, and the reason says how to write the key by hand.
  <!-- ail sdd.from: migrate-records, spec-integrity#R498; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E5** (induced) the entries of a file that name one file or repository, in any of the old records or already under `metadata` and in any form of the path, become one entry, in `implements` when any of them was there and else in `imports`; it keeps a key an entry was written with over a derived one, a key that follows the key rule over one that does not, and the key of an `implements:` entry over another; each citation through a key that goes is written through the kept one in place, items of a list that then name the same thing become one item, and the record of each citing statement names the old item and the new one.
  <!-- ail sdd.from: migrate-records, spec-integrity#{R504, R465}; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E6** (induced) an entry the caller gives a new key is written under it in every file that declares the old one, with each citation through it in the reference lists of the file and in the test names of the test files it lists, all keys of a file changed in one pass.
  <!-- ail sdd.from: migrate-records, spec-integrity#{R465, R387}; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E7** (induced) an entry whose key breaks the key rule, as one that begins with a digit, and is given no new key is refused with its file and line and the `--key` option that gives one, every such entry of the project is listed, and no file changes.
  <!-- ail sdd.from: migrate-records, spec-integrity#R446; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E8** (induced) a key written for two targets in one file, a new key that an entry of another target holds, and a `--key` that no entry to rewrite has, are refused.
  <!-- ail sdd.from: migrate-records, spec-integrity#R503; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E9** (induced) a dry run gives the files, entries, merges, and citations a run would write, and writes nothing.
  <!-- ail sdd.from: migrate-records; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E10** (induced) the files are written all or none: a failure partway restores each file written.
  <!-- ail sdd.from: migrate-records, spec-integrity#R320; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E11** (induced) a failure the check reported before the run and that the records did not cause does not stop it, and is reported by the check as before.
  <!-- ail sdd.from: migrate-records, spec-integrity#R320; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E12** (induced) an item in a form before the keyed ones that is read through an `implements:` list, as `parent R1`, stops the run, which names it and `rules.mjs refs-migrate` to run first.
  <!-- ail sdd.from: migrate-records, spec-integrity#R502; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E13** (induced) `rules.mjs migrate --records` prints the result of `migrateRecords` for the same input and exits 0, exits 1 when the run is refused, and exits 2 for a usage error, `--key` without `--records` among them.
  <!-- ail sdd.from: migrate-records, rules, spec-integrity#R342; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
- **E14** (induced) a file with a record to move and a `<!-- ail 1.0 -->` line before its first heading, which opts in no file that has front matter, is written with `metadata.ail: "1.0"` and without that line, so it has one opt-in and is read as opted in.
  <!-- ail sdd.from: migrate-records, spec-integrity#R446; sdd.decided-by: cyber-sdd#342 {Q35, O52} -->
