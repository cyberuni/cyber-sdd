---
"cyber-sdd-2": patch
---

The `code` skill's Derive tests step gives a criterion with no edge yet a test named by its ID, and pins an input shape the spec leaves open in the test instead of returning the criterion; only a criterion that states no checkable outcome goes back.
