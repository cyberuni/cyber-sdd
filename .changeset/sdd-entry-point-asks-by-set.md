---
"cyber-sdd-2": patch
---

The `sdd` skill sends spec-only work (writing or reviewing a design spec, answering its questions) to `spec` alone and no longer asks `code` (E134, Q264 O451). Step 1 names only the two stops that come before the Ask (E124, E125), and step 2 always sends `Ask:` and also sends a direct edit as a Reconcile. A direct edit of the code is gated with a `Gate:` call to `code` (E141, E144). Its eval stubs reply to `Ready:`, carry the files they claim, and its fixtures follow the house spec layout.
