# Changes

The record of the statements of `record.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `record.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from record; removed sdd.from src/spec/record.ts; imports entry record.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E1

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q89 O222, cyber-sdd#289 P26, parent R292)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q89 O222; removed sdd.from cyber-sdd#289 P26; added sdd.decided-by cyber-sdd#289 Q89; added sdd.decided-by cyber-sdd#289 O222; added sdd.decided-by cyber-sdd#289 P26.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R292; removed sdd.from parent R292.

## E2

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q123 O311, cyber-sdd#289 P26, parent R292)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q123 O311; removed sdd.from cyber-sdd#289 P26; added sdd.decided-by cyber-sdd#289 Q123; added sdd.decided-by cyber-sdd#289 O311; added sdd.decided-by cyber-sdd#289 P26.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R292; removed sdd.from parent R292.

## E4

Placed by the agent, a decision told to the Council: cyber-sdd#289 F87. The cold judge found that the leftovers sweep and the changes classifier skipped any `changes.md` by name once they used `isRecordFile`, which hid a project document such as `docs/changes.md`. A record file counts only beside the spec it records, and the rule is in `record.ts` (`isRecordPath`), so it stays the one owner of record-file location (cyber-sdd#289 P26).

Revised at the re-judge of cyber-sdd#289 F87: a `realization.md` beside `changes.md` also makes it a record file, as E1 says; the state is `assumed`, since the Council has been told and has not directed it.

Revised at revision 3 of cyber-sdd#289 (the cold judge's findings at the second gate): the project spec folder is `.agents/spec/` or `.agents/specs/`, the same two names `leftovers.ts` reads as the spec folder, and a path of an older revision is judged against that revision's files (`isRecordPath` takes the test of existence), so `changes` classifies the record of a deleted spec as a record. Every tool that skips record files uses `isRecordPath` and no longer decides by name alone (`resolve.ts`, `migrate.ts`, `migrationCommit`).

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 F87; removed sdd.from cyber-sdd#289 P26; added sdd.decided-by cyber-sdd#289 F87; added sdd.decided-by cyber-sdd#289 P26.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R292; removed sdd.from parent R292.

## UC1

Record before 2026-12-21: the heading `### UC1 — Find the record file of a spec file (A1)`, now `### **UC1** (induced) — Find the record file of a spec file (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R292`, whose items moved to sdd.serves.

## UC2

Record before 2026-12-21: the heading `### UC2 — Read what an entry heading names (A1)`, now `### **UC2** (induced) — Read what an entry heading names (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R292`, whose items moved to sdd.serves.
