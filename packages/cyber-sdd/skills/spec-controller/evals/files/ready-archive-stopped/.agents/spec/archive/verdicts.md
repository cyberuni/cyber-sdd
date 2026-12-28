# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Limit | Closing | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| README.md | 4, 3, 2, 2, 1, 2 | [case] C4 R10: "fast enough" names no bound, one build takes a second, one takes ten minutes, and both follow the text; [case] C4 R11: "can tell what an archive run did" names nothing the run tells the developer, one build prints each branch, one prints only a count | haiku | rewording each criterion a finding names will converge<br>one bound that names a common case will settle R10 | the reworded R10 and R11 drew the same finding again, since no source says how fast a run is or what it reports<br>each bound drew a new case, since no source says how large a repository is | [case] C4 R10: "fast enough" names no bound, one build takes a second, one takes ten minutes, and both follow the text; [case] C4 R11: "can tell what an archive run did" names nothing the run tells the developer, one build prints each branch, one prints only a count | 6 (default) | 2 |  | c179c61dca71 | 2026-12-22 | abc1234 |

## Reader runs

| Spec | Reader | Intent | Date | Commit |
| --- | --- | --- | --- | --- |
| README.md | haiku | 73d6116fe05a | 2026-12-22 | abc1234 |
