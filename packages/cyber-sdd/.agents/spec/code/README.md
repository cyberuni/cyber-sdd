---
metadata:
  ail: "1.0"
  ail.imports.project-spec: ../README.md
---

# Code

(assumed) A feature's implementation does what its spec states.
  <!-- ail -->

> Placeholder. Its own skill, `code-controller`, called by name by the `sdd` entry point and the [implement](../implement/README.md) workflow for the implementation (not user-invocable, R216). Owns the
> implementation gate. Absorbs the earlier `induce` placeholder (alias: backfill). Hands behavior changes to
> [spec](../spec/README.md).

(derived) The controller holds two sets, `{code}` and `{agent}`, which `implement-workflow` owns (parent R240, R241). Its Builder builds each piece by the reference its set and variant name, `cyber-sdd.builder.<set>[.<variant>]`: `cyber-sdd.builder.code` and `cyber-sdd.builder.code.test` for code and its tests, `cyber-sdd.builder.agent.skill` and `cyber-sdd.builder.agent.test` for a skill and its evals (parent R239). How checks run and which tests a criterion selects are runner adapters in code, which no reference changes (parent R224).
<!-- ail sdd.from: project-spec#{R224, R239..R241} -->

The terms of [SDD](../README.md) hold here.

## What

None yet.

## Use cases

None yet.

## Criteria

None yet.

## Open questions

None yet.

## References

None yet.
