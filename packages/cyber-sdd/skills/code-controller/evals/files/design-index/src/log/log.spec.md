---
metadata:
  ail.implements.archive: ../../.agents/spec/archive/README.md
---

# log

Formats one line for each archived name.

## Use cases

### UC1 — Format the archived names

- **Trigger:** `archive` passes the archived names to `log`.
- **Success:** one line per name is returned.
- **serves:** archive#R3
