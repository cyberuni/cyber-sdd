# Changes

The record of the statements of `changes.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `changes.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from changes; removed sdd.from src/sdd/changes.ts; imports entry changes.

## UC1.1

Record before 2026-12-18: (induced, from `changes.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from changes; removed sdd.from src/sdd/changes.ts.

## E1

Record before 2026-12-18: (induced, from update.md step 4 of the sdd skill, sdd.spec.md E46)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from update; added sdd.from sdd#E46; removed sdd.from skills/sdd/references/update.md; removed sdd.from sdd.spec.md E46; imports entry update; imports entry sdd.

## E2

Record before 2026-12-18: (assumed)

Revised by the agent, cyber-sdd#289 F87: a record file is decided by `record.spec.md` E4, beside the spec it records, not by its name alone.

Revised at revision 3 of cyber-sdd#289 (the cold judge's findings at the second gate): a file the working tree no longer has, such as one of a deleted feature, is classified against the files of the revision it comes from, so the `<name>.changes.md` of a deleted `<name>.spec.md` stays a record and is not read as a document. `changes` passes `git cat-file -e <rev>:<path>` as the test of existence to `isRecordPath`.

## E3

Record before 2026-12-18: (induced, from update.md step 4 of the sdd skill, sdd.spec.md E47)

Revised at revision 3 of cyber-sdd#289 (the cold judge's finding on `conservative.ts`): `statementChanges` reads the statements through `entries` of `conservative.ts`, which now reads a use-case heading with a state as a statement (`conservative.spec.md` E9), so a removed or weakened heading is listed as removed or changed.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from update; added sdd.from sdd#E47; removed sdd.from skills/sdd/references/update.md; removed sdd.from sdd.spec.md E47.

cyber-sdd#298: a field bullet with a state is compared and listed too, under `UC<n> <Field>`, so an edit of only a field is no longer missed. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E4

Record before 2026-12-18: (induced, from sdd.spec.md E49, parent R28)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from sdd#E49; added sdd.from project-spec#R28; removed sdd.from sdd.spec.md E49; removed sdd.from parent R28; imports entry project-spec.

## E5

Record before 2026-12-18: (assumed)

## E6

Record before 2026-12-18: (assumed)

## UC1

Record before 2026-12-21: the heading `### UC1 — List what changed in a feature (A1)`, now `### **UC1** (induced) — List what changed in a feature (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R14, project-spec#R22, project-spec#R28`, whose items moved to sdd.serves.
