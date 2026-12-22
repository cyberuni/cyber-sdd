<!-- ail 1.0; depends: ../SKILL.md#steps, ../SKILL.md#done-when, create.md -->

# A feature marked as going

Read when the controllers' returns show the intent marks a feature as going, naming what replaces it, if anything.

## Before any Write

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Check what exists.** Read `spec-controller`'s return on the Ask with the feature and the replacement, if any, and send no
   Write until the Council has answered every question below. Stop, writing no file, when any of these holds:
   - The feature has no spec folder: tell the Council (`sdd.spec.md` E57).
   - The feature is already deprecated, and the Council named no replacement other than the one recorded: tell the
     Council (E58). When it named a different one, go on (E60).
   - The named replacement has no spec: tell the Council, and ask whether to create the replacement first (follow
     [create](create.md)) or to deprecate without one (E59).

   When the return lists other features that depend on the feature, show the Council which, in the reply, and go on
   (E62); show none when it lists none (E63).

## Mark it

Send `spec-controller`'s Write the feature and its replacement (E61). `spec-controller` marks the feature's project spec deprecated in its
front matter (`deprecated: true`, and `replaced-by: <feature>` when one was named), and changes no criterion. Then run
the workflows as `SKILL.md`'s steps 6 and 7 say: `implement-workflow` keeps the feature's verdicts and sends `code-controller` no Write. The
reply names the feature, its replacement, the features that depend on it, and each criterion's verdict beside the one
before, as the workflow returned them.

## Done when

- **C16.** After the run, the feature's project spec front matter has `deprecated: true` and, when one was named,
  `replaced-by` naming the replacement, and no criterion of the feature changed its ID or its verdict.
- **C17.** When the replacement does not exist, the reply asked whether to create it first or to deprecate without
  it, and the run wrote no file.
- **C18.** When other features depend on the feature, the reply shows which, and the deprecation was carried out.
- **C19.** When the feature was already deprecated and the Council named no other replacement, the reply says so and
  no file changed.
- **C20.** When the named feature has no spec folder, the reply tells the Council, and no file changed.
- **C21.** `code-controller` was sent no Write for the deprecation, and the reply gives each criterion's verdict beside the
  verdict it had before.
