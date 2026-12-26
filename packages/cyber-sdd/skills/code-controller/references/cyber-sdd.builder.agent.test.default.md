---
description: How the SDD Builder writes the evals of a skill in the agent set; its default follows cyber-sdd.builder.agent.skill. Changed through config-sdd.
tags: [sdd, builder, agent, test]
---

# Builder: agent tests

This reference states one bar twice: how the producer builds forward against it, and how the judge grades backward
against it.

## Build

A skill's tests are its evals. Write them along with the skill, by the method `cyber-sdd.builder.agent.skill` names: by
default, the `skill` skill of `cyber-agentkit` writes the eval cases of the skill as it creates or updates it, so this
reference adds no step of its own. A repository that replaced `cyber-sdd.builder.agent.skill` gets the evals its method
writes.

A skill's eval cases live in `skills/<name>/evals/evals.yaml`, one `- id: <id>` per case, because the realization
checker (`src/realization/check.ts`) selects a case by that id.

A repository's own copy of this reference may name another method for the evals, such as a different eval tool.

## Grade

The judge reads the skill's cases against its criteria: each criterion has a case that would fail without the skill,
each case has an `id` the realization can cite, and a case pins nothing its criterion leaves open. It runs `skill check`
for the eval checks, and edits nothing.
