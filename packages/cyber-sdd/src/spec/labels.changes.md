# Changes

The record of the statements of `labels.spec.md` (spec-integrity unit 1).

## A1

Source: the reference resolver unit of spec-integrity (`.agents/spec/spec-integrity/README.md` R341), built from the Council's order for a spec reference graph. Placement: the actor, induced from the callers of this piece in `resolve.ts`.

## E1

Source: spec-integrity R532, R534 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E1`.

Revised: opting in is no longer `metadata.ail` alone. Source: cyber-sdd#304 Q16 (approved by the Council): "A file is an AIL file if it opts in with the comment line or with `metadata.ail`." Unit P2 of the spec-integrity build reads it through `parseInstructionFile` (cyber-sdd#304 Q19), so the model decides.

Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged.

## E2

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E2`.

Unit 9f (2026-12-20): the reader accepts the bold form and the form before, the annotation id optional; a group heading under Criteria is a citation (parent R199, R280; spec-integrity R532, R546). Updated through the command: text.

The Council decided on 2026-12-24, on cyber-sdd#307: "decision graph should reference id, not declare id. same as other tables." Updated through the command: text; added sdd.decided-by Council 2026-12-24.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E3

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E3`.

## E4

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E4`.

## E5

Source: spec-integrity R532 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E5`.

## E6

Source: spec-integrity R533 (approved by the Council), the criteria this piece carries. Induced from `src/spec/labels.ts`, with its test `E6`.

## E7

Source: cyber-sdd#304 Q16 and Q19 (approved by the Council): every AIL file declares its items through the one label reader, rebuilt on cyber-agentkit's `parseInstructionFile`; spec-integrity R533 (the extents). The leading labels `declaredLabels` reads stay beside the model's IDs until cyber-agentkit reads them. Unit P2 of the spec-integrity build, with its test `E7`.

Unit 9f (2026-12-20): the reader accepts the bold form and the form before, the annotation id optional; a group heading under Criteria is a citation (parent R199, R280; spec-integrity R532, R546). Updated through the command: text.

cyber-agentkit 3.0.0 no longer reads the annotation key `id` and gives each section the anchor of its heading as its ID, so the reader keeps only IDs that are labels, as R546 (approved by the Council) says a label alone declares. Updated through the command: text; added sdd.from spec-integrity#R546.

## E8

Source: spec-integrity R399 (approved by the Council), unit 4 of its build: an ID unique per spec file, reported with its line. Induced from `src/spec/labels.ts`, with its test `E8`.

## E9

cyber-sdd#304 Q37 O91 build, F6: a use case of a code spec is a statement, read like any other (spec-integrity R546, R548).

build: the criterion states what the reader declares and no more; whether a citation resolves is the resolver's. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

Council 2026-12-26, cyber-sdd#412 Q95: "yes, move the state under the heading after the release", and, moving it before the release: "Actually, if we don't change that now, would STD still create use case in the original form? We should follow what AgentKit does." A use case's state stands on its own line under its heading; the wording changes only as far as that form needs.

Updated through the command: text.

## UC1

Record before 2026-12-21: the heading `### UC1 — Read the labels of a file (A1)`, now `### **UC1** (induced) — Read the labels of a file (A1)`.

Record before 2026-12-21: the bullet `- **serves:** ../../.agents/spec/spec-integrity/README.md#R341`, whose items moved to sdd.serves.

## E10

Source: spec-integrity R534 (cyber-sdd#304, the closing check): a file with `metadata.ail: "2.0"` was read as opted in. Test `E10`.

Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged.
