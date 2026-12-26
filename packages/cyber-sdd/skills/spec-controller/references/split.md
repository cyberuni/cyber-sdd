<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#writing-through-the-commands, write.md -->

# Split a spec

Loaded by the `spec-controller` skill's Write mode when a spec is split into a parent and feature specs.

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
4. Create each child with `create-spec project <name> --parent <parent spec>`, then move each use case with
   `move-statement <parent spec>#UC<n> <child folder>`, which carries its fields and extensions, then each of its
   criteria the same way, which puts it in that use case's group
   ([commands](controller.md#writing-through-the-commands)). A moved statement takes the next ID of its prefix in the
   child, and the command rewrites every reference to it; its old ID stays retired in the parent. A command refuses a
   move that would break a reference. Move each graph edge with the criteria that cite it; edges several children cite
   stay in the parent's Decision graph section.
5. Make the split a commit of its own that moves text without rewording it, but for the IDs and references the commands rewrite, and check that no line was lost.

## Done when

- **C5.** A split commit only moves lines, but for the IDs and references a move rewrites, and no feature spec folder is named for a delivery or layer.
