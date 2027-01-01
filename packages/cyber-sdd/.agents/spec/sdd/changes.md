# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

Code compared with the spec up to 99ba8713d6f1bf80e29fa12a2f57d86290c862bf.

## G12

Record before 2026-12-18: (directed, the Council 2026-12-09, Q226 O346)

## UC12.1

Record before 2026-12-18: (assumed, from parent R232; revised by an agent from the Council's decision Q230 O354, 2026-12-09; was: A set the change touched fails its gate: its findings go to the Council, and no workflow is triggered.)

The line was changed for D1 and restored: it is assumed, and R234 and R231 already say the exception.

The Council approved O318 on 2026-12-26 ("o318 yes."): a code-quality finding at a hand edit does not stop it; it is fixed after the spec has the intent, keeping the behavior, and the final report says what changed, without asking. The Council said "yes" to the same change of UC14.3.

The Council approved O319 on 2026-12-26 ("ok"): at a hand edit, code-controller derives the intent, runs the script, and marks each failure old spec or other; the judge and the verdict rows happen once, at the workflow build step.

The Council decided this in sdd UC14.3 and project-spec R231, so it is derived from them and no longer assumed.

The page of a direct edit, 2026-12-27: K38 has one agent carry it, and K39 says how it is checked.

## UC12.2

Record before 2026-12-18: (assumed, from parent G7)

## UC12.3

Record before 2026-12-18: (assumed, Q226 O346; revised by an agent from the Council's decision Q227 O353, 2026-12-09; was: The request changes no set, such as a request to implement criteria already in the spec, start a feature from its code, or fix a failing check: there is no changed set to gate, and the lookup runs over the sets the controllers name.)

## UC13.1

Record before 2026-12-18: (assumed, Q226 O346)

## R233

Record before 2026-12-18: (directed, the Council 2026-12-09, Q226 O346)

## R234

Decided: the Council, 2026-12-09 (Q226 O346, Q230 O354). The Council approved D1 on 2026-12-26, and D8 ("d8 yes."): a workflow may carry a change up at any time, and builds only from a ready spec. It approved the change of R234 on 2026-12-26 ("ok") and, on 2026-12-27, "yes to all 33 rule texts" (Q180 O400): a direct edit of the code triggers its workflow with no run of the project's script before it. The exception for a conflicting direct edit: the Council, 2026-12-31, "o21" (Q31): the edit stays, and the spec and tests wait for the answer.

## R237

The Council, 2026-12-09, "o353", to "**O353 (recommended):** run the spec gate only when the spec has no passing gate record for its current statements. That's a cheap staleness check, like the ones verdict records already use. If a passing record stands, go straight to the lookup. R237 also drops \"starting code\" as an example." The part on fixing a failing check stood in the explanation above the options and not in O353, so no words held it until Q30: the Council, 2026-12-31, answered "ok" to "Do you agree with Q29 and Q30?", recommended yes to both; Q30 asked to confirm that a failing check is a code change that goes straight to building and passes the usual gate. The wording is the statement's since 2026-12-09, K14 naming the check readiness. The Council approved D2 on 2026-12-26: "o296 agree. d1..d6 agree.", on a table whose D2 row names R221, R232, R237, and E147. The row does not say that a feature started from code is made ready before building; that restates parent R232, on wording of which the Council said on 2026-12-27: "yes to all 33 rule texts" (Q180 O400).

## R235

Record before 2026-12-18: (assumed, from Q226 O346, G12)

## R236

Record before 2026-12-18: (assumed, Q226 O346)

A review (2026-12-31) found the case of a name that is not installed unstated; parent R260 now covers it, and this statement points to it.

## Section: SDD: the interpreter

Record before 2026-12-18: (directed, the Council 2026-12-09, Q226 O346) on the line "`/sdd:sdd` is the interpreter. It processes the prose…"

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q226 O346` is named from the dated record: Council 2026-12-09 (dated records that quote it). Updated through the command: removed sdd.from Q226 O346; added sdd.decided-by Council 2026-12-09 Q226; added sdd.decided-by Council 2026-12-09 O346.

## Section: What

Record before 2026-12-18: (assumed, from parent R216, R221, R227; Q226 O346) on the line "The Council states what it wants in its…"

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. The source of `Q226 O346` is named from the dated record: Council 2026-12-09 (dated records that quote it). Updated through the command: removed sdd.from Q226 O346; added sdd.decided-by Council 2026-12-09 Q226; added sdd.decided-by Council 2026-12-09 O346.

Spec-integrity unit 8d, the references are written as keyed items. Updated through the command: added sdd.from project-spec#R216; added sdd.from project-spec#R221; added sdd.from project-spec#R227; removed sdd.from parent R216; removed sdd.from parent R221; removed sdd.from parent R227.

## UC12

Record before 2026-12-18: Trigger (assumed, from parent R227)

Record before 2026-12-18: Entry points (assumed, from parent R221)

Record before 2026-12-18: Inputs (assumed, from `skills/sdd/sdd.spec.md` UC14)

Record before 2026-12-18: Success (directed, the Council 2026-12-09, Q226 O346)

## UC13

Record before 2026-12-18: Trigger (directed, the Council 2026-12-09, Q226 O346)

Record before 2026-12-18: Entry points (assumed)

Record before 2026-12-18: Inputs (assumed)

Record before 2026-12-18: Success (directed, the Council 2026-12-09, Q226 O346)

## R233.1

Record before 2026-12-18: (induced, from skills/sdd/SKILL.md step 1)

## R233.2

Record before 2026-12-18: (induced, from skills/sdd/SKILL.md steps 2 and 5)

## R234.1

Record before 2026-12-18: (induced, from skills/sdd/SKILL.md step 7)

## R234.2

Record before 2026-12-18: (induced, from skills/sdd/SKILL.md step 6)

`hand-edit-at-once` replaces `code-edit-gated-first`: a hand edit goes to its workflow with no check before it (K38, K39).

## R235.1

Record before 2026-12-18: (assumed, from skills/sdd/evals/evals.yaml `stubs`)

## R236.1

Record before 2026-12-18: (assumed, from skills/sdd/SKILL.md step 7)

## R237.1

Record before 2026-12-18: (assumed, from skills/sdd/SKILL.md step 7)

## R237.2

Record before 2026-12-18: (assumed, from skills/sdd/SKILL.md step 6; Q227 O353)

## R237.3

Record before 2026-12-18: (assumed, from skills/sdd/SKILL.md step 6; Q227 O353)

## R580

A review (2026-12-31) found that only the assumed prose in What said this, and no criterion. Taken from it, and from the code spec `skills/sdd/sdd.spec.md`, which states it as assumed.

A review (2026-12-31) found that 'no code' read against parent R348 and R352, which require a build when asked or unsure. Narrowed to except a build-along; who else may write build-along code is not stated.

## R581

A review (2026-12-31) found that only the assumed extension UC12.2 said this, and no criterion. Taken from it.

## R582

Accepted: the Council, 2026-12-31, "agree with all your recommendations for build-along", answering "Do you agree with my recommendations on Q12, Q14, Q15, and Q22 to Q25, so sdd-400 can build this?". Q14 (option O10) recommended this answer to open question Q2.

## R583

Accepted: the Council, 2026-12-31, "agree with all your recommendations for build-along", answering "Do you agree with my recommendations on Q12, Q14, Q15, and Q22 to Q25, so sdd-400 can build this?". Q15 (option O12) recommended this answer to open question Q3. The Council, 2026-12-31, "ok", to "Do you want O17 or O18 for Q27, and do you agree with P8 to P11?", accepting the recommendations. P8: "If a new change conflicts with unfinished work, the agent asks you first and does nothing on the new change until you answer." P8 did not name hand edits, so the Council was asked: 2026-12-31, "o21", picking "Ask you first (recommended): edit stays in you wrote it, but spec and tests aren't updated match until you answer." The same question said: "Hand edits don't conflict anything still start right away." The statement names a direct edit so that parent K39 lets it hold over K38.

## R584

A review (2026-12-31) found that R582, accepted for two features, leaves three or more unsaid. The options were the same rule or another; the same taken, since holding loses nothing.

## R585

The Council, 2026-12-31, "ok", to "Do you want O17 or O18 for Q27, and do you agree with P8 to P11?", accepting the recommendations. P9: "If a change couldn't be written to the spec, you're always told, even when the request covers only one feature."

## R580.1

Derived from how the code is split: sdd UC14 carries R580 (cyber-sdd#400).

## R581.1

Derived from how the code is split: sdd UC14 carries R581 (cyber-sdd#400).

## R582.1

Derived from how the code is split: sdd UC14 carries R582 (cyber-sdd#400).

## R583.1

Derived from how the code is split: sdd UC14 carries R583 (cyber-sdd#400).

## R584.1

Derived from how the code is split: sdd UC14 carries R584 (cyber-sdd#400).

## R585.1

Derived from how the code is split: sdd UC14 carries R585 (cyber-sdd#400).
