# Realization: session

The realization of the [session](README.md) design spec: for each design criterion, a collaboration graph over the pieces
that carry it out, after the use-case realization of the Rational Unified Process (parent R204). It differs from
RUP's in grain (a design criterion, not a use case), in being partly checked by script, and in being written by the
implementation's Architect, and it shows how the parts carry a criterion out, not that the criterion is met. `code`
holds it (parent R189, R193).

Each section is one design criterion, joined by its key `session#R<n>` (parent R195). Each line is one edge, in the
statement-line form of parent R199: an ID, a state, and the text, which names the caller and the called piece and cites
the called piece's intent part with a link. The edges are induced, since the Architect reads them off how the code is
split (parent R209). An edge's tests are the eval cases of the called piece, carried over from the retired `mapping.md`.

The pieces are the `implement` workflow, which holds `/implement save` and `/implement resume`, and `repobuddy:checkpoint`, which it saves and resumes through.

## session#R41

- R41-E1 (induced, from mapping.md R41) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-record`.
- R41-E2 (induced, from parent R188) implement -> `repobuddy:checkpoint`: [parent R188](../README.md): `/implement save` and `/implement resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R41-E3 (induced, from src/implement/save-facts.ts saveFacts) implement -> script `src/implement`: [save facts UC1](../../../src/implement/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/implement/save-facts.test.ts#E1`, `src/implement/save-facts.test.ts#E2`, `src/implement/save-facts.test.ts#E3`, `src/implement/save-facts.test.ts#E4`, `src/implement/save-facts.test.ts#E5`, `src/implement/save-facts.test.ts#E6`, `src/implement/save-facts.test.ts#E7`, `src/implement/save-facts.test.ts#E8`.

## session#R42

- R42-E1 (induced, from mapping.md R42) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-offers`.

## session#R43

- R43-E1 (induced, from mapping.md R43) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-uncommitted`, `save-record`.
- R43-E2 (induced, from src/implement/save-facts.ts saveFacts) implement -> script `src/implement`: [save facts UC1](../../../src/implement/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/implement/save-facts.test.ts#E1`, `src/implement/save-facts.test.ts#E2`, `src/implement/save-facts.test.ts#E3`, `src/implement/save-facts.test.ts#E4`, `src/implement/save-facts.test.ts#E5`, `src/implement/save-facts.test.ts#E6`, `src/implement/save-facts.test.ts#E7`, `src/implement/save-facts.test.ts#E8`.

## session#R44

- R44-E1 (induced, from mapping.md R44) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-no-tracker`.

## session#R45

- R45-E1 (induced, from mapping.md R45) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-again`.
- R45-E2 (induced, from parent R188) implement -> `repobuddy:checkpoint`: [parent R188](../README.md): `/implement save` and `/implement resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.

## session#R46

- R46-E1 (induced, from mapping.md R46) Council -> implement: [implement UC5](../../../skills/implement/implement.spec.md#uc5--save-the-work-on-a-feature-a1). Tests: implement cases `save-record`.

## session#R47

- R47-E1 (induced, from mapping.md R47) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-basic`.
- R47-E2 (induced, from parent R188) implement -> `repobuddy:checkpoint`: [parent R188](../README.md): `/implement save` and `/implement resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R47-E3 (induced, from src/verdicts/read.ts knownIssues) implement -> script `src/verdicts`: [read UC2](../../../src/verdicts/read.spec.md#uc2--list-a-features-known-issues-a1). Tests: vitest tests `src/verdicts/read.test.ts#E5`, `src/verdicts/read.test.ts#E6`, `src/verdicts/read.test.ts#E7`, `src/verdicts/read.test.ts#E8`.

## session#R48

- R48-E1 (induced, from mapping.md R48) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-basic`.

## session#R49

- R49-E1 (induced, from mapping.md R49) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-repo-changed`, `resume-already-done`.

## session#R50

- R50-E1 (induced, from mapping.md R50) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-several`.

## session#R51

- R51-E1 (induced, from mapping.md R51) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-other-checkout`.
- R51-E2 (induced, from parent R188) implement -> `repobuddy:checkpoint`: [parent R188](../README.md): `/implement save` and `/implement resume` go through `repobuddy:checkpoint`. The dependency is outside this repository, so it has no functional spec here.
- R51-E3 (induced, from src/implement/save-facts.ts saveFacts) implement -> script `src/implement`: [save facts UC1](../../../src/implement/save-facts.spec.md#uc1--read-the-facts-of-a-save-or-a-resume-a1). Tests: vitest tests `src/implement/save-facts.test.ts#E1`, `src/implement/save-facts.test.ts#E2`, `src/implement/save-facts.test.ts#E3`, `src/implement/save-facts.test.ts#E4`, `src/implement/save-facts.test.ts#E5`, `src/implement/save-facts.test.ts#E6`, `src/implement/save-facts.test.ts#E7`, `src/implement/save-facts.test.ts#E8`.

## session#R52

- R52-E1 (induced, from mapping.md R52) Council -> implement: [implement UC6](../../../skills/implement/implement.spec.md#uc6--resume-the-work-on-a-feature-a1). Tests: implement cases `resume-none`.

## Untraced

None: every design criterion of the session spec has a collaboration graph above (12 criteria, 20 edges).
