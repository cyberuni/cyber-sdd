<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#done-when, reconcile.md, ready.md -->

# Write with a deprecation or a deletion

<!-- ail id: deprecate-delete; depends: reconcile.md -->

1. **A deprecation** (`spec-controller.spec.md` E34 to E37). Run `node <this skill's folder>/scripts/rules.mjs deprecate <project spec folder>
   [--replaced-by <feature>]`, with the replacement only when the call named one (`src/spec/deprecate.spec.md`). It sets
   `deprecated: true` in the front matter of the feature's project spec, and `replaced-by: <feature>` for the named replacement; it marks
   no code spec and changes no criterion. When the feature is already marked and the replacement differs, it changes
   `replaced-by` and prints the previous one: give the change in your reply, from the previous replacement to the new one. Write nothing for it in `changes.md`, which holds entries for statements only. When it is already marked and the call names the same replacement or none, it changes nothing: say that
   the feature is already deprecated and nothing changed. Return the result it printed.
2. **A deletion** (`spec-controller.spec.md` E38 to E40). Remove the feature's spec folder with `remove-spec`. Revise each unsettled statement of another feature that
   refers to the deleted feature, as [Reconcile](reconcile.md) does, and record each revision. Change no settled statement: return
   each one that refers to the deleted feature as a conflict.

## Done when

- **C15.** On Write with a deprecation, the feature's project spec front matter carries `deprecated: true` and, when a
  replacement was named, `replaced-by`; no code spec and no criterion changed.
- **C16.** On Write with a deletion, the feature's spec folder is gone, each unsettled statement of another feature that
  referred to it was revised and recorded, and each settled one was returned as a conflict.
