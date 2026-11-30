# Evidence: pstack review

Source key: R = the pstack repo at `4d5593ed` (https://github.com/cursor/plugins/tree/main/pstack). Paths are relative to `pstack/`.

| ID | Claim | Status | Conf. | Source | Type | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| E1 | `/poteto-mode` is the single entry point. It copies the matched playbook's steps verbatim into the todo list. | confirmed | high | R `skills/poteto-mode/SKILL.md`, `README.md` | code | "Copy its steps into the todolist tool first." The README says the steps route to other skills "as the steps fire". |
| E2 | There are 22 playbooks. | confirmed | high | R `skills/poteto-mode/playbooks/` (22 files) | code | The review omits six: Authoring a skill, Eval, Session pickup, Pause safely, Multi-phase plan, Worktree cleanup. |
| E3 | A task no playbook fits goes to `figure-it-out`, which designs a playbook. | confirmed | high | R `skills/figure-it-out/SKILL.md` | code | The decision log itself lives in `show-me-your-work`. |
| E4 | Guard the Context Window: bulk work goes to subagents, and the main thread keeps summaries. | confirmed | high | R `skills/principle-guard-the-context-window/SKILL.md` | code | "Control tower" is the review's own wording. |
| E5 | Playbook steps use `poteto-agent`, not `generalPurpose`. | partly | high | R `agents/poteto-agent.md`, `skills/interrogate/SKILL.md` | code | "Substituting generalPurpose skips that read and drifts." `interrogate` spawns `generalPurpose` adversaries on purpose. |
| E6 | The kickoff's first line is `Read <path>/worker.md before anything else.` | confirmed | high | R `skills/poteto-mode/SKILL.md` | code | It applies to every agent started, not only `poteto-agent`. |
| E7 | Subagents are fresh by default and resumed only for state that is costly to move. | confirmed | high | R `skills/poteto-mode/SKILL.md` | code | That state is a checkout, uncommitted changes, or a running process. |
| E8 | `setup-pstack` writes `pstack-models.mdc` with three budgets, and no role runs above xhigh. | confirmed | high | R `skills/setup-pstack/SKILL.md` | code | The judgment roles default to `claude-opus-5-5-xhigh-fast` (xhigh, not high). Claude Code writes `~/.claude/rules/pstack-models.md`. |
| E9 | The CSV-export prompt example comes from the repo. | confirmed | high | R `docs/guide/02-poteto-mode.md` | docs | It names five elements: goal, a done check that "must be able to pass or fail", proof, what you know, and constraints. It says to leave out the how and, at first, your theory of the cause. |
| E10 | "20 uncalibrated agents give 20x garbage" is her quote. | refuted | high | R `README.md`; woshipm 6490740 | docs / press | It is a gloss. Her line is "i don't want to ship like a team of twenty slop artists", and "go deep first" is hers. |
| E11 | The team merges 100+ PRs a day. | refuted as worded | medium | the YouMind repost of X Part 1 | maintainer | Her words: "landing hundreds of PRs a day". |
| E12 | She ships 2,000 PRs a month. | confirmed, self-reported | medium | the YouMind repost; The Neuron | maintainer | Part 2 says August reached 2,462. No independent audit exists. |
| E13 | pstack is a Cursor plugin that Claude Code reaches through a port. It has no upstream Codex target. | confirmed | high | R `docs/harness/claude-code.md` | code | It is MIT-licensed. |
| E14 | `interrogate` keeps a finding only when a rerun reproduces it, and applies no fixes. | confirmed | high | R `skills/interrogate/SKILL.md` | code | It uses cross-vendor adversaries. |
| E15 | Bug fix: every shipped line traces to runtime evidence, and the failing repro lands before the fix. | confirmed | high | R `playbooks/bug-fix.md` | code | The reply pastes the failing output, then the passing output. |
| E16 | Shipping lands only the contiguous verified run, and `git patch-id` checks that a verdict survived a rebase. | confirmed | high | R `playbooks/shipping.md` | code | |
| E17 | `show-me-your-work` keeps a TSV decision log whose evidence column holds a pointer, never prose. | confirmed | high | R `skills/show-me-your-work` | code | |
| E18 | Principles are leaf skills with an inline "when it applies" index. A decision cites only leaves that were read. | confirmed | medium | R `skills/poteto-mode/SKILL.md`, `README.md` | code | The count of 24 against 25 is not reconciled. |
| E19 | Fable 5.2 runs outside panels only when the user names it, or after two Opus xhigh failures of the same brief. | confirmed | high | R `skills/poteto-mode/SKILL.md` | code | |
| E20 | Cost: several agents per task, and more ceremony than small edits need. | confirmed | medium | flaviocopes.com/pstack (2026-09-29) | practitioner | He prefers fstack for daily work, and doubts trust in long routing tables. |
| E21 | One walkthrough took about 1 hour against a 30-minute baseline and caught three false claims. | reported | low | The Neuron (2026-09-10), secondhand | practitioner | The video itself was not seen. |
| E22 | poteto-agent's frontmatter hardcodes Opus and bypasses the role table. | reported | low | cursor/plugins issue #1343 (title only) | issue | |
| E23 | woshipm describes pstack with 23 playbooks and 2 subagents. | noted | low | woshipm.com/ai/6490740 (2026-11-09) | press | It is a different count from the repo. |
| E24 | The X posts give the team rate as "hundreds of PRs a day into the Grok @Bot codebase" and her own as "2,000 PRs a month". | confirmed | high | https://x.com/poteto/status/2094457600259842065, read through api.fxtwitter.com | maintainer | They do not mention "20 agents" or "garbage". "Slop" refers only to prose. The practical ceiling she gives is about 10 local worktree agents. |
| E25 | Her stated failure modes: under-specified intent, missing context, and "state things confidently without backing it up with data". | confirmed | high | https://x.com/poteto/status/2097732320606507506 | maintainer | She names verification skills as "critical infrastructure". |
| E26 | The source review is a Chinese X post. | user-stated | medium | the user | — | The post itself was not found by search. The woshipm article (E23) is a different piece. |
| E27 | A model pinned in an agent's frontmatter bypasses the role table. Several issues report it. | confirmed | high | cursor/plugins #1343, #1351, #1270, #335 | issue | A user paying for other models still got Opus. |
| E28 | When the requested model is refused, the run degrades silently. | confirmed | medium | cursor/plugins #1358, #780 | issue | The session still reported poteto-mode as running. |
| E29 | Conventions given to delegates are skipped, with nothing to catch it: principle reads, todo lists, and "never ask the human". | confirmed | high | cursor/plugins #864, #1272 | issue | The worker.md contract is followed only by convention. |
| E30 | Portability depends on Cursor frontmatter. Codex ignores `disable-model-invocation`, so 55 skills land in the auto-trigger list (3,871 tokens). | confirmed | medium | cursor/plugins #734, #1013 | issue | |
| E31 | Session pickup never reads the resume note. | reported | low | cursor/plugins #1296 | issue | |
