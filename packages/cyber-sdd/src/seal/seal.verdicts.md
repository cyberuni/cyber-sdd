# Verdicts: seal

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/seal/seal.spec.md | judge: src/seal/seal | holds | d4a88e6aa | 2027-01-01 | claude-sonnet-5-6 (cold judge; producer claude-opus-5-6) | none |  | src/seal/seal.spec.md@364395178b89; src/seal/seal.ts@9822db70895d; src/seal/seal.test.ts@69bf936a51cf |
| E1 | src/seal/seal.test.ts E1: a test file with converted line endings is listed with the hash it has as LF | holds | d4a88e6aa | 2027-01-01 |  | E1 (derived) | recheck: one test added for converted line endings; the older one still fits | src/seal/seal.spec.md#E1@cf243f7a6b8f; src/seal/seal.ts@9822db70895d; src/seal/seal.test.ts@69bf936a51cf |
| E3 | src/seal/seal.test.ts E3: a clone where git converted the line endings is intact | holds | d4a88e6aa | 2027-01-01 |  | E3 (derived) | recheck: one test added with a converting clone; the older ones still fit | src/seal/seal.spec.md#E3@3e812a8b6e56; src/seal/seal.ts@9822db70895d; src/seal/seal.test.ts@69bf936a51cf |
