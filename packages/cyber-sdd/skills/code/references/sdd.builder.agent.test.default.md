---
description: How the SDD Builder writes the evals of a skill in the agent set; its default follows sdd.builder.agent.skill. Changed through config-sdd.
tags: [sdd, builder, agent, test]
---

# Builder: agent tests

A skill's tests are its evals. Write them along with the skill, by the method `sdd.builder.agent.skill` names: by
default, the `skill` skill of `cyber-agentkit` writes the eval cases of the skill as it creates or updates it, so this
reference adds no step of its own. A repository that replaced `sdd.builder.agent.skill` gets the evals its method
writes.

A skill's eval cases live in `skills/<name>/evals/evals.yaml`, one `- id: <id>` per case, because the realization
checker (`src/realization/check.ts`) selects a case by that id.

A repository's own copy of this reference may name another method for the evals, such as a different eval tool.
