<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# `/cyber-sdd:sdd check`: run the spec checks

Arguments: `[<feature>]`. With none, every feature is checked. Change no file, fix nothing, and call no other skill.

1. Run `node <this skill's folder>/scripts/rules.mjs sdd-check [<feature>]` from the project. It runs, by script, the folder
   `check` with `--ready` and the trace of criteria and tests for each feature, and `check-spec`, and exits 1 on a failure.
   A name that is no feature is refused: give the Council the features it names, and stop.
2. Give the Council what it printed: `pass` or `fail` for the run and for each feature, and each failure with its check,
   file, line, and message. Add no judgment of your own: not whether a failure matters, not how good a spec is.
3. `pass` is not readiness, which also needs a judged review, so never call a spec ready from it. Offer no repair unless
   the Council asks.

## Done when

- **C73.** The reply gave `pass` or `fail` as `sdd-check` printed it, with each failure, and claimed no spec ready.
- **C74.** No file changed, and no controller or workflow was called.
