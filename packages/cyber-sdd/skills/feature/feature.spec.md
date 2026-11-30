---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/feature/README.md
---

# Feature: the workflow

`feature` is the workflow, in cyber-truss's terms. It owns the spec set and the implementation set of a feature, takes
the Council's words, and routes the change between the two sets' controllers: `spec` holds the spec set, and
`implement` holds the implementation set. It changes neither set itself, and it does not judge whether criteria are
met. (directed, Q64)

Each statement keeps the ID and state it had where it was first written, and names the outcome it serves. Its suite
is this skill's evals.

## Calls

- R83 (directed, Q62 O45; serves R70): The workflow talks to a controller through three calls, shaped like
  cyber-truss's: **Ask** (sends an intent; the controller returns what it implies for its set and whether the set
  already holds it), **Write** (sends the intent and references to the criteria above; the controller writes its set
  and returns what it wrote), and **Reconcile** (sends a change that landed; the controller returns what it kept,
  changed, and added). A call carries intent and references to criteria, never the criteria's text. Within one
  session, a call is loading the controller's skill, or briefing a subagent, with that shape.

## Procedure

- R84 (directed; serves R1, R3): The workflow lifts the Council's words: it splits them into parts, reads how firm
  each part is, and notes where the words are. It sends the parts to the spec controller through Ask and Write; the
  spec controller places them.
- R63 (directed; serves K9, UC3): A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- R66 (approved; serves K9, R20, R26): A command of one half hands off to the other unless its change is conservative (K11).
- R85 (directed; serves G7, K7): A conflict with a settled statement that a controller returns goes to the Council,
  and the workflow sends the Council's answer back as an approved statement. The workflow resolves no conflict itself.
- R86 (directed): The workflow does not judge whether a criterion is met. The spec controller sends the criteria down
  the rung, and the implementation controller runs the tests and judges them.
- R93 (induced from R83, R90): R83 limits what the workflow sends. A controller's return may carry statement text:
  the statements the implementation controller induces travel back in its Reconcile return, and the workflow sends
  them to the spec controller as the intent of a Reconcile.
- R94 (approved, Q61): Only the session that talks with the Council sends parts of the Council's words to the spec
  controller to be placed as approved, directed, or tentative. A subagent's calls place only induced or assumed
  statements.
- R104 (approved, F16; serves UC3, Q44): On `/feature update`, the workflow finds which end changed by having the
  implementation controller induce statements from the code and comparing them with the spec's.
