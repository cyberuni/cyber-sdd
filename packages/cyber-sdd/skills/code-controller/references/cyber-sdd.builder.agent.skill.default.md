---
description: How the SDD Builder builds or changes an agent skill, a piece of the agent set; changed through config-sdd.
tags: [sdd, builder, agent, skill]
---

# Builder: agent skill

This reference states one bar twice: how the producer builds forward against it, and how the judge grades backward
against it. A repository's copy replaces both halves together.

## Build

Build or change an agent skill (a `SKILL.md` and its folder) with the `skill` skill of `cyber-agentkit`: its `create`
command for a new skill, and its `update` command for an existing one. Pass the referenced criteria as the change.
Build is done only when `skill check` reports no failure on the skill that the change added, warnings included: fix
each one and run it again. A failure the change's base already has is not the change's to fix: run `skill check` on the
skill as it stands at the base too, and return each such failure apart.

When that skill is installed but makes no change, stop and return that to the caller; never edit the skill by hand.
Only when that skill is not installed, say so, and write the skill by the [Agent Skills](https://agentskills.io)
specification instead.

## Grade

The judge runs `skill check` on the skill and reports each failure and each warning, by check ID, as a finding. When
the change's base holds the skill, it runs the check on the skill as it stands there too, and reports those findings
apart, as the base's. It edits nothing. A check the skill's code spec names as an accepted departure, with its ID and reason, is not a
finding.

