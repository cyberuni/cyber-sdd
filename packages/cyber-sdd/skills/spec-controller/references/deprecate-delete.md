<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#done-when, reconcile.md, ready.md -->

# Write with a deprecation or a deletion

<!-- ail id: deprecate-delete; depends: reconcile.md -->

1. **A deprecation** (`spec-controller.spec.md` E34 to E37). Run `node <this skill's folder>/scripts/rules.mjs deprecate <project spec folder>
   [--replaced-by <feature>]`, with the replacement only when the call named one (`src/spec/deprecate.spec.md`). It sets
   `deprecated: true` in the front matter of the feature's project spec, and `replaced-by: <feature>` for the named replacement; it marks
   no code spec and changes no criterion. When the feature is already marked and the replacement differs, it changes
   `replaced-by` and prints the previous one: give the change in your reply, from the previous replacement to the new one. Write nothing for it in `changes.md`, which holds entries for statements only. When it is already marked and the call names the same replacement or none, it changes nothing: say that
   the feature is already deprecated and nothing changed. Return the result it printed.
2. **A deletion** (`spec-controller.spec.md` E38 to E40). Revise each unsettled statement of another feature that
   refers to the deleted feature, as [Reconcile](reconcile.md) does, and record each revision. Change no settled statement: return
   each one that refers to the deleted feature as a conflict. Remove the feature's spec folder with `remove-spec`. When it only
   marked the spec, run it again at once: the second run removes the folder and drops each `ail.implements.<key>` or `ail.imports.<key>`
   entry that named it, in a code spec too. Dropping an entry is the command's write, so do not wait for `code-controller` to drop
   it. When that run refuses because a statement or an item still cites the spec, leave it marked, return each citer it names, and say that the removal is to be
   finished, by this Write sent again, once they are gone.

## Done when

- **C15.** On Write with a deprecation, the feature's project spec front matter carries `deprecated: true` and, when a
  replacement was named, `replaced-by`; no code spec and no criterion changed.
- **C16.** On Write with a deletion, the feature's spec folder is gone, each unsettled statement of another feature that
  referred to it was revised and recorded, and each settled one was returned as a conflict.
- **C38.** On Write with a deletion of a spec that a file `spec-controller` does not write still cites, the spec was left
  marked to be removed, nothing it holds was removed, no citer was changed, and the reply returned each citer and said the
  removal is to be finished once they are gone.
