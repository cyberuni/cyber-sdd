# Changes

The record of the statements of `labels.spec.md` (spec-integrity unit 1).

## A1

Source: the reference resolver unit of spec-integrity (`.agents/spec/spec-integrity/README.md` R341), built from the Council's order for a spec reference graph. Placement: the actor, induced from the callers of this piece in `resolve.ts`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts; imports entry labels.

## E1

Source: spec-integrity R532, R534 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E1`.

Revised: opting in is no longer `metadata.ail` alone. Source: cyber-sdd#304 Q16 (approved by the Council): "A file is an AIL file if it opts in with the comment line or with `metadata.ail`." Unit P2 of the spec-integrity build reads it through `parseInstructionFile` (cyber-sdd#304 Q19), so the model decides.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#304 Q16 Q19; added sdd.decided-by cyber-sdd#304 Q16; added sdd.decided-by cyber-sdd#304 Q19.

The reference lists were formatted through the command (src/spec/labels.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R532 was gathered into ../../.agents/spec/spec-integrity/README.md#{R532, R534}; sdd.from ../../.agents/spec/spec-integrity/README.md#R534 was gathered into ../../.agents/spec/spec-integrity/README.md#{R532, R534}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E2

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E2`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

Unit 9f (2026-12-20): the reader accepts the bold form and the form before, the annotation id optional; a group heading under Criteria is a citation (parent R199, R280; spec-integrity R532, R546). Updated through the command: text.

The Council decided on 2026-12-24, on cyber-sdd#307: "decision graph should reference id, not declare id. same as other tables." Updated through the command: text; added sdd.decided-by Council 2026-12-24.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E3

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E3`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E4

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E4`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E5

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E5`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E6

Source: spec-integrity R533 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E6`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E7

Source: cyber-sdd#304 Q16 and Q19 (approved by the Council): every AIL file declares its items through the one label reader, rebuilt on cyber-agentkit's `parseInstructionFile`; spec-integrity R533 (the extents). The leading labels `declaredLabels` reads stay beside the model's IDs until cyber-agentkit reads them. Unit P2 of the spec-integrity build, with its test `E7`.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#304 Q16 Q19; added sdd.decided-by cyber-sdd#304 Q16; added sdd.decided-by cyber-sdd#304 Q19.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

Unit 9f (2026-12-20): the reader accepts the bold form and the form before, the annotation id optional; a group heading under Criteria is a citation (parent R199, R280; spec-integrity R532, R546). Updated through the command: text.

cyber-agentkit 3.0.0 no longer reads the annotation key `id` and gives each section the anchor of its heading as its ID, so the reader keeps only IDs that are labels, as R546 (approved by the Council) says a label alone declares. Updated through the command: text; added sdd.from spec-integrity#R546.

## E8

Source: spec-integrity R399 (approved by the Council), unit 4 of its build: an ID unique per spec file, reported with its line. Induced from `src/spec/labels.ts`, with its test `E8`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from labels; removed sdd.from src/spec/labels.ts.

## E9

cyber-sdd#304 Q37 O91 build, F6: a use case of a code spec is a statement, read like any other (spec-integrity R546, R548).

build: the criterion states what the reader declares and no more; whether a citation resolves is the resolver's. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## UC1

Record before 2026-12-21: the heading `### UC1 — Read the labels of a file (A1)`, now `### **UC1** (induced) — Read the labels of a file (A1)`.

Record before 2026-12-21: the bullet `- **serves:** ../../.agents/spec/spec-integrity/README.md#R341`, whose items moved to sdd.serves.

## E10

Source: spec-integrity R534 (cyber-sdd#304, the closing check): a file with `metadata.ail: "2.0"` was read as opted in. Test `E10`.
