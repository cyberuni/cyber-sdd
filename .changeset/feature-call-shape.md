---
"cyber-sdd-2": patch
---

`feature` starts each controller call's text with its shape and a colon (`Ask:`, `Write:`, `Reconcile:`), so the call log tells an Ask from a Write. The `update-purpose-shift` and `create-miss-need-intent` stub cases check again that no Write went to `implement` (A21).
