# `develop deprecate`: mark a feature as going

Arguments: `<feature> [replaced by <feature>]`.

## Before the loop

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Check what exists.** Send the feature and the replacement, if any, to `spec`'s Ask, and send no Write until the
   Council has answered every question below. Stop, writing no file, when any of these holds:
   - The feature has no spec folder: tell the Council.
   - The feature is already deprecated, and the Council named no replacement other than the one recorded: tell the
     Council. When it named a different one, go on.
   - The named replacement has no spec: tell the Council, and ask whether to create the replacement first (run
     `create`) or to deprecate without one.

   When the return lists other features that depend on the feature, show the Council which, in the reply, and go on.

## The loop for `deprecate`

1. **Explore.** Send `spec`'s Write the feature and its replacement. `spec` marks the feature's design spec deprecated in
   its front matter (`deprecated: true`, and `replaced-by: <feature>` when one was named), and changes no criterion. Send `implement` no Write: the feature keeps its code
   and its tests.
2. **Reconcile** runs on `spec` only. The change is conservative (K11), so `implement` is asked for the design
   criteria's verdicts again and answers from the existing verdicts, and nothing is routed down.
3. **Run `implement`.** Run the feature's functional criteria and compare each verdict with the one before: for each
   of the feature's verdict records, run `node <this skill's folder>/scripts/rules.mjs compare <record> --before HEAD`
   (`src/verdicts/compare.spec.md`), which prints each criterion's verdict as `unchanged`, `changed` (with `before`
   and `after`), `added`, or `removed`. Report each unchanged verdict beside the verdict before. A verdict in
   `changed` is a failure: follow [create](create.md#when-a-gate-fails). A deprecation changes no criterion and
   keeps the feature's code and tests, so never edit a test or the code to bring the verdict back: report the
   criterion, its verdict before and after, and the failing lines to the Council, and do not report the deprecation
   as passing (C16).
4. **Carry the verdicts up, review across features, and hand off** run as `SKILL.md` says, the gate by
   `scripts/rules.mjs` and each design criterion's verdict, as `implement` returned it, sent to `spec` as a Write. The hand-off names the
   feature, its replacement, and the features that depend on it.

## Done when

- **C16.** After the run, the feature's design spec front matter has `deprecated: true` and, when one was named,
  `replaced-by` naming the replacement,
  and no criterion of the feature changed its ID or its verdict.
- **C17.** When the replacement does not exist, the reply asked whether to create it first or to deprecate without
  it, and the run wrote no file.
- **C18.** When other features depend on the feature, the reply shows which, and the deprecation was carried out.
- **C19.** When the feature was already deprecated and the Council named no other replacement, the reply says so and
  no file changed.
- **C20.** When the named feature has no spec folder, the reply tells the Council, and no file changed.
- **C21.** `implement` was sent no Write for the deprecation, and the reply gives each criterion's verdict beside the
  verdict it had before.
