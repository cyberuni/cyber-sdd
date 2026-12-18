# Verdicts: validate

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E29 | vitest src/spec/validate.test.ts E29 | holds | 1cd06b25 | 2026-12-18 |  | E29 (induced) |  | src/spec/validate.spec.md#E29@5325157796b6; src/spec/validate.ts@fd819e32e1ca; src/spec/validate.test.ts@fee5c0234f3f |
| E30 | vitest src/spec/validate.test.ts E30 | holds | 1cd06b25 | 2026-12-18 |  | E30 (assumed) |  | src/spec/validate.spec.md#E30@4eb2b00f80a4; src/spec/validate.ts@fd819e32e1ca; src/spec/validate.test.ts@fee5c0234f3f |
| E32 | vitest src/spec/validate.test.ts E32 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E32@4d235637ac6c; src/spec/validate.ts@fd819e32e1ca; src/spec/validate.test.ts@fee5c0234f3f |
| E33 | vitest src/spec/validate.test.ts E33 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E33@c7410eed6d08; src/spec/validate.ts@fd819e32e1ca; src/spec/validate.test.ts@fee5c0234f3f |
| src/spec/validate.spec.md | judge: src/spec/validate | strained | 1cd06b25 | 2026-12-18 | claude-opus-5-5 (cold judge; revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) |  | builder.code: isRequiredSection returns true for every section and no validate criterion reaches it (validate.ts:91-97); a stateful UC heading with no entry gets the field-bullet message (306, 252-254); field() doc stale after the optional colon (423-427, 447). builder.code.test: E1-titled test of isRequiredSection decides nothing E1 states (validate.test.ts:153-157); E24 stateful heading untested (673-687); E32 heading path untested (773-789) | src/spec/validate.spec.md@3243dad33adc; src/spec/validate.ts@fd819e32e1ca; src/spec/validate.test.ts@fee5c0234f3f |
