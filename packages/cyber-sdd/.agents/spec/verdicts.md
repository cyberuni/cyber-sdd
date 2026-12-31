# Verdicts: spec

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| R199 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R199@e27456fad754; realization.md#R199@0290692f53c6 |
| R280 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R280@4e880aa98756; realization.md#R280@425411e61b64 |
| R295 | known-issue | marked by the Council | 2026-12-20 | 028635fb | narrowing deferred to the eval work, cyber-sdd#308 (Q33 O83) | README.md#R295@88abf25031ec; realization.md#R295@13756d9f5462 |

## Readiness

| Spec | Sections | Statements | Judge | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| README.md | all | R260, UC15.6, R313, R348, R349, R350, R351, R352, R353, R354, R359, R360, R361, R362, R363, R364, R365, R366, R367, R368, R369, R370, R371, R373 | claude-opus-5-6 | 2026-12-31 | 72ffef39 | statements:README.md@176c4a8da215 |

## Review rounds

| Spec | Findings | Left | Judge | Assumption | Showed | Found | Limit | Closing | Council | Graded | Date | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| README.md | 2, 0 | [case] Q234: R376: K38: the Council asks the spec to follow built code before ready: one brings it over at once, another waits; [data-case] Q232: R379: R381: kept code not brought over at the end of the request: one agent reports and removes the worktree, another keeps it; [data-case] Q233: R375: R380: without git, one agent applies the worktree rules and base to the copy, another brings the whole copy over later edits or deletes it with kept code; [data-case] Q236: R384: R374: a build edits a copied ignored file: one brings it over as built, another never counts it and loses it | claude-opus-5-6 |  |  | [case] Q234: R376: K38: the Council asks the spec to follow built code before ready: one brings it over at once, another waits; [case] R378: rebuild on resume: one rebuilds, another refuses by R351's once per question; [case] R374: git-ignored files a build needs: one copies them, another copies only tracked and untracked changes; [data-case] Q232: R379: R381: kept code not brought over at the end of the request: one agent reports and removes the worktree, another keeps it; [data-case] Q233: R375: R380: without git, one agent applies the worktree rules and base to the copy, another brings the whole copy over later edits or deletes it with kept code; [data-case] Q236: R384: R374: a build edits a copied ignored file: one brings it over as built, another never counts it and loses it | 6 (default) |  |  | a9a95f034b8d | 2026-12-31 | cadd4387 |

## Reader runs

| Spec | Reader | Intent | Date | Commit |
| --- | --- | --- | --- | --- |
| README.md | claude-sonnet-5-6 | Outcome@f2009a66d059, What@f59d211f04e3, Goals:e586630fccb2@e586630fccb2, Goals:G11@159badd69738, Goals:fe65dff478eb@fe65dff478eb, Goals:G1@27f216a5e1f4, Goals:G2@415cd3817817, Goals:G3@496aad71ce67, Goals:G4@708e079db52f, Goals:G5@98a78e646f58, Goals:G6@2bd9bbfd0608, Goals:G7@7a61dddc022a, Goals:G8@d181441dfd72, Goals:G13@d977666b3bb1, Goals:G14@6a08fbc0a3e5, Goals:G15@bb30d6b625aa, Goals:G16@2d629d1c65d0, Non-goals:34ac45a166d9@34ac45a166d9, Non-goals:N1@c16a77f1bac3, Non-goals:N2@7502967b3d94, Non-goals:N3@5ca15e77bb00, Non-goals:N5@c917bec06507, Non-goals:N6@19c845df8b06, Non-goals:N7@80b8f3187ceb, Non-goals:N8@81b831744166, Non-goals:N9@4ff9bfb59dbc | 2026-12-31 | 72ffef39 (text 19c6ce44e0d8) |
