# Deterministic Extraction (December 2026)

## Question

SDD v2's skills carry many outcome evals, and many of the rules behind them apply fixed rules to data. Which of those rules can move into deterministic code, so that vitest tests replace evals, and which must stay judgment? Where do the prose ambiguities found on the way live, and who decides which rules become scripts?

## Scope

**In scope:**
- A scan of the outcome eval cases of the `spec`, `implement`, `feature`, and `config-sdd` skills for what a script could decide
- The candidate commands the scan produced, and the cases a command would retire or narrow
- The prose ambiguities (F1 to F11) the scan found, and how the Council settled them
- Where guidance on extracting a rule into a script lives, and who decides it

**Out of scope:**
- Writing the scripts; this dossier informs the build and does not start it
- The realization design itself (see `.research/use-case-realization/`)
- Trigger cases, which stay model-judged

## Source angles

- The eval suites under `packages/cyber-sdd/skills/*/evals/`
- The spec statements and implementation specs they test
- The `cyber-agentkit` skill's own guidance on scripts (SHP-3 and its fix procedure)

## Method and limits

Three research agents read the suites and spec text on 2026-12-02 and classified each outcome case as deterministic (a script decides it), partly (a script decides part), or judgment. The classification is the agents' reading, reviewed by the session, not a re-run of any case. The counts are as the agents reported them and were not recounted for this dossier, and "about" figures are estimates. The second brain held nothing on the topic.
