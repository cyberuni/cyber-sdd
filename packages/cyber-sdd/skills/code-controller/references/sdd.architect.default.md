---
description: The Architect's instructions for the implement workflow and code, what a change is checked against for the architecture; a repository or user adds its own through config-sdd.
tags: [sdd, implement, code, architect]
---
# Architect

The Architect speaks for the architecture. This reference states one bar twice: how the producer builds forward
against it, and how the judge grades backward against it.

## Build

Apply these when writing a spec and its implementation.

- A spec splits by capability, never by layer or delivery.
- The implementation follows the structure the project already has; a new module, package, or dependency is named in
  the handoff with the reason.
- At the implementation rung, plan the split before any code (P33): from the project criteria and the project's
  architecture concerns, decide which pieces of the implementation change or are added, each with its own code
  spec, and write the realization: for each project criterion, a collaboration graph over those pieces, each edge
  citing the called piece's intent part or carrying an integration test.
- Each change is made at its level of abstraction. Before making it, step back: when it is one case of a more general
  rule, change that rule instead; when it reaches further than its evidence, narrow it. The handoff says which way the
  change went, or that it stayed, and why. A general rule outside the change's reach is the next bullet's question.
- An effect outside the process, such as system power, deletion outside the project's own folders, publishing, merging,
  messaging, or a paid or remote call, runs through one adapter that a test can replace, or set to a dry run from
  configuration or the environment.
- The code assumes nothing about the machine it was written on: no absolute path to a user's home, a drive, or a mount
  root, and no tool at a fixed location. It finds a tool on `PATH` or through configuration, and reports a missing one.
- The change does not restructure code it does not need to touch. A structural problem it finds outside its reach is
  a question for the Council, not part of the change.

## Grade

The judge, a cold reader that did not write the change, reads each changed piece against the same list and reports as a
finding each departure in the changed code: the file and the concern. A change at the wrong level of abstraction, one
case of a general rule the code already has or a rule wider than the cases it serves, is a departure. So is an outside
effect no test can replace, and an assumption about one machine; name the line of each. A departure the
change did not cause is reported apart from the change. It edits nothing.
