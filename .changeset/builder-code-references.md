---
"cyber-sdd-2": patch
---

The `code` skill now builds each piece by the Builder reference its set and variant name, and ships defaults for three: `sdd.builder.code` (how the code is written), `sdd.builder.code.test` (how the code's tests are written and titled), and `sdd.builder.agent.test` (a skill's evals, by default written along with the skill by `sdd.builder.agent.skill`). `config-sdd` lists them, so a repository can customize each.
