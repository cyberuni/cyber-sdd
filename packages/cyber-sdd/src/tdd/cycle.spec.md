---
tests:
  - cycle.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.cycle: ./cycle.ts
---

# TDD cycle: steps counted by what the tests did

The code spec of `scripts/rules.mjs tdd`, TDD mode's cycle, and of the check the `gate` command makes of it. The
builder's word that a test failed first shows nothing, so the script runs the tests, commits each step with what it was,
and replays the steps in a worktree outside the project.

**Squash merge and resume.** The replay reads the step commits, so it covers a cycle on the branch that holds them: a
saved run, or another clone of the branch, goes on from the last step. A squash merge drops them. `tdd end` checks the
cycle and removes its mark, so an ended cycle carries nothing to replay; a mark that arrives without its start commit
fails the gate. A branch ends its cycle before it merges other work in. The replay links the installed `node_modules`,
so a sibling package of the same workspace is read as it is now.

## Use cases

None yet.

## Decision graph

```mermaid
flowchart TD
  files([A changed file]) -->|E1: by name or folder| kind{{Test, code, or neither}}
  start([tdd start]) -->|E2: an unreadable runner| bad[Refused]
  run[Run the named tests] -->|E3: how each ended| res{{pass, fail, or error}}
  start -->|E4: a clean project| open[The mark committed]
  step([tdd step]) -->|E5: green| green[Green]
  step -->|E6: red or kept| red[Red]
  step -->|E7: refactor| ref[Refactor]
  ref -->|E8: after green, kept, or refactor| suite[The test script]
  run -->|E9: the step holds| commit[Commit the step]
  red -->|E10: some already pass| held[Listed as held]
  check([tdd check]) -->|E11: each step| replay[Replayed in a worktree outside the project]
  check -->|E12: order and loose changes| named[Problems named]
  replay -->|E13: it does not| named
  end([tdd end]) -->|E14: the check passes| closed[The mark removed]
  gate([rules.mjs gate]) -->|E15: an open cycle| stop[passes false, the problems]
  gate -->|E16: tdd the default, none open| stop
  check -->|E17: resumed or squashed| named
```

- **E1** (derived) a test file is one in a test or tests folder, or named as a test or spec; specs, records, changesets, and Markdown are part of no step.
  <!-- ail sdd.from: project-spec#R221 -->
- **E2** (derived) a runner that is not vitest, jest, or node:test is refused at the start with the reason.
  <!-- ail sdd.from: project-spec#R221 -->
- **E3** (derived) a named test failed only by an assertion or not implemented; a load, syntax, or import error, or no test collected, is an error and never red.
  <!-- ail sdd.from: project-spec#R221 -->
- **E4** (derived) start commits the mark .agents/spec/<feature>/tdd.json, refusing uncommitted changes and a cycle already open.
  <!-- ail sdd.from: project-spec#R221 -->
- **E5** (derived) green follows the red of the same criterion, keeps its test files, and changes no test.
  <!-- ail sdd.from: project-spec#R221 -->
- **E6** (derived) red and kept follow the start or a refactor, and change only tests and the stubs named.
  <!-- ail sdd.from: project-spec#R221 -->
- **E7** (derived) refactor follows green, changes no test, passes the test script, and records why when it changes nothing.
  <!-- ail sdd.from: project-spec#R221 -->
- **E8** (derived) every phase but red passes the whole test script.
  <!-- ail sdd.from: project-spec#R221 -->
- **E9** (derived) a step that does not hold is refused and commits nothing; one that holds commits every change with its phase, criterion, and files.
  <!-- ail sdd.from: project-spec#R221 -->
- **E10** (derived) a criterion's tests go red together, at least one failing; those that already pass are listed as held, and a criterion with none failing is recorded as kept.
  <!-- ail sdd.from: project-spec#R221 -->
- **E11** (derived) check replays each step at its commit: red fails, green and kept pass, and the test script passes at every step but red.
  <!-- ail sdd.from: project-spec#R221 -->
- **E12** (derived) check names a step out of order, a change after the last step, and a last step that is red or green; a commit between two steps is part of the next.
  <!-- ail sdd.from: project-spec#R221 -->
- **E13** (derived) a replayed step that does not come out as recorded is a problem, whatever its commit says, and the worktree is removed.
  <!-- ail sdd.from: project-spec#R221 -->
- **E14** (derived) end removes the mark only when the check passes.
  <!-- ail sdd.from: project-spec#R221 -->
- **E15** (derived) the gate command checks each open cycle below the folder, and does not pass while one has a problem.
  <!-- ail sdd.from: project-spec#R221 -->
- **E16** (derived) with the mode setting tdd, the gate does not pass code changed, since the last ended cycle or the base, with no cycle open.
  <!-- ail sdd.from: project-spec#R221 -->
- **E17** (derived) the steps replay in another clone of the branch; a squash of an ended cycle leaves nothing to replay, and of an open one fails.
  <!-- ail sdd.from: project-spec#R221 -->
