---
metadata:
  ail: "1.0"
---

# Evidence: Deterministic Extraction

The scan ran on 2026-12-02 over the repository at branch `docs/sdd2-intent-induced-spec`. Its source is the session's research round; the eval suites it read are in the repository.

## Cluster 1: the scan

### **E01**

- **Claim:** Of 150 outcome eval cases, 49 are deterministic, 47 are partly deterministic, and 54 need judgment. By skill (deterministic, partly, judgment): `spec` 12, 13, 10; `implement` 12, 6, 16; `feature` 22, 25, 28; `config-sdd` 3, 3, 0. The 45 trigger cases are not counted: they test activation and stay model-judged.
- **Status:** reported by the scan; the per-skill rows sum to the totals
- **Confidence:** medium
- **Source label:** the outcome eval suites
- **Source URL:** `packages/cyber-sdd/skills/{spec,implement,feature,config-sdd}/evals/`
- **Source type:** primary (the suites), classification by agents

### **E02**

- **Claim:** The scan named these candidate commands: carry-up, mapping, and verdicts record and list; spec facts and spec deprecate; spec validate (checks V1 to V14, also run by `pnpm verify`); repair-pick; statements-diff and feature ends; feature revisions; save-plan and resume-plan; already-failing and gate, extended with `--input`, `--base-commit`, and `--script-exit`; verdicts diff; config show.
- **Status:** reported by the scan
- **Confidence:** medium
- **Source type:** primary (the scan's output, in the session record)

### **E03**

- **Claim:** Together the candidates would retire about 30 eval cases and narrow about 45 (the case keeps its judgment part and loses the part a script decides). Carry-up, mapping, and verdicts record and list account for about 5 retired and 15 narrowed; spec facts and spec deprecate for about 15 retired.
- **Status:** estimate
- **Confidence:** low
- **Source type:** primary (the scan's output)

## Cluster 2: prose ambiguities

### **E04**

- **Claim:** Writing the scripts would need prose that does not yet decide the case. The scan found eleven ambiguities:
  - **F1**: the join key between a mapping row and a verdict is free text.
  - **F2**: a verdict row does not record its inputs, so "stale" cannot be recomputed.
  - **F3**: "base" means three commits: the change base, the commit where the spec last changed, and the checkpoint commit.
  - **F4**: the revision commit format is only an example.
  - **F5**: no grammar exists for a statement line.
  - **F6**: the repair order changes the older induced statement but the newest of the same state, probably unintended, and an approved-versus-directed conflict is unspecified.
  - **F7**: "conservative" is defined three ways, and `update-reword` contradicts one.
  - **F8**: "refers to" is undefined, and `git grep -w` matches prose.
  - **F9**: a flaky, known-issue, or declined base verdict counts as already failing.
  - **F10**: `rules.mjs` is compiled separately for each skill, where new commands should share `src/skill-scripts/rules.ts`.
  - **F11**: a verdicts-record script must sit in each controller's folder, and `spec` has no `scripts/` yet.
- **Status:** reported by the scan; F6 and F9 may be bugs in today's skills
- **Confidence:** medium
- **Notes:** F3, F5, and F7 block the scripts; F6 and F9 are possible bugs today.
- **Source type:** primary (the scan's output)

### **E05**

- **Claim:** The Council accepted the agent's choices D10 to D17 (Q135): D10 the join key is the `feature#R1` citation ID (F1); D11 verdict rows record the hashes of their inputs (F2); D12 three names for "base", namely the change base (the merge-base with trunk), the spec revision, and the checkpoint commit (F3); D13 a revision commit carries a `Spec-Revision: feature-a R12` trailer (F4); D14 the statement-line grammar `- <ID> (<state>[, <source>]…) <text>`, checked by a validator (F5); D15 a reference is a Markdown link or an ID citation, never a word match (F8); D16 one shared `src/skill-scripts/rules.ts` (F10); D17 each controller gets `scripts/` built from it (F11).
- **Status:** confirmed (the Council's answer, 2026-12-03)
- **Confidence:** high
- **Source type:** primary (the Council's answer)

### **E06**

- **Claim:** The Council settled the three ambiguities that were possible bugs. Q152 O164: in a conflict between two statements of the same unsettled state, the older one changes and the newer wins for every state (F6; fixes the repair order in the `spec` controller reference and spec edge E53). Q153 O166: K11 is the single definition of "conservative" (a spec edit is conservative when every settled criterion keeps its ID; adding or rewording an unsettled criterion does not count; "keeps its verdict" is dropped), so the `spec` controller, E59, E60, and `update-reword` align to it (F7). Q154 O168: a `flaky` base verdict is not already failing, the reruns of R172 decide, and a failure on every rerun is charged to the change (F9; fixes `alreadyFailing` in `src/verdicts/verdicts.ts`).
- **Status:** confirmed (the Council's answers, 2026-12-03)
- **Confidence:** high
- **Source type:** primary

## Cluster 3: where extraction guidance lives

### **E07**

- **Claim:** The `cyber-agentkit` skill says: "A step that applies fixed rules to data (filtering, sorting, grouping, counting, or formatting) is a script, not prose, however few its rules. Judgment, such as choosing what to say, stays prose." (SHP-3). Its fix procedure covers the Shape step. Neither mentions unit tests or a spec for the script.
- **Status:** confirmed (read 2026-12-03)
- **Confidence:** high
- **Source label:** `cyber-agentkit` skill, SHP-3
- **Source URL:** https://github.com/cyber-uni/cyber-agentkit/blob/main/packages/cyber-agentkit/skills/skill/SKILL.md
- **Source type:** primary

### **E08**

- **Claim:** In sdd2, R184 lists the verdict rules that are code, with vitest tests as their criteria (R167). Nothing said who decides which parts of a skill become scripts. The second brain has nothing on it.
- **Status:** confirmed
- **Confidence:** high
- **Source URL:** `packages/cyber-sdd/.agents/spec/README.md` (R184, R167)
- **Source type:** primary

### **E09**

- **Claim:** The Council chose (Q134 O133) that the decision is a split decision of `implement`'s Architect: a rule that needs no judgment becomes its own piece, with code, an implementation spec, and vitest tests, cited from the realization. `cyber-agentkit` keeps the craft, and its SHP-3 finding returns through Reconcile as a split change. R184's list becomes instances of the rule. Rejected: O134, all in `cyber-agentkit:skill` (it hides the split change from the realization), and O135, the workflow (not recommended).
- **Status:** confirmed (the Council's answer, 2026-12-03)
- **Confidence:** high
- **Source type:** primary

### **E10**

- **Claim:** Filed: SHP-3 should require unit tests for the script a step becomes.
- **Status:** confirmed (issue open when read, 2026-12-03)
- **Confidence:** high
- **Source URL:** https://github.com/cyber-uni/cyber-agentkit/issues/449
- **Source type:** primary
