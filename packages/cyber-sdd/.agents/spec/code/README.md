# Code

A feature's implementation does what its spec states. (assumed)

> Placeholder. Its own skill, `code-controller`, called by name by the `sdd` entry point and the [implement](../implement/README.md) workflow for the implementation (not user-invocable, R216). Owns the
> implementation gate. Absorbs the earlier `induce` placeholder (alias: backfill). Hands behavior changes to
> [spec](../spec/README.md).

The controller holds two sets, `{code}` and `{agent}`, which `implement-workflow` owns (parent R240, R241). Its Builder builds
each piece by the reference its set and variant name, `sdd.builder.<set>[.<variant>]`: `sdd.builder.code` and
`sdd.builder.code.test` for code and its tests, `sdd.builder.agent.skill` and `sdd.builder.agent.test` for a skill and
its evals (parent R239). How checks run and which tests a criterion selects are runner adapters in code, which no
reference changes (parent R224). (induced, from parent R224, R239 to R241)

## Use cases

Drafted ahead of the rest of this spec, from the Council in the session of 2026-11-29:

- (retired, R216, Q185 O229, moved to [implement](../implement/README.md) UC10, since moved on to the parent, [SDD](../README.md), Q226 O346; was: (directed) the Council starts a new
  feature from the implementation. The purpose and goals are induced from it and go to the Council for approval before
  the spec gate; the Council's review of the result covers them too): Its use case is not reused here.
- (retired, R216, Q185 O229, moved to [implement](../implement/README.md) UC11; was: (directed) a failure is found after
  the workflow handed off, such as a failing CI check. It is triaged and fixed through SDD, not outside it: the fix is
  induced into statements and sent up through the spec, so the change is complete again): Its use case is not reused
  here.
