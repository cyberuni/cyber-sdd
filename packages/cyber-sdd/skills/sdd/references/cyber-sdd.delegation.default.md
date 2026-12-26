---
description: Which steps of the SDD skills run on a subagent and on which model; shared by every skill of the plugin, changed through config-sdd.
tags: [sdd, delegation]
---

# Delegation

| Work | Runs on |
| --- | --- |
| Talking with the Council, and assigning approved, decided, and accepted states | this session |
| Calling a controller (`spec-controller` or `code-controller`) | a subagent where the harness can spawn one, briefed with the call's intent and references, and told to load the controller with the call's text as the skill's args; this session otherwise |
| Writing a spec's middle (use cases, extensions) and criteria, building, and inducing | a subagent on a mid-tier model, such as Sonnet |
| Judging an eval | a subagent with no context from this session, on the session's own model |

A controller's reply returns to the workflow as data and never ends the workflow's run, whichever way the controller was called.

Keep a step in this session instead when briefing it would take longer than doing it, such as a one-line fix.
