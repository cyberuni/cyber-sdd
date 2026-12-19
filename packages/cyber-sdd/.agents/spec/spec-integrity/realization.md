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
- The same resolver serves the commands and the check, so an item the check accepts is one a command accepts (R341).
- Every edit is computed in memory and the whole result is checked before any file is written, so a failure found before writing begins leaves every file as it was (R320, R325, R360).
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
- spec-integrity#R325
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
- spec-integrity#R344
- spec-integrity#R345
- spec-integrity#R346
- spec-integrity#R347
- spec-integrity#R348
- spec-integrity#R349
- spec-integrity#R350
- spec-integrity#R351
- spec-integrity#R352
- spec-integrity#R353
- spec-integrity#R354
- spec-integrity#R355
- spec-integrity#R356
- spec-integrity#R357
- spec-integrity#R358
- spec-integrity#R359
- spec-integrity#R360
- spec-integrity#R361
- spec-integrity#R362
- spec-integrity#R363
- spec-integrity#R364
- spec-integrity#R365
- spec-integrity#R366
- spec-integrity#R367
- spec-integrity#R368
- spec-integrity#R369
- spec-integrity#R370
- spec-integrity#R371
- spec-integrity#R372
- spec-integrity#R373
- spec-integrity#R374
- spec-integrity#R375
- spec-integrity#R376
- spec-integrity#R377
- spec-integrity#R378
- spec-integrity#R379
- spec-integrity#R380
- spec-integrity#R381
- spec-integrity#R382
- spec-integrity#R383
