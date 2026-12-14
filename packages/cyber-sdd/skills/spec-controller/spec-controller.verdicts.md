# Verdicts: spec-controller

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| skills/spec-controller/spec-controller.spec.md | judge: skills/spec-controller/spec-controller | strained | 5e94d0b3 | 2026-12-14 | claude-sonnet-5-5 |  | J148 controller/evals.yaml:119-151 C13's three cases pass 3/3 without the skill, so none fails without it; J149 controller/evals.yaml:37 write-failed-evidence C12 check pins the literal backticked archive/<name>, which C12 leaves open. Both predate the branch. | skills/spec-controller/spec-controller.spec.md@f15c5fafdfa4; skills/spec-controller/SKILL.md@24827cdf064c; skills/spec-controller/evals/evals.yaml@f44b165f7fe4; skills/spec-controller/evals/controller/evals.yaml@f928902d4507 |
