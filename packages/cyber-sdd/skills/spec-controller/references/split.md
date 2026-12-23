<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#writing-through-the-commands, write.md -->

# Split a spec

Loaded by the `spec-controller` skill's Write mode when a spec is split into a parent and child specs.

Decide the line once the use cases are settled, and move the text once every section is agreed, so a revision never
straddles files.

1. Table the tasks, the sections each needs, and its share of the spec. Split only when most shares are under half.
2. Give the parent an outcome and criteria of its own: what it does for every child, such as routing a request to
   the child that serves it, or resolving what every child runs against. Its outcome is not the sum of the
   children's, so C1 holds for it as for any spec. Put in the parent what every task needs: the What, Key terms, Goals,
   Non-goals, Actors, the criteria groups that span children (such as `Adapters` or the output contract), the open
   questions they share, References, and, under Use cases, a table linking each child with its outcome and its use
   cases.
3. Give each child its use cases, the criteria groups bound to them, its open questions, a title naming its own
   outcome, and a line linking the parent's terms. A child is never read without its parent.
4. Keep every ID: a statement keeps its ID when it moves to a child, and a retired one stays retired. Move each graph
   edge with the criteria that cite it; edges several children cite stay in the parent's Decision graph section.
   Move each statement with `move-statement`, and create each child with `create-spec`
   ([commands](controller.md#writing-through-the-commands)); a command refuses a move that would break a reference.
5. Make the split a commit of its own that moves text without rewording it, and check that no line was lost.

## Done when

- **C5.** A split commit only moves lines, and no child spec folder is named for a delivery or layer.
