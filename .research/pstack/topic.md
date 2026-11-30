# pstack, and a Chinese review of it (November 2026)

## Question

Is the Chinese review of Lauren Tan's (poteto's) `pstack` accurate, and which pstack ideas could sdd2 and the other cyber-uni plugins use?

## Scope

In scope: the claims the review makes about pstack's routing, context isolation, and per-role model budgets; the author claims it makes; pstack mechanisms the review leaves out; and how each one maps to sdd2 (`packages/cyber-sdd`).
Out of scope: running pstack, the review's announced follow-up article, and Cursor-only automations (Benny).

## Source angles

- Primary source: `pstack/` in [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), read at commit `4d5593ed` (2026-11-28, plugin version 0.15.49).
- The author's own words: the pstack README, plus her X posts as quoted by others.
- Independent reception: Flavio Copes, The Neuron (reporting a walkthrough), Remy.Blog, and cursor/plugins issue titles.
- The receiving side: sdd2's `feature` skill, `sdd2.delegation`, and the spec README.

## Findings

### How accurate the review is

The mechanics are mostly right (E1–E8). The errors are about framing and quotes:

- The headline line "20 uncalibrated agents = 20x garbage" is not hers (E10). The closest repo line is "i don't want to ship like a team of twenty slop artists".
- The review undercounts the team's merge rate: she says "hundreds of PRs a day", not 100+ (E11). The figure of 2,000 PRs a month is her own, and no one has audited it (E12).
- The poteto-agent rule is softer than the review says: `interrogate` deliberately spawns `generalPurpose` subagents (E5).
- The review lists 16 of the 22 playbooks (E2). It also says "executes in order", where the README says the steps route to other skills "as the steps fire".
- The judgment roles default to xhigh, not high (E8).
- The CSV-export prompt really is from the repo's guide, but the guide names five prompt elements, not three (E9).
- pstack is not a standalone repo. Cursor is its primary target, and Claude Code is served by a generated port (E13).

### What the review leaves out

The review covers dispatch. It misses the half of pstack that makes "verifiable" mean something (E14–E19):

- Findings survive only if a rerun reproduces them.
- The failing repro lands before the fix.
- A verdict is tied to the patch by `git patch-id`.
- There is a TSV decision log whose evidence column holds pointers, never prose.
- A stronger model is used only after two failures of the same brief.

### Reception

Users who ran it report that it is slower and costs more tokens, but catches false claims (E20, E21). Copes finds it "more ceremony than plenty of tasks need" and questions trusting long routing tables. One open issue reports that poteto-agent's frontmatter hardcodes a model and bypasses the role table (E22).

### Mapping to sdd2

See conclusion.md: F1–F8 and its plan across the plugins.

## Contradictions

- The review says no role uses a generic subagent, while `interrogate` uses generic adversaries on purpose (E5).
- The README says there are 24 principles, while the Principles index lists 25 entries (E18, not reconciled).
- The woshipm article says there are 23 playbooks; the repo has 22 (E2, E23).

## Open questions

- Which Chinese article is the source: woshipm 6490740 or a different translation of the same X posts?
- The bodies of the cursor/plugins issues: only titles were read.
- Whether the throughput figures hold up under any independent audit.

## Sources consulted

- https://github.com/cursor/plugins/tree/main/pstack (README.md, skills/poteto-mode/SKILL.md, worker.md, playbooks/, agents/poteto-agent.md, skills/setup-pstack, skills/interrogate, skills/figure-it-out, skills/show-me-your-work, docs/guide/02-poteto-mode.md, docs/harness/claude-code.md)
- https://github.com/poteto (profile)
- https://youmind.com/landing/x-viral-articles/pstack-guide-ai-verification-skills (repost of X Part 1)
- https://x.com/poteto/status/2094457600259842065, https://x.com/poteto/status/2097732320606507506 (not fetched)
- https://www.theneuron.ai/explainer-articles/pstack-explained-lauren-tans-system-for-trustworthy-ai-agents/
- https://flaviocopes.com/pstack
- https://redreamality.com/blog/pstack-0-15-43-hands-on/
- https://www.woshipm.com/ai/6490740.html
- packages/cyber-sdd/skills/feature/SKILL.md, references/create.md, references/sdd2.delegation.default.md, .agents/spec/README.md
