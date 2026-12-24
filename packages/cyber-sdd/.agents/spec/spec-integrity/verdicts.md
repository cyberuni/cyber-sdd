# Verdicts: spec-integrity

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| R546 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | spec-integrity/README.md#R546@5ca1e11b0a76; spec-integrity/realization.md#R546@1207db77e038 |
| R502 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | spec-integrity/README.md#R502@6de1dfca1cf2; spec-integrity/realization.md#R502@e5c895b924ae |
| R437 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | spec-integrity/README.md#R437@9b5d24ec1a27; spec-integrity/realization.md#R437@missing |
| R507 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | spec-integrity/README.md#R507@33f5ff0582fe; spec-integrity/realization.md#R507@ab86f62b122f |

## Readiness

| Spec | Sections | Judge | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| README.md | all | claude-sonnet-5-5 (same model as the writer) | 2026-12-20 | 77d25bf1 | README.md@d341132fda91 |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| README.md | 4 | C5, R398: says valid when references are valid, though R374, R399, R400, and R507 also make the outcome not valid; C5, R475: 'only when it names a statement' leaves out an item of a file that is not a spec; C7, R484, UC24.25, and UC24.12: examples name spec.md where the files are README.md; C7, R342: names the package's sdd command line, which is cyber-sdd-2 today | claude-sonnet-5-6 |  |  |  | 59abf087dff7 | 2026-12-23 | 38e0f32a |
