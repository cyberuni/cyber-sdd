# `develop implement`: implement criteria, start a feature from its code, or fix a failing check

Arguments: `[<criteria to implement> | <a feature to start from its code> | <a failing check>]`. The Council may ask in
words, such as "implement R3 of the archive spec", without the verb.

`implement` is not user-invocable. This verb is how the Council reaches it, and it calls `implement` by name
(`develop.spec.md` E118 to E120). It runs these steps of [the loop](../SKILL.md#the-loop), not Explore.

## Before the loop

1. **Take the request.** With nothing named, ask the Council which, and stop. Load `sdd2.controllers` for the skills
   that are `spec` and `implement`.
2. **Find the feature.** Take the feature as [update](update.md) step 2 does, and stop when it has neither a spec folder
   nor an implementation.

## The loop for `implement`

1. **Implement criteria.** For criteria to implement, a design criterion the Council names included, call `implement`'s
   Write with the references, then Reconcile on the code it changed, then **Run `implement`** and **Carry the verdicts
   up** as `SKILL.md` says, over the touched design criteria. Send the statements Reconcile induced to `spec` for
   placement (`develop.spec.md` E118).
2. **Start from code.** For a feature that starts from existing code, call `implement`'s Reconcile only. Put the purpose
   and goals it induced to the Council for approval before the spec gate (E16, E119).
3. **Fix a failing check.** For a failure found after the workflow handed off, call `implement`'s Write of the fix, then
   Reconcile, send the statements it induces up through `spec`, then run the gate as step 1 does (E120).
4. **Review across features and hand off** run as `SKILL.md` says. The hand-off names what changed, each verdict, and
   each purpose or goal induced from code and awaiting the Council.

## Done when

- **C53.** Criteria to implement ran `implement`'s Write, then Reconcile, then the gate, none skipped after Write, and
  each statement Reconcile induced went to `spec`, with none written by the workflow.
- **C54.** A feature started from existing code ran `implement`'s Reconcile only, and its induced purpose and goals went
  to the Council before the spec gate.
- **C55.** A failing check was fixed through `implement`'s Write, Reconcile, and gate, and the fix's statements went up
  through `spec`.
