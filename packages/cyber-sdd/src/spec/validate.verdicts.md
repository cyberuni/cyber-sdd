# Verdicts: validate

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E29 | vitest src/spec/validate.test.ts E29 | holds | dc469a7c | 2026-12-18 |  | E29 (induced) |  | src/spec/validate.spec.md#E29@5325157796b6; src/spec/validate.ts@261644c25e7f; src/spec/validate.test.ts@548df479a457 |
| E30 | vitest src/spec/validate.test.ts E30 | holds | dc469a7c | 2026-12-18 |  | E30 (assumed) |  | src/spec/validate.spec.md#E30@4eb2b00f80a4; src/spec/validate.ts@261644c25e7f; src/spec/validate.test.ts@548df479a457 |
| E32 | vitest src/spec/validate.test.ts E32 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E32@4d235637ac6c; src/spec/validate.ts@261644c25e7f; src/spec/validate.test.ts@548df479a457 |
| E33 | vitest src/spec/validate.test.ts E33 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E33@c7410eed6d08; src/spec/validate.ts@261644c25e7f; src/spec/validate.test.ts@548df479a457 |
| src/spec/validate.spec.md | judge: src/spec/validate | strained | dc469a7c | 2026-12-18 | claude-sonnet-5-5 (cold judge; producer claude-opus-5-5) |  | builder.code: isRequiredSection exported with no validate edge or test (validate.ts:82); LABELS duplicates statement FIELDS (407); state alternation hard-coded beside STATES (~441); as-string casts on possibly undefined results (242-243) | src/spec/validate.spec.md@3243dad33adc; src/spec/validate.ts@261644c25e7f; src/spec/validate.test.ts@548df479a457 |
