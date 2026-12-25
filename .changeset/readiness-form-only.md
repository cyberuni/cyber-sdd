---
"cyber-sdd-2": patch
---

A readiness record now stands when only the form of its project spec changed: front matter, `ail` annotation lines, and blank lines are left out of its hash, and a changed source counts only when it changes the use cases or edges a statement cites (cyber-sdd#376). A record also reads stale when `ready` no longer passes for the sections it covers.

A record written before this release keeps the old rule, and goes stale once at the next change of form. An older version reads a new record as stale.
