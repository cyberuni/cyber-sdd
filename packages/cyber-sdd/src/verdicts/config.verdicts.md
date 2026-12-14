# Verdicts: config

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/verdicts/config.spec.md | judge: src/verdicts/config | strained | b3554ca0 | 2026-12-14 | claude-sonnet-5-5 |  | J132 config.ts:224 get returns a numeric-string value raw; J133 config.test.ts:17 layer fall-through on malformed/invalid and UC1.1 unknown key untested; J134 config.spec.md:178 criteria R1-R3 vs tests titled R175 | src/verdicts/config.spec.md@c13429f2f09e; src/verdicts/config.ts@7e31f1aeb400; src/verdicts/config.test.ts@d30698eb22d1 |
