# pstack: what the review gets right, and what the plugins can borrow

## Last updated

November 2026

## Question

Is the Chinese review of Lauren Tan's (poteto's) `pstack` accurate, and which pstack ideas could sdd2 and the other cyber-uni plugins use?

## Verdict

**The review describes the mechanics correctly and gets the framing wrong.** Its description of pstack matches the code:

- a single `/poteto-mode` entry point
- 22 playbooks whose steps are copied verbatim into the todo list
- `figure-it-out` as the fallback
- a `worker.md` kickoff line
- fresh subagents by default
- per-role model budgets capped at xhigh

The CSV-export prompt is taken from pstack's own guide. The errors:

- The headline quote "20 uncalibrated agents = 20x garbage" is not hers. Her line is "i don't want to ship like a team of twenty slop artists". "Go deep first" is hers.
- The team's merge rate is "hundreds" of PRs a day, not 100+.
- The ban on generic subagents has a deliberate exception.
- The judgment roles default to xhigh, not high.
- Only 16 of the 22 playbooks are named.
- The throughput figures (2,000 PRs a month or more) are self-reported and unaudited.

**The review misses the half of pstack that matters most to sdd2.** It covers dispatch and skips verification:

- A finding survives only when a rerun reproduces it.
- The failing repro lands before the fix.
- A verdict is tied to a patch digest.
- The decision log takes evidence pointers, never prose.
- The model escalates only after repeated failure.

sdd2 has already adopted the review's main points:

- Its entry point takes intent, not steps.
- Its gates run on fresh subagents.
- Its `sdd2.delegation` maps roles to model tiers.

Eight pstack ideas are worth considering (F1–F8). F1 and F2 are the strongest. One pstack choice is a deliberate contrast: sdd2 has **no router**. pstack's router is its most criticized part, so this is not a reason to change.

**Second pass (her X posts and the issue bodies).** Her own posts confirm the figures ("hundreds of PRs a day", "2,000 PRs a month"). They never mention 20 agents or garbage (E24). She names her failure modes as intent that is under-specified and claims that are confident but unbacked (E25).

pstack's open issues teach two lessons that go beyond sdd2:

- Conventions handed to delegates get skipped with nothing to catch them (E29), so a worker contract needs a check.
- Model routing breaks at the edges (E27, E28): pinned agent models override the role table, and a refused model degrades silently.

F1 is fundamental to all work, so it becomes the cross-cutting rule P1. The improvements across all the plugins, sdd2 included, are in [Plan across the plugins](#plan-across-the-plugins).

## Reference material

| ID | pstack idea | Its source | What sdd2 would do with it | Value |
| --- | --- | --- | --- | --- |
| F1 | **Leave your theory of the cause out of the prompt at first.** The guide lists five prompt elements (goal, a done check that "must be able to pass or fail", proof, what you know, constraints). It omits the how and the cause. | `docs/guide/02-poteto-mode.md` | sdd2 makes a statement **directed** when it comes from the Council's words, and directed is **settled**. So a guessed cause or a prescribed method in the Council's request would lock the direction. That is the failure the guide warns about. Rule: a cause or method in the Council's words enters as **assumed**, naming its source, until the Council confirms it. Only goals and done checks become directed. | High |
| F2 | **A verdict is tied to the code it judged.** Shipping compares `git patch-id` to check that a verdict still describes the code after a rebase, and lands only the contiguous verified run. | `playbooks/shipping.md` | `feature` puts the gate verdicts in the PR description, and they go stale on any later push or rebase. Record each verdict with the digest of what it judged: the spec's content hash for the spec gate, the patch-id for the implementation gate. A verdict whose digest no longer matches reads as unevaluated, not as passed. This is the same lesson as open-ontologies' digest-carrying token. | High |
| F3 | **A finding survives only if a rerun reproduces it.** `interrogate` reports and never fixes. | `skills/interrogate/SKILL.md` | Implementation gate: a criterion fails only with a reproducing run attached (a command and its output). A failure without one goes back as "unproven" and does not count. Feed the details into `.research/impl-judge-independence`, which owns judge evidence. | Medium-high |
| F4 | **The contract a worker reads first is fixed by file, not by the brief.** The first line of every kickoff is `Read <path>/worker.md`. "Substituting generalPurpose skips that read and drifts." | `skills/poteto-mode/worker.md`, `agents/poteto-agent.md` | sdd2's subagents get their rules ("write only induced or assumed statements; return a conflict instead of resolving it") through each brief. Moving them into one bundled worker-contract file, named on the brief's first line, makes them the same for every subagent. | Medium |
| F5 | **Escalate the model on failure, not by default, and never pin a model in an agent file.** A stronger model runs only after two failures of the same brief on the default model. An open issue (#1343) reports that poteto-agent's frontmatter hardcodes Opus and bypasses the role table. | `skills/poteto-mode/SKILL.md`, cursor/plugins #1343 | Add an escalation line to `sdd2.delegation`: a step on the mid-tier model that fails its check twice moves up one tier. If sdd2 ships named agents, their frontmatter does not set `model`, so `sdd2.delegation` stays the only source. | Medium |
| F6 | **A fresh subagent for each retry,** resumed only for state that is costly to move (a checkout, uncommitted changes, a running process). | `skills/poteto-mode/SKILL.md` | The gates are already fresh. Extend this to the producer: a fix after a failed gate gets a fresh subagent with the failing lines, not the one that wrote the failure. | Medium |
| F7 | **Repro before fix, in history.** The failing test lands before the fix, and the reply pastes the failing output, then the passing output. | `playbooks/bug-fix.md` | Ready for when sdd2 adds a verb that fixes a feature that does not meet its criteria (only `create` exists today). The implementation gate can check the order mechanically from the commits. | Medium (later) |
| F8 | **A decision log whose evidence column holds a pointer, never prose** (TSV columns: ts, phase, decision, why, evidence, result). | `skills/show-me-your-work` | The handoff's "statements overridden" list could take the same shape: each override cites the source it was induced from (file and symbol, or a statement ID). This is close to open-ontologies F7, and v1's combat log already does part of it. | Low-medium |

**Contrast, not to adopt: a single router.** pstack routes every task through `/poteto-mode` to one of 22 playbooks. sdd2 decided on one skill per loop with "no router" (`.agents/spec/README.md`). The practitioner evidence counts against the router: Copes says long playbooks "ask you to put a lot of trust in their routing rules", and calls them "more ceremony than plenty of tasks need". The idea worth keeping is the verbatim copy of steps into the todo list. sdd2's `feature` loop already says "runs these steps, in order".

**Already covered in sdd2:** the entry point takes intent and done checks, not steps (`feature create <intent>`, plus "Done when" lists). The gates run on fresh subagents with no context. Roles map to model tiers (`sdd2.delegation`). The main session keeps the Council's decisions and delegates bulk work.

**Not worth borrowing:**

- Cross-vendor review panels: they need model access that sdd2 does not assume.
- Cursor automations (Benny).
- The 24 principle leaf skills: sdd2's Oracle and Architect references already play that part, layered through `reference`.

### Corrections to the review, for anyone citing it

| Review says | The repo or the author says |
| --- | --- |
| "20 个没校准的 AI 代理 … 20 倍未验证的垃圾代码" is her core judgment | It is not in her writing. Her words: "throughput without quality is not a goal i aspire to"; "if you want to go fast, go deep first" |
| The team merges 100+ PRs a day | "landing hundreds of PRs a day" |
| `generalPurpose` is banned | Banned in playbook steps; `interrogate` uses it on purpose |
| The judgment roles use "high" reasoning | The default is `claude-opus-5-5-xhigh-fast` at the large budget |
| Lists 16 playbooks | 22, including Authoring a skill, Eval, Session pickup, Pause safely, Multi-phase plan, Worktree cleanup |
| A prompt has three parts | The guide names five elements |
| It is pstack's repository | `pstack/` inside `cursor/plugins`: Cursor first, with a generated Claude Code port and no upstream Codex target |

## Plan across the plugins

Each item keeps the label it was given when it was found:
- **F** for sdd2.
- **H** for buddy-agent-harness, cyber-agentkit, and research-workbench.
- **L** for cyberlegion and cyberfleet.
- **R** for repobuddy and unional-skills.
- **A** for aced.
- **S** for sdd v1.
- **P** for cross-package rules.

Evidence IDs (E…) are in [evidence.md](evidence.md).

### Two lessons from pstack's own issues that shape the plan

1. **A convention that nothing checks gets skipped** (E29). Delegates skip the worker.md read, the principle reads, and "never ask the human". Every worker-contract item below is therefore paired with a check, or ranked low.
2. **Model routing breaks at the edges** (E27, E28). These are the same failures: a model pinned in an agent file overrides the role table, and a refused model degrades the run silently. So the routing items are ranked high.

### Cross-cutting rules (decide once, cite everywhere)

| ID | Rule | Home | Cited by |
| --- | --- | --- | --- |
| P1 | **Only goals and done checks are settled. A cause or method in the requester's words is a hypothesis.** A request states the goal, a done check that passes or fails, the proof, what is known, and the constraints. A guessed cause or a prescribed method is recorded and tested, never treated as fixed. This was F1; the user ruled it fundamental to everything. | A [civitas decision](https://cyber-uni.github.io/decisions/). End users get it through H2. | F1, H2, H6, L1, R2 |
| P2 | **A verdict carries the identity of what it judged.** That identity is the spec's content hash or the patch-id. A verdict whose identity no longer matches reads as unevaluated, not passed. open-ontologies reached the same rule. | A civitas decision. | F2, S1, L5 |
| P3 | **Model choice has one source, and failures are loud.** There is one role table. Agent files pin no model. The model escalates one step only after two failures of the same brief. A rejected model is never retried. The report names the model actually used, and says so when the requested one was refused. **Escalation applies to producing work, never to judging or measuring it.** Moving a judge or a measured run to a stronger model after a fail verdict amounts to shopping for a pass. It also hides work that passes only on a stronger model. A judge that errors (no verdict) may be retried fresh. A fail on the default model may be rerun on a stronger one only as a diagnosis that the author asked for, reported separately ("passes only on X"). | A civitas decision. H1 carries it to end users. | H1, H4, L3, F5, A1 |

civitas lives at https://cyber-uni.github.io/civitas/, and its cross-package decisions at https://cyber-uni.github.io/decisions/.

### Items by plugin

#### Wave 1: high value, small change

| ID | Plugin, file | Change | Rests on |
| --- | --- | --- | --- |
| L3 | cyberfleet `agents/headless-operator.md`, `skills/operator/SKILL.md` | `ready` emits `modelTier`, and the spawn step never uses it. Map the tier to `unit spawn --model/--effort` from one table, and add P3's escalate-after-two and never-retry rules. **Check the "never used" claim first.** | P3, E27 |
| H1 | buddy-agent-harness: a new `enhance/references/` addition next to `delegation.md` | A vetted section on retries and escalation, with no model names: a fresh subagent for each task and retry; resume only for state that is costly to move; escalate after two failures; never retry a rejected model; an agent definition that pins a model bypasses routing; report the model used. | P3, E7, E19, E27, E28 |
| H2 | buddy-agent-harness: a new `enhance/references/` addition, aimed at the global file | "Writing a task prompt": P1's five elements, plus leaving out the how and the cause at first. It applies to any prompt, not only subagent briefs. | P1, E9 |
| F1 | sdd2 `feature/SKILL.md` statement states | A cause or method in the Council's words becomes **assumed** and names the Council as its source: `(assumed from the Council)`. Only goals and done checks become directed. When evidence overturns it, the handoff reports the evidence, not just the fact that it was overridden. Then apply the same rule in `spec`. See "F1: two kinds of assumed". | P1 |
| L1 | cyberfleet Operator and headless-operator brief, cyberlegion `dispatch-governance` input `B` | Briefs follow P1's shape. The result comes back as a summary plus a pointer, not raw output. | P1, E4 |

#### Wave 2: medium value

| ID | Plugin, file | Change | Rests on |
| --- | --- | --- | --- |
| F2 | sdd2 `feature/SKILL.md` steps 2, 3 and 5 | Each gate verdict records the digest it judged. A stale verdict reads as unevaluated. | P2, E16 |
| F3 | sdd2 implementation gate | A criterion fails only with a reproducing run (a command and its output) attached. Send the details to `.research/impl-judge-independence`. | E14 |
| F5 | sdd2 `sdd2.delegation` | Add P3's escalation line. | P3 |
| F6 | sdd2 `feature/SKILL.md` | A fix after a failed gate goes to a fresh producer, given the failing lines. | E7 |
| H8 | cyber-agentkit `skill` `test` and `check` | **test** (`references/test.md`): by default the runs and the judge both take the harness's mid-tier model, so one model family grades its own runs, and the result records `default` instead of the model that ran. Warn when the run and judge families match, and record the resolved model names. **check** (`references/check.md` step 3): the session decides the `read` checks by reading the skill, often right after writing it. When the session wrote or edited the skill, decide the `read` checks on a fresh subagent, and name the model that decided them. **Not** P3's escalate-after-two-failures for case runs or judges, since `test` is a measurement (see P3). Instead: when a case fails on the mid-tier model, offer a rerun on a stronger tier as a diagnosis, reported as its own result. It does apply when `skill` hands writing to a subagent: a draft that fails `check` twice moves the writer up one tier. | P3, A1, E14 |
| A1 | aced `run`, `compare`, `aced-case-judge` | Record `simulating_model` next to `scoring_model`. Warn when both are the same family, and let `judge.model` name another family. | P3, E14 |
| H6 | research-workbench `deep-research/governances/research-method.md` | Keep the working hypothesis out of each angle's brief. Mark a contested claim "reproduced" only when a fresh angle reaches it without being told. | P1, E14 |
| F4 + L2 + R1 | sdd2 delegation; cyberfleet pod reference; repobuddy epic handoff and sweep brief | One worker-contract file per plugin, named on the brief's first line. **Each needs a check** (E29). For example, the report must quote the contract's version line, or the parent rejects it. Without that check, treat these items as low. | E6, E29 |
| H5 | cyber-agentkit `skill` checks | A `[read, warning]` check: a skill that briefs subagents names the file they read first. This is the static half of the check for F4, L2, and R1. | E29 |

#### Wave 3: low value, or later

| ID | Plugin, file | Change |
| --- | --- | --- |
| H4 | buddy-agent-harness doctor | An advisory finding when a repo's subagent frontmatter pins a model. This was raised from low because of E27, but doctor is about wiring. |
| S1 | sdd v1 `combat-log-governance` gate line | Optional `patch-id` and judge-model fields (P2, P3). It adds auditability only. |
| L4 | cyberlegion `dispatch-governance`, `legate` | A retry is a fresh unit given the failure evidence. Use `unit clear` or resume only for state that is costly to move. |
| L5 | cyberfleet `merge-backstop-governance` §5 | Use the patch-id to tell a pure rebase from an adapted change. Merged-result CI still runs, so the gain is small. |
| R2 | unional-skills `sweep-dependency/brief.md` | An explicit "Done when" block and evidence in the report. |
| R3 | repobuddy `code-review` | A runtime-failure finding needs a command and its output, or the label `unverified`. This is a weak fit, because the skill does not hunt defects. |
| H7 | research-workbench `deep-research` | Restate the question and scope, and wait for a correction before collecting sources. |
| F7 | sdd2, for a future fix verb | Commit the failing repro before the fix, and check the order from the commits. |
| F8 | sdd2 handoff | Each overridden statement cites a pointer to its source. |

### F1: two kinds of assumed

**Settled: O1.** The Council chose it on 2026-11-29.

**Yes, keep them apart, but by source, not by a new state.** The four states answer one question: may the agent override this statement without asking? An assumption the agent made and a guess from the Council get the same answer: evidence may override either one. What differs is whom the override is owed to. When the agent drops its own gap-filler, nobody needs to hear about it. When it drops a guess the Council made, it owes the Council the evidence, because P1 says such a guess is tested, and the test result is what the Council is waiting for.

| ID | Shape | Trade-off |
| --- | --- | --- |
| O1 (chosen by the Council) | One `assumed` state, with its source named the way `induced` names one: `(assumed from the Council)` against plain `(assumed)`. The source decides what the handoff reports. Plain assumed: list it when overridden. From the Council: report the evidence that confirmed or overturned it. A confirmed guess becomes induced from that evidence. | Keeps C2's four states. Takes the same shape as open-ontologies O1, where a qualifier carries the provenance and the verdict word stays the same. |
| O2 | A fifth state, such as `hypothesized`, for the Council's guesses. | More visible in a spec, but it breaks C2's "exactly one of four", and every reader of the states has to learn it. |
| O3 | No distinction. | The Council never learns that its guess was tested, which loses the point of P1. |

### Considered and rejected

- **A single router.** sdd2 chose "no router" on purpose, and the router is the part of pstack users criticize most (E20).
- **Committing a failing test before the fix, in repobuddy.** It conflicts with repobuddy's `commit` rule against red commits.
- **Cross-vendor panels, as a default.** They depend on model access, and cyber-agentkit must not favor a harness or a model.
- **Principle leaf skills, as buddy-agent-harness sections.** They would bloat an always-loaded file.
- **Anything for cyber-mux.** No pstack idea fits it.
- **An independent verifier per PR in cyberfleet.** It would add a bar above the Council's clean bar.

### Order of work

1. Decide where P1–P3 live, and write them. That is a decision, and it is the user's to make.
2. Wave 1: one session per plugin, each citing P1–P3. L3 starts by confirming that `modelTier` is unused.
3. Wave 2. F4, L2, and R1 only together with H5, or with a check at report time.
4. Wave 3 as time allows.

## Confidence

- **High** on what the repo says: it was read directly at commit `4d5593ed`.
- **Medium** on the author and throughput claims: they come from her README plus reposts of her X posts, which were not read directly.
- **Low** on reception: there are a few practitioner reports, one of them secondhand.
- **Medium** on F1–F8 as a fit for sdd2. Each is reasoned from sdd2's current text, which is a scaffold, not tested.

## Strongest supporting evidence

- pstack's own guide explicitly omits "your theory of the cause, at first" (E9). This lines up exactly with sdd2's rule that the Council's words become settled statements (F1).
- The Shipping playbook's patch-id check (E16) is the second independent design to arrive at "a verdict carries the digest of what it judged".
- The Bug fix and interrogate rules (E14, E15) turn "verifiable" into checks that can be mechanized.

## Strongest weakening evidence

- No one has audited pstack's results. The throughput figures are self-reported, and the one quality report is a secondhand account of a single walkthrough (E21).
- Cost and ceremony are the consistent complaint (E20). F3, F5, and F6 each add subagent runs.

## What is not supported

- That pstack makes code quality measurably better at scale.
- That the "20x garbage" framing is the author's.
- That a single router beats per-skill entry points.

## Where evidence is thin

- Her X posts were not read directly.
- The cursor/plugins issues were read by title only.
- The source Chinese article was not identified for certain (woshipm 6490740 is the closest match, and it differs on the PR figures).

## What should be checked again later

- Issue #1343 and #1358 in cursor/plugins: whether pinned agent models and procedure failures in Cursor get fixed.
- Any independent benchmark or long-term usage report.
- pstack's version and playbook count after 0.15.49.
