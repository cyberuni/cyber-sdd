<!-- ail 1.0 -->

# Realization: spec-integrity

The realization of the [spec-integrity](README.md) design spec: for each design criterion, a collaboration graph over the
pieces that carry it out, after the use-case realization of the Rational Unified Process (parent R190). `code-controller`
holds it (parent R189, R193).

Nothing of this feature is built yet, so every design criterion is listed as untraced (parent R254) until the build
gives it a collaboration graph.

Design notes, on how the spec's outcomes are carried out, as prose, not statements (cyber-sdd#289 Q274 O473):

- The package's `sdd` command line and the `spec-controller` skill's script both call the same module, which the check reuses, so the two entry points give the same result for the same input (R342).
- The script sits beside `rules.mjs`.
- One shared resolver serves the commands, the check, and the spec's validation (`validate`, V2), so an item one accepts is one each of the others accepts (R341; cyber-sdd#289 Q291). Fan-out for the build: the resolution that `src/spec/resolve.spec.md` specifies, and parent R295 states, moves onto this shared resolver; the build changes that functional spec, and parent R295 is left to a directed change.
- Every edit is computed in memory and the whole result is checked before any file is written, so a failure found before writing begins leaves every file as it was (R320). The registry is written in the same step (R391).
- The registry is one JSON file for each project, the folder holding `.agents/spec/` (cyber-sdd#289 Q289 O504, Q290); it sits in that `.agents/spec/` folder. It holds the current statements, the references between them, and the retired IDs, and no other history (G23). It is an interim mechanism until the AIL syntax tree of N18 makes references first-class; then it is removed.
- The check reads the files, resolves them through the shared resolver, and compares the result with the registry to report each difference with the registry's prior value (R388) and, for an invalid reference, what it resolved to before (R363); it writes nothing to the registry (R398).
- There is no sync command (cyber-sdd#289 Q294 O536). Each command that changes the spec set first loads the files and the registry through the same resolver; when they differ, it writes into the registry each statement whose references are all valid and retires the IDs the files no longer hold (R394); a statement that still holds an invalid reference keeps its previous registry value, or stays absent when new, until it is repaired (R395), and a statement gone from the files that anything still cites stays in it, marked to be removed, its ID not retired, until nothing cites it (R405, cyber-sdd#289 Q305 O544), so the registry never holds an invalid reference and a break elsewhere blocks no command, which refuses only as R384 says (cyber-sdd#289 Q303 O539). The first such command in a project creates the registry from the statements whose references are all valid and seeds the retired IDs from the IDs the git history shows removed, as `rules.mjs next-id` reads them now (R396).
- The mark of a statement to be removed is the annotation key `sdd.removing` on the statement's line, not a state (cyber-sdd#289 Q306 O545); the registry carries the same mark for each statement it holds marked (R405, R406). Fan-out for the build: the statement form (`src/spec/statement.spec.md` E19) takes `sdd.removing` as an allowed key, the check reports each marked statement as a warning (R410), and the readiness check (`src/spec/ready.spec.md`) reports a design spec that holds one not ready (R411).
- The command learns the IDs used before, which it never offers or accepts (R306), from the IDs the registry holds as retired, so it reads no git history on each run.
- The statements are modeled as the datums of [DNA](https://github.com/cyberuni/dna) (cyber-sdd#289 Q149 O370).

## Untraced

- spec-integrity#R303
- spec-integrity#R304
- spec-integrity#R305
- spec-integrity#R306
- spec-integrity#R307
- spec-integrity#R308
- spec-integrity#R309
- spec-integrity#R310
- spec-integrity#R311
- spec-integrity#R312
- spec-integrity#R313
- spec-integrity#R314
- spec-integrity#R315
- spec-integrity#R316
- spec-integrity#R317
- spec-integrity#R318
- spec-integrity#R319
- spec-integrity#R320
- spec-integrity#R321
- spec-integrity#R322
- spec-integrity#R323
- spec-integrity#R324
- spec-integrity#R326
- spec-integrity#R327
- spec-integrity#R328
- spec-integrity#R329
- spec-integrity#R330
- spec-integrity#R331
- spec-integrity#R332
- spec-integrity#R333
- spec-integrity#R334
- spec-integrity#R335
- spec-integrity#R336
- spec-integrity#R337
- spec-integrity#R338
- spec-integrity#R339
- spec-integrity#R340
- spec-integrity#R341
- spec-integrity#R342
- spec-integrity#R343
- spec-integrity#R345
- spec-integrity#R348
- spec-integrity#R349
- spec-integrity#R351
- spec-integrity#R353
- spec-integrity#R354
- spec-integrity#R355
- spec-integrity#R356
- spec-integrity#R357
- spec-integrity#R359
- spec-integrity#R362
- spec-integrity#R363
- spec-integrity#R364
- spec-integrity#R365
- spec-integrity#R366
- spec-integrity#R367
- spec-integrity#R369
- spec-integrity#R370
- spec-integrity#R373
- spec-integrity#R374
- spec-integrity#R375
- spec-integrity#R376
- spec-integrity#R377
- spec-integrity#R378
- spec-integrity#R379
- spec-integrity#R380
- spec-integrity#R381
- spec-integrity#R383
- spec-integrity#R384
- spec-integrity#R385
- spec-integrity#R386
- spec-integrity#R387
- spec-integrity#R388
- spec-integrity#R391
- spec-integrity#R392
- spec-integrity#R394
- spec-integrity#R395
- spec-integrity#R396
- spec-integrity#R397
- spec-integrity#R398
- spec-integrity#R399
- spec-integrity#R400
- spec-integrity#R401
- spec-integrity#R402
- spec-integrity#R403
- spec-integrity#R404
- spec-integrity#R405
- spec-integrity#R406
- spec-integrity#R407
- spec-integrity#R408
- spec-integrity#R409
- spec-integrity#R410
- spec-integrity#R411
