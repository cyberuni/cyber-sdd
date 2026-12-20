---
implements:
  spec: ./README.md
metadata:
  ail: "1.0"
---

# Realization: spec-integrity

The realization of the [spec-integrity](README.md) design spec: for each design criterion, a collaboration graph over the
pieces that carry it out, after the use-case realization of the Rational Unified Process (../README.md#R190). `code-controller`
holds it (../README.md#{R189, R193}).

Units 1 to 5 of the build order below are built, and each design criterion they carried has its collaboration graph under its `## R<n>`; every other design criterion is listed as untraced (../README.md#R254) until the build gives it a collaboration graph.

Design notes, on how the spec's outcomes are carried out, as prose, not statements (cyber-sdd#289 Q274 O473):

- The package's `sdd` command line and the `spec-controller` skill's script both call the same module, which the check reuses, so the two entry points give the same result for the same input (R342).
- The script sits beside `rules.mjs`.
- One shared resolver serves the commands, the check, and the spec's validation (`validate`, V2), so an item one accepts is one each of the others accepts (R341; cyber-sdd#289 Q291). Fan-out for the build: the resolution that `src/spec/resolve.spec.md` specifies, and ../README.md#R295 states, moves onto this shared resolver; the build changes that functional spec, and ../README.md#R295 follows it, revised for consistency by each spec-integrity Write.
- Every edit is computed in memory and the whole result is checked before any file is written, so a failure found before writing begins leaves every file as it was (R320). The registry is written in the same step (R391).
- The registry is one JSON file for each project, the folder holding `.agents/spec/` (cyber-sdd#289 Q289 O504, Q290); it sits in that `.agents/spec/` folder. It holds the current statements, the references between them, and the retired IDs, and no other history (G23). It is an interim mechanism until the AIL syntax tree of N18 makes references first-class; then it is removed.
- The check reads the files, resolves them through the shared resolver, and compares the result with the registry to report each difference with the registry's prior value (R388) and, for an invalid reference, what it resolved to before (R363); it writes nothing to the registry (R398).
- There is no sync command (cyber-sdd#289 Q294 O536). Each command that changes the spec set first loads the files and the registry through the same resolver; when they differ, it writes into the registry each statement whose references are all valid and retires the IDs the files no longer hold (R394); a statement that still holds an invalid reference keeps its previous registry value, or stays absent when new, until it is repaired (R395), and a statement gone from the files that anything still cites stays in it, marked to be removed, its ID not retired, until nothing cites it (R405, cyber-sdd#289 Q305 O544), so the registry never holds an invalid reference and a break elsewhere blocks no command, which refuses only as R384 says (cyber-sdd#289 Q303 O539). The first such command in a project creates the registry from the statements whose references are all valid and seeds the retired IDs from the IDs the git history shows removed, as `rules.mjs next-id` reads them now (R396).
- The mark of a statement to be removed is the annotation key `sdd.removing` on the statement's line, not a state (cyber-sdd#289 Q306 O545); the registry carries the same mark for each statement it holds marked (R405, R406). Fan-out for the build: the statement form (`../../../src/spec/statement.spec.md#E19`) takes `sdd.removing` as an allowed key, the check reports each marked statement as a warning (R410), and the readiness check (`src/spec/ready.spec.md`) reports a design spec that holds one not ready (R411).
- The command learns the IDs used before, which it never offers or accepts (R306), from the IDs the registry holds as retired, so it reads no git history on each run.
- The statements are modeled as the datums of [DNA](https://github.com/cyberuni/dna) (cyber-sdd#289 Q149 O370).
- A new reference to a statement marked to be removed is refused in the commands' write step, not in the shared resolver (R412, cyber-sdd#289 Q311 O555): the resolver, and so the check and the spec's validation, still accept a reference that already cites a marked statement, which the check reports as a warning (R341, R410).
- Design specs nest to any depth (R413; cyber-sdd#289 Q313 O562, Q315 O565, Q316 O567). Today's tools support one level below the root, and the build changes each place that assumes it:
  - `src/realization/parse.ts`: the realization key's heading pattern (`HEADING`) takes the bare `R<n>` key, read through the realization's `implements:` (R505, R484, R369); a design spec at any depth waits on `read.ts` below.
  - `src/realization/read.ts`: `specDir` and `featureKeys` list only the folders directly under `.agents/spec/`; they walk the tree to any depth and key each design spec by its path.
  - `src/realization/trace.ts`: `checkTrace` (line 76) and its keys follow the same paths.
  - `src/spec/validate.ts`: it knows the kinds `child` and `standalone` only, and V2's family is the root and its direct children; it takes a design spec that is both a child and a parent, V2's ID check runs over each spec file on its own, design or functional, and no longer over a family (R385, R399, cyber-sdd#289 Q334 O604), and V5's rule that rejects a `UC*` cite in a child is applied to a design spec that has children as it is to a parent (R413). A design spec that is both a child and a parent carries a child's parts and the parts only a parent carries, its table of children and its References (R443, cyber-sdd#289 Q333 O599). Fan-out for the build, a skill change and not this spec's: `spec-controller`'s V1 in `SKILL.md`, and `references/split.md`, name the sections of a standalone or parent spec and of a child; they add the case of a spec that is both, as R443 says. Fan-out for the build, a skill and functional spec change and not this spec's (cyber-sdd#289 F206): `spec-controller`'s V2 in `SKILL.md`, and `../../../src/spec/validate.spec.md#E2`, say that no ID labels two items across the parent and its children; they change to say that an ID is unique within one spec file, design or functional, and that the same ID in two spec files is no duplicate (R385, R399, R444, cyber-sdd#289 Q334 O604). Until they do, V2 is no support for the per-file rule.
  - The shared resolver: an item's part before the `#` is a key when it holds no `/`, `.`, or `~`, always one the citing file's `implements:` or `imports:` declares and never a folder, with nothing to fall back on (R445, cyber-sdd#289 Q396 O744); a path beginning `./` or `../` resolves from the citing file's folder (R435), one beginning `~/` from the home folder (R500), and any other path from the skill root, the nearest folder holding a `SKILL.md` found by walking up from the citing file, or from the citing file's folder outside a skill (R499, cyber-sdd#289 Q405 O753); an item beginning `/` resolves nowhere (R500). No key has a built-in meaning: `parent` is read as any other key, one the citing file's records declare (R445, cyber-sdd#289 Q361, Q454 O871), and an ID is unique within its spec file (R385, cyber-sdd#289 Q334 O604). A bare ID resolves only in the citing spec file, never in a functional spec's `implements:` files (R437, R339, cyber-sdd#289 Q332 O603, Q335 O608). In any spec file, and in a realization (R484), a `<key>#<ID>` item resolves through the key its `implements:` or `imports:` record declares (R445); the records are read from the front matter as key to a reference, a path or a URL, each key following the Agent Skills name rule and unique across them and the `sources:` record, and each file declared once (R446, R503, R504, cyber-sdd#289 Q388 O715, Q406 O755, Q399 O738). Fan-out for the build: `../../../src/spec/resolve.spec.md#E2, E3` and `resolve.ts` (its family of a functional spec, read from the `implements:` list) resolve a bare ID in a functional spec also against its `implements:` files today; before the resolver narrows, every existing functional spec's `implements:` list is converted to a record with a key for each path, and each bare ID in it, in its test names among them (R387), that names an implemented file's item, as a design criterion's `R` ID, is rewritten to `<key>#<ID>`, through the command once it exists (cyber-sdd#289 Q336 O610). No design or functional spec states the `implements:` front matter's form today; R446 now does, and the functional spec that reads it, `src/spec/resolve.spec.md`, takes the record form. Fan-out for the build: today a bare ID also resolves to the parent's and the children's items (`src/spec/resolve.spec.md`), and the resolver reads `parent` as a built-in qualifier for the root and any other qualifier as a name or a path from the package root, the fallback cyber-sdd#289 Q396 O744 removes. spec-integrity's own references to an item of the root design spec are written `project-spec#<ID>`, as `project-spec#R282`, through the `imports:` key `project-spec`, the key R498 gives the root in every file (cyber-sdd#304 Q21), and which its front matter declares as `../README.md`, the file on disk, a child design spec's entry for its parent, which it needs only once something cites the parent, sitting in `imports:` and never in `implements:` (R509, cyber-sdd#289 Q418 O782, Q449 O857); the resolver reads keys as R445 says (unit 1, f62370c7), so it resolves these items. Before the resolver narrows, each built-in `parent#<ID>`, `/#<ID>`, folder path, and folder name in the other specs is rewritten in the one write form (R472), a key added to the citing file's `imports:` (R473, R498), a design spec's key derived from the name of its folder, the root's being `project-spec` (R498), through the command once it exists, and the resolver's built-in `parent` and `realization/read.ts`'s `parent` feature key are retired; the root realization's keys are already `## R<n>` (R505). The registry covers the project and holds every ID used and retired in each spec file of it (R444), keyed by spec file, so the next ID of a prefix is counted in the file the command names (R303, R365). Fan-out for the build: `../../../src/spec/ids.spec.md#E4` and `rules.mjs next-id --also` count the family's IDs today (V2); they count one spec file's (cyber-sdd#289 Q334 O604). Existing IDs need no change. Fan-out for the build: `../../../src/spec/resolve.spec.md#E4` resolves path items from the package root today; it changes to resolve them as R435, R499, and R500 say. spec-integrity's own sources in the repository's `.research/`, in N16 and R362, lie outside the project and are written as their URLs (R513, R517, cyber-sdd#289 Q429 O811), which today's `validate` accepts by form; each other spec's path item written from the package root is rewritten to resolve from the citing file, or as a URL when it leaves the project, through the command once it exists.
- Each command that changes the spec set reads the project as a whole through the shared resolver, and the registry update (R394) is computed from that same resolution, so the registry records what was resolved (R434, cyber-sdd#289 Q331). The registry update retires in one pass (R441): only a statement the files hold counts as a citer, by its text or its kept registry value (R405), and the update does not change the files, so one pass over the statements gone from the files gives the same result in any order.
- A move or rename of a spec file or folder (UC30) is computed in memory as every other edit is: the command lists each reference that names the old path, and each reference whose resolution the move would change, such as a relative reference (R436) or a path read from the citing file's folder or the skill root (R499), rewrites them all, and checks the result before writing (R415, R460, R461, R463, R320).
- The first real use of the built commands is this spec's own split, as cyber-sdd#289 Q301 O532 settled and cyber-sdd#289 Q314 O563 orders: create a reference-resolution child and an interim-registry child through the command (UC26), move each statement into its child through the command (UC25), which gives it the child's next ID and rewrites every citer to it (R357, R451..R456, cyber-sdd#289 Q340 O615), and check the result valid (UC23). Until then this README stays whole.
- Fan-out for the build, a skill change and not this spec's (cyber-sdd#289 F177): a split made through the commands rewrites references (R451, R452, R453, R454, R456, R460, R461, R463, R436) and adds record paragraphs naming each rewrite (R455, R464, ../README.md#R282), so `spec-controller`'s V11 and step 5 of `references/split.md`, which allow a split commit only to move lines, change to accept the reference rewrites and record paragraphs the commands make in a split.
- The spec's text names a design spec's file `spec.md` (the Council 2026-12-19: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`."); the files on disk are still `README.md` until the built command moves them (UC30), this spec's own among them.
- A qualifier covers exactly the one ID after it or the braced group after it (R481, cyber-sdd#289 Q372 O682); no bare ID takes a qualifier from an item before it. Fan-out for the build: the shared resolver, and `../../../src/spec/resolve.spec.md#E3`, read `<qualifier>#{<member>, ...}` member by member and treat every bare ID outside a group as local wherever it sits; `../../../src/realization/select.spec.md#E1` reads the Ask's `implement#R1,R2` with a bare `R2` carried to the feature before it, the carry-forward this spec retires for reference lists, so the build moves the Ask to the grouped form, `implement#{R1, R2}`, or records in that functional spec why the Ask keeps its own form. spec-integrity's own lists are written grouped, as `project-spec#{R195, R286}`, which the resolver reads as a group.
- A realization declares the design spec beside it in its `implements:`, under the key R498 gives it (derived from its folder's name, except the root's `project-spec`), with no key name fixed for it, as `spec-integrity: ./spec.md` here, and carries its own `imports:` (R484, cyber-sdd#289 Q402 O747, Q400 O741, cyber-sdd#304 Q1 O3); it imports the root design spec under the root's key, `project-spec` (R498, cyber-sdd#304 Q21), and cites it as `project-spec#R190`. Fan-out for the build: today's realization reader, `declaredSpec` in `src/realization/parse.ts`, which `src/realization/trace.ts` calls, reads only the key `spec` (`implements.spec`), so the repository's trace check fails on any other key; the reader takes the one `implements:` entry a realization declares, whatever its key. Until it does, this file's front matter keeps `implements: spec: ./README.md`, the file on disk, and no `imports:`, since a second `spec` key would be declared twice (R446), and it cites the root by the path `../README.md`; once the reader reads the derived key, the front matter becomes `implements: spec-integrity: ./README.md` and `imports: project-spec: ../README.md`, and each `../README.md#<ID>` cite here becomes `project-spec#<ID>`. The realizations of `sdd`, `implement`, and `session` move their `implements:` key the same way, to `sdd`, `implement`, and `session`; the root realization's current `implements: spec:` key is the interim state, re-keyed to `project-spec` by unit 8's migration. This file opts into `ail` through `metadata.ail`. A realization key and an Untraced line are the bare criterion ID, as `R303` (R505, the agent choice cyber-sdd#289 Q413 O771), naming the item of that design spec; every realization of this package is written in that form, which the trace check reads, and the form `<feature>#R<n>` is no longer read (Council 2026-12-20); a realization section is the whole of a criterion's part of the realization, its heading with its edge lines and their annotations (R483), and its realization key is the heading or the Untraced line, and a bare ID in an edge's annotation resolves against the design spec the realization's `implements:` declares, a `<key>#<ID>` there through the realization's own records (R484). `../../../src/realization/select.spec.md#E15` and `parse.ts`'s `HEADING` take the bare `R<n>`, read through the realization's `implements:`, and the realization reader requires its front matter; select's E12 and E14 already hold an edge's annotation under its line and refuse an edge ID that names another criterion than its section, which agrees with R483's rewrite of `R<old>.<m>` to `R<new>.<m>`.
- A verdict row's `Inputs` cell is the hash input list of `../../../src/verdicts/hash.spec.md` (its E8 for an input written `<file>.md#R7`): the commands and the check leave it alone, and a removed, renumbered, or moved statement makes the row stale through that functional spec's staleness check, not invalid (R480, cyber-sdd#289 F243).
- A spec file's `implements:` and `imports:` records sit at the top of its file (R446, cyber-sdd#289 Q388 O715, carrying out the import syntax of cyber-sdd#289 Q363 O680), so a design spec that carries one gains front matter, which opts it in only through `metadata.ail` (../README.md#{R284, R301}). No design spec records which functional specs implement it: that is read from the functional specs' `implements:`, and the registry can derive it (cyber-sdd#289 Q388 O715). Fan-out for the build: today's design specs open with the `<!-- ail 1.0 -->` comment and no front matter; the first command that adds an `imports:` entry to a design spec (R473) writes the front matter with `metadata.ail`, and the resolver reads `<key>#<ID>` in any spec file through both records. Today's functional specs' `implements:` entries that name a file the spec only cites move to `imports:` through the command (R497). The design specs' existing path items that name a functional spec's item, written relative to the citing file or from the package root, stay valid when read (R472) and are rewritten to `<key>#<ID>` only when a command rewrites them.
- The mark of a spec file to be removed (R494, cyber-sdd#289 Q386 O708) is carried as a statement's is (R406), an `sdd.removing` marker, here in the file's front matter, and in the registry; the check reports it as R496 says.
- A range covers IDs of its own spec file at the level of its two ends only (R490, cyber-sdd#289 Q385 O706): the shared resolver, the duplicate check, and the format command compare a range's ends and an ID by their level, so `UC20..UC22` holds no `UC21.<m>`. Fan-out for the build: `../../../src/spec/resolve.spec.md`'s range handling, and the format command's adjacency, take the level rule.
- On the command line, a statement is named by a shell path to its spec file with `#` and its ID, or by a bare ID, and a destination by its shell path (R493, cyber-sdd#289 Q398 O737, F256); the shell expands `~/` and hands the command an absolute path, which it accepts, and a path it is given resolves from the working directory; a bare key means nothing there. The command line resolves the statement through the shared resolver as it resolves a read (R308).
- The bold `- **serves:** parent#R6` bullets of functional specs (../README.md#R286) are not statements and no criterion here covers them (N17), so the check neither resolves nor rewrites them; their `parent#<ID>` names the root's item through today's built-in `parent`, which resolves under R445 only where the functional spec's `implements:` or `imports:` declares the key `parent`. When a later increment covers them, or a migration converts them to annotations, each is written in the form R472 gives, `<key>#<ID>` through the functional spec's `implements:` (cyber-sdd#289 F247).
- The format command (UC33) reads a reference list through the shared resolver, so two items that resolve to the same statement are found whatever their forms (R374), and it writes through the same in-memory step as every other command (R320, R476). A range is written `<first>..<last>` (cyber-sdd#289 Q359). The format command drops, merges, and gathers until nothing changes, so its result is the same however often it runs (R474..R476, cyber-sdd#289 Q371 O674, Q365 O663, F238). Fan-out for the build: the check reports a duplicate as a failure kind of its own (R374, cyber-sdd#289 Q354 O645), and the resolver counts as a duplicate an ID a range of the list covers and two ranges that overlap, wherever they sit in the list, which today it does not (R351, R374).
- `sdd.decided-by` holds a statement's decisions (R501, R502, R508; cyber-sdd#289 Q404 O757, Q407). Fan-out for the build: the statement form (`../../../src/spec/statement.spec.md#E19`, and `KEYS` in `statement.ts`) takes `sdd.decided-by` as an allowed key, written after `sdd.from`; ../README.md#R287 and ../README.md#R295, which listed decision IDs, issue references, and `Council <date>` among `sdd.from`'s origins, already follow, both revised for consistency by this spec's Writes; `spec-controller`'s `references/controller.md` (Record entries, item 5), which places a qualified decision ID in `sdd.from`, changes to place it in `sdd.decided-by`, a skill change and not this spec's; the rule that an induced statement names a source in `sdd.from` (`induced-no-source` in `statement.ts`) counts `sdd.decided-by` too, or an induced statement resting only on a decision fails it; and a migration, through the command once it exists, moves every decision item of every spec's `sdd.from` into `sdd.decided-by`, grouping each source's labels (`cyber-sdd#289 Q153 O379` becoming `cyber-sdd#289 {Q153, O379}`), and adds to each spec file a `sources:` record, as `cyber-sdd: https://github.com/cyberuni/cyber-sdd`. Until it runs, this spec's own annotations keep their decision items in `sdd.from`, which R502 reports once the check lands.
- Migration items besides those above (cyber-sdd#289 F284), each carried out through the command once it exists, as R345 has the specs' writes go: each bare ID in a child design spec that names an item of its parent, which today's resolver resolves against the parent and the children, is rewritten `<key>#<ID>` through an `imports:` entry the child gains, under the key R498 derives from the name of the parent's folder (R437, R473, R498, R509, cyber-sdd#289 Q454 O871); each project-rooted path, `/#<ID>` and the rooted folder path `/<folder>#<ID>` of cyber-sdd#289 Q389 O716, and each path item written from the package root, is rewritten in the one write form (R472), since R500 resolves no path that begins `/` and R435, R499, and R500 read none from the project's folder; each child design spec whose front matter declares its parent in `implements:` moves the entry to `imports:` (R509, R497), as this spec's own did by hand. The root realization, `../realization.md`, already declares `implements: spec: ./README.md` and `metadata.ail` in its front matter (R484), its keys written `## R<n>` (R505).
- The shared resolver reads a URL, an item beginning with a scheme and `://`, in any reference list and in a record entry, and a commit ID in `sdd.from`, a run of hexadecimal digits that is not all digits, as today's `resolve.ts` does (`/^[0-9a-f]{7,40}$/`), before it applies the rules of a path and a key, so a URL's `/`, `.`, and `#` never make it a path (R510, cyber-sdd#289 Q417 O780, F272, Q450 O861); a bare item that follows the key rule is a key naming the whole file its entry names, a key the citing file's `implements:` or `imports:` declares read as a key before the commit form, one only its `sources:` declares not counting, and a commit ID in `sdd.from` never read as an undeclared key (R528, cyber-sdd#289 Q444 O846, Q452 O866, F301); a statement ID, a range, or a wildcard is read before the rule of a path, though it holds a `.` (R499, R530, cyber-sdd#289 F300, F302). Fan-out for the build: `../../../src/spec/resolve.spec.md` and `resolve.ts` take the bare-key form; the walk up to a skill root stops at the project's folder (R499, cyber-sdd#289 F281).
- An entry of `implements:`, `imports:`, or `sources:` is a reference in any form, a path or a URL (R446, cyber-sdd#289 Q432 O816); an entry may name a file outside the project as the URL of that file, an interim form until a lasting one is chosen (R513, cyber-sdd#289 Q419 O786, Q424 O803); naming another project's spec by its package name, and specs shipped in npm packages, are deferred (cyber-sdd#289 Q425) and nothing here builds them. The resolver checks such an entry, and each item through it, by form only, and fetches nothing (R514, N20); it does not report a URL that names a file of the project itself (cyber-sdd#289 Q431). The resolver refuses a path read from the citing file's folder or the skill root that leaves the project's folder, in any reference or record entry (R517). A command that adds a reference through an undeclared key takes the key and the URL from its caller and writes the entry in the same in-memory change, and derives no URL (R519, cyber-sdd#289 Q428 O818); given a URL item with no entry for its file, it adds an entry holding that URL under a key derived from the file's name and writes the item through it (R473, R498, R514, cyber-sdd#289 Q448 O854), except a URL no key form carries, written as given (R529, the agent choice cyber-sdd#289 Q453 O868). A command of its own, apart from the check, fetches each URL entry and reports it verified, broken, or unverified, an unverified entry only a note (R520..R523, cyber-sdd#289 Q427 O819); the check, and so the repository's verify script, stays offline, and the result is not stored.
- `sdd.decided-by` cites a decision recorded in a file as a reference to the file's item, `research#D8` through a `sources:` key or a path followed by `#` (R501, the agent choice cyber-sdd#289 Q433 O821, in place of the `conclusion.md D8` of Q423 O794), read through the shared resolver as any reference is. The three reference lists share one set of rules, a `sdd.decided-by` item counting as one item for each label, its source the qualifier (R518, cyber-sdd#289 Q432 O816): the duplicate check, the update, the format command, a move, and a re-key read a decision list through the same code as `sdd.from`. A statement moved to a spec whose `sources:` lacks a key its `sdd.decided-by` uses gains an entry there as R473 adds one, as any item through a key does (R454, R458, the agent choice cyber-sdd#289 Q436 O827).
- The format command may rewrite a path or a URL that names another file or an item of one into the key alone or `<key>#<ID>`, through a key the citing file declares or one it adds (cyber-sdd#289 Q403 O749, Q439 O835, Q443 O844, Q444 O846); no criterion requires it, and every path and URL form stays valid when read (R472).
- A list identifier (R532, R533, R534; cyber-sdd#304 Q5 O18, Q7 O19, Q8 O22) is one rule the shared resolver reads for every file it resolves an item of. Fan-out for the build, a change of AIL and not this spec's: AIL core takes the leading label of an item of an opted-in file as the entry's ID (https://github.com/cyber-uni/cyber-agentkit/issues/753), the label grammar being a subset of AIL's entry ID (`.research/list-identifiers/conclusion.md`, section 2, item 10), and the repository's research dossier files need `metadata.ail` in their front matter before a spec can cite their items (`.research/spec-integrity/evidence.md`, which R362 cites, has it since cyber-sdd#304 F45).
- Units 1 to 5 as graphed (the Architect's call, 2026-12-20). A criterion is graphed when the check, the shared resolver, or the spec's validation carries every behavior it states, as the pieces under `src/spec/` do; a command clause of such a criterion (R341's commands, R413's, the refusals of R503, R504, R509, R517, and the updates and rewrites of R514 and R518) is carried by unit 6 or 7, which adds its edges under the same `## R<n>`. The registry's update (R394, R395, R396, R405, R441) is graphed through `updatedRegistry` in `project.ts`, the one place that computes it, and unit 6's write step calls it; the criterion's command text adds an edge there. A criterion whose main statement is a command's or the write step's act stays untraced although a unit built a part of it: R303 (`registry.ts` holds the used IDs, the command that offers the next one is unit 7), R391 and R397 (the registry's write and the refusal on a corrupt one, unit 6), R406 (the removal command's mark, unit 7), R434 (the command resolves the whole project, unit 6), R484 (unit 2 reads the `implements:` key; a realization's bare IDs and `<key>#<ID>` items resolving through its own records wait on the realization's migration, unit 8), R505 and R369 (the command that writes a realization key, unit 7), and R512 (the update command, unit 7).
- Build order (the Architect's split, 2026-12-20; a note, not a statement). Each step is one revertable unit that leaves `pnpm verify` green, and each unit's Write gives its criteria their graphs and removes them from `## Untraced`:
  1. The shared resolver (`src/spec/` `reference.ts`, `records.ts`, `labels.ts`, with `resolve.ts` the facade; `statement.ts` reads a braced group as one item): it reads every form of R531, and keeps today's forms (`parent R295`, `R1 to R3`, package-root paths, the family fallback) as a clearly marked legacy read. It is additive: a path beginning `./` or `../` resolves from the citing file's folder (R435) first and only when that finds no file from the package root, as today. The two `../../../src/...` items of this spec resolve under R435 and are no stale paths.
  2. `declaredSpec` and `trace.ts` take the one `implements:` entry whatever its key (R484, R505); no realization is re-keyed yet.
  3. The statement form takes `sdd.decided-by` and `sdd.removing` (R501, R502, R512, R405, R406).
  4. The check over the whole project: the records (R446, R503, R504, R507, R509), an ID unique per file and design specs nested to any depth (R385, R399, R413), self-citation, duplicates, and a cited range (R330, R351, R374).
  5. The registry (R391, R394..R396, R405, R441, R444) and the check's comparison with it (R388, R392, R398, R400), then the removed-ID refusal (R331).
  6. The write step, one in-memory edit set checked whole before any file is written, with the registry (R320, R384, R342, R345, R364), and the existing writers (`migrate`, `repair`, `deprecate`, statement record) routed through it.
  7. The commands, one unit each, in this order: create and read (UC18, UC19), update (UC20), remove (UC21), renumber (UC22), create spec file (UC26), records (UC32), move or rename a file (UC30), move a statement (UC25), format (UC33), remove a spec file (UC27), verify URLs (UC34).
  8. The migration of the existing specs through those commands (R472, R497, R498, R501, R509), then the narrowing: the resolver drops the legacy read and the built-in `parent`, `src/spec/ids.ts` and `rules.mjs next-id` count one file, `declaredSpec`'s callers and every realization move to the derived keys, and `read.ts`'s `parent` feature key is replaced. The narrowing waits on the migration, since about 2100 `parent` items in 439 files resolve only through the built-in today.

## R327

- R327.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E1`.
  <!-- ail id: R327.1; sdd.from: R327, ../../../src/spec/project.ts -->

## R328

- R328.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E2`.
  <!-- ail id: R328.1; sdd.from: R328, ../../../src/spec/project.ts -->
- R328.2 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E37`.
  <!-- ail id: R328.2; sdd.from: R328, ../../../src/spec/validate.ts -->
- R328.3 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E1`.
  <!-- ail id: R328.3; sdd.from: R328, ../../../src/spec/integrity.ts -->

## R329

- R329.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E37`.
  <!-- ail id: R329.1; sdd.from: R329, ../../../src/spec/validate.ts -->
- R329.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E1`.
  <!-- ail id: R329.2; sdd.from: R329, ../../../src/spec/integrity.ts -->
- R329.3 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E22`.
  <!-- ail id: R329.3; sdd.from: R329, ../../../src/spec/resolve.ts -->

## R330

- R330.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E37`.
  <!-- ail id: R330.1; sdd.from: R330, ../../../src/spec/validate.ts -->
- R330.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E2`.
  <!-- ail id: R330.2; sdd.from: R330, ../../../src/spec/integrity.ts -->
- R330.3 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E9`.
  <!-- ail id: R330.3; sdd.from: R330, ../../../src/spec/registry.ts -->

## R331

- R331.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E14`.
  <!-- ail id: R331.1; sdd.from: R331, ../../../src/spec/project.ts -->
- R331.2 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E11`.
  <!-- ail id: R331.2; sdd.from: R331, ../../../src/spec/integrity.ts -->
- R331.3 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E12`.
  <!-- ail id: R331.3; sdd.from: R331, ../../../src/spec/registry.ts -->
- R331.4 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E25`.
  <!-- ail id: R331.4; sdd.from: R331, ../../../src/spec/resolve.ts -->

## R341

- R341.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E9`.
  <!-- ail id: R341.1; sdd.from: R341, ../../../src/spec/project.ts -->
- R341.2 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E34`.
  <!-- ail id: R341.2; sdd.from: R341, ../../../src/spec/validate.ts -->
- R341.3 (induced) `validate.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E9`, `src/spec/resolve.test.ts#E21`.
  <!-- ail id: R341.3; sdd.from: R341, ../../../src/spec/resolve.ts -->

## R355

- R355.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E3`.
  <!-- ail id: R355.1; sdd.from: R355, ../../../src/spec/project.ts -->

## R356

- R356.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E4`.
  <!-- ail id: R356.1; sdd.from: R356, ../../../src/spec/project.ts -->

## R363

- R363.1 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E12`.
  <!-- ail id: R363.1; sdd.from: R363, ../../../src/spec/integrity.ts -->
- R363.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`, `src/spec/registry.test.ts#E12`.
  <!-- ail id: R363.2; sdd.from: R363, ../../../src/spec/registry.ts -->

## R373

- R373.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E2`.
  <!-- ail id: R373.1; sdd.from: R373, ../../../src/spec/project.ts -->
- R373.2 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E9`.
  <!-- ail id: R373.2; sdd.from: R373, ../../../src/spec/integrity.ts -->

## R374

- R374.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E37`.
  <!-- ail id: R374.1; sdd.from: R374, ../../../src/spec/validate.ts -->
- R374.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E3`.
  <!-- ail id: R374.2; sdd.from: R374, ../../../src/spec/integrity.ts -->

## R385

- R385.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E6`, `src/spec/project.test.ts#E8`.
  <!-- ail id: R385.1; sdd.from: R385, ../../../src/spec/project.ts -->
- R385.2 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E5`.
  <!-- ail id: R385.2; sdd.from: R385, ../../../src/spec/integrity.ts -->

## R388

- R388.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E11`.
  <!-- ail id: R388.1; sdd.from: R388, ../../../src/spec/project.ts -->
- R388.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`.
  <!-- ail id: R388.2; sdd.from: R388, ../../../src/spec/registry.ts -->

## R392

- R392.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E10`.
  <!-- ail id: R392.1; sdd.from: R392, ../../../src/spec/project.ts -->

## R394

- R394.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail id: R394.1; sdd.from: R394, ../../../src/spec/project.ts -->
- R394.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E3`, `src/spec/registry.test.ts#E4`, `src/spec/registry.test.ts#E5`.
  <!-- ail id: R394.2; sdd.from: R394, ../../../src/spec/registry.ts -->

## R395

- R395.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail id: R395.1; sdd.from: R395, ../../../src/spec/project.ts -->
- R395.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E4`.
  <!-- ail id: R395.2; sdd.from: R395, ../../../src/spec/registry.ts -->

## R396

- R396.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail id: R396.1; sdd.from: R396, ../../../src/spec/project.ts -->
- R396.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E3`.
  <!-- ail id: R396.2; sdd.from: R396, ../../../src/spec/registry.ts -->

## R398

- R398.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E11`.
  <!-- ail id: R398.1; sdd.from: R398, ../../../src/spec/project.ts -->
- R398.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`.
  <!-- ail id: R398.2; sdd.from: R398, ../../../src/spec/registry.ts -->

## R399

- R399.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E8`.
  <!-- ail id: R399.1; sdd.from: R399, ../../../src/spec/project.ts -->
- R399.2 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E2`.
  <!-- ail id: R399.2; sdd.from: R399, ../../../src/spec/validate.ts -->
- R399.3 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E5`.
  <!-- ail id: R399.3; sdd.from: R399, ../../../src/spec/integrity.ts -->
- R399.4 (induced) `integrity.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E8`.
  <!-- ail id: R399.4; sdd.from: R399, ../../../src/spec/labels.ts -->

## R400

- R400.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E12`.
  <!-- ail id: R400.1; sdd.from: R400, ../../../src/spec/project.ts -->
- R400.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E2`.
  <!-- ail id: R400.2; sdd.from: R400, ../../../src/spec/registry.ts -->

## R405

- R405.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E13`.
  <!-- ail id: R405.1; sdd.from: R405, ../../../src/spec/project.ts -->
- R405.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E6`, `src/spec/registry.test.ts#E7`, `src/spec/registry.test.ts#E8`.
  <!-- ail id: R405.2; sdd.from: R405, ../../../src/spec/registry.ts -->
- R405.3 (induced) `project.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E25`.
  <!-- ail id: R405.3; sdd.from: R405, ../../../src/spec/resolve.ts -->

## R410

- R410.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E1`, `src/spec/project.test.ts#E5`, `src/spec/project.test.ts#E13`.
  <!-- ail id: R410.1; sdd.from: R410, ../../../src/spec/project.ts -->

## R411

- R411.1 (induced) Council -> `ready.ts`: [ready UC1](../../../src/spec/ready.spec.md#uc1--check-whether-a-design-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E10`.
  <!-- ail id: R411.1; sdd.from: R411, ../../../src/spec/ready.ts -->
- R411.2 (induced) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E30`.
  <!-- ail id: R411.2; sdd.from: R411, ../../../src/spec/statement.ts -->

## R413

- R413.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E7`.
  <!-- ail id: R413.1; sdd.from: R413, ../../../src/spec/project.ts -->
- R413.2 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E38`.
  <!-- ail id: R413.2; sdd.from: R413, ../../../src/spec/validate.ts -->

## R435

- R435.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E34`.
  <!-- ail id: R435.1; sdd.from: R435, ../../../src/spec/validate.ts -->
- R435.2 (induced) `validate.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E12`.
  <!-- ail id: R435.2; sdd.from: R435, ../../../src/spec/resolve.ts -->

## R441

- R441.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail id: R441.1; sdd.from: R441, ../../../src/spec/project.ts -->
- R441.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E8`.
  <!-- ail id: R441.2; sdd.from: R441, ../../../src/spec/registry.ts -->

## R444

- R444.1 (induced) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail id: R444.1; sdd.from: R444, ../../../src/spec/project.ts -->
- R444.2 (induced) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E1`, `src/spec/registry.test.ts#E10`.
  <!-- ail id: R444.2; sdd.from: R444, ../../../src/spec/registry.ts -->

## R445

- R445.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E34`.
  <!-- ail id: R445.1; sdd.from: R445, ../../../src/spec/validate.ts -->
- R445.2 (induced) `validate.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E9`, `src/spec/resolve.test.ts#E19`.
  <!-- ail id: R445.2; sdd.from: R445, ../../../src/spec/resolve.ts -->
- R445.3 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E7`.
  <!-- ail id: R445.3; sdd.from: R445, ../../../src/spec/reference.ts -->

## R446

- R446.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E36`.
  <!-- ail id: R446.1; sdd.from: R446, ../../../src/spec/validate.ts -->
- R446.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`, `src/spec/integrity.test.ts#E8`.
  <!-- ail id: R446.2; sdd.from: R446, ../../../src/spec/integrity.ts -->
- R446.3 (induced) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E1`, `src/spec/entries.test.ts#E2`, `src/spec/entries.test.ts#E3`, `src/spec/entries.test.ts#E4`, `src/spec/entries.test.ts#E5`.
  <!-- ail id: R446.3; sdd.from: R446, ../../../src/spec/entries.ts -->

## R481

- R481.1 (induced) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E28`.
  <!-- ail id: R481.1; sdd.from: R481, ../../../src/spec/statement.ts -->
- R481.2 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E10`.
  <!-- ail id: R481.2; sdd.from: R481, ../../../src/spec/resolve.ts -->
- R481.3 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E9`.
  <!-- ail id: R481.3; sdd.from: R481, ../../../src/spec/reference.ts -->

## R490

- R490.1 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E3`.
  <!-- ail id: R490.1; sdd.from: R490, ../../../src/spec/integrity.ts -->
- R490.2 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E17`, `src/spec/resolve.test.ts#E25`.
  <!-- ail id: R490.2; sdd.from: R490, ../../../src/spec/resolve.ts -->
- R490.3 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E3`, `src/spec/reference.test.ts#E10`.
  <!-- ail id: R490.3; sdd.from: R490, ../../../src/spec/reference.ts -->

## R499

- R499.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E13`.
  <!-- ail id: R499.1; sdd.from: R499, ../../../src/spec/resolve.ts -->
- R499.2 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E6`.
  <!-- ail id: R499.2; sdd.from: R499, ../../../src/spec/reference.ts -->

## R500

- R500.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E14`.
  <!-- ail id: R500.1; sdd.from: R500, ../../../src/spec/resolve.ts -->
- R500.2 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E6`.
  <!-- ail id: R500.2; sdd.from: R500, ../../../src/spec/reference.ts -->

## R501

- R501.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E35`.
  <!-- ail id: R501.1; sdd.from: R501, ../../../src/spec/validate.ts -->
- R501.2 (induced) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E19`, `src/spec/statement.test.ts#E29`.
  <!-- ail id: R501.2; sdd.from: R501, ../../../src/spec/statement.ts -->
- R501.3 (induced) `validate.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E19`.
  <!-- ail id: R501.3; sdd.from: R501, ../../../src/spec/resolve.ts -->
- R501.4 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E1`.
  <!-- ail id: R501.4; sdd.from: R501, ../../../src/spec/reference.ts -->

## R502

- R502.1 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E10`.
  <!-- ail id: R502.1; sdd.from: R502, ../../../src/spec/integrity.ts -->
- R502.2 (induced) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E29`.
  <!-- ail id: R502.2; sdd.from: R502, ../../../src/spec/statement.ts -->
- R502.3 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E23`.
  <!-- ail id: R502.3; sdd.from: R502, ../../../src/spec/resolve.ts -->

## R503

- R503.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E36`.
  <!-- ail id: R503.1; sdd.from: R503, ../../../src/spec/validate.ts -->
- R503.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`.
  <!-- ail id: R503.2; sdd.from: R503, ../../../src/spec/integrity.ts -->
- R503.3 (induced) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E3`.
  <!-- ail id: R503.3; sdd.from: R503, ../../../src/spec/entries.ts -->

## R504

- R504.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E36`.
  <!-- ail id: R504.1; sdd.from: R504, ../../../src/spec/validate.ts -->
- R504.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`.
  <!-- ail id: R504.2; sdd.from: R504, ../../../src/spec/integrity.ts -->
- R504.3 (induced) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E3`.
  <!-- ail id: R504.3; sdd.from: R504, ../../../src/spec/entries.ts -->

## R507

- R507.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E36`.
  <!-- ail id: R507.1; sdd.from: R507, ../../../src/spec/validate.ts -->
- R507.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`, `src/spec/integrity.test.ts#E7`.
  <!-- ail id: R507.2; sdd.from: R507, ../../../src/spec/integrity.ts -->
- R507.3 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E24`.
  <!-- ail id: R507.3; sdd.from: R507, ../../../src/spec/resolve.ts -->

## R508

- R508.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E35`.
  <!-- ail id: R508.1; sdd.from: R508, ../../../src/spec/validate.ts -->

## R509

- R509.1 (induced) Council -> `validate.ts`: [validate UC1](../../../src/spec/validate.spec.md#uc1--validate-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/validate.test.ts#E36`.
  <!-- ail id: R509.1; sdd.from: R509, ../../../src/spec/validate.ts -->
- R509.2 (induced) `validate.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E7`.
  <!-- ail id: R509.2; sdd.from: R509, ../../../src/spec/integrity.ts -->

## R510

- R510.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E16`.
  <!-- ail id: R510.1; sdd.from: R510, ../../../src/spec/resolve.ts -->
- R510.2 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E2`, `src/spec/reference.test.ts#E5`.
  <!-- ail id: R510.2; sdd.from: R510, ../../../src/spec/reference.ts -->

## R514

- R514.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E24`.
  <!-- ail id: R514.1; sdd.from: R514, ../../../src/spec/resolve.ts -->

## R517

- R517.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E15`.
  <!-- ail id: R517.1; sdd.from: R517, ../../../src/spec/resolve.ts -->

## R518

- R518.1 (induced) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E4`.
  <!-- ail id: R518.1; sdd.from: R518, ../../../src/spec/integrity.ts -->
- R518.2 (induced) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E29`.
  <!-- ail id: R518.2; sdd.from: R518, ../../../src/spec/statement.ts -->

## R528

- R528.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E11`.
  <!-- ail id: R528.1; sdd.from: R528, ../../../src/spec/resolve.ts -->
- R528.2 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E4`.
  <!-- ail id: R528.2; sdd.from: R528, ../../../src/spec/reference.ts -->

## R530

- R530.1 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E3`.
  <!-- ail id: R530.1; sdd.from: R530, ../../../src/spec/reference.ts -->

## R531

- R531.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E20`.
  <!-- ail id: R531.1; sdd.from: R531, ../../../src/spec/resolve.ts -->
- R531.2 (induced) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E1`, `src/spec/reference.test.ts#E2`, `src/spec/reference.test.ts#E3`, `src/spec/reference.test.ts#E4`, `src/spec/reference.test.ts#E5`, `src/spec/reference.test.ts#E6`, `src/spec/reference.test.ts#E7`, `src/spec/reference.test.ts#E8`.
  <!-- ail id: R531.2; sdd.from: R531, ../../../src/spec/reference.ts -->

## R532

- R532.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`.
  <!-- ail id: R532.1; sdd.from: R532, ../../../src/spec/resolve.ts -->
- R532.2 (induced) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E1`, `src/spec/labels.test.ts#E2`, `src/spec/labels.test.ts#E3`, `src/spec/labels.test.ts#E4`, `src/spec/labels.test.ts#E5`.
  <!-- ail id: R532.2; sdd.from: R532, ../../../src/spec/labels.ts -->

## R533

- R533.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`.
  <!-- ail id: R533.1; sdd.from: R533, ../../../src/spec/resolve.ts -->
- R533.2 (induced) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E6`, `src/spec/labels.test.ts#E7`.
  <!-- ail id: R533.2; sdd.from: R533, ../../../src/spec/labels.ts -->

## R534

- R534.1 (induced) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`.
  <!-- ail id: R534.1; sdd.from: R534, ../../../src/spec/resolve.ts -->
- R534.2 (induced) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E1`.
  <!-- ail id: R534.2; sdd.from: R534, ../../../src/spec/labels.ts -->

## Untraced

- R303
- R304
- R305
- R306
- R307
- R308
- R309
- R310
- R311
- R312
- R313
- R314
- R315
- R316
- R317
- R318
- R319
- R320
- R321
- R322
- R323
- R324
- R326
- R332
- R333
- R334
- R335
- R339
- R342
- R343
- R345
- R348
- R349
- R351
- R353
- R354
- R357
- R359
- R362
- R364
- R365
- R366
- R367
- R369
- R370
- R375
- R376
- R377
- R378
- R379
- R380
- R381
- R383
- R384
- R387
- R391
- R397
- R402
- R403
- R404
- R406
- R407
- R408
- R409
- R412
- R415
- R416
- R417
- R418
- R434
- R436
- R437
- R438
- R440
- R442
- R443
- R450
- R451
- R452
- R453
- R454
- R455
- R456
- R458
- R459
- R460
- R461
- R462
- R463
- R464
- R465
- R466
- R467
- R468
- R469
- R470
- R471
- R472
- R473
- R474
- R475
- R476
- R477
- R478
- R479
- R480
- R482
- R483
- R484
- R485
- R486
- R491
- R492
- R493
- R494
- R495
- R496
- R497
- R498
- R505
- R506
- R512
- R513
- R515
- R519
- R520
- R521
- R522
- R523
- R524
- R525
- R526
- R527
- R529
