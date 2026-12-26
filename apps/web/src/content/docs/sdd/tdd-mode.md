---
title: SDD v2 TDD mode
description: How SDD v2 (the cyber-sdd plugin) builds a change red, green, refactor, and checks each step by script.
---

This page is about SDD v2, the `cyber-sdd` plugin. The other pages in this section describe the first generation.

TDD mode builds a change one criterion at a time: red, green, refactor.

- Ask for it in the request, such as `add token refresh, TDD`, or make it the project's default with `/config-sdd set mode tdd`. Without either, no cycle is forced.
- **Red:** all the criterion's tests are written and fail by an assertion or `not implemented`. A load, syntax, or import error is not red. A test whose behavior already holds cannot go red, and is listed.
- **Green:** the code changes until they pass, with the tests unchanged and every test passing.
- **Refactor:** the builder, as the Architect, improves what the change built, or records why nothing needs it.
- A script runs the tests and commits each step, and the gate replays every step. It reads vitest and node:test, and refuses another runner, jest included, at the start. A step commits code and tests only, and a new file only when told.

**Cost:** for each criterion, 3 commits, then at each gate a replay of every step. A step's criterion tests run at red and green, and your whole test script runs at green, and at refactor when the refactor changed something; each gate runs those again. The last gate ends the cycle, which adds no run. It is worth it where a test seen to fail before the code is worth that, such as logic with many edge cases, and not for wording or wiring.

**Merging:** the replay needs the step commits. A passing gate ends the cycle, and a squash merge then carries nothing to replay. A squash merge of a cycle not ended fails the gate. Saved work resumes where its last step was, as long as the branch keeps its commits. End a cycle before merging other work into the branch.
