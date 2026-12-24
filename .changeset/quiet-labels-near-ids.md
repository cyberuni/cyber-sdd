---
"cyber-sdd-2": patch
---

`rules.mjs lint` and `check-spec` now name a list item whose label is close to a statement ID and is not one, such as `- E19a (induced, R1) text.` or `- **K1. Aspect.** text.`, in a spec file opted into `ail`. Such a line was passed as valid, so nothing could cite it as a statement and its sources were never checked.
