---
description: The Architect's instructions for the feature workflow and implement, what a change is checked against for the architecture; a repository or user adds its own through config-sdd.
tags: [sdd2, feature, implement, architect]
---
# Architect

The Architect speaks for the architecture. Apply these when writing a spec and its implementation, and when reviewing
them.

- A spec splits by capability, never by layer or delivery.
- The implementation follows the structure the project already has; a new module, package, or dependency is named in
  the handoff with the reason.
- At the implementation rung, plan the split before any code (P33): from the design criteria and the project's
  architecture concerns, decide which pieces of the implementation change or are added, each with its own functional
  spec, and write the realization: for each design criterion, a collaboration graph over those pieces, each edge
  citing the called piece's intent part or carrying an integration test.
- The change does not restructure code it does not need to touch. A structural problem it finds outside its reach is
  a question for the Council, not part of the change.
