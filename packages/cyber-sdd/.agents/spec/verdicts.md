# Verdicts: spec

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Coverage marks

| Criterion | Mark | Found | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| R284 | thin | The graph has no writer edge: neither controller's instructions say to opt a new spec file in, so a controller writing a new functional spec with front matter would hit the missing opt-in. | 2026-12-18 | 677b52a7 | packages/cyber-sdd/.agents/spec/README.md#R284@20bfa1496ff6; packages/cyber-sdd/.agents/spec/realization.md#R284@305ba2669468 |
| R282 | thin | Removing a statement after the migration has no edge: nothing carries dropping its ID from the citing sdd.from and sdd.serves, or adding a paragraph to each citing statement's entry. | 2026-12-18 | 677b52a7 | packages/cyber-sdd/.agents/spec/README.md#R282@b583bc317aaa; packages/cyber-sdd/.agents/spec/realization.md#R282@65d3f1767305 |

## Readiness

| Spec | Sections | Judge | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| README.md | all | claude-opus-5-5 (same-model, no judge ran this round) | 2026-12-18 | 677b52a7 | README.md@413fd43f604c |
