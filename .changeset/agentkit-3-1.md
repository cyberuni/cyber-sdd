---
"cyber-sdd-2": patch
"cyber-aced": patch
---

Use cyber-agentkit 3.1.0. A range of ids with a bare number as its end, such as `#{UC1..3}`, still fails the check, and the error now gives the corrected text, `#{UC1..UC3}`.
