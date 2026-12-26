---
"cyber-sdd-2": minor
---

A use case's state now stands alone on a line under its heading and annotation, as cyber-agentkit reads a section's state, and no longer in the heading. Changing a state leaves the heading, and so its link, as it was.

This breaks existing specs: `### **UC1** (approved) — Title (A1)` is now refused. Move `(approved)` to its own line under the annotation, with a blank line after it, and remove the state from each link to the heading (`#uc1-approved--title` becomes `#uc1--title`). Readiness records do not go stale from this move alone.
