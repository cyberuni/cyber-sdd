---
tests:
  - carry.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.carry: ./carry.ts
---

# Carry: the steps of carrying a change of the code

The code spec of `rules.mjs carry`. Carrying a change of the code up to the spec has steps a session can skip, so a
script holds them: it says the one step to do, checks what it can by itself before the next, does the steps a script can
do, and refuses a statement written around it. The judgments stay the agent's: what the edit means, what a goal allows,
and whether a finding is real; the report says which parts rest on the agent's word. The step data is
`src/carry/machine.ts`, the checks `carry.ts`, the refusal of a write `guard.ts`, and the run's state, one file under the
worktree's git folder, never committed, `run.ts`.

- **A1** (derived) the `sdd` entry point and `implement-workflow`, which carry a change of the code.
  <!-- ail sdd.from: carry -->

## Use cases

### **UC1** — Carry a change of the code (A1) (A1)

<!-- ail sdd.from: carry; sdd.serves: project-spec#R232 -->

(derived)

- Trigger (derived) the code of a feature changed outside SDD.
  <!-- ail sdd.from: carry -->
- Entry node (derived) `S` in the flowchart.
  <!-- ail sdd.from: carry -->
- Entry points (derived) `rules.mjs carry start <feature>...`, `carry next`, `carry done <step> --answers <json>`, `carry report`, and `carry drop` (primary).
  <!-- ail sdd.from: carry -->
- Inputs (derived) the features the edit touches, and the answers of each step.
  <!-- ail sdd.from: carry -->
- Success (derived) each derived statement is placed or asked, what is built from the spec is built and judged, and the report says what was done and what rests on the agent’s word.
  <!-- ail sdd.from: carry -->
- Extensions (derived) none, an open run is ended with `carry drop`, which changes no file of the project.
  <!-- ail sdd.from: carry -->

## Decision graph

```mermaid
flowchart TD
  S -->|E1: no feature, an unknown one, no changed code, or a run open| no[Refused]
  S -->|E2: a step out of turn, or an unknown file or statement| no
  S -->|E3: the script fails| chk{Old spec or other}
  chk -->|E4: a settled statement contradicted| ask[The script writes the question]
  chk -->|E5: a tentative statement contradicted| lvl[The level above decides]
  S -->|E6: a statement written around the run| no
  S -->|E7: no run, the code ahead, a tentative target| no
  lvl -->|E8: place| pl[The spec is compared with the start]
  pl -->|E9: the code changed again| S
  pl -->|E10: ready, or the judge found a gap| held[Nothing is built]
  held -->|E11: a fix that fails or changes behavior| back[The edit restored]
  pl -->|E12: build and judge| rep[Report]
```

- **E1** (derived) one run holds every feature an edit touches: `start` is refused with no feature, an unknown one, no changed code or test file, or a run already open, and `drop` ends the open run.
  <!-- ail sdd.from: carry -->
- **E2** (derived) `done` takes only the step the run is at, and `derive` takes only files the run saw change and statements the features held at the start.
  <!-- ail sdd.from: carry -->
- **E3** (derived) the script runs the project’s verify or test script itself; a failure is old spec only when it names a statement the edit contradicts, and any other failure ends the run and goes to the Council.
  <!-- ail sdd.from: carry -->
- **E4** (derived) a contradicted settled statement is written by the script under Open questions with both outcomes, keep the edit or keep the statement and undo the edit, and nothing is built from a spec that is not ready.
  <!-- ail sdd.from: carry -->
- **E5** (derived) for a contradicted tentative statement the run asks once whether the level above allows the old behavior and the new, and `repair` decides from those answers whether it is replaced or asked.
  <!-- ail sdd.from: carry -->
- **E6** (derived) while a run is open, a create, update, or removal of a statement of its features that names no Council decision is refused at every step but place and ready, and there when the statement is not derived or waits on the Council; the refusal names the run, its step, and both ways out.
  <!-- ail sdd.from: carry -->
- **E7** (derived) with no run, a change of a tentative statement of a feature whose code changed since its spec is refused, naming `carry start`.
  <!-- ail sdd.from: carry -->
- **E8** (derived) place is done only when no settled or asked statement changed, each added or reworded statement is derived, each statement to be replaced reads otherwise, and as many were placed as were to be.
  <!-- ail sdd.from: carry -->
- **E9** (derived) a change of the code before the run builds anything sends the run back to derive, naming the files.
  <!-- ail sdd.from: carry -->
- **E10** (derived) a spec the readiness script fails, or whose judge returned findings, holds the run: nothing is built or judged, and the report says why.
  <!-- ail sdd.from: carry -->
- **E11** (derived) each finding of quality or architecture is fixed after the script commits the edit as written; a fix that fails the project’s script, or that the agent says changes behavior, is undone from that commit.
  <!-- ail sdd.from: carry -->
- **E12** (derived) the run goes on past ready only with a standing readiness record, past build only when the script passes and a test cites each placed criterion, and past judge only with a verdict row where the changed code has a code spec.
  <!-- ail sdd.from: carry -->
