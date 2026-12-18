# Realization: session

The realization of the [session](README.md) design spec: for each design criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent R190; [ADR-0040](../../../../../docs/adr/0040-sdd-v2-design-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from
RUP's in grain (a design criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `code-controller`
holds it (parent R189, R193).

Each section is one design criterion, joined by its key `session#R<n>` (parent R195). Each line is one edge, in the
statement form of parent R199 and R285: the line holds an ID, a state, and the text, with the annotation under it, and the text names the caller and the called piece and cites
the called piece's intent part with a link. The edges are induced, since the Architect reads them off how the code is
split (parent R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

The pieces are the `sdd` entry point, which holds `/sdd:sdd save` and `/sdd:sdd resume`, and `repobuddy:checkpoint`, which it saves and resumes through.

Every design criterion of the session spec has a collaboration graph below, so the file lists no untraced criterion
(parent R254).

## session#R41

- R41-E1 (induced, from mapping.md R41) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-record`.
- R41-E2 (induced, from parent R188) sdd -> `repobuddy:checkpoint`: [parent R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R41-E3 (induced, from src/sdd/save-facts.ts saveFacts) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.

## session#R42

- R42-E1 (induced, from mapping.md R42) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-offers`.

## session#R43

- R43-E1 (induced, from mapping.md R43) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-uncommitted`, `save-record`.
- R43-E2 (induced, from src/sdd/save-facts.ts saveFacts) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.

## session#R44

- R44-E1 (induced, from mapping.md R44) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-no-tracker`.

## session#R45

- R45-E1 (induced, from mapping.md R45) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-again`.
- R45-E2 (induced, from parent R188) sdd -> `repobuddy:checkpoint`: [parent R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.

## session#R46

- R46-E1 (induced, from mapping.md R46) Council -> sdd: [sdd UC5](../../../skills/sdd/sdd.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: sdd cases `save-record`.

## session#R47

- R47-E1 (induced, from mapping.md R47) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-basic`.
- R47-E2 (induced, from parent R188) sdd -> `repobuddy:checkpoint`: [parent R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R47-E3 (induced, from src/verdicts/read.ts knownIssues) sdd -> script `src/verdicts`: [read UC2](../../../src/verdicts/read.spec.md#uc2--list-a-features-known-issues-a1). Tests: vitest tests `src/verdicts/read.test.ts#E5`, `src/verdicts/read.test.ts#E6`, `src/verdicts/read.test.ts#E7`, `src/verdicts/read.test.ts#E8`.

## session#R48

- R48-E1 (induced, from mapping.md R48) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-basic`.

## session#R49

- R49-E1 (induced, from mapping.md R49) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-repo-changed`, `resume-already-done`.

## session#R50

- R50-E1 (induced, from mapping.md R50) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-several`.

## session#R51

- R51-E1 (induced, from mapping.md R51) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-other-checkout`.
- R51-E2 (induced, from parent R188) sdd -> `repobuddy:checkpoint`: [parent R188](../README.md): `/sdd:sdd save` and `/sdd:sdd resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R51-E3 (induced, from src/sdd/save-facts.ts saveFacts) sdd -> script `src/sdd`: [save facts UC1](../../../src/sdd/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/sdd/save-facts.test.ts#E1`, `src/sdd/save-facts.test.ts#E2`, `src/sdd/save-facts.test.ts#E3`, `src/sdd/save-facts.test.ts#E4`, `src/sdd/save-facts.test.ts#E5`, `src/sdd/save-facts.test.ts#E6`, `src/sdd/save-facts.test.ts#E7`, `src/sdd/save-facts.test.ts#E8`.

## session#R52

- R52-E1 (induced, from mapping.md R52) Council -> sdd: [sdd UC6](../../../skills/sdd/sdd.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: sdd cases `resume-none`.
