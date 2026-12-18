# Verdicts: select

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E12 | vitest src/realization/parse.test.ts E12 | holds | dc469a7c | 2026-12-18 |  | none |  | src/realization/select.spec.md#E12@86d59803282e; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@f51ce4bc4aa3 |
| E13 | vitest src/realization/parse.test.ts E13 | holds | dc469a7c | 2026-12-18 |  | none |  | src/realization/select.spec.md#E13@a605197aa86f; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@f51ce4bc4aa3 |
| src/realization/select.spec.md | judge: src/realization/select | strained | dc469a7c | 2026-12-18 | claude-sonnet-5-5 (cold judge; producer claude-opus-5-5) |  | builder.code.test: E13 missing or refused annotation and orphan annotation errors untested (parse.test.ts:85-112, code/select.test.ts:88); 'several sources' test now asserts one source (parse.test.ts:40); backticked sdd.from path untested (select.ts:110, select.test.ts:119) | src/realization/select.spec.md@e741e3ce9d66; src/realization/select.ts@d68cdb44615c; src/realization/parse.ts@c8acbe2bc20d; src/realization/select.test.ts@3be20b6d1e6e; src/realization/parse.test.ts@f51ce4bc4aa3; src/skill-scripts/code/select.test.ts@dd5097f097a8 |
