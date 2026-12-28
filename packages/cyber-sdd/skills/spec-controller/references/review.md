<!-- ail 1.0; depends: ../SKILL.md#done-when, judge.md, write.md, ready.md, ref:cyber-sdd.oracle -->

# Review

<!-- ail depends: judge.md, ready.md, write.md -->

A cold spec judge grades the spec, not the session that wrote it ([`judge.md`](judge.md)): a
subagent that did not write it loads `cyber-sdd.oracle` and the criteria reference, and grades it against C1 to C10 in number
order and against V7, V8, and V12 (parent R247). Run `node <this skill's folder>/scripts/rules.mjs check <spec folder> --ready` for the other checks. Every Review grades the spec as one presented as ready, even when it does not claim to be, so a missing research line fails C10 and V14. The judge returns findings, not a verdict. A spec passes review when the
judge's last reading left nothing to answer, no text changed since, and it is ready, as [Readiness](ready.md) decides.

Iterate before you present, in the [rounds](judge.md#rounds) the judge reference sets. Churn signals misplacement: a
criterion revised in two or more rounds goes through the placement test ([`write.md`](write.md),
Spec versus code spec) before it is revised again. Answer, fix, or move each finding
by the label the judge gave it, as the rounds say. One the user must answer is not yours to fix: put it under Open
questions with its two results and your recommendation. Keep each round a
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
