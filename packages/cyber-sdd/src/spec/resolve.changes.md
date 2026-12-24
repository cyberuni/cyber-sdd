# Changes

The record of the statements of `resolve.spec.md` (parent R295).

## A1

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Placement: the actor, induced from the callers of `makeResolver` in `validate.ts` and `migrate.ts`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R295; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R295; imports entry resolve; imports entry project-spec.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E1

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from the form checks at the top of `why`.

Revised by the agent at the same repair, from the cold judge's finding on `resolve.ts` (a statement departing from the code): E1 now says a commit hash is not all digits, which the code and its test already held.

Revised at cyber-sdd#289 O3 (the Oracle's finding that a decision ID with a letter suffix, such as `F4b`, failed V2 and the migration dropped it from R254's sources): E1 now accepts one optional lowercase letter after the number, and the form is defined once, in `resolve.ts`, which the migration reads too.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 O3; added sdd.decided-by cyber-sdd#289 O3.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R295; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R295.

Source: spec-integrity R532 (cyber-sdd#304, the closing check): a list identifier takes no letter suffix, so the form `F4b` no longer resolves. The forms a migration reads are unchanged. Test `E1`. Updated through the command: text; added sdd.from spec-integrity#R532.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E2

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from `idResolves` and the range check.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R295; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R295.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E4

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from the path check at the end of `why`.

Revised in revision 3 of the gate of cyber-sdd#289, on the cold judge's finding: the text said "under the package root", but the code, and `migrate.spec.md` E34, resolve a `../` path relative to the root, and `.agents/spec/README.md` cites one in `sdd.from`. The text now says a path resolves relative to the package root when the file exists there, `../` included, as the code does; the rule did not change.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R295; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R295.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E5

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from the last line of `why` and its empty check.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R295; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R295.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E7

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from `specFiles`, which `migrate.ts` held a second copy of until this change.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; added sdd.from project-spec#R283; removed sdd.from src/spec/resolve.ts; removed sdd.from parent R283.

## E8

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no code spec. Induced from `packageRootOf` and `isBareId`; the Council's decision on bare IDs is cyber-sdd#289 Q109 O273.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q109 O273; added sdd.decided-by cyber-sdd#289 Q109; added sdd.decided-by cyber-sdd#289 O273.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

cyber-sdd#335: in a project with no `package.json`, a nested child spec could not resolve its parent. Updated through the command: text.

cyber-sdd#315, eval round 2: in a project with no `package.json`, `validate` said the `implements` entry of each code spec leaves the project. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E9

Source: spec-integrity R445, R341 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E9`.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R445 was gathered into ../../.agents/spec/spec-integrity/README.md#{R445, R341}; sdd.from ../../.agents/spec/spec-integrity/README.md#R341 was gathered into ../../.agents/spec/spec-integrity/README.md#{R445, R341}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E10

Source: spec-integrity R481 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E10`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E11

Source: spec-integrity R528 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E11`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text.

## E12

Source: spec-integrity R435 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E12`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E13

Source: spec-integrity R499 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E13`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E14

Source: spec-integrity R500 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E14`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E15

Source: spec-integrity R517 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E15`.

Revised at the Architect's structure review (F82 of the spec-integrity build): the legacy read moved out of `resolve.ts` into `src/spec/legacy.ts`, which `resolve.ts` calls through one hook, so unit 8 deletes a file and one call. The package-root read of a path moved with it; E15 now says so. Behavior did not change.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E16

Source: spec-integrity R510 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E16`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E17

Source: spec-integrity R490 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E17`.

Revised unit 1 spec-integrity build. Source: cyber-sdd#304 F17 (R490, revised): a range covers IDs file declares between its ends; gap, never used or removed, covered nothing and no failure; undeclared end does not resolve; digits compared as written; level counts dots. Changed: `E17` no longer requires each ID between ends exist. Evidence: tests `E17` `resolve.test.ts`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E18

Source: spec-integrity R532, R533, R534 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E18`.

Revised by unit P2 of the spec-integrity build. Source: cyber-sdd#304 Q16 (approved by the Council): "A file is an AIL file if it opts in with the comment line or with `metadata.ail`. Every AIL file declares its items through the one label reader, and ranges work in any AIL file. 'Spec file' then matters only to the commands that write statements, not to resolving." and Q19, which has the reading rebuilt on `parseInstructionFile`. What changed: the comment line opts a file in, a range resolves in any AIL file, and a file that is no AIL file declares no item, a spec file included. Evidence: the tests `E18` of `resolve.test.ts`.

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#304 Q16 Q19; added sdd.decided-by cyber-sdd#304 Q16; added sdd.decided-by cyber-sdd#304 Q19.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R532 was gathered into ../../.agents/spec/spec-integrity/README.md#{R532, R533, R534}; sdd.from ../../.agents/spec/spec-integrity/README.md#R533 was gathered into ../../.agents/spec/spec-integrity/README.md#{R532, R533, R534}; sdd.from ../../.agents/spec/spec-integrity/README.md#R534 was gathered into ../../.agents/spec/spec-integrity/README.md#{R532, R533, R534}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E19

Source: spec-integrity R445, R501 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E19`.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R445 was gathered into ../../.agents/spec/spec-integrity/README.md#{R445, R501}; sdd.from ../../.agents/spec/spec-integrity/README.md#R501 was gathered into ../../.agents/spec/spec-integrity/README.md#{R445, R501}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

The Council 2026-12-20, the user's words: "without a date is fine". An agent revised this, as the Builder: spec-integrity R501 now accepts a `Council` source with no date, so this criterion names it, as `Council Q59` or `Council {Q59, F17, O55}`. Updated through the command: text.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text.

## E20

Source: spec-integrity R531 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E20`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E21

Source: spec-integrity R341 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/resolve.ts`, with its test `E21`.

Revised at the Architect's structure review (F82 of the spec-integrity build): the legacy read moved out of `resolve.ts` into `src/spec/legacy.ts`, which `resolve.ts` calls through one hook, so unit 8 deletes a file and one call. E21 now names that file in place of the markers in the code. The unit-level criteria of the legacy read are in `legacy.spec.md`; E1 to E5 stay here as the resolver's criteria, with their tests, because the realization cites `resolve.test.ts#E1` to `#E5` (`.agents/spec/realization.md` R295.2). Behavior did not change.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E22

Source: spec-integrity R329 (approved by the Council), unit 4 of its build: the whole-project check. Induced from `src/spec/resolve.ts`, with its test `E22`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E23

Source: spec-integrity R502 (approved by the Council), unit 4 of its build: the whole-project check. Induced from `src/spec/resolve.ts`, with its test `E23`.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E24

Source: spec-integrity R507 (approved by the Council), unit 4 of its build: the whole-project check. Induced from `src/spec/resolve.ts`, with its test `E24`.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R507 was gathered into ../../.agents/spec/spec-integrity/README.md#{R507, R514}; sdd.from ../../.agents/spec/spec-integrity/README.md#R514 was gathered into ../../.agents/spec/spec-integrity/README.md#{R507, R514}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E25

Source: spec-integrity R331, R405, R490 (approved by the Council), unit 5 of its build. Induced from `src/spec/resolve.ts`, with its test `E25`.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R331 was gathered into ../../.agents/spec/spec-integrity/README.md#{R331, R405, R490}; sdd.from ../../.agents/spec/spec-integrity/README.md#R405 was gathered into ../../.agents/spec/spec-integrity/README.md#{R331, R405, R490}; sdd.from ../../.agents/spec/spec-integrity/README.md#R490 was gathered into ../../.agents/spec/spec-integrity/README.md#{R331, R405, R490}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E26

Source: spec-integrity R320, R434 (approved by the Council), unit 6 of its build, from the Architect's review of units 1 to 5 (F80). Induced from `src/spec/resolve.ts`, with its test `E26`.

The reference lists were formatted through the command (src/spec/resolve.spec.md): sdd.from ../../.agents/spec/spec-integrity/README.md#R320 was gathered into ../../.agents/spec/spec-integrity/README.md#{R320, R434}; sdd.from ../../.agents/spec/spec-integrity/README.md#R434 was gathered into ../../.agents/spec/spec-integrity/README.md#{R320, R434}.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from resolve; removed sdd.from src/spec/resolve.ts.

## E27

Created through the command (induced), from resolve, spec-integrity#R530, cyber-sdd#304 {Q3, O7}.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## UC1

Record before 2026-12-21: the heading `### UC1 — Decide whether an item resolves (A1)`, now `### **UC1** (induced) — Decide whether an item resolves (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R295`, whose items moved to sdd.serves.

## UC2

Record before 2026-12-21: the heading `### UC2 — Find the spec files and the package root (A1)`, now `### **UC2** (induced) — Find the spec files and the package root (A1)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R295`, whose items moved to sdd.serves.

## E28

Found while backfilling the config-sdd spec, 2026-12-22: `renumber` of the child's `R1` rewrote a `sdd.serves: R1` of the root spec, which cites the root's own `R1`. Reproduced on a copy of the package.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E29

cyber-sdd#342 Q36 and O54: an issue or a merge request is a source of these lists, and a decision, which has a label, is not.

## E30

Source: spec-integrity R484 (cyber-sdd#304, the closing check): a bare ID resolved there only through the legacy reading or the heading of the realization. Test `E30`.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text.

## E31

Source: spec-integrity R339 (cyber-sdd#304, the closing check): the criterion had no test. Test `E31`.

## E32

Source: spec-integrity R501, R508 (cyber-sdd#304, the closing check): any words after a source passed. Test `E32`.
