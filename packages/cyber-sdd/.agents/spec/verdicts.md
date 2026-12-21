# Verdicts: spec

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| R199 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R199@e27456fad754; realization.md#R199@0290692f53c6 |
| R280 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R280@4e880aa98756; realization.md#R280@425411e61b64 |
| R295 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R295@88abf25031ec; realization.md#R295@13756d9f5462 |

## Coverage marks

| Criterion | Mark | Found | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| R284 | thin | The graph has no writer edge: neither controller's instructions say to opt a new spec file in, so a controller writing a new implementation spec with front matter would hit the missing opt-in. | 2026-12-18 | 677b52a7 | packages/cyber-sdd/.agents/spec/README.md#R284@20bfa1496ff6; packages/cyber-sdd/.agents/spec/realization.md#R284@4273e7385678 |
| R282 | thin | Removing a statement after the migration has no edge: nothing carries dropping its ID from the citing sdd.from and sdd.serves, or adding a paragraph to each citing statement's entry. | 2026-12-18 | 677b52a7 | packages/cyber-sdd/.agents/spec/README.md#R282@b583bc317aaa; packages/cyber-sdd/.agents/spec/realization.md#R282@b553e8bf9b03 |

## Readiness

| Spec | Sections | Judge | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| README.md | all | claude-opus-5-5 (same-model, no judge ran this round) | 2026-12-18 | 704b56db | README.md@bf240e742cb5 |
