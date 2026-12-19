# Changes — Spec integrity

The changes the research made to the drafted intent of `packages/cyber-sdd/.agents/spec/spec-integrity/README.md`, and how it was run.

- 2026-12-18. Method: the `research-workbench:deep-research` skill was not used. The research was a single subagent survey with web search and fetch, run on the three parts of the research method (idea, feasibility, prior art). Several pages could not be fetched in full (see the conclusion's unverified list).
- 2026-12-18. Proposed N16 (assumed): flagging suspect links is not handled, since the graph holds no history (N13). Source: conclusion risk 1, evidence E02 and E10. **Replaced** on 2026-12-19 by the Council's decision cyber-sdd#289 Q280: the command does not judge whether a citer still fits after a cited statement changes, or any other judgment of content; the agent judges and makes the right command call. The Council's words: "I don't understadnd. That's judgement. CLI does not judge. agent makes the judgement and makes the right cli call".
- 2026-12-18. Proposed R362: the repository's verify script runs the check. Source: conclusion risk 2, evidence E07. Accepted by the Council 2026-12-19, cyber-sdd#289 Q279 (b); it sets the statement approved.
- 2026-12-18. Proposed R363: each invalid reference the check reports names the command that repairs it. Source: conclusion risk 3, evidence E05. Added to the spec.
- 2026-12-18. Findings on G17 to G23 cited in the conclusion (section 2): the research changed none of them. The spec's G17 now cites G22's increments (cyber-sdd#289 F136), which was a review finding, not a research change.
- Not taken into the spec: conclusion risk 5 (all or nothing) was already stated by the Council's cyber-sdd#289 Q266 O455; risk 4 (an emptied `sdd.from` list) was already stated as UC21.7 and R350 on cyber-sdd#289 F106; risk 6 (reuse of an existing tool) confirmed the build-here choice and changed nothing.
