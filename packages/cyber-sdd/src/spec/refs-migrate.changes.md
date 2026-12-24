# Changes

The record of the statements of `refs-migrate.spec.md` (spec-integrity unit 8a).

## A1

Source: the migration of the existing specs from the forms before the keyed ones to the keyed ones (spec-integrity R341, R345, R502), unit 8a of its build. Placement: the actor, the caller of the one-shot plan.

## E1

Source: spec-integrity R501, R502 (induced), unit 8a of its build: a decision in `sdd.from` goes to `sdd.decided-by` (K1 of the unit's plan). Induced from `src/spec/refs-migrate.ts`, with its test `E1`.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text.

## E2

Source: spec-integrity R437, R472, R490 (induced), unit 8a of its build: `parent R<n>`, bare IDs, ranges, and qualified items become the path of the file that declares them (K2). Induced from `src/spec/refs-migrate.ts`, with its test `E2`.

## E3

Source: spec-integrity R435, R500, R514 (induced), unit 8a of its build: a package-root path becomes a path from the citing file, or a URL when it leaves the package (K3, K4). Induced from `src/spec/refs-migrate.ts`, with its test `E3`.

cyber-sdd#340 item 2: the URL was always on the cyber-sdd repository and its main branch, whichever project was migrated, so ten files of another project cited the wrong repository. Updated through the command: text.

cyber-sdd#340 item 2: the hosts whose file addresses are known are named. Updated through the command: text.

## E4

Source: spec-integrity R502 (induced), unit 8a of its build: the Council list, the items the legacy read cannot map to one file (Q-U8-3). Induced from `src/spec/refs-migrate.ts`, with its test `E4`.

Spec-integrity unit 8d: a `../` path read from the package root cannot be removed by update. Updated through the command: text.

A `./` or `../` item read from the package root is no longer listed: the update command removes an item given exactly as the list writes it (statement-update.spec.md E27). Updated through the command: text.

## E5

Source: spec-integrity R502 (induced), unit 8a of its build: decisions with no source wait for it to be named from the dated record (Q-U8-1). Induced from `src/spec/refs-migrate.ts`, with its test `E5`.

## E6

Source: spec-integrity R331 (induced), unit 8a of its build: the citations of removed IDs are the work of unit 8b (K5). Induced from `src/spec/refs-migrate.ts`, with its test `E6`.

## E7

Source: spec-integrity R345 (induced), unit 8a of its build: the plan writes nothing, and says what it covers. Induced from `src/spec/refs-migrate.ts`, with its test `E7`.

## E8

Source: spec-integrity R345 (induced), unit 8a of its build: the plan through `rules.mjs`. Induced from `src/skill-scripts/rules.ts`, with its test `E8`.

Spec-integrity unit 8c (the apply of E9 gives the command its second mode). Updated through the command: text.

## E9

Spec-integrity unit 8c (the plan's Q-U8-1 and K1).

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text.

## E10

Spec-integrity unit 8c (the plan's Q-U8-1: each source named from the dated record, never guessed).

## E11

Spec-integrity unit 8d.

## E12

Created through the command (induced), from refs-migrate, spec-integrity#R484.

## UC1

Record before 2026-12-21: the heading `### UC1 — Plan the migration of a project (A1)`, now `### **UC1** (induced) — Plan the migration of a project (A1)`.

Record before 2026-12-21: the bullet `- **serves:** spec-integrity#R345`, whose items moved to sdd.serves.

## E13

cyber-sdd#340 item 1: the read took every spec directly under the root as family, so an ID was linked to an unrelated spec that used the same one, and an ID the own child spec declares was not found.
