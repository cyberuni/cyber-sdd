---
metadata:
  ail: "1.0"
  ail.implements.archive: ../../.agents/spec/archive/README.md
  ail.imports.log: ./log.js
---

# log

Formats one line for each archived name.

## Use cases

### **UC1** — Format the archived names
<!-- ail sdd.from: log; sdd.serves: archive#R3 -->

(derived)

- **Trigger:** `archive` passes the archived names to `log`.
- **Success:** one line per name is returned.
