<!-- ail 1.0; depends: ../SKILL.md#done-when, judge.md, write.md, ready.md, ref:sdd.oracle -->

# Review

<!-- ail id: review; depends: judge.md, ready.md, write.md -->

A cold spec judge grades the spec, not the session that wrote it ([`judge.md`](judge.md)): a
subagent that did not write it loads `sdd.oracle` and the criteria reference, and grades it against C1 to C10 in number
order and against V7, V8, and V12 (parent R247). Run `node <this skill's folder>/scripts/rules.mjs validate <spec folder> --ready` for the other checks. Every Review grades the spec as one presented as ready, even when it does not claim to be, so a missing research line fails C10 and V14. The judge returns findings, not a verdict. A spec passes review when the judge's
findings leave none of C1 to C10 failing and it is ready, as [Readiness](ready.md) decides.

Iterate before you present. After each round of findings, fix every failing criterion in the spec yourself, then have the judge grade it again.
Repeat a few times, stopping when none fails or when a round fixes nothing new. Churn signals misplacement: a
criterion revised in two or more rounds goes through the placement test ([`write.md`](write.md),
Project spec versus code spec) before it is revised again. Take only the fixes the spec and its
sources settle. A fix that needs a decision the user has not made (a scope call, a rule with two reasonable readings)
is not a fix: leave it, and put it under Open questions with the options and your recommendation. Keep each round a
change of the spec's text only; never move the spec's scope without asking.

Then present, in one message: what you changed across the rounds, grouped by criterion; the final pass or fail of each
criterion with the line that still fails it; and the open questions that need the user, each with a recommendation. A
reviewer asked only to judge, not to edit (a read-only review of someone else's spec), skips the iteration and reports
the judge's findings from one round and what would fix each. The judge always runs on a subagent
(parent R278): when none can be started, do not grade the spec yourself, record no judged pass, and tell the Council the
spec was not judged.

## Done when

- **C4.** A read-only Review changed no file, and named each failing criterion and check by its ID with the line that
  fails it.
