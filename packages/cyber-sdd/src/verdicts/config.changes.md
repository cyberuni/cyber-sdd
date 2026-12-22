# Changes

The record of the statements of `config.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `config.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts; imports entry config.

## A2

Record before 2026-12-18: (induced, from `rules.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from rules; removed sdd.from src/skill-scripts/rules.ts; imports entry rules.

## UC1.1

Record before 2026-12-18: (induced, from `rules.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from rules; removed sdd.from src/skill-scripts/rules.ts.

## UC2.1

Record before 2026-12-18: (induced, from `config.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts.

## E1

Record before 2026-12-18: (directed, from parent R175, the Council 2026-12-01, Q106; was R1, renamed by an agent 2026-12-14 to fix J134)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q106` is named from the dated record: Council 2026-12-01 (record entry of this statement). Updated through the command: removed sdd.from Q106; added sdd.decided-by Council 2026-12-01 Q106.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R175; removed sdd.from parent R175; imports entry project-spec.

## E2

Record before 2026-12-18: (directed, from parent R175, the Council 2026-12-01, Q106; was R2, renamed by an agent 2026-12-14 to fix J134)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q106` is named from the dated record: Council 2026-12-01 (record entry of this statement). Updated through the command: removed sdd.from Q106; added sdd.decided-by Council 2026-12-01 Q106.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R175; removed sdd.from parent R175.

## E3

Record before 2026-12-18: (directed, from parent R172, R175; was R3, renamed by an agent 2026-12-14 to fix J134)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R172; added sdd.from project-spec#R175; removed sdd.from parent R172; removed sdd.from parent R175.

## E4

Record before 2026-12-18: (induced, from UC1's extensions and `config.ts`; added by an agent 2026-12-14 to fix J133)

Repaired by cyber-sdd#289 Q143 O357: restored the sources the migration dropped: UC1.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `J133` is named from the dated record: Council 2026-12-14 (record entry of this statement). Updated through the command: removed sdd.from J133; added sdd.decided-by Council 2026-12-14 J133.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts.

## E5

Record before 2026-12-18: (induced, from UC1.1 and `rules.ts`; added by an agent 2026-12-14 to fix J133)

Repaired by cyber-sdd#289 Q143 O357: restored the sources the migration dropped: UC1.1.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `J133` is named from the dated record: Council 2026-12-14 (record entry of this statement). Updated through the command: removed sdd.from J133; added sdd.decided-by Council 2026-12-14 J133.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from rules; removed sdd.from src/skill-scripts/rules.ts.

## E6

Record before 2026-12-18: (induced, from `config.ts`; added by an agent 2026-12-14 to fix J132)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `J132` is named from the dated record: Council 2026-12-14 (record entry of this statement). Updated through the command: removed sdd.from J132; added sdd.decided-by Council 2026-12-14 J132.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts.

## E7

Record before 2026-12-18: (induced, from UC2 and `config.ts`; added by an agent 2026-12-14 to fix J134)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `J134` is named from the dated record: Council 2026-12-14 (record entry of this statement). Updated through the command: removed sdd.from J134; added sdd.decided-by Council 2026-12-14 J134.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts.

## E8

Record before 2026-12-18: (induced, from UC2.1 and `config.ts`; added by an agent 2026-12-14 to fix J134)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `J134` is named from the dated record: Council 2026-12-14 (record entry of this statement). Updated through the command: removed sdd.from J134; added sdd.decided-by Council 2026-12-14 J134.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from config; removed sdd.from src/verdicts/config.ts.

## UC1

Record before 2026-12-21: the heading `### UC1 — Read a value setting (A1, A2)`, now `### **UC1** (induced) — Read a value setting (A1, A2)`.

## UC2

Record before 2026-12-21: the heading `### UC2 — Change a value setting (A1)`, now `### **UC2** (induced) — Change a value setting (A1)`.

## E9

Found while backfilling the config-sdd spec, 2026-12-22: `config set` on a `config.json` with a comment in it replaced the whole file with the one key, against E7. Reproduced with the built `rules.mjs`.
