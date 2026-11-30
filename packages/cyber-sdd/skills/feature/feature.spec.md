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
- R86 (tentative: "I tend to think", P26; serves R65): The workflow judges no criterion. It routes, because it alone knows how the sets
  connect: the references to criteria the spec controller returns go down to the implementation controller in a
  Write, and the verdicts that come back go up to the controller whose criteria they decide.
- R93 (induced from R83, R90): R83 limits what the workflow sends. A controller's return may carry statement text:
  the statements the implementation controller induces travel back in its Reconcile return, and the workflow sends
  them to the spec controller as the intent of a Reconcile.
- R94 (approved, Q61): Only the session that talks with the Council sends parts of the Council's words to the spec
  controller to be placed as approved, directed, or tentative. A subagent's calls place only induced or assumed
  statements.
- R104 (approved, F16; serves UC3, Q44): On `/feature update`, the workflow finds which end changed by having the
  implementation controller induce statements from the code and comparing them with the spec's.
- R106 (directed, Q75; serves R86): A change that adds or changes criteria is followed through by the workflow that is
  already running it, down to the test runner; no other workflow is notified.
- R107 (tentative, Q75; serves R86, UC3.2; revised by an agent with evidence: UC5.4 is about shared implementation, not fan-out of an induced intent, cold review 2026-11-30, F27): A change that induces a change of intent fans out upward: every feature
  whose spec the induced statements touch is reconciled, not only the one the change started from. Within one session
  the running workflow carries each such feature as its own change; a feature it cannot carry is recorded as an issue
  in the project tracker, carrying the intent and references to its criteria, standing in for cyber-truss's routed job
  until cynapse can carry it.
- R109 (induced from R86, R79, R92): The verdicts the implementation controller returns go to the spec controller,
  which rolls them up into the design criteria they serve.
