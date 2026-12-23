---
"cyber-sdd-2": patch
---

Deleting a feature now finishes when its spec was only marked to be removed. `spec-controller` runs `remove-spec` again after a mark, and when the feature's code specs still cite the spec it returns them; `implement-workflow` sends the spec back once the code is gone. `remove-spec` says in `next` what finishes a marked removal, and `leftovers` no longer reports the retired IDs in `registry.json`, which kept it from ever reporting clean.
