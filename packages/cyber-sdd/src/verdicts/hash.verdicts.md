# Verdicts: hash

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/verdicts/hash.spec.md | judge: src/verdicts/hash | holds | d4a88e6aa | 2027-01-01 | claude-sonnet-5-6 (cold judge; producer claude-opus-5-6) | none |  | src/verdicts/hash.spec.md@03c1441635d5; src/verdicts/hash.ts@1d465783328b; src/verdicts/hash.test.ts@0b7823b2ed9d |
| E8 | src/verdicts/hash.test.ts E8: a statement hashes by its own lines, so an edit to another statement leaves it alone | holds | d4a88e6aa | 2027-01-01 |  | none | recheck: the change did not touch this statement; its tests still fit and passed | src/verdicts/hash.spec.md#E8@8ef35c8beded; src/verdicts/hash.ts@1d465783328b; src/verdicts/hash.test.ts@0b7823b2ed9d |
| E1 | src/verdicts/hash.test.ts E1: a text file's line endings read as LF, and a file already LF keeps the hash of its bytes | holds | d4a88e6aa | 2027-01-01 |  | none | recheck: two tests added, for the LF reading and for a binary file; the older one still fits | src/verdicts/hash.spec.md#E1@5156566282bc; src/verdicts/hash.ts@1d465783328b; src/verdicts/hash.test.ts@0b7823b2ed9d |
| E2 | src/verdicts/hash.test.ts E2: a folder hashes the same when the line endings of a text file in it were converted | holds | d4a88e6aa | 2027-01-01 |  | E2 (derived) | recheck: one test added for converted line endings; the older ones still fit | src/verdicts/hash.spec.md#E2@74a66c5f6eae; src/verdicts/hash.ts@1d465783328b; src/verdicts/hash.test.ts@0b7823b2ed9d |
