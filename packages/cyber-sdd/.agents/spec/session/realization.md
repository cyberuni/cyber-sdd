---
implements:
  session: ./README.md
imports:
  project-spec: ../README.md
  save-facts: ../../../src/sdd/save-facts.ts
  read: ../../../src/verdicts/read.ts
metadata:
  ail: "1.0"
---

# Realization: session

The realization of the [session](README.md) project spec: for each design criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent#R190; [ADR-0040](../../../../../docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from
RUP's in grain (a design criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `code-controller`
holds it (parent#{R189, R193}).

Each section is one design criterion, headed by its bare ID, `## R<n>`, a criterion of the project spec this file's front matter declares in `implements:` (parent#R195; Council 2026-12-20, cyber-sdd#289 Q413 O771, Q402 O747). Each line is one edge, in the
statement form of parent#R199 and parent#R285: the line holds an ID, a state, and the text, with the annotation under it, and the text names the caller and the called piece and cites
the called piece's intent part with a link. The edges are induced, since the Architect reads them off how the code is
split (parent#R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

The pieces are the `sdd` entry point, which holds `/sdd:sdd save` and `/sdd:sdd resume`, and `repobuddy:checkpoint`, which it saves and resumes through.

Every design criterion of the session spec has a collaboration graph below, so the file lists no untraced criterion
(parent#R254).

## R41

- **R41.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-record`.
  <!-- ail sdd.from: R41 -->
- **R41.2** (induced) sdd -> `repobuddy:checkpoint`: [parent#R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no implementation spec here.
  <!-- ail sdd.from: project-spec#R188 -->
- **R41.3** (induced) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1-induced--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.
  <!-- ail sdd.from: save-facts -->

## R42

- **R42.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-offers`.
  <!-- ail sdd.from: R42 -->

## R43

- **R43.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-uncommitted`, `save-record`.
  <!-- ail sdd.from: R43 -->
- **R43.2** (induced) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1-induced--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.
  <!-- ail sdd.from: save-facts -->

## R44

- **R44.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-no-tracker`.
  <!-- ail sdd.from: R44 -->

## R45

- **R45.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-again`.
  <!-- ail sdd.from: R45 -->
- **R45.2** (induced) sdd -> `repobuddy:checkpoint`: [parent#R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no implementation spec here.
  <!-- ail sdd.from: project-spec#R188 -->

## R46

- **R46.1** (induced) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5-induced--save-the-work-on-a-feature-a1). Tests: sdd cases `save-record`.
  <!-- ail sdd.from: R46 -->

## R47

- **R47.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-basic`.
  <!-- ail sdd.from: R47 -->
- **R47.2** (induced) sdd -> `repobuddy:checkpoint`: [parent#R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no implementation spec here.
  <!-- ail sdd.from: project-spec#R188 -->
- **R47.3** (induced) sdd -> script `src/verdicts`: [read UC2](../../../src/verdicts/read.spec.md#uc2-induced--list-a-features-known-issues-a1). Tests: vitest tests `src/verdicts/read.test.ts#E5`, `src/verdicts/read.test.ts#E6`, `src/verdicts/read.test.ts#E7`, `src/verdicts/read.test.ts#E8`.
  <!-- ail sdd.from: read -->

## R48

- **R48.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-basic`.
  <!-- ail sdd.from: R48 -->

## R49

- **R49.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-repo-changed`, `resume-already-done`.
  <!-- ail sdd.from: R49 -->

## R50

- **R50.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-several`.
  <!-- ail sdd.from: R50 -->

## R51

- **R51.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-other-checkout`.
  <!-- ail sdd.from: R51 -->
- **R51.2** (induced) sdd -> `repobuddy:checkpoint`: [parent#R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no implementation spec here.
  <!-- ail sdd.from: project-spec#R188 -->
- **R51.3** (induced) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1-induced--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.
  <!-- ail sdd.from: save-facts -->

## R52

- **R52.1** (induced) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6-induced--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-none`.
  <!-- ail sdd.from: R52 -->
