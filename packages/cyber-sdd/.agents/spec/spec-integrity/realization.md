<!-- ail 1.0 -->

# Realization: spec-integrity

The realization of the [spec-integrity](README.md) design spec: for each design criterion, a collaboration graph over the
pieces that carry it out, after the use-case realization of the Rational Unified Process (parent#R190). `code-controller`
holds it (parent#R189, parent#R193).

Nothing of this feature is built yet, so every design criterion is listed as untraced (parent#R254) until the build
gives it a collaboration graph.

Design notes, on how the spec's outcomes are carried out, as prose, not statements (cyber-sdd#289 Q274 O473):

- The package's `sdd` command line and the `spec-controller` skill's script both call the same module, which the check reuses, so the two entry points give the same result for the same input (R342).
- The script sits beside `rules.mjs`.
- One shared resolver serves the commands, the check, and the spec's validation (`validate`, V2), so an item one accepts is one each of the others accepts (R341; cyber-sdd#289 Q291). Fan-out for the build: the resolution that `src/spec/resolve.spec.md` specifies, and parent#R295 states, moves onto this shared resolver; the build changes that functional spec, and parent#R295 is left to a directed change.
- Every edit is computed in memory and the whole result is checked before any file is written, so a failure found before writing begins leaves every file as it was (R320). The registry is written in the same step (R391).
- The registry is one JSON file for each project, the folder holding `.agents/spec/` (cyber-sdd#289 Q289 O504, Q290); it sits in that `.agents/spec/` folder. It holds the current statements, the references between them, and the retired IDs, and no other history (G23). It is an interim mechanism until the AIL syntax tree of N18 makes references first-class; then it is removed.
- The check reads the files, resolves them through the shared resolver, and compares the result with the registry to report each difference with the registry's prior value (R388) and, for an invalid reference, what it resolved to before (R363); it writes nothing to the registry (R398).
- There is no sync command (cyber-sdd#289 Q294 O536). Each command that changes the spec set first loads the files and the registry through the same resolver; when they differ, it writes into the registry each statement whose references are all valid and retires the IDs the files no longer hold (R394); a statement that still holds an invalid reference keeps its previous registry value, or stays absent when new, until it is repaired (R395), and a statement gone from the files that anything still cites stays in it, marked to be removed, its ID not retired, until nothing cites it (R405, cyber-sdd#289 Q305 O544), so the registry never holds an invalid reference and a break elsewhere blocks no command, which refuses only as R384 says (cyber-sdd#289 Q303 O539). The first such command in a project creates the registry from the statements whose references are all valid and seeds the retired IDs from the IDs the git history shows removed, as `rules.mjs next-id` reads them now (R396).
- The mark of a statement to be removed is the annotation key `sdd.removing` on the statement's line, not a state (cyber-sdd#289 Q306 O545); the registry carries the same mark for each statement it holds marked (R405, R406). Fan-out for the build: the statement form (`../../../src/spec/statement.spec.md#E19`) takes `sdd.removing` as an allowed key, the check reports each marked statement as a warning (R410), and the readiness check (`src/spec/ready.spec.md`) reports a design spec that holds one not ready (R411).
- The command learns the IDs used before, which it never offers or accepts (R306), from the IDs the registry holds as retired, so it reads no git history on each run.
- The statements are modeled as the datums of [DNA](https://github.com/cyberuni/dna) (cyber-sdd#289 Q149 O370).
- A new reference to a statement marked to be removed is refused in the commands' write step, not in the shared resolver (R412, cyber-sdd#289 Q311 O555): the resolver, and so the check and the spec's validation, still accept a reference that already cites a marked statement, which the check reports as a warning (R341, R410).
- Design specs nest to any depth (R413; cyber-sdd#289 Q313 O562, Q315 O565, Q316 O567). Today's tools support one level below the root, and the build changes each place that assumes it:
  - `src/realization/parse.ts`: the realization key's heading pattern (`HEADING`, line 53) allows no `/`; it takes the `<path>#R<n>` key of a nested design spec (R337, R369).
  - `src/realization/read.ts`: `specDir` and `featureKeys` list only the folders directly under `.agents/spec/`; they walk the tree to any depth and key each design spec by its path.
  - `src/realization/trace.ts`: `checkTrace` (line 76) and its keys follow the same paths.
  - `src/spec/validate.ts`: it knows the kinds `child` and `standalone` only, and V2's family is the root and its direct children; it takes a design spec that is both a child and a parent, V2's ID check runs over each spec file on its own, design or functional, and no longer over a family (R385, R399, cyber-sdd#289 Q334 O604), and V5's rule that rejects a `UC*` cite in a child is applied to a design spec that has children as it is to a parent (R413). A design spec that is both a child and a parent carries a child's parts and the parts only a parent carries, its table of children and its References (R443, cyber-sdd#289 Q333 O599). Fan-out for the build, a skill change and not this spec's: `spec-controller`'s V1 in `SKILL.md`, and `references/split.md`, name the sections of a standalone or parent spec and of a child; they add the case of a spec that is both, as R443 says. Fan-out for the build, a skill and functional spec change and not this spec's (cyber-sdd#289 F206): `spec-controller`'s V2 in `SKILL.md`, and `../../../src/spec/validate.spec.md#E2`, say that no ID labels two items across the parent and its children; they change to say that an ID is unique within one spec file, design or functional, and that the same ID in two spec files is no duplicate (R385, R399, R444, cyber-sdd#289 Q334 O604). Until they do, V2 is no support for the per-file rule.
  - The shared resolver: a `<path>#<ID>` item resolves by its path or its last folder name (R337, R340), `parent` names the nearest design spec above the citing file's own (R386), or the root for a file of the root's folder or outside `.agents/spec/` (R414), and an ID is unique within its spec file (R385, cyber-sdd#289 Q334 O604). A bare ID resolves only in the citing spec file, never in a functional spec's `implements:` files (R437, R339, cyber-sdd#289 Q332 O603, Q335 O608). In a functional spec, a `<key>#<ID>` item resolves through the key its `implements:` record declares (R445), the record is read from the front matter as key to path (R446), and the keys are checked against the project's design spec folder names and `parent` once, when the front matter is read (R447, R448). Fan-out for the build: `../../../src/spec/resolve.spec.md#E2, E3` and `resolve.ts` (its family of a functional spec, read from the `implements:` list) resolve a bare ID in a functional spec also against its `implements:` files today; before the resolver narrows, every existing functional spec's `implements:` list is converted to a record with a key for each path, and each bare ID in it, in its test names among them (R387), that names an implemented file's item, as a design criterion's `R` ID, is rewritten to `<key>#<ID>`, through the command once it exists (cyber-sdd#289 Q336 O610). No design or functional spec states the `implements:` front matter's form today; R446 now does, and the functional spec that reads it, `src/spec/resolve.spec.md`, takes the record form. Fan-out for the build: today a bare ID also resolves to the parent's and the children's items (`src/spec/resolve.spec.md`), and a `parent#<ID>` item in a `sdd.from` or `sdd.serves` list is refused as no kind it knows. spec-integrity's own bare IDs that name a parent item are already rewritten to `parent#<ID>`, as `parent#R282`, `parent#R195`, and `parent#K14` (cyber-sdd#289 F205), which today's `validate` refuses until the resolver takes `parent#` (R386, R414); before the resolver narrows, each such bare ID in the other specs is rewritten to `parent#<ID>` or a relative reference, as `../README.md#R282`, through the command once it exists. The registry covers the project and holds every ID used and retired in each spec file of it (R444), keyed by spec file, so the next ID of a prefix is counted in the file the command names (R303, R365). Fan-out for the build: `../../../src/spec/ids.spec.md#E4` and `rules.mjs next-id --also` count the family's IDs today (V2); they count one spec file's (cyber-sdd#289 Q334 O604). Existing IDs need no change. An item beginning `./` or `../` resolves from the citing file's folder (R435, cyber-sdd#289 Q331). Fan-out for the build: `../../../src/spec/resolve.spec.md#E4` resolves path items from the package root today; it changes to resolve an item beginning `./` or `../` from the citing file's folder. spec-integrity's own path items, in N16 and R362, are already rewritten to resolve from the citing file, as `../../../../../.research/spec-integrity/conclusion.md` (cyber-sdd#289 F204), which today's `validate` reports as no file under the package root until it changes; each other spec's path item written from the package root is rewritten the same way, through the command once it exists.
- Each command that changes the spec set reads the project as a whole through the shared resolver, and the registry update (R394) is computed from that same resolution, so the registry records what was resolved (R434, cyber-sdd#289 Q331). The registry update retires in one pass (R441): only a statement the files hold counts as a citer, by its text or its kept registry value (R405), and the update does not change the files, so one pass over the statements gone from the files gives the same result in any order.
- A move or rename of a spec file or folder (UC30) is computed in memory as every other edit is: the command lists each reference that names the old path, and each reference whose resolution the move would change, such as a `parent#` item in a design spec moved under another parent, or a relative reference (R436), rewrites them all, and checks the result before writing (R415, R320).
- The first real use of the built commands is this spec's own split, as cyber-sdd#289 Q301 O532 settled and cyber-sdd#289 Q314 O563 orders: create a reference-resolution child and an interim-registry child through the command (UC26), move each statement into its child through the command (UC25), which gives it the child's next ID and rewrites every citer to it (R357, cyber-sdd#289 Q340 O615), and check the result valid (UC23). Until then this README stays whole.
- Fan-out for the build, a skill change and not this spec's (cyber-sdd#289 F177): a split made through the commands rewrites references (R357, R415, R436) and adds record paragraphs naming each rewrite (parent#R282), so `spec-controller`'s V11 and step 5 of `references/split.md`, which allow a split commit only to move lines, change to accept the reference rewrites and record paragraphs the commands make in a split.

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
- spec-integrity#R412
- spec-integrity#R413
- spec-integrity#R414
- spec-integrity#R415
- spec-integrity#R416
- spec-integrity#R417
- spec-integrity#R418
- spec-integrity#R434
- spec-integrity#R435
- spec-integrity#R436
- spec-integrity#R437
- spec-integrity#R438
- spec-integrity#R439
- spec-integrity#R440
- spec-integrity#R441
- spec-integrity#R442
- spec-integrity#R443
- spec-integrity#R444
- spec-integrity#R445
- spec-integrity#R446
- spec-integrity#R447
- spec-integrity#R448
- spec-integrity#R449
