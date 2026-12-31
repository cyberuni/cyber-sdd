---
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ./README.md
  ail.imports.labels: ../../../src/spec/labels.ts
  ail.imports.statement-update: ../../../src/spec/statement-update.ts
---

# Realization: spec-integrity

The realization of the [spec-integrity](README.md) feature spec: for each project criterion, a collaboration graph over the
pieces that carry it out, after the use-case realization of the Rational Unified Process (../README.md#R190). `code-controller`
holds it (../README.md#{R189, R193}).

Units 1 to 7 of the build order below are built, and each project criterion they carried in full has its collaboration graph under its `## R<n>`; every other project criterion is listed as untraced (../README.md#R254) until the build gives it a collaboration graph. What still waits is named in the note on the units as graphed, below: the pieces no unit built.

Design notes, on how the spec's outcomes are carried out, as prose, not statements (cyber-sdd#289 Q274 O473):

- The package's `sdd` command line and the `spec-controller` skill's script both call the same module, which the check reuses, so the two entry points give the same result for the same input (R342).
- The script sits beside `rules.mjs`.
- One shared resolver serves the commands, the check, and the spec's folder check (`check`, V2), so an item one accepts is one each of the others accepts (R341; cyber-sdd#289 Q291). Fan-out for the build: the resolution that `src/spec/resolve.spec.md` specifies, and ../README.md#R295 states, moves onto this shared resolver; the build changes that code spec, and ../README.md#R295 follows it, revised for consistency by each spec-integrity Write.
- Every edit is computed in memory and the whole result is checked before any file is written, so a failure found before writing begins leaves every file as it was (R320). The registry is written in the same step (R391).
- The registry is one JSON file for each project, the folder holding `.agents/spec/` (cyber-sdd#289 Q289 O504, Q290); it sits in that `.agents/spec/` folder. It holds the current statements, the references between them, and the retired IDs, and no other history (G23). It is an interim mechanism until the AIL syntax tree of N18 makes references first-class; then it is removed.
- The check reads the files, resolves them through the shared resolver, and compares the result with the registry to report each difference with the registry's prior value (R388) and, for an invalid reference, what it resolved to before (R363); it writes nothing to the registry (R398).
- There is no sync command (cyber-sdd#289 Q294 O536). Each command that changes the spec set first loads the files and the registry through the same resolver; when they differ, it writes into the registry each statement whose references are all valid and retires the IDs the files no longer hold (R394); a statement that still holds an invalid reference keeps its previous registry value, or stays absent when new, until it is repaired (R395), and a statement gone from the files that anything still cites stays in it, marked to be removed, its ID not retired, until nothing cites it (R405, cyber-sdd#289 Q305 O544), so the registry never holds an invalid reference and a break elsewhere blocks no command, which refuses only as R384 says (cyber-sdd#289 Q303 O539). The first such command in a project creates the registry from the statements whose references are all valid and seeds the retired IDs from the IDs the git history shows removed, as `rules.mjs next-id` reads them now (R396).
- The mark of a statement to be removed is the annotation key `sdd.removing` on the statement's line, not a state (cyber-sdd#289 Q306 O545); the registry carries the same mark for each statement it holds marked (R405, R406). Fan-out for the build: the statement form (`../../../src/spec/statement.spec.md#E19`) takes `sdd.removing` as an allowed key, the check reports each marked statement as a warning (R410), and the readiness check (`src/spec/ready.spec.md`) reports a spec that holds one not ready (R411).
- The command learns the IDs used before, which it never offers or accepts (R306), from the IDs the registry holds as retired, so it reads no git history on each run.
- The statements are modeled as the datums of [DNA](https://github.com/cyberuni/dna) (cyber-sdd#289 Q149 O370).
- A new reference to a statement marked to be removed is refused in the commands' write step, not in the shared resolver (R412, cyber-sdd#289 Q311 O555): the resolver, and so the check and the spec's validation, still accept a reference that already cites a marked statement, which the check reports as a warning (R341, R410).
- Specs nest to any depth (R413; cyber-sdd#289 Q313 O562, Q315 O565, Q316 O567). Today's tools support one level below the root, and the build changes each place that assumes it:
  - `src/realization/parse.ts`: the realization key's heading pattern (`HEADING`) takes the bare `R<n>` key, read through the realization's `implements:` (R505, R484, R369); a spec at any depth waits on `read.ts` below.
  - `src/realization/read.ts`: `specDir` and `featureKeys` list only the folders directly under `.agents/spec/`; they walk the tree to any depth and key each spec by its path.
  - `src/realization/trace.ts`: `checkTrace` (line 76) and its keys follow the same paths.
  - `src/spec/folder-check.ts`: it knows the kinds `child` and `standalone` only, and V2's family is the root and its direct children; it takes a spec that is both a child and a parent, V2's ID check runs over each spec file on its own, project or code, and no longer over a family (R385, R399, cyber-sdd#289 Q334 O604), and V5's rule that rejects a `UC*` cite in a child is applied to a spec that has children as it is to a parent (R413). A spec that is both a child and a parent carries a child's parts and the parts only a parent carries, its table of children and its References (R443, cyber-sdd#289 Q333 O599). Fan-out for the build, a skill change and not this spec's: `spec-controller`'s V1 in `SKILL.md`, and `references/split.md`, name the sections of a standalone or parent spec and of a child; they add the case of a spec that is both, as R443 says. Fan-out for the build, a skill and code spec change and not this spec's (cyber-sdd#289 F206): `spec-controller`'s V2 in `SKILL.md`, and `../../../src/spec/folder-check.spec.md#E2`, say that no ID labels two items across the parent and its children; they change to say that an ID is unique within one spec file, project or code, and that the same ID in two spec files is no duplicate (R385, R399, R444, cyber-sdd#289 Q334 O604). Until they do, V2 is no support for the per-file rule.
  - The shared resolver: an item's part before the `#` is a key when it holds no `/`, `.`, or `~`, always one the citing file's `implements:` or `imports:` declares and never a folder, with nothing to fall back on (R445, cyber-sdd#289 Q396 O744); a path beginning `./` or `../` resolves from the citing file's folder (R435), one beginning `~/` from the home folder (R500), and any other path from the skill root, the nearest folder holding a `SKILL.md` found by walking up from the citing file, or from the citing file's folder outside a skill (R499, cyber-sdd#289 Q405 O753); an item beginning `/` resolves nowhere (R500). No key has a built-in meaning: `parent` is read as any other key, one the citing file's records declare (R445, cyber-sdd#289 Q361, Q454 O871), and an ID is unique within its spec file (R385, cyber-sdd#289 Q334 O604). A bare ID resolves only in the citing spec file, never in a code spec's `implements:` files (R437, R339, cyber-sdd#289 Q332 O603, Q335 O608). In any spec file, and in a realization (R484), a `<key>#<ID>` item resolves through the key its `implements:` or `imports:` record declares (R445); the records are read from the front matter as key to a reference, a path or a URL, each key following the Agent Skills name rule and unique across them, and each file declared once (R446, R503, R504, cyber-sdd#289 Q388 O715, Q406 O755, Q399 O738). Fan-out for the build: `../../../src/spec/resolve.spec.md#E2, E3` and `resolve.ts` (its family of a code spec, read from the `implements:` list) resolve a bare ID in a code spec also against its `implements:` files today; before the resolver narrows, every existing code spec's `implements:` list is converted to a record with a key for each path, and each bare ID in it, in its test names among them (R387), that names an implemented file's item, as a project criterion's `R` ID, is rewritten to `<key>#<ID>`, through the command once it exists (cyber-sdd#289 Q336 O610). No project or code spec states the `implements:` front matter's form today; R446 now does, and the code spec that reads it, `src/spec/resolve.spec.md`, takes the record form. Fan-out for the build: today a bare ID also resolves to the parent's and the children's items (`src/spec/resolve.spec.md`), and the resolver reads `parent` as a built-in qualifier for the root and any other qualifier as a name or a path from the package root, the fallback cyber-sdd#289 Q396 O744 removes. spec-integrity's own references to an item of the root project spec are written `project-spec#<ID>`, as `project-spec#R282`, through the `imports:` key `project-spec`, the key R498 gives the root in every file (cyber-sdd#304 Q21), and which its front matter declares as `../README.md`, the file on disk, a feature spec's entry for its parent, which it needs only once something cites the parent, sitting in `imports:` and never in `implements:` (R509, cyber-sdd#289 Q418 O782, Q449 O857); the resolver reads keys as R445 says (unit 1, f62370c7), so it resolves these items. Before the resolver narrows, each built-in `parent#<ID>`, `/#<ID>`, folder path, and folder name in the other specs is rewritten in the one write form (R472), a key added to the citing file's `imports:` (R473, R498), a spec's key derived from the name of its folder, the root's being `project-spec` (R498), through the command once it exists, and the resolver's built-in `parent` and `realization/read.ts`'s `parent` feature key are retired; the root realization's keys are already `## R<n>` (R505). The registry covers the project and holds every ID used and retired in each spec file of it (R444), keyed by spec file, so the next ID of a prefix is counted in the file the command names (R303, R365). Fan-out for the build: `../../../src/spec/ids.spec.md#E4` and `rules.mjs next-id --also` count the family's IDs today (V2); they count one spec file's (cyber-sdd#289 Q334 O604). Existing IDs need no change. Fan-out for the build: `../../../src/spec/resolve.spec.md#E4` resolves path items from the package root today; it changes to resolve them as R435, R499, and R500 say. spec-integrity's own sources in the repository's `.research/`, in N16 and R362, lie outside the project and are written as their URLs (R513, R517, cyber-sdd#289 Q429 O811), which today's `check` accepts by form; each other spec's path item written from the package root is rewritten to resolve from the citing file, or as a URL when it leaves the project, through the command once it exists.
- Each command that changes the spec set reads the project as a whole through the shared resolver, and the registry update (R394) is computed from that same resolution, so the registry records what was resolved (R434, cyber-sdd#289 Q331). The registry update retires in one pass (R441): only a statement the files hold counts as a citer, by its text or its kept registry value (R405), and the update does not change the files, so one pass over the statements gone from the files gives the same result in any order.
- A move or rename of a spec file or folder (UC30) is computed in memory as every other edit is: the command lists each reference that names the old path, and each reference whose resolution the move would change, such as a relative reference (R436) or a path read from the citing file's folder or the skill root (R499), rewrites them all, and checks the result before writing (R415, R460, R461, R463, R320).
- The first real use of the built commands is this spec's own split, as cyber-sdd#289 Q301 O532 settled and cyber-sdd#289 Q314 O563 orders: create a reference-resolution child and an interim-registry child through the command (UC26), move each statement into its child through the command (UC25), which gives it the child's next ID and rewrites every citer to it (R357, R451..R456, cyber-sdd#289 Q340 O615), and check the result valid (UC23). Until then this README stays whole.
- Fan-out for the build, a skill change and not this spec's (cyber-sdd#289 F177): a split made through the commands rewrites references (R451, R452, R453, R454, R456, R460, R461, R463, R436) and adds record paragraphs naming each rewrite (R455, R464, ../README.md#R282), so `spec-controller`'s V11 and step 5 of `references/split.md`, which allow a split commit only to move lines, change to accept the reference rewrites and record paragraphs the commands make in a split.
- The spec's text names a spec's file `spec.md` (the Council 2026-12-19: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`."); the files on disk are still `README.md` until the built command moves them (UC30), this spec's own among them.
- A qualifier covers exactly the one ID after it or the braced group after it (R481, cyber-sdd#289 Q372 O682); no bare ID takes a qualifier from an item before it. Fan-out for the build: the shared resolver, and `../../../src/spec/resolve.spec.md#E3`, read `<qualifier>#{<member>, ...}` member by member and treat every bare ID outside a group as local wherever it sits; `../../../src/realization/select.spec.md#E1` reads the Ask's `implement#R1,R2` with a bare `R2` carried to the feature before it, the carry-forward this spec retires for reference lists, so the build moves the Ask to the grouped form, `implement#{R1, R2}`, or records in that code spec why the Ask keeps its own form. spec-integrity's own lists are written grouped, as `project-spec#{R195, R286}`, which the resolver reads as a group.
- A realization declares the spec beside it in its `implements:`, under the key R498 gives it (derived from its folder's name, except the root's `project-spec`), with no key name fixed for it, as `spec-integrity: ./spec.md` here, and carries its own `imports:` (R484, cyber-sdd#289 Q402 O747, Q400 O741, cyber-sdd#304 Q1 O3); it imports the root project spec under the root's key, `project-spec` (R498, cyber-sdd#304 Q21), and cites it as `project-spec#R190`. Fan-out for the build: today's realization reader, `declaredSpec` in `src/realization/parse.ts`, which `src/realization/trace.ts` calls, reads only the key `spec` (`implements.spec`), so the repository's trace check fails on any other key; the reader takes the one `implements:` entry a realization declares, whatever its key. Until it does, this file's front matter keeps `implements: spec: ./README.md`, the file on disk, and no `imports:`, since a second `spec` key would be declared twice (R446), and it cites the root by the path `../README.md`; once the reader reads the derived key, the front matter becomes `implements: spec-integrity: ./README.md` and `imports: project-spec: ../README.md`, and each `../README.md#<ID>` cite here becomes `project-spec#<ID>`. The realizations of `sdd`, `implement`, and `session` move their `implements:` key the same way, to `sdd`, `implement`, and `session`; the root realization's current `implements: spec:` key is the interim state, re-keyed to `project-spec` by unit 8's migration. This file opts into `ail` through `metadata.ail`. A realization key and an Untraced line are the bare criterion ID, as `R303` (R505, the agent choice cyber-sdd#289 Q413 O771), naming the item of that spec; every realization of this package is written in that form, which the trace check reads, and the form `<feature>#R<n>` is no longer read (Council 2026-12-20); a realization section is the whole of a criterion's part of the realization, its heading with its edge lines and their annotations (R483), and its realization key is the heading or the Untraced line, and a bare ID in an edge's annotation resolves against the spec the realization's `implements:` declares, a `<key>#<ID>` there through the realization's own records (R484). `../../../src/realization/select.spec.md#E15` and `parse.ts`'s `HEADING` take the bare `R<n>`, read through the realization's `implements:`, and the realization reader requires its front matter; select's E12 and E14 already hold an edge's annotation under its line and refuse an edge ID that names another criterion than its section, which agrees with R483's rewrite of `R<old>.<m>` to `R<new>.<m>`.
- A verdict row's `Inputs` cell is the hash input list of `../../../src/verdicts/hash.spec.md` (its E8 for an input written `<file>.md#R7`): the commands and the check leave it alone, and a removed, renumbered, or moved statement makes the row stale through that code spec's staleness check, not invalid (R480, cyber-sdd#289 F243).
- A spec file's `implements:` and `imports:` records sit at the top of its file (R446, cyber-sdd#289 Q388 O715, carrying out the import syntax of cyber-sdd#289 Q363 O680), so a spec that carries one gains front matter, which opts it in only through `metadata.ail` (../README.md#{R284, R301}). No project or feature spec records which code specs implement it: that is read from the code specs' `implements:`, and the registry can derive it (cyber-sdd#289 Q388 O715). Fan-out for the build: today's specs open with the `<!-- ail 1.0 -->` comment and no front matter; the first command that adds an `imports:` entry to a spec (R473) writes the front matter with `metadata.ail`, and the resolver reads `<key>#<ID>` in any spec file through both records. Today's code specs' `implements:` entries that name a file the spec only cites move to `imports:` through the command (R497). The specs' existing path items that name a code spec's item, written relative to the citing file or from the package root, stay valid when read (R472) and are rewritten to `<key>#<ID>` only when a command rewrites them.
- The mark of a spec file to be removed (R494, cyber-sdd#289 Q386 O708) is carried as a statement's is (R406), an `sdd.removing` marker, here in the file's front matter, and in the registry; the check reports it as R496 says.
- A range covers IDs of its own spec file at the level of its two ends only (R490, cyber-sdd#289 Q385 O706): the shared resolver, the duplicate check, and the format command compare a range's ends and an ID by their level, so `UC20..UC22` holds no `UC21.<m>`. Fan-out for the build: `../../../src/spec/resolve.spec.md`'s range handling, and the format command's adjacency, take the level rule.
- On the command line, a statement is named by a shell path to its spec file with `#` and its ID, or by a bare ID, and a destination by its shell path (R493, cyber-sdd#289 Q398 O737, F256); the shell expands `~/` and hands the command an absolute path, which it accepts, and a path it is given resolves from the working directory; a bare key means nothing there. The command line resolves the statement through the shared resolver as it resolves a read (R308).
- The bold `- **serves:** parent#R6` bullets of code specs move into the annotations of their use cases, which are statements (../README.md#{R199, R286}, cyber-sdd#304 Q37 O91), so the check resolves and the commands rewrite their items as any `sdd.serves` item (R549, R548). Fan-out for the build: the label reader declares a code spec's `### **UC<n>**` heading (R546); `update` takes a use case's own address, `<path>#UC<n>`, for `--add-serves` and `--remove-serves`, today the address of its field bullets (R402); the check refuses a leftover bullet or plain heading (R549). The refusal holds unconditionally, with no signal that turns it on (cyber-sdd#304 Q37 O91, judge round 38 F2). `update` takes a use case's address as `<path>#UC<n>` (R548), which names no field and so does not collide with a field bullet's (R402), and writes the annotation line under a heading that has none.
- The format command (UC33) reads a reference list through the shared resolver, so two items that resolve to the same statement are found whatever their forms (R374), and it writes through the same in-memory step as every other command (R320, R476). A range is written `<first>..<last>` (cyber-sdd#289 Q359). The format command drops, merges, and gathers until nothing changes, so its result is the same however often it runs (R474..R476, cyber-sdd#289 Q371 O674, Q365 O663, F238). Fan-out for the build: the check reports a duplicate as a failure kind of its own (R374, cyber-sdd#289 Q354 O645), and the resolver counts as a duplicate an ID a range of the list covers and two ranges that overlap, wherever they sit in the list, which today it does not (R351, R374).
- `sdd.decided-by` holds a statement's decisions (R501, R502, R508; cyber-sdd#289 Q404 O757, Q407). Fan-out for the build: the statement form (`../../../src/spec/statement.spec.md#E19`, and `KEYS` in `statement.ts`) takes `sdd.decided-by` as an allowed key, written after `sdd.from`; ../README.md#R287 and ../README.md#R295, which listed decision IDs, issue references, and `Council <date>` among `sdd.from`'s origins, already follow, both revised for consistency by this spec's Writes; `spec-controller`'s `references/controller.md` (Record entries, item 5), which places a qualified decision ID in `sdd.from`, changes to place it in `sdd.decided-by`, a skill change and not this spec's; the rule that a derived statement names a source in `sdd.from` (`derived-no-source` in `statement.ts`) counts `sdd.decided-by` too, or a derived statement resting only on a decision fails it; and a migration, through the command once it exists, moves every decision item of every spec's `sdd.from` into `sdd.decided-by`, grouping each source's labels (`cyber-sdd#289 Q153 O379` becoming `cyber-sdd#289 {Q153, O379}`), and adds to each spec file an `imports:` entry, as `cyber-sdd: https://github.com/cyberuni/cyber-sdd`. Until it runs, this spec's own annotations keep their decision items in `sdd.from`, which R502 reports once the check lands.
- Migration items besides those above (cyber-sdd#289 F284), each carried out through the command once it exists, as R345 has the specs' writes go: each bare ID in a feature spec that names an item of its parent, which today's resolver resolves against the parent and the children, is rewritten `<key>#<ID>` through an `imports:` entry the child gains, under the key R498 derives from the name of the parent's folder (R437, R473, R498, R509, cyber-sdd#289 Q454 O871); each project-rooted path, `/#<ID>` and the rooted folder path `/<folder>#<ID>` of cyber-sdd#289 Q389 O716, and each path item written from the package root, is rewritten in the one write form (R472), since R500 resolves no path that begins `/` and R435, R499, and R500 read none from the project's folder; each feature spec whose front matter declares its parent in `implements:` moves the entry to `imports:` (R509, R497), as this spec's own did by hand. The root realization, `../realization.md`, already declares `ail.implements.spec: ./README.md` and `ail` under `metadata` in its front matter (R484), its keys written `## R<n>` (R505).
- The shared resolver reads a URL, an item beginning with a scheme and `://`, in any reference list and in a record entry, and a commit ID in `sdd.from`, a run of hexadecimal digits that is not all digits, as today's `resolve.ts` does (`/^[0-9a-f]{7,40}$/`), before it applies the rules of a path and a key, so a URL's `/`, `.`, and `#` never make it a path (R510, cyber-sdd#289 Q417 O780, F272, Q450 O861); a bare item that follows the key rule is a key naming the whole file its entry names, a key the citing file's `implements:` or `imports:` declares read as a key before the commit form, and a commit ID in `sdd.from` never read as an undeclared key (R528, cyber-sdd#289 Q444 O846, Q452 O866, F301); a statement ID, a range, or a wildcard is read before the rule of a path, though it holds a `.` (R499, R530, cyber-sdd#289 F300, F302). Fan-out for the build: `../../../src/spec/resolve.spec.md` and `resolve.ts` take the bare-key form; the walk up to a skill root stops at the project's folder (R499, cyber-sdd#289 F281).
- An entry of `implements:` or `imports:` is a reference in any form, a path or a URL (R446, cyber-sdd#289 Q432 O816); an entry may name a file outside the project as the URL of that file, an interim form until a lasting one is chosen (R513, cyber-sdd#289 Q419 O786, Q424 O803); naming another project's spec by its package name, and specs shipped in npm packages, are deferred (cyber-sdd#289 Q425) and nothing here builds them. The resolver checks such an entry, and each item through it, by form only, and fetches nothing (R514, N20); it does not report a URL that names a file of the project itself (cyber-sdd#289 Q431). The resolver refuses a path read from the citing file's folder or the skill root that leaves the project's folder, in any reference or record entry (R517). A command that adds a reference through an undeclared key takes the key and the URL from its caller and writes the entry in the same in-memory change, and derives no URL (R519, cyber-sdd#289 Q428 O818); given a URL item with no entry for its file, it adds an entry holding that URL under a key derived from the file's name and writes the item through it (R473, R498, R514, cyber-sdd#289 Q448 O854), except a URL no key form carries, written as given (R529, the agent choice cyber-sdd#289 Q453 O868). A command of its own, apart from the check, fetches each URL entry and reports it verified, broken, or unverified, an unverified entry only a note (R520..R523, cyber-sdd#289 Q427 O819); the check, and so the repository's verify script, stays offline, and the result is not stored.
- `sdd.decided-by` cites a decision recorded in a file as a reference to the file's item, `research#D8` through a declared key or a path followed by `#` (R501, the agent choice cyber-sdd#289 Q433 O821, in place of the `conclusion.md D8` of Q423 O794), read through the shared resolver as any reference is. The three reference lists share one set of rules, a `sdd.decided-by` item counting as one item for each label, its source the qualifier (R518, cyber-sdd#289 Q432 O816): the duplicate check, the update, the format command, a move, and a re-key read a decision list through the same code as `sdd.from`. A statement moved to a spec whose records lack a key its `sdd.decided-by` uses gains an entry there as R473 adds one, as any item through a key does (R454, R458, the agent choice cyber-sdd#289 Q436 O827).
- The format command may rewrite a path or a URL that names another file or an item of one into the key alone or `<key>#<ID>`, through a key the citing file declares or one it adds (cyber-sdd#289 Q403 O749, Q439 O835, Q443 O844, Q444 O846); no criterion requires it, and every path and URL form stays valid when read (R472).
- A list identifier (R532, R533, R534; cyber-sdd#304 Q5 O18, Q7 O19, Q8 O22) is one rule the shared resolver reads for every file it resolves an item of. Fan-out for the build, a change of AIL and not this spec's: AIL core takes the leading label of an item of an opted-in file as the entry's ID (https://github.com/cyber-uni/cyber-agentkit/issues/753), the label grammar being a subset of AIL's entry ID (`.research/list-identifiers/conclusion.md`, section 2, item 10), and the repository's research dossier files need `metadata.ail` in their front matter before a spec can cite their items (`.research/spec-integrity/evidence.md`, which R362 cites, has it since cyber-sdd#304 F45).
- The bold label (R546, Council 2026-12-20 CQ4 O68; the Architect's split of 2026-12-20, a note and not a statement). Built: `labels.ts` reads the declaring positions of R546 alone, the readers refuse a bare ID and an annotation `id`, giving the form to write (root R283, R299), and the writers write the bold form. A statement is declared by `labels.ts` alone until cyber-agentkit reads the leading label (https://github.com/cyber-uni/cyber-agentkit/issues/753). R547, which replaced R545 once the build moved it under `### UC27`, is graphed: its edge is `spec-remove.ts` (R547.1).
- Units 1 to 7 as graphed (the Architect's call, 2026-12-20). A criterion is graphed when the pieces built carry every behavior it states: the check, the shared resolver, and the spec's validation (units 1 to 5, `src/spec/`), the write step (unit 6: `write.ts` with `files.ts`, `reading.ts`, and `update.ts`), and the commands (unit 7, one piece each: `create.ts`, `show.ts`, `statement-update.ts`, `statement-remove.ts`, `statement-renumber.ts`, `statement-move.ts`, `spec-create.ts`, `spec-entry.ts`, `spec-move.ts`, `spec-format.ts`, `spec-remove.ts`, `spec-urls.ts`, with `refwrite.ts` and `root.ts` beneath them). Each edge cites the code spec criteria `E<n>` of the piece that carries the criterion, taken from the criteria's own `sdd.from` and `sdd.serves`, and the tests named for them; an edge from a command to `write.ts`, `update.ts`, `reading.ts`, or `files.ts` names the command that reaches it first. The criteria that units 1 to 5 graphed gained the edges of the commands' clauses under the same `## R<n>` (R341, R413, R503, R504, R509, R514, R517, R518, and the registry's update R394, R395, R396, R405, R441, R444, whose edge into the update itself is `update.ts`, since `updatedRegistry` moved there in unit 6). A criterion carried in part stays untraced, with no edge, until the rest is built, since a criterion is graphed or listed and never both. The criteria still untraced, and what each waits on:
  - A skill's rule and no code: R345 and R442 (what `spec-controller` and `code-controller` do through the commands is their `SKILL.md`'s text, a skill change and not this spec's).
- Build order (the Architect's split, 2026-12-20; a note, not a statement). Each step is one revertable unit that leaves `pnpm verify` green, and each unit's Write gives its criteria their graphs and removes them from `## Untraced`:
  1. The shared resolver (`src/spec/` `reference.ts`, `records.ts`, `labels.ts`, with `resolve.ts` the facade; `statement.ts` reads a braced group as one item): it reads every form of R531, and keeps today's forms (`parent R295`, `R1 to R3`, package-root paths, the family fallback) as a clearly marked legacy read. It is additive: a path beginning `./` or `../` resolves from the citing file's folder (R435) first and only when that finds no file from the package root, as today. The two `../../../src/...` items of this spec resolve under R435 and are no stale paths. The legacy read went with unit 8.
  2. `declaredSpec` and `trace.ts` take the one `implements:` entry whatever its key (R484, R505); no realization is re-keyed yet.
  3. The statement form takes `sdd.decided-by` and `sdd.removing` (R501, R502, R512, R405, R406).
  4. The check over the whole project: the records (R446, R503, R504, R507, R509), an ID unique per file and specs nested to any depth (R385, R399, R413), self-citation, duplicates, and a cited range (R330, R351, R374).
  5. The registry (R391, R394..R396, R405, R441, R444) and the check's comparison with it (R388, R392, R398, R400), then the removed-ID refusal (R331).
  6. The write step, one in-memory edit set checked whole before any file is written, with the registry (R320, R384, R342, R345, R364), and the existing writers (`repair`, `deprecate`, statement record) routed through it.
  7. The commands, one unit each, in this order: create and read (UC18, UC19), update (UC20), remove (UC21), renumber (UC22), create spec file (UC26), records (UC32), move or rename a file (UC30), move a statement (UC25), format (UC33), remove a spec file (UC27), verify URLs (UC34).
  8. The migration of the existing specs through those commands (R472, R497, R498, R501, R509), then the narrowing: the resolver drops the legacy read and the built-in `parent`, `src/spec/ids.ts` and `rules.mjs next-id` count one file, `declaredSpec`'s callers and every realization move to the derived keys, and `read.ts`'s `parent` feature key is replaced. The narrowing waits on the migration, since about 2100 `parent` items in 439 files resolve only through the built-in today. The Council chose to narrow in two parts (cyber-sdd#304 Q33 O83, cyber-sdd#308): the parts that need no migration are built (`src/spec/ids.ts` and `rules.mjs next-id` count the one spec file and no longer take `--also`; every realization of this repo declares its spec under the derived key, and `declaredSpec` and its callers take any key; `read.ts` keys the spec root's realization `project-spec`, not `parent`), and the rest followed once the specs were migrated: the resolver has no legacy read, `parent` has no built-in meaning, and nothing in the package rewrites an old spec (Council 2026-12-24, cyber-sdd#340; 2026-12-26, cyber-sdd#419).

## R303

- **R303.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E1`, `src/spec/create.test.ts#E2`, `src/spec/create.test.ts#E21`.
  <!-- ail sdd.from: R303, ../../../src/spec/create.ts -->
- **R303.2** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E1`, `src/spec/statement-move.test.ts#E15`.
  <!-- ail sdd.from: R303, ../../../src/spec/statement-move.ts -->

## R304

- **R304.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E8`.
  <!-- ail sdd.from: R304, ../../../src/spec/create.ts -->

## R305

- **R305.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E9`.
  <!-- ail sdd.from: R305, ../../../src/spec/create.ts -->

## R306

- **R306.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E6`.
  <!-- ail sdd.from: R306, ../../../src/spec/create.ts -->

## R307

- **R307.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E1`, `src/spec/show.test.ts#E7`, `src/spec/show.test.ts#E9`, `src/spec/show.test.ts#E10`, `src/spec/show.test.ts#E13`.
  <!-- ail sdd.from: R307, ../../../src/spec/show.ts -->

## R308

- **R308.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E3`, `src/spec/show.test.ts#E4`.
  <!-- ail sdd.from: R308, ../../../src/spec/show.ts -->

## R309

- **R309.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E5`.
  <!-- ail sdd.from: R309, ../../../src/spec/show.ts -->

## R310

- **R310.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E1`.
  <!-- ail sdd.from: R310, ../../../src/spec/statement-update.ts -->

## R311

- **R311.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E4`, `src/spec/statement-update.test.ts#E5`, `src/spec/statement-update.test.ts#E6`.
  <!-- ail sdd.from: R311, ../../../src/spec/statement-update.ts -->

## R312

- **R312.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E8`, `src/spec/statement-update.test.ts#E9`.
  <!-- ail sdd.from: R312, ../../../src/spec/statement-update.ts -->

## R313

- **R313.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E2`, `src/spec/statement-update.test.ts#E13`, `src/spec/statement-update.test.ts#E29`.
  <!-- ail sdd.from: R313, ../../../src/spec/statement-update.ts -->

## R314

- **R314.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E3`.
  <!-- ail sdd.from: R314, ../../../src/spec/statement-update.ts -->

## R315

- **R315.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E1`.
  <!-- ail sdd.from: R315, ../../../src/spec/statement-remove.ts -->

## R316

- **R316.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E3`, `src/spec/statement-remove.test.ts#E15`.
  <!-- ail sdd.from: R316, ../../../src/spec/statement-remove.ts -->

## R317

- **R317.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E1`, `src/spec/statement-remove.test.ts#E17`.
  <!-- ail sdd.from: R317, ../../../src/spec/statement-remove.ts -->

## R318

- **R318.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E1`, `src/spec/statement-remove.test.ts#E2`.
  <!-- ail sdd.from: R318, ../../../src/spec/statement-remove.ts -->

## R319

- **R319.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E7`.
  <!-- ail sdd.from: R319, ../../../src/spec/statement-remove.ts -->

## R320

- **R320.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E1`, `src/spec/create.test.ts#E17`, `src/spec/create.test.ts#E18`.
  <!-- ail sdd.from: R320, ../../../src/spec/create.ts -->
- **R320.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E1`, `src/spec/statement-update.test.ts#E22`.
  <!-- ail sdd.from: R320, ../../../src/spec/statement-update.ts -->
- **R320.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E19`.
  <!-- ail sdd.from: R320, ../../../src/spec/statement-remove.ts -->
- **R320.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E17`.
  <!-- ail sdd.from: R320, ../../../src/spec/statement-renumber.ts -->
- **R320.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E17`, `src/spec/statement-move.test.ts#E18`.
  <!-- ail sdd.from: R320, ../../../src/spec/statement-move.ts -->
- **R320.6** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E5`, `src/spec/spec-create.test.ts#E25`, `src/spec/spec-create.test.ts#E26`.
  <!-- ail sdd.from: R320, ../../../src/spec/spec-create.ts -->
- **R320.7** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E13`, `src/spec/spec-entry.test.ts#E20`, `src/spec/spec-entry.test.ts#E21`.
  <!-- ail sdd.from: R320, ../../../src/spec/spec-entry.ts -->
- **R320.8** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E19`, `src/spec/spec-move.test.ts#E21`, `src/spec/spec-move.test.ts#E22`.
  <!-- ail sdd.from: R320, ../../../src/spec/spec-move.ts -->
- **R320.9** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E13`, `src/spec/spec-remove.test.ts#E20`.
  <!-- ail sdd.from: R320, ../../../src/spec/spec-remove.ts -->
- **R320.10** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E16`.
  <!-- ail sdd.from: R320, ../../../src/spec/spec-format.ts -->
- **R320.11** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E1`, `src/spec/write.test.ts#E2`, `src/spec/write.test.ts#E9`, `src/spec/write.test.ts#E10`, `src/spec/write.test.ts#E11`, `src/spec/write.test.ts#E12`.
  <!-- ail sdd.from: R320, ../../../src/spec/write.ts -->
- **R320.12** (derived) `write.ts` -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E2`.
  <!-- ail sdd.from: R320, ../../../src/spec/update.ts -->
- **R320.13** (derived) `update.ts` -> `reading.ts`: [reading UC1](../../../src/spec/reading.spec.md#uc1--read-a-project-once-a1). Tests: vitest tests `src/spec/reading.test.ts#E2`.
  <!-- ail sdd.from: R320, ../../../src/spec/reading.ts -->
- **R320.14** (derived) `reading.ts` -> `files.ts`: [files UC1](../../../src/spec/files.spec.md#uc1--read-files-and-folders-a1). Tests: vitest tests `src/spec/files.test.ts#E2`, `src/spec/files.test.ts#E3`, `src/spec/files.test.ts#E4`, `src/spec/files.test.ts#E5`.
  <!-- ail sdd.from: R320, ../../../src/spec/files.ts -->

## R321

- **R321.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E11`.
  <!-- ail sdd.from: R321, ../../../src/spec/statement-remove.ts -->
- **R321.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E5`.
  <!-- ail sdd.from: R321, ../../../src/spec/statement-renumber.ts -->

## R322

- **R322.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E10`.
  <!-- ail sdd.from: R322, ../../../src/spec/create.ts -->
- **R322.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E14`.
  <!-- ail sdd.from: R322, ../../../src/spec/statement-update.ts -->
- **R322.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E9`.
  <!-- ail sdd.from: R322, ../../../src/spec/statement-remove.ts -->
- **R322.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E7`.
  <!-- ail sdd.from: R322, ../../../src/spec/statement-renumber.ts -->
- **R322.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E9`.
  <!-- ail sdd.from: R322, ../../../src/spec/statement-move.ts -->
- **R322.6** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E12`.
  <!-- ail sdd.from: R322, ../../../src/spec/spec-entry.ts -->
- **R322.7** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E14`.
  <!-- ail sdd.from: R322, ../../../src/spec/spec-move.ts -->
- **R322.8** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E13`.
  <!-- ail sdd.from: R322, ../../../src/spec/spec-format.ts -->

## R323

- **R323.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E1`, `src/spec/statement-renumber.test.ts#E2`, `src/spec/statement-renumber.test.ts#E3`.
  <!-- ail sdd.from: R323, ../../../src/spec/statement-renumber.ts -->

## R324

- **R324.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E4`.
  <!-- ail sdd.from: R324, ../../../src/spec/statement-renumber.ts -->

## R326

- **R326.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E1`.
  <!-- ail sdd.from: R326, ../../../src/spec/statement-renumber.ts -->

## R327


- **R327.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E1`.
  <!-- ail sdd.from: R327, ../../../src/spec/project.ts -->
- **R327.2** (derived) Council -> `root.ts`: [root UC1](../../../src/spec/root.spec.md#uc1--find-the-default-project-a1). Tests: vitest tests `src/spec/root.test.ts#E5`, `src/spec/root.test.ts#E6`.
  <!-- ail sdd.from: R327, ../../../src/spec/root.ts -->

## R328


- **R328.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E2`.
  <!-- ail sdd.from: R328, ../../../src/spec/project.ts -->
- **R328.2** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E37`.
  <!-- ail sdd.from: R328, ../../../src/spec/folder-check.ts -->
- **R328.3** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E1`.
  <!-- ail sdd.from: R328, ../../../src/spec/integrity.ts -->

## R329


- **R329.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E37`.
  <!-- ail sdd.from: R329, ../../../src/spec/folder-check.ts -->
- **R329.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E1`.
  <!-- ail sdd.from: R329, ../../../src/spec/integrity.ts -->
- **R329.3** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E22`.
  <!-- ail sdd.from: R329, ../../../src/spec/resolve.ts -->

## R330


- **R330.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E37`.
  <!-- ail sdd.from: R330, ../../../src/spec/folder-check.ts -->
- **R330.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E2`.
  <!-- ail sdd.from: R330, ../../../src/spec/integrity.ts -->
- **R330.3** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E9`.
  <!-- ail sdd.from: R330, ../../../src/spec/registry.ts -->

## R331


- **R331.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E14`.
  <!-- ail sdd.from: R331, ../../../src/spec/project.ts -->
- **R331.2** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E11`.
  <!-- ail sdd.from: R331, ../../../src/spec/integrity.ts -->
- **R331.3** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E12`.
  <!-- ail sdd.from: R331, ../../../src/spec/registry.ts -->
- **R331.4** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E25`.
  <!-- ail sdd.from: R331, ../../../src/spec/resolve.ts -->
- **R331.5** (derived) Council -> `reading.ts`: [reading UC1](../../../src/spec/reading.spec.md#uc1--read-a-project-once-a1). Tests: vitest tests `src/spec/reading.test.ts#E3`.
  <!-- ail sdd.from: R331, ../../../src/spec/reading.ts -->

## R332


- **R332.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E18`.
  <!-- ail sdd.from: R332, ../../../src/spec/project.ts -->

## R333

- **R333.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E23`, `src/spec/project.test.ts#E26`, `src/spec/project.test.ts#E30`.
  <!-- ail sdd.from: R333, ../../../src/spec/project.ts -->

## R334


- **R334.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E19`.
  <!-- ail sdd.from: R334, ../../../src/spec/project.ts -->

## R335


- **R335.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E20`.
  <!-- ail sdd.from: R335, ../../../src/spec/project.ts -->

## R341


- **R341.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E9`.
  <!-- ail sdd.from: R341, ../../../src/spec/project.ts -->
- **R341.2** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E34`.
  <!-- ail sdd.from: R341, ../../../src/spec/folder-check.ts -->
- **R341.3** (derived) `folder-check.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E9`, `src/spec/resolve.test.ts#E21`.
  <!-- ail sdd.from: R341, ../../../src/spec/resolve.ts -->

## R342

- **R342.1** (derived) Council -> `spec-command.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E21`.
  <!-- ail sdd.from: R342, ../../../src/spec-command.ts -->

## R343

- **R343.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E1`.
  <!-- ail sdd.from: R343, ../../../src/spec/statement-update.ts -->

## R348

- **R348.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E11`.
  <!-- ail sdd.from: R348, ../../../src/spec/statement-update.ts -->

## R349

- **R349.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E10`.
  <!-- ail sdd.from: R349, ../../../src/spec/statement-remove.ts -->
- **R349.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E10`.
  <!-- ail sdd.from: R349, ../../../src/spec/statement-renumber.ts -->
- **R349.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E11`.
  <!-- ail sdd.from: R349, ../../../src/spec/statement-move.ts -->

## R351

- **R351.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E11`.
  <!-- ail sdd.from: R351, ../../../src/spec/statement-remove.ts -->
- **R351.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E6`.
  <!-- ail sdd.from: R351, ../../../src/spec/statement-renumber.ts -->

## R353

- **R353.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E8`.
  <!-- ail sdd.from: R353, ../../../src/spec/statement-renumber.ts -->

## R354

- **R354.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E9`.
  <!-- ail sdd.from: R354, ../../../src/spec/statement-renumber.ts -->

## R355


- **R355.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E3`.
  <!-- ail sdd.from: R355, ../../../src/spec/project.ts -->

## R356


- **R356.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E4`.
  <!-- ail sdd.from: R356, ../../../src/spec/project.ts -->

## R357

- **R357.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E1`.
  <!-- ail sdd.from: R357, ../../../src/spec/statement-move.ts -->

## R359

- **R359.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E10`.
  <!-- ail sdd.from: R359, ../../../src/spec/statement-move.ts -->

## R362

- **R362.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E31`.
  <!-- ail sdd.from: R362, ../../../src/spec/project.ts -->

## R363


- **R363.1** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E12`.
  <!-- ail sdd.from: R363, ../../../src/spec/integrity.ts -->
- **R363.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`, `src/spec/registry.test.ts#E12`.
  <!-- ail sdd.from: R363, ../../../src/spec/registry.ts -->

## R364

- **R364.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E17`.
  <!-- ail sdd.from: R364, ../../../src/spec/create.ts -->
- **R364.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E21`.
  <!-- ail sdd.from: R364, ../../../src/spec/statement-update.ts -->
- **R364.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E18`.
  <!-- ail sdd.from: R364, ../../../src/spec/statement-remove.ts -->
- **R364.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E16`.
  <!-- ail sdd.from: R364, ../../../src/spec/statement-renumber.ts -->
- **R364.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E16`.
  <!-- ail sdd.from: R364, ../../../src/spec/statement-move.ts -->
- **R364.6** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E24`.
  <!-- ail sdd.from: R364, ../../../src/spec/spec-create.ts -->
- **R364.7** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E19`.
  <!-- ail sdd.from: R364, ../../../src/spec/spec-entry.ts -->
- **R364.8** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E20`.
  <!-- ail sdd.from: R364, ../../../src/spec/spec-move.ts -->
- **R364.9** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E19`.
  <!-- ail sdd.from: R364, ../../../src/spec/spec-remove.ts -->
- **R364.10** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E15`.
  <!-- ail sdd.from: R364, ../../../src/spec/spec-format.ts -->
- **R364.11** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E5`.
  <!-- ail sdd.from: R364, ../../../src/spec/write.ts -->

## R365

- **R365.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E2`, `src/spec/create.test.ts#E3`.
  <!-- ail sdd.from: R365, ../../../src/spec/create.ts -->
- **R365.2** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E8`, `src/spec/statement-move.test.ts#E15`.
  <!-- ail sdd.from: R365, ../../../src/spec/statement-move.ts -->

## R366

- **R366.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E6`, `src/spec/show.test.ts#E7`.
  <!-- ail sdd.from: R366, ../../../src/spec/show.ts -->

## R367

- **R367.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E12`.
  <!-- ail sdd.from: R367, ../../../src/spec/statement-remove.ts -->

## R369

- **R369.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`, `src/spec/statement-remove.test.ts#E16`.
  <!-- ail sdd.from: R369, ../../../src/spec/statement-remove.ts -->

## R370

- **R370.1** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E11`, `src/spec/statement-renumber.test.ts#E12`.
  <!-- ail sdd.from: R370, ../../../src/spec/statement-renumber.ts -->

## R373


- **R373.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E2`.
  <!-- ail sdd.from: R373, ../../../src/spec/project.ts -->
- **R373.2** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E9`.
  <!-- ail sdd.from: R373, ../../../src/spec/integrity.ts -->

## R374


- **R374.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E37`.
  <!-- ail sdd.from: R374, ../../../src/spec/folder-check.ts -->
- **R374.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E3`.
  <!-- ail sdd.from: R374, ../../../src/spec/integrity.ts -->
- **R374.3** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E1`.
  <!-- ail sdd.from: R374, ../../../src/spec/spec-format.ts -->

## R375

- **R375.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E24`, `src/spec/project.test.ts#E25`, `src/spec/project.test.ts#E30`.
  <!-- ail sdd.from: R375, ../../../src/spec/project.ts -->

## R376

- **R376.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E6`, `src/spec/statement-move.test.ts#E7`.
  <!-- ail sdd.from: R376, ../../../src/spec/statement-move.ts -->

## R377

- **R377.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E1`, `src/spec/spec-create.test.ts#E2`, `src/spec/spec-create.test.ts#E3`, `src/spec/spec-create.test.ts#E4`, `src/spec/spec-create.test.ts#E11`, `src/spec/spec-create.test.ts#E12`, `src/spec/spec-create.test.ts#E13`, `src/spec/spec-create.test.ts#E14`, `src/spec/spec-create.test.ts#E18`.
  <!-- ail sdd.from: R377, ../../../src/spec/spec-create.ts -->

## R378

- **R378.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E6`, `src/spec/spec-create.test.ts#E7`, `src/spec/spec-create.test.ts#E17`.
  <!-- ail sdd.from: R378, ../../../src/spec/spec-create.ts -->

## R379

- **R379.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E8`.
  <!-- ail sdd.from: R379, ../../../src/spec/spec-create.ts -->

## R380

- **R380.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E10`.
  <!-- ail sdd.from: R380, ../../../src/spec/spec-create.ts -->
- **R380.2** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E18`.
  <!-- ail sdd.from: R380, ../../../src/spec/spec-move.ts -->

## R381

- **R381.1** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E1`, `src/spec/spec-remove.test.ts#E2`, `src/spec/spec-remove.test.ts#E3`, `src/spec/spec-remove.test.ts#E5`.
  <!-- ail sdd.from: R381, ../../../src/spec/spec-remove.ts -->

## R383

- **R383.1** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E5`, `src/spec/spec-remove.test.ts#E6`, `src/spec/spec-remove.test.ts#E7`, `src/spec/spec-remove.test.ts#E8`.
  <!-- ail sdd.from: R383, ../../../src/spec/spec-remove.ts -->

## R384

- **R384.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E8`.
  <!-- ail sdd.from: R384, ../../../src/spec/create.ts -->
- **R384.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E6`.
  <!-- ail sdd.from: R384, ../../../src/spec/statement-update.ts -->
- **R384.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E8`.
  <!-- ail sdd.from: R384, ../../../src/spec/statement-remove.ts -->
- **R384.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E15`.
  <!-- ail sdd.from: R384, ../../../src/spec/statement-renumber.ts -->
- **R384.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E17`, `src/spec/statement-move.test.ts#E18`.
  <!-- ail sdd.from: R384, ../../../src/spec/statement-move.ts -->
- **R384.6** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E22`.
  <!-- ail sdd.from: R384, ../../../src/spec/spec-create.ts -->
- **R384.7** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E22`.
  <!-- ail sdd.from: R384, ../../../src/spec/spec-move.ts -->
- **R384.8** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E16`.
  <!-- ail sdd.from: R384, ../../../src/spec/spec-format.ts -->
- **R384.9** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E2`, `src/spec/write.test.ts#E3`.
  <!-- ail sdd.from: R384, ../../../src/spec/write.ts -->

## R385


- **R385.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E6`, `src/spec/project.test.ts#E8`.
  <!-- ail sdd.from: R385, ../../../src/spec/project.ts -->
- **R385.2** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E5`.
  <!-- ail sdd.from: R385, ../../../src/spec/integrity.ts -->
- **R385.3** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E5`.
  <!-- ail sdd.from: R385, ../../../src/spec/create.ts -->
- **R385.4** (derived) Council -> `root.ts`: [root UC1](../../../src/spec/root.spec.md#uc1--find-the-default-project-a1). Tests: vitest tests `src/spec/root.test.ts#E1`, `src/spec/root.test.ts#E2`, `src/spec/root.test.ts#E3`, `src/spec/root.test.ts#E4`, `src/spec/root.test.ts#E6`.
  <!-- ail sdd.from: R385, ../../../src/spec/root.ts -->
- **R385.5** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E7`.
  <!-- ail sdd.from: R385, ../../../src/spec/write.ts -->

## R387

- **R387.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E30`.
  <!-- ail sdd.from: R387, ../../../src/spec/project.ts -->

## R388


- **R388.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E11`.
  <!-- ail sdd.from: R388, ../../../src/spec/project.ts -->
- **R388.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`.
  <!-- ail sdd.from: R388, ../../../src/spec/registry.ts -->

## R391

- **R391.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E1`.
  <!-- ail sdd.from: R391, ../../../src/spec/create.ts -->
- **R391.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E1`.
  <!-- ail sdd.from: R391, ../../../src/spec/statement-renumber.ts -->
- **R391.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E1`.
  <!-- ail sdd.from: R391, ../../../src/spec/statement-move.ts -->
- **R391.4** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E5`, `src/spec/spec-create.test.ts#E27`.
  <!-- ail sdd.from: R391, ../../../src/spec/spec-create.ts -->
- **R391.5** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E22`.
  <!-- ail sdd.from: R391, ../../../src/spec/spec-entry.ts -->
- **R391.6** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E6`.
  <!-- ail sdd.from: R391, ../../../src/spec/spec-move.ts -->
- **R391.7** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E10`.
  <!-- ail sdd.from: R391, ../../../src/spec/spec-format.ts -->
- **R391.8** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E1`, `src/spec/write.test.ts#E8`.
  <!-- ail sdd.from: R391, ../../../src/spec/write.ts -->

## R392


- **R392.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E10`.
  <!-- ail sdd.from: R392, ../../../src/spec/project.ts -->

## R394


- **R394.1** (derived) Council -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R394, ../../../src/spec/update.ts -->
- **R394.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E3`, `src/spec/registry.test.ts#E4`, `src/spec/registry.test.ts#E5`.
  <!-- ail sdd.from: R394, ../../../src/spec/registry.ts -->
- **R394.3** (derived) Council -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E8`, `src/spec/write.test.ts#E13`.
  <!-- ail sdd.from: R394, ../../../src/spec/write.ts -->
- **R394.4** (derived) `write.ts` -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R394, ../../../src/spec/update.ts -->

## R395


- **R395.1** (derived) Council -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R395, ../../../src/spec/update.ts -->
- **R395.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E4`.
  <!-- ail sdd.from: R395, ../../../src/spec/registry.ts -->

## R396


- **R396.1** (derived) Council -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R396, ../../../src/spec/update.ts -->
- **R396.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E3`.
  <!-- ail sdd.from: R396, ../../../src/spec/registry.ts -->
- **R396.3** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E27`.
  <!-- ail sdd.from: R396, ../../../src/spec/spec-create.ts -->
- **R396.4** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E22`.
  <!-- ail sdd.from: R396, ../../../src/spec/spec-entry.ts -->
- **R396.5** (derived) `spec-create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E4`, `src/spec/write.test.ts#E7`, `src/spec/write.test.ts#E13`.
  <!-- ail sdd.from: R396, ../../../src/spec/write.ts -->
- **R396.6** (derived) `write.ts` -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R396, ../../../src/spec/update.ts -->

## R397

- **R397.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E18`.
  <!-- ail sdd.from: R397, ../../../src/spec/create.ts -->
- **R397.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E22`.
  <!-- ail sdd.from: R397, ../../../src/spec/statement-update.ts -->
- **R397.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E19`.
  <!-- ail sdd.from: R397, ../../../src/spec/statement-remove.ts -->
- **R397.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E17`.
  <!-- ail sdd.from: R397, ../../../src/spec/statement-renumber.ts -->
- **R397.5** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E25`.
  <!-- ail sdd.from: R397, ../../../src/spec/spec-create.ts -->
- **R397.6** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E20`.
  <!-- ail sdd.from: R397, ../../../src/spec/spec-entry.ts -->
- **R397.7** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E21`.
  <!-- ail sdd.from: R397, ../../../src/spec/spec-move.ts -->
- **R397.8** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E20`.
  <!-- ail sdd.from: R397, ../../../src/spec/spec-remove.ts -->
- **R397.9** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E4`.
  <!-- ail sdd.from: R397, ../../../src/spec/write.ts -->
- **R397.10** (derived) `write.ts` -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E3`.
  <!-- ail sdd.from: R397, ../../../src/spec/update.ts -->

## R398


- **R398.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E11`.
  <!-- ail sdd.from: R398, ../../../src/spec/project.ts -->
- **R398.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E11`.
  <!-- ail sdd.from: R398, ../../../src/spec/registry.ts -->

## R399


- **R399.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E8`.
  <!-- ail sdd.from: R399, ../../../src/spec/project.ts -->
- **R399.2** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E2`.
  <!-- ail sdd.from: R399, ../../../src/spec/folder-check.ts -->
- **R399.3** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E5`.
  <!-- ail sdd.from: R399, ../../../src/spec/integrity.ts -->
- **R399.4** (derived) `integrity.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E8`.
  <!-- ail sdd.from: R399, ../../../src/spec/labels.ts -->

## R400


- **R400.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E12`.
  <!-- ail sdd.from: R400, ../../../src/spec/project.ts -->
- **R400.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E2`.
  <!-- ail sdd.from: R400, ../../../src/spec/registry.ts -->

## R402

- **R402.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E9`, `src/spec/show.test.ts#E14`.
  <!-- ail sdd.from: R402, ../../../src/spec/show.ts -->
- **R402.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E16`.
  <!-- ail sdd.from: R402, ../../../src/spec/statement-update.ts -->
- **R402.3** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E14`.
  <!-- ail sdd.from: R402, ../../../src/spec/statement-renumber.ts -->
- **R402.4** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E11`.
  <!-- ail sdd.from: R402, ../../../src/spec/spec-format.ts -->

## R403

- **R403.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E5`.
  <!-- ail sdd.from: R403, ../../../src/spec/create.ts -->

## R404

- **R404.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E4`, `src/spec/create.test.ts#E7`.
  <!-- ail sdd.from: R404, ../../../src/spec/create.ts -->

## R405


- **R405.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E13`.
  <!-- ail sdd.from: R405, ../../../src/spec/project.ts -->
- **R405.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E6`, `src/spec/registry.test.ts#E7`, `src/spec/registry.test.ts#E8`.
  <!-- ail sdd.from: R405, ../../../src/spec/registry.ts -->
- **R405.3** (derived) `project.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E25`.
  <!-- ail sdd.from: R405, ../../../src/spec/resolve.ts -->
- **R405.4** (derived) Council -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E8`.
  <!-- ail sdd.from: R405, ../../../src/spec/write.ts -->

## R406

- **R406.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E4`, `src/spec/statement-remove.test.ts#E5`.
  <!-- ail sdd.from: R406, ../../../src/spec/statement-remove.ts -->
- **R406.2** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E11`.
  <!-- ail sdd.from: R406, ../../../src/spec/spec-remove.ts -->

## R407

- **R407.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E5`.
  <!-- ail sdd.from: R407, ../../../src/spec/statement-remove.ts -->

## R408

- **R408.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E6`.
  <!-- ail sdd.from: R408, ../../../src/spec/statement-remove.ts -->
- **R408.2** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E16`.
  <!-- ail sdd.from: R408, ../../../src/spec/spec-remove.ts -->

## R409

- **R409.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`, `src/spec/statement-remove.test.ts#E15`.
  <!-- ail sdd.from: R409, ../../../src/spec/statement-remove.ts -->

## R410


- **R410.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E1`, `src/spec/project.test.ts#E5`, `src/spec/project.test.ts#E13`, `src/spec/project.test.ts#E28`.
  <!-- ail sdd.from: R410, ../../../src/spec/project.ts -->

## R411


- **R411.1** (derived) Council -> `ready.ts`: [ready UC1](../../../src/spec/ready.spec.md#uc1--check-whether-a-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E10`, `src/spec/ready.test.ts#E12`.
  <!-- ail sdd.from: R411, ../../../src/spec/ready.ts -->
- **R411.2** (derived) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E30`.
  <!-- ail sdd.from: R411, ../../../src/spec/statement.ts -->

## R412

- **R412.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E12`.
  <!-- ail sdd.from: R412, ../../../src/spec/create.ts -->
- **R412.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E20`.
  <!-- ail sdd.from: R412, ../../../src/spec/statement-update.ts -->
- **R412.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E8`.
  <!-- ail sdd.from: R412, ../../../src/spec/statement-remove.ts -->
- **R412.4** (derived) `create.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E6`.
  <!-- ail sdd.from: R412, ../../../src/spec/write.ts -->

## R413


- **R413.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E7`.
  <!-- ail sdd.from: R413, ../../../src/spec/project.ts -->
- **R413.2** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E38`.
  <!-- ail sdd.from: R413, ../../../src/spec/folder-check.ts -->
- **R413.3** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E3`, `src/spec/spec-create.test.ts#E4`, `src/spec/spec-create.test.ts#E9`.
  <!-- ail sdd.from: R413, ../../../src/spec/spec-create.ts -->
- **R413.4** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E24`.
  <!-- ail sdd.from: R413, ../../../src/spec/spec-move.ts -->

## R415

- **R415.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E1`, `src/spec/spec-move.test.ts#E7`, `src/spec/spec-move.test.ts#E13`, `src/spec/spec-move.test.ts#E19`.
  <!-- ail sdd.from: R415, ../../../src/spec/spec-move.ts -->

## R416

- **R416.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E15`.
  <!-- ail sdd.from: R416, ../../../src/spec/spec-move.ts -->

## R417

- **R417.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E16`, `src/spec/spec-move.test.ts#E17`.
  <!-- ail sdd.from: R417, ../../../src/spec/spec-move.ts -->

## R418

- **R418.1** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E18`.
  <!-- ail sdd.from: R418, ../../../src/spec/spec-remove.ts -->

## R434

- **R434.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E15`.
  <!-- ail sdd.from: R434, ../../../src/spec/project.ts -->
- **R434.2** (derived) Council -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E1`, `src/spec/write.test.ts#E11`, `src/spec/write.test.ts#E13`.
  <!-- ail sdd.from: R434, ../../../src/spec/write.ts -->
- **R434.3** (derived) `write.ts` -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`, `src/spec/update.test.ts#E2`.
  <!-- ail sdd.from: R434, ../../../src/spec/update.ts -->
- **R434.4** (derived) `update.ts` -> `reading.ts`: [reading UC1](../../../src/spec/reading.spec.md#uc1--read-a-project-once-a1). Tests: vitest tests `src/spec/reading.test.ts#E1`, `src/spec/reading.test.ts#E2`, `src/spec/reading.test.ts#E3`.
  <!-- ail sdd.from: R434, ../../../src/spec/reading.ts -->
- **R434.5** (derived) `reading.ts` -> `files.ts`: [files UC1](../../../src/spec/files.spec.md#uc1--read-files-and-folders-a1). Tests: vitest tests `src/spec/files.test.ts#E1`.
  <!-- ail sdd.from: R434, ../../../src/spec/files.ts -->

## R435


- **R435.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E34`.
  <!-- ail sdd.from: R435, ../../../src/spec/folder-check.ts -->
- **R435.2** (derived) `folder-check.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E12`.
  <!-- ail sdd.from: R435, ../../../src/spec/resolve.ts -->

## R436

- **R436.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E4`.
  <!-- ail sdd.from: R436, ../../../src/spec/statement-move.ts -->
- **R436.2** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E5`, `src/spec/spec-move.test.ts#E28`.
  <!-- ail sdd.from: R436, ../../../src/spec/spec-move.ts -->

## R438

- **R438.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E1`, `src/spec/spec-create.test.ts#E2`, `src/spec/spec-create.test.ts#E3`.
  <!-- ail sdd.from: R438, ../../../src/spec/spec-create.ts -->
- **R438.2** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E8`, `src/spec/spec-move.test.ts#E11`.
  <!-- ail sdd.from: R438, ../../../src/spec/spec-move.ts -->
- **R438.3** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E2`, `src/spec/spec-remove.test.ts#E4`.
  <!-- ail sdd.from: R438, ../../../src/spec/spec-remove.ts -->

## R440

- **R440.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E2`, `src/spec/spec-move.test.ts#E3`, `src/spec/spec-move.test.ts#E9`, `src/spec/spec-move.test.ts#E10`, `src/spec/spec-move.test.ts#E12`, `src/spec/spec-move.test.ts#E19`, `src/spec/spec-move.test.ts#E23`, `src/spec/spec-move.test.ts#E26`.
  <!-- ail sdd.from: R440, ../../../src/spec/spec-move.ts -->

## R441


- **R441.1** (derived) Council -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R441, ../../../src/spec/update.ts -->
- **R441.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E8`.
  <!-- ail sdd.from: R441, ../../../src/spec/registry.ts -->

## R443

- **R443.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E1`, `src/spec/spec-create.test.ts#E3`, `src/spec/spec-create.test.ts#E33`.
  <!-- ail sdd.from: R443, ../../../src/spec/spec-create.ts -->
- **R443.2** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E8`, `src/spec/spec-move.test.ts#E23`, `src/spec/spec-move.test.ts#E24`, `src/spec/spec-move.test.ts#E31`.
  <!-- ail sdd.from: R443, ../../../src/spec/spec-move.ts -->
- **R443.3** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E43`.
  <!-- ail sdd.from: R443, ../../../src/spec/folder-check.ts -->

## R444


- **R444.1** (derived) Council -> `update.ts`: [update UC1](../../../src/spec/update.spec.md#uc1--bring-the-registry-up-to-date-a1). Tests: vitest tests `src/spec/update.test.ts#E1`.
  <!-- ail sdd.from: R444, ../../../src/spec/update.ts -->
- **R444.2** (derived) `project.ts` -> `registry.ts`: [registry UC1](../../../src/spec/registry.spec.md#uc1--hold-the-registry-a1). Tests: vitest tests `src/spec/registry.test.ts#E1`, `src/spec/registry.test.ts#E10`.
  <!-- ail sdd.from: R444, ../../../src/spec/registry.ts -->
- **R444.3** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E6`.
  <!-- ail sdd.from: R444, ../../../src/spec/create.ts -->

## R445


- **R445.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E34`.
  <!-- ail sdd.from: R445, ../../../src/spec/folder-check.ts -->
- **R445.2** (derived) `folder-check.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E9`, `src/spec/resolve.test.ts#E19`.
  <!-- ail sdd.from: R445, ../../../src/spec/resolve.ts -->
- **R445.3** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E7`.
  <!-- ail sdd.from: R445, ../../../src/spec/reference.ts -->
- **R445.4** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E3`.
  <!-- ail sdd.from: R445, ../../../src/spec/spec-move.ts -->

## R446


- **R446.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E36`.
  <!-- ail sdd.from: R446, ../../../src/spec/folder-check.ts -->
- **R446.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`, `src/spec/integrity.test.ts#E8`.
  <!-- ail sdd.from: R446, ../../../src/spec/integrity.ts -->
- **R446.3** (derived) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E1`, `src/spec/entries.test.ts#E2`, `src/spec/entries.test.ts#E3`, `src/spec/entries.test.ts#E4`, `src/spec/entries.test.ts#E5`.
  <!-- ail sdd.from: R446, ../../../src/spec/entries.ts -->
- **R446.4** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E19`.
  <!-- ail sdd.from: R446, ../../../src/spec/statement-update.ts -->
- **R446.5** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E12`, `src/spec/spec-create.test.ts#E13`, `src/spec/spec-create.test.ts#E19`, `src/spec/spec-create.test.ts#E23`.
  <!-- ail sdd.from: R446, ../../../src/spec/spec-create.ts -->
- **R446.6** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E4`, `src/spec/spec-entry.test.ts#E7`.
  <!-- ail sdd.from: R446, ../../../src/spec/spec-entry.ts -->
- **R446.7** (derived) `statement-update.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E1`, `src/spec/refwrite.test.ts#E4`, `src/spec/refwrite.test.ts#E6`.
  <!-- ail sdd.from: R446, ../../../src/spec/refwrite.ts -->

## R450

- **R450.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E25`.
  <!-- ail sdd.from: R450, ../../../src/spec/project.ts -->

## R451

- **R451.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E2`.
  <!-- ail sdd.from: R451, ../../../src/spec/statement-move.ts -->

## R452

- **R452.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E2`.
  <!-- ail sdd.from: R452, ../../../src/spec/statement-move.ts -->

## R453

- **R453.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E4`.
  <!-- ail sdd.from: R453, ../../../src/spec/statement-move.ts -->

## R454

- **R454.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E5`.
  <!-- ail sdd.from: R454, ../../../src/spec/statement-move.ts -->

## R455

- **R455.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E2`, `src/spec/statement-move.test.ts#E5`.
  <!-- ail sdd.from: R455, ../../../src/spec/statement-move.ts -->

## R456

- **R456.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E3`.
  <!-- ail sdd.from: R456, ../../../src/spec/statement-move.ts -->

## R458

- **R458.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E8`.
  <!-- ail sdd.from: R458, ../../../src/spec/statement-move.ts -->

## R459

- **R459.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E10`.
  <!-- ail sdd.from: R459, ../../../src/spec/statement-move.ts -->

## R460

- **R460.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E4`, `src/spec/spec-move.test.ts#E9`, `src/spec/spec-move.test.ts#E29`.
  <!-- ail sdd.from: R460, ../../../src/spec/spec-move.ts -->

## R461

- **R461.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E10`, `src/spec/spec-move.test.ts#E19`, `src/spec/spec-move.test.ts#E26`, `src/spec/spec-move.test.ts#E29`.
  <!-- ail sdd.from: R461, ../../../src/spec/spec-move.ts -->

## R462

- **R462.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E8`, `src/spec/spec-move.test.ts#E12`, `src/spec/spec-move.test.ts#E23`.
  <!-- ail sdd.from: R462, ../../../src/spec/spec-move.ts -->

## R463

- **R463.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E5`.
  <!-- ail sdd.from: R463, ../../../src/spec/spec-move.ts -->

## R464

- **R464.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E4`.
  <!-- ail sdd.from: R464, ../../../src/spec/spec-move.ts -->

## R465

- **R465.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E1`, `src/spec/spec-entry.test.ts#E10`, `src/spec/spec-entry.test.ts#E13`, `src/spec/spec-entry.test.ts#E14`, `src/spec/spec-entry.test.ts#E15`.
  <!-- ail sdd.from: R465, ../../../src/spec/spec-entry.ts -->

## R466

- **R466.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E11`.
  <!-- ail sdd.from: R466, ../../../src/spec/spec-entry.ts -->

## R467

- **R467.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E12`, `src/spec/spec-create.test.ts#E19`.
  <!-- ail sdd.from: R467, ../../../src/spec/spec-create.ts -->
- **R467.2** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E1`, `src/spec/spec-entry.test.ts#E2`, `src/spec/spec-entry.test.ts#E4`.
  <!-- ail sdd.from: R467, ../../../src/spec/spec-entry.ts -->

## R468

- **R468.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E5`.
  <!-- ail sdd.from: R468, ../../../src/spec/spec-entry.ts -->

## R469

- **R469.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E6`.
  <!-- ail sdd.from: R469, ../../../src/spec/spec-entry.ts -->

## R470

- **R470.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E4`, `src/spec/statement-update.test.ts#E7`.
  <!-- ail sdd.from: R470, ../../../src/spec/statement-update.ts -->
- **R470.2** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E3`.
  <!-- ail sdd.from: R470, ../../../src/spec/statement-move.ts -->
- **R470.3** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E9`, `src/spec/spec-format.test.ts#E10`.
  <!-- ail sdd.from: R470, ../../../src/spec/spec-format.ts -->

## R471

- **R471.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E7`, `src/spec/statement-update.test.ts#E8`.
  <!-- ail sdd.from: R471, ../../../src/spec/statement-update.ts -->

## R472

- **R472.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E13`, `src/spec/create.test.ts#E14`.
  <!-- ail sdd.from: R472, ../../../src/spec/create.ts -->
- **R472.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E5`.
  <!-- ail sdd.from: R472, ../../../src/spec/statement-update.ts -->
- **R472.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E16`.
  <!-- ail sdd.from: R472, ../../../src/spec/statement-remove.ts -->
- **R472.4** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E4`.
  <!-- ail sdd.from: R472, ../../../src/spec/spec-move.ts -->
- **R472.5** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E7`, `src/spec/refwrite.test.ts#E9`.
  <!-- ail sdd.from: R472, ../../../src/spec/refwrite.ts -->

## R473

- **R473.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E13`.
  <!-- ail sdd.from: R473, ../../../src/spec/create.ts -->
- **R473.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E5`.
  <!-- ail sdd.from: R473, ../../../src/spec/statement-update.ts -->
- **R473.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E2`.
  <!-- ail sdd.from: R473, ../../../src/spec/statement-remove.ts -->
- **R473.4** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E2`, `src/spec/statement-move.test.ts#E5`.
  <!-- ail sdd.from: R473, ../../../src/spec/statement-move.ts -->
- **R473.5** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E4`.
  <!-- ail sdd.from: R473, ../../../src/spec/spec-move.ts -->
- **R473.6** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E5`, `src/spec/refwrite.test.ts#E9`.
  <!-- ail sdd.from: R473, ../../../src/spec/refwrite.ts -->

## R474

- **R474.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E1`, `src/spec/spec-format.test.ts#E2`, `src/spec/spec-format.test.ts#E3`, `src/spec/spec-format.test.ts#E13`, `src/spec/spec-format.test.ts#E17`.
  <!-- ail sdd.from: R474, ../../../src/spec/spec-format.ts -->

## R475

- **R475.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E4`, `src/spec/spec-format.test.ts#E5`.
  <!-- ail sdd.from: R475, ../../../src/spec/spec-format.ts -->

## R476

- **R476.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E6`, `src/spec/spec-format.test.ts#E7`, `src/spec/spec-format.test.ts#E10`, `src/spec/spec-format.test.ts#E11`.
  <!-- ail sdd.from: R476, ../../../src/spec/spec-format.ts -->

## R477

- **R477.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E12`.
  <!-- ail sdd.from: R477, ../../../src/spec/spec-format.ts -->

## R478

- **R478.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E2`, `src/spec/spec-format.test.ts#E5`, `src/spec/spec-format.test.ts#E9`.
  <!-- ail sdd.from: R478, ../../../src/spec/spec-format.ts -->

## R479

- **R479.1** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E14`.
  <!-- ail sdd.from: R479, ../../../src/spec/spec-format.ts -->

## R480

- **R480.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`.
  <!-- ail sdd.from: R480, ../../../src/spec/statement-remove.ts -->
- **R480.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E11`.
  <!-- ail sdd.from: R480, ../../../src/spec/statement-renumber.ts -->
- **R480.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E6`.
  <!-- ail sdd.from: R480, ../../../src/spec/statement-move.ts -->

## R481


- **R481.1** (derived) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E28`.
  <!-- ail sdd.from: R481, ../../../src/spec/statement.ts -->
- **R481.2** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E10`.
  <!-- ail sdd.from: R481, ../../../src/spec/resolve.ts -->
- **R481.3** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E9`.
  <!-- ail sdd.from: R481, ../../../src/spec/reference.ts -->
- **R481.4** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E14`.
  <!-- ail sdd.from: R481, ../../../src/spec/create.ts -->
- **R481.5** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E6`.
  <!-- ail sdd.from: R481, ../../../src/spec/spec-format.ts -->
- **R481.6** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E7`.
  <!-- ail sdd.from: R481, ../../../src/spec/refwrite.ts -->

## R482

- **R482.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E14`.
  <!-- ail sdd.from: R482, ../../../src/spec/create.ts -->
- **R482.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E4`, `src/spec/statement-update.test.ts#E7`.
  <!-- ail sdd.from: R482, ../../../src/spec/statement-update.ts -->
- **R482.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E13`.
  <!-- ail sdd.from: R482, ../../../src/spec/statement-remove.ts -->
- **R482.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E2`, `src/spec/statement-renumber.test.ts#E13`.
  <!-- ail sdd.from: R482, ../../../src/spec/statement-renumber.ts -->
- **R482.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E3`.
  <!-- ail sdd.from: R482, ../../../src/spec/statement-move.ts -->
- **R482.6** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E6`, `src/spec/spec-format.test.ts#E8`.
  <!-- ail sdd.from: R482, ../../../src/spec/spec-format.ts -->
- **R482.7** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E7`.
  <!-- ail sdd.from: R482, ../../../src/spec/refwrite.ts -->

## R483

- **R483.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`, `src/spec/statement-remove.test.ts#E15`.
  <!-- ail sdd.from: R483, ../../../src/spec/statement-remove.ts -->
- **R483.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E11`.
  <!-- ail sdd.from: R483, ../../../src/spec/statement-renumber.ts -->
- **R483.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E7`.
  <!-- ail sdd.from: R483, ../../../src/spec/statement-move.ts -->

## R484

- **R484.1** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E24`.
  <!-- ail sdd.from: R484, ../../../src/spec/project.ts -->
- **R484.2** (derived) `project.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E30`.
  <!-- ail sdd.from: R484, ../../../src/spec/resolve.ts -->

## R485

- **R485.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E12`, `src/spec/statement-move.test.ts#E23`.
  <!-- ail sdd.from: R485, ../../../src/spec/statement-move.ts -->

## R486

- **R486.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E10`.
  <!-- ail sdd.from: R486, ../../../src/spec/statement-update.ts -->

## R490


- **R490.1** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E3`.
  <!-- ail sdd.from: R490, ../../../src/spec/integrity.ts -->
- **R490.2** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E17`, `src/spec/resolve.test.ts#E25`.
  <!-- ail sdd.from: R490, ../../../src/spec/resolve.ts -->
- **R490.3** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E3`, `src/spec/reference.test.ts#E10`.
  <!-- ail sdd.from: R490, ../../../src/spec/reference.ts -->
- **R490.4** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E8`.
  <!-- ail sdd.from: R490, ../../../src/spec/statement-update.ts -->
- **R490.5** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E6`.
  <!-- ail sdd.from: R490, ../../../src/spec/statement-renumber.ts -->
- **R490.6** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E3`, `src/spec/spec-format.test.ts#E4`, `src/spec/spec-format.test.ts#E5`.
  <!-- ail sdd.from: R490, ../../../src/spec/spec-format.ts -->

## R491

- **R491.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E7`, `src/spec/statement-update.test.ts#E11`.
  <!-- ail sdd.from: R491, ../../../src/spec/statement-update.ts -->
- **R491.2** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E8`.
  <!-- ail sdd.from: R491, ../../../src/spec/spec-format.ts -->

## R492

- **R492.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E12`.
  <!-- ail sdd.from: R492, ../../../src/spec/statement-update.ts -->

## R493

- **R493.1** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E1`, `src/spec/show.test.ts#E2`, `src/spec/show.test.ts#E4`, `src/spec/show.test.ts#E8`.
  <!-- ail sdd.from: R493, ../../../src/spec/show.ts -->
- **R493.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E15`.
  <!-- ail sdd.from: R493, ../../../src/spec/statement-update.ts -->
- **R493.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E7`, `src/spec/statement-remove.test.ts#E9`.
  <!-- ail sdd.from: R493, ../../../src/spec/statement-remove.ts -->
- **R493.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E7`.
  <!-- ail sdd.from: R493, ../../../src/spec/statement-renumber.ts -->
- **R493.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E13`.
  <!-- ail sdd.from: R493, ../../../src/spec/statement-move.ts -->

## R494

- **R494.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E11`.
  <!-- ail sdd.from: R494, ../../../src/spec/create.ts -->
- **R494.2** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E9`, `src/spec/spec-remove.test.ts#E10`, `src/spec/spec-remove.test.ts#E11`, `src/spec/spec-remove.test.ts#E12`.
  <!-- ail sdd.from: R494, ../../../src/spec/spec-remove.ts -->

## R495

- **R495.1** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E13`, `src/spec/spec-remove.test.ts#E14`, `src/spec/spec-remove.test.ts#E15`.
  <!-- ail sdd.from: R495, ../../../src/spec/spec-remove.ts -->

## R496

- **R496.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E24`.
  <!-- ail sdd.from: R496, ../../../src/spec/statement-update.ts -->
- **R496.2** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E24`.
  <!-- ail sdd.from: R496, ../../../src/spec/spec-entry.ts -->
- **R496.3** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E16`.
  <!-- ail sdd.from: R496, ../../../src/spec/spec-remove.ts -->
- **R496.4** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E17`.
  <!-- ail sdd.from: R496, ../../../src/spec/project.ts -->
- **R496.5** (derived) Council -> `ready.ts`: [ready UC1](../../../src/spec/ready.spec.md#uc1--check-whether-a-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E11`.
  <!-- ail sdd.from: R496, ../../../src/spec/ready.ts -->
- **R496.6** (derived) `statement-update.ts` -> `write.ts`: [write UC1](../../../src/spec/write.spec.md#uc1--write-an-edit-set-a1). Tests: vitest tests `src/spec/write.test.ts#E14`.
  <!-- ail sdd.from: R496, ../../../src/spec/write.ts -->

## R497

- **R497.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E16`, `src/spec/spec-entry.test.ts#E17`.
  <!-- ail sdd.from: R497, ../../../src/spec/spec-entry.ts -->

## R498

- **R498.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E13`.
  <!-- ail sdd.from: R498, ../../../src/spec/create.ts -->
- **R498.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E5`.
  <!-- ail sdd.from: R498, ../../../src/spec/statement-update.ts -->
- **R498.3** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E12`, `src/spec/spec-create.test.ts#E15`, `src/spec/spec-create.test.ts#E16`.
  <!-- ail sdd.from: R498, ../../../src/spec/spec-create.ts -->
- **R498.4** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E1`, `src/spec/spec-entry.test.ts#E2`, `src/spec/spec-entry.test.ts#E3`.
  <!-- ail sdd.from: R498, ../../../src/spec/spec-entry.ts -->
- **R498.5** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E1`, `src/spec/refwrite.test.ts#E2`, `src/spec/refwrite.test.ts#E3`, `src/spec/refwrite.test.ts#E4`.
  <!-- ail sdd.from: R498, ../../../src/spec/refwrite.ts -->
- **R498.6** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E27`.
  <!-- ail sdd.from: R498, ../../../src/spec/spec-move.ts; sdd.decided-by: Council 2026-12-20 {CQ4, O65} -->
- **R498.7** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E21`.
  <!-- ail sdd.from: R498, ../../../src/spec/statement-remove.ts; sdd.decided-by: Council 2026-12-20 {CQ4, O65} -->

## R499


- **R499.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E13`.
  <!-- ail sdd.from: R499, ../../../src/spec/resolve.ts -->
- **R499.2** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E6`.
  <!-- ail sdd.from: R499, ../../../src/spec/reference.ts -->

## R500


- **R500.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E14`.
  <!-- ail sdd.from: R500, ../../../src/spec/resolve.ts -->
- **R500.2** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E6`.
  <!-- ail sdd.from: R500, ../../../src/spec/reference.ts -->
- **R500.3** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E6`.
  <!-- ail sdd.from: R500, ../../../src/spec/spec-entry.ts -->

## R501


- **R501.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E35`.
  <!-- ail sdd.from: R501, ../../../src/spec/folder-check.ts -->
- **R501.2** (derived) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E19`, `src/spec/statement.test.ts#E29`.
  <!-- ail sdd.from: R501, ../../../src/spec/statement.ts -->
- **R501.3** (derived) `folder-check.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E19`, `src/spec/resolve.test.ts#E32`.
  <!-- ail sdd.from: R501, ../../../src/spec/resolve.ts -->
- **R501.4** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E1`.
  <!-- ail sdd.from: R501, ../../../src/spec/reference.ts -->
- **R501.5** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E15`.
  <!-- ail sdd.from: R501, ../../../src/spec/create.ts -->
- **R501.6** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E8`.
  <!-- ail sdd.from: R501, ../../../src/spec/refwrite.ts -->

## R502


- **R502.1** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E10`.
  <!-- ail sdd.from: R502, ../../../src/spec/integrity.ts -->
- **R502.2** (derived) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E29`.
  <!-- ail sdd.from: R502, ../../../src/spec/statement.ts -->
- **R502.3** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E23`.
  <!-- ail sdd.from: R502, ../../../src/spec/resolve.ts -->

## R503


- **R503.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E36`.
  <!-- ail sdd.from: R503, ../../../src/spec/folder-check.ts -->
- **R503.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`.
  <!-- ail sdd.from: R503, ../../../src/spec/integrity.ts -->
- **R503.3** (derived) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E3`.
  <!-- ail sdd.from: R503, ../../../src/spec/entries.ts -->
- **R503.4** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E19`.
  <!-- ail sdd.from: R503, ../../../src/spec/statement-update.ts -->
- **R503.5** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E15`, `src/spec/spec-create.test.ts#E16`, `src/spec/spec-create.test.ts#E20`.
  <!-- ail sdd.from: R503, ../../../src/spec/spec-create.ts -->
- **R503.6** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E2`, `src/spec/spec-entry.test.ts#E5`.
  <!-- ail sdd.from: R503, ../../../src/spec/spec-entry.ts -->
- **R503.7** (derived) `statement-update.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E4`.
  <!-- ail sdd.from: R503, ../../../src/spec/refwrite.ts -->

## R504


- **R504.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E36`.
  <!-- ail sdd.from: R504, ../../../src/spec/folder-check.ts -->
- **R504.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`.
  <!-- ail sdd.from: R504, ../../../src/spec/integrity.ts -->
- **R504.3** (derived) `integrity.ts` -> `entries.ts`: [entries UC1](../../../src/spec/entries.spec.md#uc1--read-the-records-a1). Tests: vitest tests `src/spec/entries.test.ts#E3`.
  <!-- ail sdd.from: R504, ../../../src/spec/entries.ts -->
- **R504.4** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E21`.
  <!-- ail sdd.from: R504, ../../../src/spec/spec-create.ts -->
- **R504.5** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E8`.
  <!-- ail sdd.from: R504, ../../../src/spec/spec-entry.ts -->

## R505

- **R505.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`.
  <!-- ail sdd.from: R505, ../../../src/spec/statement-remove.ts -->
- **R505.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E11`.
  <!-- ail sdd.from: R505, ../../../src/spec/statement-renumber.ts -->
- **R505.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E7`.
  <!-- ail sdd.from: R505, ../../../src/spec/statement-move.ts -->

## R506

- **R506.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E11`.
  <!-- ail sdd.from: R506, ../../../src/spec/create.ts -->
- **R506.2** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E14`.
  <!-- ail sdd.from: R506, ../../../src/spec/statement-move.ts -->

## R507


- **R507.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E36`.
  <!-- ail sdd.from: R507, ../../../src/spec/folder-check.ts -->
- **R507.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E6`, `src/spec/integrity.test.ts#E7`.
  <!-- ail sdd.from: R507, ../../../src/spec/integrity.ts -->
- **R507.3** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E24`.
  <!-- ail sdd.from: R507, ../../../src/spec/resolve.ts -->
- **R507.4** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E23`.
  <!-- ail sdd.from: R507, ../../../src/spec/spec-create.ts -->
- **R507.5** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E7`.
  <!-- ail sdd.from: R507, ../../../src/spec/spec-entry.ts -->

## R508


- **R508.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E35`.
  <!-- ail sdd.from: R508, ../../../src/spec/folder-check.ts -->
- **R508.2** (derived) `folder-check.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E32`.
  <!-- ail sdd.from: R508, ../../../src/spec/resolve.ts -->

## R509


- **R509.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E36`.
  <!-- ail sdd.from: R509, ../../../src/spec/folder-check.ts -->
- **R509.2** (derived) `folder-check.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E7`.
  <!-- ail sdd.from: R509, ../../../src/spec/integrity.ts -->
- **R509.3** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E1`.
  <!-- ail sdd.from: R509, ../../../src/spec/spec-create.ts -->
- **R509.4** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E9`.
  <!-- ail sdd.from: R509, ../../../src/spec/spec-entry.ts -->
- **R509.5** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E17`.
  <!-- ail sdd.from: R509, ../../../src/spec/spec-move.ts -->

## R510


- **R510.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E16`.
  <!-- ail sdd.from: R510, ../../../src/spec/resolve.ts -->
- **R510.2** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E2`, `src/spec/reference.test.ts#E5`.
  <!-- ail sdd.from: R510, ../../../src/spec/reference.ts -->

## R512

- **R512.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E15`.
  <!-- ail sdd.from: R512, ../../../src/spec/create.ts -->
- **R512.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E17`, `src/spec/statement-update.test.ts#E18`.
  <!-- ail sdd.from: R512, ../../../src/spec/statement-update.ts -->

## R513

- **R513.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E3`, `src/spec/spec-entry.test.ts#E17`.
  <!-- ail sdd.from: R513, ../../../src/spec/spec-entry.ts -->

## R514


- **R514.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E24`.
  <!-- ail sdd.from: R514, ../../../src/spec/resolve.ts -->
- **R514.2** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E16`.
  <!-- ail sdd.from: R514, ../../../src/spec/create.ts -->
- **R514.3** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E3`, `src/spec/spec-entry.test.ts#E14`.
  <!-- ail sdd.from: R514, ../../../src/spec/spec-entry.ts -->
- **R514.4** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E3`, `src/spec/refwrite.test.ts#E10`.
  <!-- ail sdd.from: R514, ../../../src/spec/refwrite.ts -->

## R515

- **R515.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E18`.
  <!-- ail sdd.from: R515, ../../../src/spec/spec-entry.ts -->
- **R515.2** (derived) Council -> `project.ts`: [project UC1](../../../src/spec/project.spec.md#uc1--check-the-project-a1). Tests: vitest tests `src/spec/project.test.ts#E29`.
  <!-- ail sdd.from: R515, ../../../src/spec/project.ts -->

## R517


- **R517.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E15`.
  <!-- ail sdd.from: R517, ../../../src/spec/resolve.ts -->
- **R517.2** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E6`.
  <!-- ail sdd.from: R517, ../../../src/spec/spec-entry.ts -->

## R518


- **R518.1** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E4`.
  <!-- ail sdd.from: R518, ../../../src/spec/integrity.ts -->
- **R518.2** (derived) Council -> `statement.ts`: [statement UC1](../../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E29`.
  <!-- ail sdd.from: R518, ../../../src/spec/statement.ts -->
- **R518.3** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E15`.
  <!-- ail sdd.from: R518, ../../../src/spec/create.ts -->
- **R518.4** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E17`.
  <!-- ail sdd.from: R518, ../../../src/spec/statement-update.ts -->
- **R518.5** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E11`, `src/spec/spec-entry.test.ts#E13`.
  <!-- ail sdd.from: R518, ../../../src/spec/spec-entry.ts -->
- **R518.6** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E1`, `src/spec/spec-format.test.ts#E7`.
  <!-- ail sdd.from: R518, ../../../src/spec/spec-format.ts -->
- **R518.7** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E8`.
  <!-- ail sdd.from: R518, ../../../src/spec/refwrite.ts -->

## R519


- **R519.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E20`.
  <!-- ail sdd.from: R519, ../../../src/spec/create.ts -->
- **R519.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E19`.
  <!-- ail sdd.from: R519, ../../../src/spec/statement-update.ts -->

## R520

- **R520.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E1`, `src/spec/spec-urls.test.ts#E12`.
  <!-- ail sdd.from: R520, ../../../src/spec/spec-urls.ts -->

## R521

- **R521.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E2`, `src/spec/spec-urls.test.ts#E13`.
  <!-- ail sdd.from: R521, ../../../src/spec/spec-urls.ts -->

## R522

- **R522.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E3`, `src/spec/spec-urls.test.ts#E4`.
  <!-- ail sdd.from: R522, ../../../src/spec/spec-urls.ts -->

## R523

- **R523.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E5`, `src/spec/spec-urls.test.ts#E6`.
  <!-- ail sdd.from: R523, ../../../src/spec/spec-urls.ts -->

## R524

- **R524.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E7`, `src/spec/spec-urls.test.ts#E8`.
  <!-- ail sdd.from: R524, ../../../src/spec/spec-urls.ts -->

## R525

- **R525.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E9`.
  <!-- ail sdd.from: R525, ../../../src/spec/spec-urls.ts -->

## R526

- **R526.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E10`.
  <!-- ail sdd.from: R526, ../../../src/spec/spec-urls.ts -->

## R527

- **R527.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E11`.
  <!-- ail sdd.from: R527, ../../../src/spec/spec-urls.ts -->

## R528


- **R528.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E11`.
  <!-- ail sdd.from: R528, ../../../src/spec/resolve.ts -->
- **R528.2** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E4`.
  <!-- ail sdd.from: R528, ../../../src/spec/reference.ts -->

## R529

- **R529.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E16`.
  <!-- ail sdd.from: R529, ../../../src/spec/create.ts -->
- **R529.2** (derived) `create.ts` -> `refwrite.ts`: [refwrite UC1](../../../src/spec/refwrite.spec.md#uc1--prepare-the-references-of-a-statement-a1). Tests: vitest tests `src/spec/refwrite.test.ts#E10`.
  <!-- ail sdd.from: R529, ../../../src/spec/refwrite.ts -->

## R530


- **R530.1** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E3`.
  <!-- ail sdd.from: R530, ../../../src/spec/reference.ts -->
- **R530.2** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E7`.
  <!-- ail sdd.from: R530, ../../../src/spec/show.ts -->

## R531


- **R531.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E20`.
  <!-- ail sdd.from: R531, ../../../src/spec/resolve.ts -->
- **R531.2** (derived) `resolve.ts` -> `reference.ts`: [reference UC1](../../../src/spec/reference.spec.md#uc1--read-an-item-a1). Tests: vitest tests `src/spec/reference.test.ts#E1`, `src/spec/reference.test.ts#E2`, `src/spec/reference.test.ts#E3`, `src/spec/reference.test.ts#E4`, `src/spec/reference.test.ts#E5`, `src/spec/reference.test.ts#E6`, `src/spec/reference.test.ts#E7`, `src/spec/reference.test.ts#E8`.
  <!-- ail sdd.from: R531, ../../../src/spec/reference.ts -->

## R532


- **R532.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`.
  <!-- ail sdd.from: R532, ../../../src/spec/resolve.ts -->
- **R532.2** (derived) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E1`.
  <!-- ail sdd.from: R532, ../../../src/spec/labels.ts -->
- **R532.3** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E14`.
  <!-- ail sdd.from: R532, ../../../src/spec/spec-create.ts -->
- **R532.4** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E10`.
  <!-- ail sdd.from: R532, ../../../src/spec/spec-remove.ts -->

## R533


- **R533.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`, `src/spec/project.test.ts#E27`.
  <!-- ail sdd.from: R533, ../../../src/spec/resolve.ts -->
- **R533.2** (derived) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E6`, `src/spec/labels.test.ts#E7`.
  <!-- ail sdd.from: R533, ../../../src/spec/labels.ts -->
- **R533.3** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E1`, `src/spec/spec-urls.test.ts#E12`.
  <!-- ail sdd.from: R533, ../../../src/spec/spec-urls.ts -->

## R534


- **R534.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E18`.
  <!-- ail sdd.from: R534, ../../../src/spec/resolve.ts -->
- **R534.2** (derived) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E1`, `src/spec/labels.test.ts#E10`.
  <!-- ail sdd.from: R534, ../../../src/spec/labels.ts -->
- **R534.3** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E1`, `src/spec/spec-urls.test.ts#E12`.
  <!-- ail sdd.from: R534, ../../../src/spec/spec-urls.ts -->

## R535

- **R535.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E9`, `src/spec/statement-update.test.ts#E11`, `src/spec/statement-update.test.ts#E14`, `src/spec/statement-update.test.ts#E35`, `src/spec/statement-update.test.ts#E56`, `src/spec/statement-update.test.ts#E60`.
  <!-- ail sdd.from: R535, ../../../src/spec/statement-update.ts -->
- **R535.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E9`.
  <!-- ail sdd.from: R535, ../../../src/spec/statement-renumber.ts -->
- **R535.3** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E5`.
  <!-- ail sdd.from: R535, ../../../src/spec/spec-entry.ts -->
- **R535.4** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E10`.
  <!-- ail sdd.from: R535, ../../../src/spec/statement-move.ts -->
- **R535.5** (derived) Council -> `spec-format.ts`: [spec-format UC1](../../../src/spec/spec-format.spec.md#uc1--format-the-reference-lists-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-format.test.ts#E12`.
  <!-- ail sdd.from: R535, ../../../src/spec/spec-format.ts -->
- **R535.6** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E30`.
  <!-- ail sdd.from: R535, ../../../src/spec/spec-move.ts -->

## R536

- **R536.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E14`.
  <!-- ail sdd.from: R536, ../../../src/spec/statement-remove.ts -->
- **R536.2** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E11`.
  <!-- ail sdd.from: R536, ../../../src/spec/statement-renumber.ts -->
- **R536.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E6`, `src/spec/statement-move.test.ts#E7`, `src/spec/statement-move.test.ts#E24`.
  <!-- ail sdd.from: R536, ../../../src/spec/statement-move.ts -->
- **R536.4** (derived) `project.ts` -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E15`.
  <!-- ail sdd.from: R536, ../../../src/spec/integrity.ts -->

## R537

- **R537.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E4`, `src/spec/spec-create.test.ts#E7`.
  <!-- ail sdd.from: R537, ../../../src/spec/spec-create.ts -->

## R538

- **R538.1** (derived) Council -> `spec-entry.ts`: [spec-entry UC1](../../../src/spec/spec-entry.spec.md#uc1--change-a-spec-files-keyed-record-a1). Tests: vitest tests `src/spec/spec-entry.test.ts#E1`, `src/spec/spec-entry.test.ts#E6`.
  <!-- ail sdd.from: R538, ../../../src/spec/spec-entry.ts -->
- **R538.2** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E13`.
  <!-- ail sdd.from: R538, ../../../src/spec/spec-create.ts -->

## R539

- **R539.1** (derived) Council -> `spec-move.ts`: [spec-move UC1](../../../src/spec/spec-move.spec.md#uc1--move-or-rename-a-spec-file-or-a-specs-folder-a1). Tests: vitest tests `src/spec/spec-move.test.ts#E23`.
  <!-- ail sdd.from: R539, ../../../src/spec/spec-move.ts -->

## R540

- **R540.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E15`.
  <!-- ail sdd.from: R540, ../../../src/spec/statement-move.ts -->

## R541

- **R541.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E10`.
  <!-- ail sdd.from: R541, ../../../src/spec/statement-move.ts -->

## R542

- **R542.1** (derived) Council -> `spec-urls.ts`: [spec-urls UC1](../../../src/spec/spec-urls.spec.md#uc1--verify-the-urls-of-the-spec-set-a1). Tests: vitest tests `src/spec/spec-urls.test.ts#E1`, `src/spec/spec-urls.test.ts#E2`, `src/spec/spec-urls.test.ts#E13`.
  <!-- ail sdd.from: R542, ../../../src/spec/spec-urls.ts -->

## R546

- **R546.1** (derived) `resolve.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/labels.test.ts#E2`, `src/spec/labels.test.ts#E3`, `src/spec/labels.test.ts#E4`, `src/spec/labels.test.ts#E5`.
  <!-- ail sdd.from: R546, ../../../src/spec/labels.ts -->
- **R546.2** (derived) `integrity.ts` -> `labels.ts`: [labels UC1](../../../src/spec/labels.spec.md#uc1--read-the-labels-of-a-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E5`.
  <!-- ail sdd.from: R546, ../../../src/spec/labels.ts; sdd.decided-by: Council 2026-12-20 {CQ4, O68} -->
- **R546.3** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E4`, `src/spec/folder-check.test.ts#E24`.
  <!-- ail sdd.from: R546, ../../../src/spec/folder-check.ts; sdd.decided-by: Council 2026-12-20 {CQ4, O68} -->

## R547

- **R547.1** (derived) Council -> `spec-remove.ts`: [spec-remove UC1](../../../src/spec/spec-remove.spec.md#uc1--remove-a-spec-file-a1). Tests: vitest tests `src/spec/spec-remove.test.ts#E22`.
  <!-- ail sdd.from: R547, ../../../src/spec/spec-remove.ts -->

## R548

- **R548.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E31`, `src/spec/statement-update.test.ts#E32`, `src/spec/statement-update.test.ts#E33`.
  <!-- ail sdd.from: R548, ../../../src/spec/statement-update.ts -->
- **R548.2** (derived) Council -> `show.ts`: [show UC1](../../../src/spec/show.spec.md#uc1--read-a-statement-a1). Tests: vitest tests `src/spec/show.test.ts#E12`.
  <!-- ail sdd.from: R548, ../../../src/spec/show.ts -->
- **R548.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E22`.
  <!-- ail sdd.from: R548, ../../../src/spec/statement-remove.ts -->
- **R548.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E20`.
  <!-- ail sdd.from: R548, ../../../src/spec/statement-renumber.ts -->
- **R548.5** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E20`.
  <!-- ail sdd.from: R548, ../../../src/spec/statement-move.ts -->

## R549

- **R549.1** (derived) Council -> `integrity.ts`: [integrity UC1](../../../src/spec/integrity.spec.md#uc1--judge-one-spec-file-a1). Tests: vitest tests `src/spec/integrity.test.ts#E13`.
  <!-- ail sdd.from: R549, ../../../src/spec/integrity.ts -->

## R339

- **R339.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E28`, `src/spec/resolve.test.ts#E31`.
  <!-- ail sdd.from: R339, ../../../src/spec/resolve.ts -->

## R437

- **R437.1** (derived) `integrity.ts` -> `resolve.ts`: [resolve UC1](../../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E2`, `src/spec/resolve.test.ts#E28`.
  <!-- ail sdd.from: R437, ../../../src/spec/resolve.ts -->

## R550

- **R550.1** (derived) Council -> `prose.ts`: [prose UC1](../../../src/spec/prose.spec.md#uc1--write-a-sections-prose-a1). Tests: vitest tests `src/spec/prose.test.ts#E1`, `src/spec/prose.test.ts#E2`.
  <!-- ail sdd.from: R550, ../../../src/spec/prose.ts -->

## R551

- **R551.1** (derived) Council -> `prose.ts`: [prose UC1](../../../src/spec/prose.spec.md#uc1--write-a-sections-prose-a1). Tests: vitest tests `src/spec/prose.test.ts#E3`.
  <!-- ail sdd.from: R551, ../../../src/spec/prose.ts -->

## R552

- **R552.1** (derived) Council -> `prose.ts`: [prose UC1](../../../src/spec/prose.spec.md#uc1--write-a-sections-prose-a1). Tests: vitest tests `src/spec/prose.test.ts#E4`, `src/spec/prose.test.ts#E5`, `src/spec/prose.test.ts#E6`.
  <!-- ail sdd.from: R552, ../../../src/spec/prose.ts -->

## R553

- **R553.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E34`.
  <!-- ail sdd.from: R553, ../../../src/spec/spec-create.ts -->

## R554

- **R554.1** (derived) Council -> `spec-create.ts`: [spec-create UC1](../../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E35`.
  <!-- ail sdd.from: R554, ../../../src/spec/spec-create.ts -->

## R555

- **R555.1** (derived) Council -> `section-move.ts`: [section-move UC1](../../../src/spec/section-move.spec.md#uc1--move-a-criterions-section-of-a-realization-a1). Tests: vitest tests `src/spec/section-move.test.ts#E1`, `src/spec/section-move.test.ts#E2`.
  <!-- ail sdd.from: R555, ../../../src/spec/section-move.ts -->

## R556

- **R556.1** (derived) Council -> `section-move.ts`: [section-move UC1](../../../src/spec/section-move.spec.md#uc1--move-a-criterions-section-of-a-realization-a1). Tests: vitest tests `src/spec/section-move.test.ts#E3`, `src/spec/section-move.test.ts#E4`, `src/spec/section-move.test.ts#E5`.
  <!-- ail sdd.from: R556, ../../../src/spec/section-move.ts -->

## R557

- **R557.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E39`, `src/spec/statement-update.test.ts#E41`.
  <!-- ail sdd.from: R557, statement-update -->

## R558

- **R558.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E40`.
  <!-- ail sdd.from: R558, statement-update -->

## R559

- **R559.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E41`, `src/spec/statement-update.test.ts#E42`.
  <!-- ail sdd.from: R559, statement-update -->

## R560

- **R560.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E43`.
  <!-- ail sdd.from: R560, statement-update -->

## R561

- **R561.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E44`.
  <!-- ail sdd.from: R561, statement-update -->

## R563

- **R563.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E49`, `src/spec/statement-update.test.ts#E50`, `src/spec/statement-update.test.ts#E51`, `src/spec/statement-update.test.ts#E52`.
  <!-- ail sdd.from: R563, statement-update -->

## R564

- **R564.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E53`, `src/spec/statement-update.test.ts#E54`, `src/spec/statement-update.test.ts#E55`.
  <!-- ail sdd.from: R564, statement-update -->

## Untraced

- R345
- R442
- R562
- R565
- R566
- R577

## R578

- **R578.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E35`, `src/spec/create.test.ts#E38`.
  <!-- ail from: R578, ../../../src/spec/create.ts -->
- **R578.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E60`.
  <!-- ail from: R578, ../../../src/spec/statement-update.ts -->

## R579

- **R579.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E36`, `src/spec/create.test.ts#E37`.
  <!-- ail from: R579, ../../../src/spec/create.ts -->

## R567

- **R567.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E60`, `src/spec/statement-update.test.ts#E61`.
  <!-- ail sdd.from: R567, ../../../src/spec/statement-update.ts -->

## R568

- **R568.1** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E46`, `src/spec/folder-check.test.ts#E47`.
  <!-- ail sdd.from: R568, ../../../src/spec/folder-check.ts -->

## R569

- **R569.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E25`, `src/spec/statement-move.test.ts#E8`.
  <!-- ail sdd.from: R569, ../../../src/spec/statement-move.ts -->

## R570

- **R570.1** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E58`.
  <!-- ail sdd.from: R570, ../../../src/spec/statement-update.ts -->

## R571

- **R571.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E35`, `src/spec/create.test.ts#E36`, `src/spec/create.test.ts#E37`.
  <!-- ail sdd.from: R571, ../../../src/spec/create.ts -->
- **R571.2** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E17`.
  <!-- ail sdd.from: R571, ../../../src/spec/statement-remove.ts -->
- **R571.3** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E3`.
  <!-- ail sdd.from: R571, ../../../src/spec/statement-renumber.ts -->
- **R571.4** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E8`, `src/spec/statement-move.test.ts#E26`.
  <!-- ail sdd.from: R571, ../../../src/spec/statement-move.ts -->
- **R571.5** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E58`.
  <!-- ail sdd.from: R571, ../../../src/spec/statement-update.ts -->
- **R571.6** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E46`, `src/spec/folder-check.test.ts#E47`.
  <!-- ail sdd.from: R571, ../../../src/spec/folder-check.ts -->

## R572

- **R572.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E36`.
  <!-- ail sdd.from: R572, ../../../src/spec/create.ts -->
- **R572.2** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E60`.
  <!-- ail sdd.from: R572, ../../../src/spec/statement-update.ts -->
- **R572.3** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E25`.
  <!-- ail sdd.from: R572, ../../../src/spec/statement-move.ts -->

## R573

- **R573.1** (derived) Council -> `create.ts`: [create UC1](../../../src/spec/create.spec.md#uc1--create-a-statement-a1). Tests: vitest tests `src/spec/create.test.ts#E39`, `src/spec/create.test.ts#E40`.
  <!-- ail sdd.from: R573, ../../../src/spec/create.ts -->
- **R573.2** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E28`.
  <!-- ail sdd.from: R573, ../../../src/spec/statement-move.ts -->
- **R573.3** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E29`.
  <!-- ail sdd.from: R573, ../../../src/spec/statement-remove.ts -->
- **R573.4** (derived) Council -> `statement-renumber.ts`: [statement-renumber UC1](../../../src/spec/statement-renumber.spec.md#uc1--renumber-a-statement-a1). Tests: vitest tests `src/spec/statement-renumber.test.ts#E22`.
  <!-- ail sdd.from: R573, ../../../src/spec/statement-renumber.ts -->
- **R573.5** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E61`.
  <!-- ail sdd.from: R573, ../../../src/spec/statement-update.ts -->
- **R573.6** (derived) Council -> `folder-check.ts`: [folder-check UC1](../../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E46`.
  <!-- ail sdd.from: R573, ../../../src/spec/folder-check.ts -->

## R574

- **R574.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E25`, `src/spec/statement-move.test.ts#E27`.
  <!-- ail sdd.from: R574, ../../../src/spec/statement-move.ts -->
- **R574.2** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E28`.
  <!-- ail sdd.from: R574, ../../../src/spec/statement-remove.ts -->
- **R574.3** (derived) Council -> `statement-update.ts`: [statement-update UC1](../../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E59`.
  <!-- ail sdd.from: R574, ../../../src/spec/statement-update.ts -->

## R575

- **R575.1** (derived) Council -> `statement-move.ts`: [statement-move UC1](../../../src/spec/statement-move.spec.md#uc1--move-a-statement-to-another-spec-a1). Tests: vitest tests `src/spec/statement-move.test.ts#E26`.
  <!-- ail sdd.from: R575, ../../../src/spec/statement-move.ts -->

## R576

- **R576.1** (derived) Council -> `statement-remove.ts`: [statement-remove UC1](../../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E27`.
  <!-- ail sdd.from: R576, ../../../src/spec/statement-remove.ts -->
