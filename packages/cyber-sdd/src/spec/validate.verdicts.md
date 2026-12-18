# Verdicts: validate

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E29 | vitest src/spec/validate.test.ts E29 | holds | 0809140e | 2026-12-18 |  | E29 (induced) |  | src/spec/validate.spec.md#E29@5325157796b6; src/spec/validate.ts@8e1c70763edb; src/spec/validate.test.ts@e17bba43e65b |
| E30 | vitest src/spec/validate.test.ts E30 | holds | 0809140e | 2026-12-18 |  | E30 (assumed) |  | src/spec/validate.spec.md#E30@4eb2b00f80a4; src/spec/validate.ts@8e1c70763edb; src/spec/validate.test.ts@e17bba43e65b |
| E32 | vitest src/spec/validate.test.ts E32 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E32@4d235637ac6c; src/spec/validate.ts@8e1c70763edb; src/spec/validate.test.ts@e17bba43e65b |
| E33 | vitest src/spec/validate.test.ts E33 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/validate.spec.md#E33@c7410eed6d08; src/spec/validate.ts@8e1c70763edb; src/spec/validate.test.ts@e17bba43e65b |
| src/spec/validate.spec.md | judge: src/spec/validate | strained | 0809140e | 2026-12-18 | claude-opus-5-5 (cold judge; revision-2 and revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) |  | revision-1 findings fixed (validate.ts:91-102, 255-261, 311-315, 433-437; validate.test.ts:684-690, 793-801). New: builder.code: the heldBy and records docs leave out the stateful UC heading the code now handles, and heldBy's bullets and sections returns (validate.ts:235, 273-275). Apart, for the spec owner: E32's use-case entry sentence does not name the heading case the code and its test rely on (validate.spec.md:176) | src/spec/validate.spec.md@3243dad33adc; src/spec/validate.ts@8e1c70763edb; src/spec/validate.test.ts@e17bba43e65b |
