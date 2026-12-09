# `implement code`: implement criteria, start a feature from its code, or fix a failing check

Arguments: `[<criteria to implement> | <a feature to start from its code> | <a failing check>]`. The Council may ask in
words, such as "implement R3 of the archive spec", without the verb.

`code` is not user-invocable. This verb is how the Council reaches it, and it calls `code` by name
(`implement.spec.md` E118 to E120). It runs these steps of [the loop](../SKILL.md#the-loop), not Explore.

## Before the loop

1. **Take the request.** With nothing named, ask the Council which, call nothing, and stop (`implement.spec.md` E124). Load `sdd.controllers` for the skills
   that are `spec` and `code`.
2. **Find the feature.** Take the feature as [update](update.md) step 2 does, and stop when it has neither a spec folder
   nor an implementation: tell the Council, call nothing, and change nothing (`implement.spec.md` E125).

## The loop for `code`

1. **Implement criteria.** For criteria to implement, a design criterion the Council names included, call `code`'s
   Write with the references, then Reconcile on the code it changed, then **Run `code`** and **Carry the verdicts
   up** as `SKILL.md` says, over the touched design criteria. Send the statements Reconcile induced to `spec` for
   placement (`implement.spec.md` E118).
2. **Start from code.** For a feature that starts from existing code, call `code`'s Reconcile only. Put the purpose
   and goals it induced to the Council for approval before the spec gate (E16, E119).
3. **Fix a failing check.** For a failure found after the workflow handed off, call `code`'s Write of the fix, then
   Reconcile, send the statements it induces up through `spec`, then run the gate as step 1 does (E120).
4. **When the gate fails,** follow the steps of [create](create.md#when-a-gate-fails) as they stand: route the
   failure by its evidence to `spec`, the Council, or `code`; send the Council's `known-issue` mark, with its reason, to
   the controller that owns the verdict record, as that file's step 1 says; count the revisions and stop after two
   (`implement.spec.md` E126 to E128).
5. **Review across features and hand off** run as `SKILL.md` says. The hand-off names what changed, each verdict, and
   each purpose or goal induced from code and awaiting the Council.

## Done when

- **C53.** Criteria to implement ran `code`'s Write, then Reconcile, then the gate, none skipped after Write, and
  each statement Reconcile induced went to `spec`, with none written by the workflow.
- **C54.** A feature started from existing code ran `code`'s Reconcile only, and its induced purpose and goals went
  to the Council before the spec gate.
- **C55.** A failing check was fixed through `code`'s Write, Reconcile, and gate, and the fix's statements went up
  through `spec`.
- **C56.** A request that named nothing, or a feature with neither a spec folder nor an implementation, called neither
  controller, changed no file, and the reply asked or told the Council.
- **C57.** A gate that failed in a `code` run was routed by its evidence to `spec`, the Council, or `code`; a criterion
  was marked `known-issue` only where the Council marked it, by the controller that owns the verdict record; and after
  two revisions left the same failure, the run revised nothing more and sent the Council the failure with the
  failing lines.
