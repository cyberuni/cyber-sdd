---
"cyber-sdd-2": patch
---

The `code`, `sdd`, `spec`, and `implement` skills no longer describe tests as a set: each set, code and agent configuration, carries its own tests, built by `sdd.builder.code.test` or `sdd.builder.agent.test`. The default test references now say why a skill-spec test title opens with the spec's name and where a skill's eval cases live.
