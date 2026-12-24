<!-- ail 1.0; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# A feature marked deprecated

Read when the caller runs this workflow after `spec-controller` marked a feature deprecated. A deprecation changes no criterion
and keeps the feature's code and tests.

## The loop for a deprecation

1. **Send `code-controller` no Write.** The feature keeps its code and its tests. The change of the spec is conservative (K11), so
   nothing is routed down.
2. **Run `code-controller`.** Run the feature's code criteria and compare each verdict with the one before. After `code-controller`
   returns this run's verdicts and `spec-controller` records them, run `rules.mjs compare <record> --before HEAD` for each of the
   feature's verdict records: `node <this skill's folder>/scripts/rules.mjs compare <record> --before HEAD`
   (`src/verdicts/compare.spec.md`), which prints each criterion's verdict as `unchanged`, `changed` (with `before` and
   `after`), `added`, or `removed`. Report each unchanged verdict beside the verdict before (`implement-workflow.spec.md` E64).
   A verdict in `changed` is a failure: follow [gate](gate.md) (E65). Never edit a test or the code to bring the
   verdict back: return the criterion, its verdict before and after, and the failing lines for the Council, and do not
   report the deprecation as passing.
3. **Carry the verdicts up, review across features, and hand off** as `SKILL.md` says.

## Done when

- **C21.** `code-controller` was sent no Write for the deprecation, and the hand-off gives each criterion's verdict beside the
  verdict it had before; a changed verdict was reported as a failure, with no test or code edited to bring it back.
