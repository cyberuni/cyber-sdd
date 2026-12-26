---
metadata:
  ail: "1.0"
  ail.implements.archive: ../../.agents/spec/archive/README.md
  ail.imports.archive-code: ./archive.js
---

# archive

Moves each merged branch under `archive/`. Its criteria are the tests in `test/archive.test.js`.

## Use cases

### **UC1** — Archive a branch list
<!-- ail sdd.from: archive-code; sdd.serves: archive#{R1, R2, R3} -->

(derived)

- **Trigger:** the command passes the branch list to `archive`.
- **Success:** each merged branch is returned under `archive/`.
