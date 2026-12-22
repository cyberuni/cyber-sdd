<!-- ail 1.0; depends: ref:sdd.builder.code, ref:sdd.builder.code.test, ref:sdd.builder.agent.skill, ref:sdd.builder.agent.test -->

# The builder reference of a piece

Read when a part builds or grades a piece. The piece's set and variant name its reference, `sdd.builder.<set>[.<variant>]`.
Load it with the `reference` skill of `cyber-agentkit`, or, when that cannot run, read its bundled default:

| The piece | Reference | Bundled default |
| --- | --- | --- |
| code (set `code`) | `sdd.builder.code` | `references/sdd.builder.code.default.md` |
| the code's tests (set `code`, variant `test`) | `sdd.builder.code.test` | `references/sdd.builder.code.test.default.md` |
| an agent skill, a `SKILL.md` and its folder (set `agent`, variant `skill`) | `sdd.builder.agent.skill` | `references/sdd.builder.agent.skill.default.md` |
| a skill's evals (set `agent`, variant `test`) | `sdd.builder.agent.test` | `references/sdd.builder.agent.test.default.md` |

A stack, such as a language or a framework, is no set: read it from the repository.
