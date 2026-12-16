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
- At the implementation rung, plan the split before any code (P33): from the design criteria and the project's
  architecture concerns, decide which pieces of the implementation change or are added, each with its own functional
  spec, and write the realization: for each design criterion, a collaboration graph over those pieces, each edge
  citing the called piece's intent part or carrying an integration test.
- The change does not restructure code it does not need to touch. A structural problem it finds outside its reach is
  a question for the Council, not part of the change.

## Grade

The judge, a cold reader that did not write the change, reads each changed piece against the same list and reports as
a finding each departure in the changed code: the file and the concern. A departure the change did not cause is
reported apart from the change. It edits nothing.
