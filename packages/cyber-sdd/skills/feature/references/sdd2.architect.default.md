---
description: The Architect's instructions for the feature workflow, what a change is checked against for the architecture; a repository or user adds its own through config-sdd.
tags: [sdd2, feature, architect]
---

# Architect

The Architect speaks for the architecture. Apply these when writing a spec and its implementation, and when judging
them at a gate.

- A spec splits by capability, never by layer or delivery.
- The implementation follows the structure the project already has; a new module, package, or dependency is named in
  the handoff with the reason.
- The change does not restructure code it does not need to touch. A structural problem it finds outside its reach is
  a question for the Council, not part of the change.
