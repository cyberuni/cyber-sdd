---
metadata:
  ail: "1.0"
---

# Conclusion: Deterministic Extraction

## Question

Which rules behind SDD v2's outcome evals can move into deterministic code, which prose ambiguities block that, and who decides which rules become scripts?

## Verdict

**About a third of the outcome cases can be decided by scripts today, and another third in part; the eleven prose ambiguities that blocked the move are now settled. Which rules become scripts is a split decision of `implement`'s Architect, not a rule of the workflow or of the skill craft.**

## 1. What the scan found

Of 150 outcome cases, 49 are deterministic, 47 partly, and 54 need judgment, with the 45 trigger cases left out (E01). `feature` has the most cases (75) and the most judgment (28); `config-sdd` has none that need judgment. The candidates are a dozen commands (E02). Built together they retire about 30 cases and narrow about 45 (E03). These are estimates from an agent's reading of the suites, not a run (see the limits in the topic).

## 2. What blocked the scripts

The scan found eleven places where the prose does not yet decide the case (E04). Three block a script outright: F3 (which "base"), F5 (no statement-line grammar), F7 (three definitions of "conservative"). Two may be bugs in today's skills: F6 (repair order) and F9 (a flaky base counted as already failing).

The Council settled them (E05, E06):
- **Q135** accepted the agent's eight choices D10 to D17: citation IDs as the join key, input hashes on verdict rows, three named bases, a `Spec-Revision` trailer, a statement-line grammar with a validator, references as links or ID citations, one shared `rules.ts`, and a `scripts/` folder in each controller. These are R195 to R202 of the parent spec.
- **Q152** settled F6: the older statement changes, the newer wins, for every state (R180).
- **Q153** settled F7: K11 is the one definition of "conservative", by IDs and not by verdicts.
- **Q154** settled F9 for `flaky`: not already failing; the reruns decide (R203). F9's other cases, a known-issue or declined base, were not asked and stay as they are.

## 3. Where extraction guidance lives

`cyber-agentkit`'s SHP-3 says a step that applies fixed rules to data is a script (E07), and sdd2's R184 lists the rules that are code (E08). Neither said who decides which parts become scripts, and neither asked for tests or a spec.

The Council's answer (Q134 O133, E09): the decision is a split decision of `implement`'s Architect. A rule that needs no judgment becomes its own piece, with code, an implementation spec, and vitest tests, and the realization cites it. `cyber-agentkit` keeps the craft of writing the script, and its SHP-3 finding returns through Reconcile as a split change. R184's list is then a set of instances of the rule (R194). The request that SHP-3 require unit tests for the script is [cyber-agentkit#449](https://github.com/cyber-uni/cyber-agentkit/issues/449) (E10).

## Recommendation

1. Treat the scan's counts as planning figures and recount when the scripts are built.
2. Build the commands in the order the blockers clear: the F3, F5, F7 choices first (all settled), then the commands that use them.
3. Let each extraction go through the Architect's split decision (R194) with its own implementation spec, and not through a standing list.
4. Revisit the scan after the realization exists; a realization's edge coverage may take over some cases the scan counted as partly deterministic.

## Unverified or not sourced

- The counts and the "about" figures in E01 to E03 were reported by the agents and not recounted.
- The F-numbered findings reflect the agents' reading; the eval suites and skill text may have changed since (several skill rounds landed after the scan).
- The second brain was checked and holds nothing on extraction.

## Recheck triggers

- The commands are built: replace the estimates with the real counts of retired and narrowed cases.
- `cyber-agentkit` answers [cyber-agentkit#449](https://github.com/cyber-uni/cyber-agentkit/issues/449) or changes SHP-3.
- A decision changes the realization's authorship or the Architect's split decision.
