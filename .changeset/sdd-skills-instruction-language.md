---
"cyber-sdd-2": patch
---

Opt every skill in to the agent instruction language: each section that another file reads has an id, and each file
declares what it depends on, so an edit marks as stale the eval cases that read it. In `implement-workflow`, the table
of files per change is a `Route` section of its own, and what goes back to the caller has its own heading.
