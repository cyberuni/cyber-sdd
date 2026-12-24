# Verdicts: spec

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| R199 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R199@e27456fad754; realization.md#R199@0290692f53c6 |
| R280 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R280@4e880aa98756; realization.md#R280@425411e61b64 |
| R295 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R295@88abf25031ec; realization.md#R295@13756d9f5462 |

## Readiness

| Spec | Sections | Judge | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| README.md | all | claude-opus-5-5 (same-model, no judge ran this round) | 2026-12-18 | 704b56db | README.md@bf240e742cb5 |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| README.md | 8 | C7, R172 and R203: a flaky criterion that fails every rerun stays flaky by one and is charged to the change by the other; C7, K9: the gate leaves out R307's exception for an uncovered criterion older than the change; C7, R195 and R254: the realization is keyed by the bare ID (spec-integrity R505), not the citation ID; C5, R198: 'the form is the one the evidence names' names no form; C7, R13: cites implement UC1.8, which moved into this spec; C5, R167: a code spec's criteria are its tests, so R307's uncovered code criterion cannot exist; C6, R303: nothing says what happens to a question when no subagent can read it; C7, Q65: the list of unconfirmed assumed statements leaves out R302 | claude-sonnet-5-6 |  |  |  | b883c7c06085 | 2026-12-23 | 38e0f32a |
