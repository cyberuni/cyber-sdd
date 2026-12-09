---
"cyber-sdd-2": minor
---

Spec work through `/sdd:sdd` is gated within the spec set first: once a new feature's spec passes its gate, the workflows that read the spec, such as `implement`, pick it up; a spec that fails its gate runs no workflow, and its findings go to the Council.
