# Changes

The record of the statements of `ids.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `ids.ts`)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from ids; removed sdd.from src/spec/ids.ts; imports entry ids.

## E1

Record before 2026-12-18: (induced, from `spec-controller` skill Write: an ID is never reused, V2)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from spec-controller-2#V2; removed sdd.from skills/spec-controller/SKILL.md V2; imports entry spec-controller-2.

The key spec-controller-2 was changed through the command to spec-controller-skill (src/spec/ids.spec.md): sdd.from spec-controller-2#V2 became spec-controller-skill#V2.

## E3

Record before 2026-12-18: (induced, from `spec-controller` skill V3: an ID `git log -p` shows removed)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from spec-controller-2#V3; removed sdd.from skills/spec-controller/SKILL.md V3.

The key spec-controller-2 was changed through the command to spec-controller-skill (src/spec/ids.spec.md): sdd.from spec-controller-2#V3 became spec-controller-skill#V3.

## E4

Record before 2026-12-18: (induced, from `spec-controller` skill V2, `references/split.md` step 4: IDs are shared across the parent and its children)

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from split; removed sdd.from skills/spec-controller/references/split.md; imports entry split.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from spec-controller-2#V2; removed sdd.from skills/spec-controller/SKILL.md V2.

The key spec-controller-2 was changed through the command to spec-controller-skill (src/spec/ids.spec.md): sdd.from spec-controller-2#V2 became spec-controller-skill#V2.

From the Council's session of 2026-12-20: the why said IDs are shared across a parent and its children, which spec-integrity R385 and R399 contradict, since each spec file numbers its own IDs. --also stays as the caller's way to keep an ID free in another file. Updated through the command: why.

## E5

Record before 2026-12-18: (assumed)

Revised at revision 3 of cyber-sdd#289 (the Oracle's reconcile finding on sources in visible text, parent R280): the source was in the words of the statement as `(E3, cyber-sdd#289 Q125 O315)`. The decision `cyber-sdd#289 Q125 O315` moved to `sdd.from`, and the words read `(E3)`, a reference to the statement that keeps an ID from being reused, which is not a source.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q125 O315; added sdd.decided-by cyber-sdd#289 Q125; added sdd.decided-by cyber-sdd#289 O315.

## E6

Record before 2026-12-18: (assumed)

## E7

Record before 2026-12-18: (assumed)

## E8

Record before 2026-12-18: (assumed)

## E9

Record before 2026-12-18: (induced, from parent R199, R280, cyber-sdd#289 Q64 O178)

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q64 O178; added sdd.decided-by cyber-sdd#289 Q64; added sdd.decided-by cyber-sdd#289 O178.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R199; added sdd.from project-spec#R280; removed sdd.from parent R199; removed sdd.from parent R280; imports entry project-spec.

## E10

Source: spec-integrity R303, R444, R397 (approved by the Council), unit 6 of its build. Induced from `src/spec/ids.ts`, with its test `E10`.

The reference lists were formatted through the command (src/spec/ids.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R303 was gathered into ../../.agents/spec/spec-integrity/README.md#{R303, R444, R397}; sdd.from ../../.agents/spec/spec-integrity/README.md#R444 was gathered into ../../.agents/spec/spec-integrity/README.md#{R303, R444, R397}; sdd.from ../../.agents/spec/spec-integrity/README.md#R397 was gathered into ../../.agents/spec/spec-integrity/README.md#{R303, R444, R397}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from ids; removed sdd.from src/spec/ids.ts.

## UC1

Record before 2026-12-21: the heading `### UC1 — Take the next ID for a prefix (A1)`, now `### **UC1** (induced) — Take the next ID for a prefix (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R6`, whose items moved to sdd.serves.
