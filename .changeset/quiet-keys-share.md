---
"cyber-sdd": patch
---

A statement's `ail` comment is now read and written through `cyber-agentkit`'s instruction-language library. A key that SDD does not use, such as `seal`, `depends`, or another tool's `<id>.<key>`, is no longer refused, and a command that rewrites the comment keeps it. An unknown `sdd.` key and `id` are still refused. Needs `cyber-agentkit` 3.7.0 or later.
