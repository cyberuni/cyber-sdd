# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

## Section: Spec integrity

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) from the Council's words: "You need to build a graph and every changes need to go through the graph to ensure things are stable. This could be related to dna work." and "What we need is building cli that manage the graph(s) and changes to the graph."

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q269 O462 and cyber-sdd#289 Q271 O466. The Council's words: "The command is called with direction. e.g. `delete id X`." Read (Q271 O466): the caller decides and the command carries out exactly what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). An agent added this to the What section.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): dropped the long-term-home sentence and the DNA-datum modeling from the What section (N12 holds the home), and the note on how the graph is rebuilt now links G23 and N13. Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent also replaced the fragment on line 8 with a plain sentence: this spec carries out R282 and R295 for the writers (cyber-sdd#289 F113).

Council 2026-12-19, cyber-sdd#289 Q278 O484: the commands also create and remove spec files, and rewrite the references outside the spec files. An agent revised this (induced), as a subagent: the What section now says a spec file's creation and removal also go through the command.

Council 2026-12-19, cyber-sdd#289 Q289 O504, Q290, and Q291. The Council's words: "When working, the command should know about the whole scope to get the correct relative reference. I'm thinking the it should be either scoped by the subject of the spec (skill, plugin, projectm, repository, etc.), so that is can properly detect duplicate references. We may simplify it by reducing the number of scope we manage (e.g. either project or repo). We may use some reference registry (json file should be sufficient) to track the references. When a hand edit occurs, it almost always lead to broken reference. And how to fix is a judgement call. Another way is relying on the AST of AIL, making reference first class." and "The registry is a interim solution before AST is ready. I need to get this working so thas I can use SDD to build at proper AST for AIL. Then we can get rid of the registry". Read: references resolve within one scope, the project (Q289 O504); a registry for each project holds the current graph and its retired IDs, current state only, until an AIL syntax tree with references as first-class nodes, a later feature built with SDD, removes it (Q290, Q291). For the registry's life this supersedes cyber-sdd#289 Q155 O385. An agent revised the What section (induced), as a subagent: the sentence "The graph is rebuilt from the files on each run (G23) and holds no history (N13)" now says that references resolve within one project (R385) and that a registry holds the graph's current state and retired IDs (G23), and no history of statements (N13), until the syntax tree replaces it (N18).

Council 2026-12-19, cyber-sdd#289 Q281 O488, on cyber-sdd#289 F138: the What section's sentence "A write that would leave the graph invalid is refused" stays, read as R384 says: a write is refused only for an invalid reference it creates or leaves among the references it touches. An agent left the sentence as it is.

Council 2026-12-19, cyber-sdd#289 Q294 O536: there is no sync command; each command that changes the spec set first records the files' state in the registry. An agent revised the What section, as a subagent: the registry sentence now says that each such command first records the files' state in the registry and writes it only from a state that holds no invalid reference (UC29).

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised the What section, as a subagent: the registry sentence's "first records the files' state in it, and writes it only from a state that holds no invalid reference" now reads that each such command first records in it the files' state of each statement whose references are all valid, so it never holds an invalid reference and a break elsewhere blocks no command.

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised the What section, as a subagent: a removal that names no successor while anything still cites the statement marks it to be removed, and the agent repairs each citer before a second removal completes it (UC21.12); and a statement removed by hand while still cited stays in the registry, marked to be removed, until nothing cites it (UC29.4).

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised the What section, as a subagent: it says design specs nest to any depth under the project (R413) and the command line works as an editor, each structural change rewriting every reference that names what moved (UC25, UC26, UC30).

Council 2026-12-19, cyber-sdd#289 Q314 O563: the nesting rules go in the spec now; the split of this spec itself, into a reference-resolution child and an interim-registry child (cyber-sdd#289 Q301 O532), is made with the built commands as their first real use (UC26 to create each child, UC25 to move each statement), and the README stays whole until then. O564 was not chosen. No statement places it: it is a step of the build, recorded as a design note in realization.md, since a criterion that names this spec's own split would be a task (V8).

Council 2026-12-19, cyber-sdd#289 Q331, the Council's own direction: "You are applying the Truss model wrong. Let's revert what you have changed about Truss. Let's focus on the registry and the project. Look at the project as a whole and update the registry as you resolve the references. We do support relative references, just like import statement do." Read as: the commands and the check read the project as a whole, and resolving the references and updating the registry happen in one pass over the project, the registry recording what was resolved (R434); a reference may be written relative to the citing file and resolves from the citing file's folder, as an import does, and a move or rename rewrites each relative reference that would no longer resolve, as an editor updates imports (R435, R436, cyber-sdd#289 Q313 O562). It withdraws cyber-sdd#289 Q322 (the Truss frame), cyber-sdd#289 Q323 O581, and cyber-sdd#289 Q325 O585; the commits that placed them were reverted (4e024195), and no statement here places them.

Council 2026-12-19, cyber-sdd#289 Q317: "q317: retract. nested specs exists. The parent contains references. Can make them the same by moving the references to a different file? I think still it is ok to differentiate them, but their difference are minimal." This retracts cyber-sdd#289 Q317 O580 (no spec kinds): design specs are still told apart as parent and child, the difference between them is small, and R413 stays as it was. The commands still keep each spec's link to its parent's terms and its table of children current (R438). Council 2026-12-19, cyber-sdd#289 Q333 O599: "q333: o599. it is better for spec-controller." A spec that is both a parent and a child carries a child's parts and the parts only a parent carries (R443). O600 (References move to a file of their own, so every spec has the same shape) and O601 (only the root carries References, and any spec with children adds the table of children) were not chosen.

An agent revised the What section, as a subagent, on cyber-sdd#289 F188 (C7, one home) and cyber-sdd#289 Q331: it keeps the problem and the outcome, and links the goals, use cases, and criteria that hold each rule instead of restating them. Each rule it dropped has its home: every change through the command line, and the refusal of a write that would leave an invalid reference, in G18 and R384; the check in G19; the successor repair and the mark to be removed in G20, R315, UC21.12, R406, and R407; the command called with direction in N11 and R343; resolution within one project in R385; nesting in R413; the editor's rewrites in UC25, UC26, UC30, R415, R436, and R439; the registry, its retired IDs, and no history in G23, N13, N18, UC29, R394, R395, and R405. The outcome now also names reading the project as a whole, relative references, and the registry recording what was resolved (cyber-sdd#289 Q331). No rule changed.

An agent added Q320 under Open questions, as a subagent, from cyber-sdd#289 Q320 O575, on cyber-sdd#289 F179: C9 holds this spec several specs' worth, and its split stays deferred to the built commands' first use (cyber-sdd#289 Q314 O563); it is kept open by the Council's choice, so it does not count against readiness. O576 was not chosen. An agent added Q332 under Open questions, as a subagent: which item a bare design-spec ID resolves to when the citing spec does not hold it, now that the project is read as a whole (cyber-sdd#289 Q331, cyber-sdd#289 Q319); R437 and UC24.11 assume O597, and parent R295 is amended to match.

Council 2026-12-19, cyber-sdd#289 Q332, the Council's own option O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". Read as: a bare ID is local, naming an item of the citing spec file; an item of another spec is named by a reference relative to the citing file, `<relative path>#<ID>`, as an import names another module; and the project is the scope the registry covers, knowing every ID used and retired in every spec of the project. O597 and O598 were not chosen. ID uniqueness across the tree (cyber-sdd#289 Q315 O565, V2, R303) is not changed by this decision. Q332 is answered and removed from Open questions.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. Council 2026-12-19, cyber-sdd#289 Q337 O611: "q337: o611." Read as: a number after `#` always means an issue or pull request (R401); a declared key that is a feature folder name of the project is refused, unless it points to that same spec, so `x#R5` never means two things. O612 was not chosen. An agent placed these, as a subagent, in the statements whose entries below name each decision; the What section needed no change. An agent removed UC23.5 and R336, as a subagent: a bare ID now names an item of the citing file only, so no bare ID matches more than one file, and an ambiguous last folder name is refused as R340 says.

An agent relabeled the kept-open item Q320 as Q338, as a subagent: V3 flagged the label Q320, which 4e024195 removed from this spec and dfe01ceb added back, as a removed ID that labels an item again. Q338 carries the same item, cyber-sdd#289 Q320 O575 (C9 kept open; the split is the built commands' first use, cyber-sdd#289 Q314 O563), and keeps its kept-open form, so V9 does not count it. An agent added Q339 under Open questions, as a subagent, from cyber-sdd#289 Q335 O608: whether a functional spec may declare the key `parent`; UC24.15 and R448 assume O613, and O614 is written. It is assumed.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent reworded, as a subagent, the sentence "A cited statement not defined here, such as R282 or R295, is the parent's" to the current rule: a bare ID names an item of this file, and an item of the parent is cited `parent#<ID>` (R437, R386, cyber-sdd#289 Q332 O603). The terms K1 to K11 and K13 and R282 and R295 in that paragraph are now written parent#K1 to parent#K11, parent#K13, parent#R282, and parent#R295.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root design spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised, as a subagent, the paragraph under the title: the terms and statements of the parent, the project's root design spec, are cited `#K1..#K11`, `#K13`, `#R282`, and `#R295`, and an item of the parent is cited `#<ID>`, no longer `parent#<ID>`; the range is written with `..` (cyber-sdd#289 Q359). It also revised the What section: the command line writes each reference it adds or rewrites in one form (R472), and a format command drops each duplicate a reference list holds (UC33, cyber-sdd#289 Q354 O645).

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Read as O682, on judge finding cyber-sdd#289 F237 (how far a qualifier carries): a qualifier covers the one ID written after it, or the braced group written after it, as `import { a, b } from 'x'` covers its names, as in `session#{R42, R43}` and `/#{R195, R286}`; a bare ID always names an item of the citing file, wherever it sits in the list; a decision or issue item qualifies nothing; and the formatter gathers the items of one file into one braced group. It retires the carry-forward of R338 and UC24.2, by which a bare ID took the qualifier of a qualified ID before it in the list, and it supersedes the agent choice cyber-sdd#289 Q370 O672 of the last Write (a range of the root written `#K1..#K11`, each end qualified): a range of another file is written inside a group, as `/#{K1..K11}`. It also settles cyber-sdd#289 F236 (where an added item goes: R482) and cyber-sdd#289 F241 (a qualified range: R481).

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Read as O679, on judge finding cyber-sdd#289 F246: an item of the root design spec is written `/#<ID>`, the `/` read as the root of the spec tree as an absolute import is; a shell leaves it alone where it reads an unquoted `#R282` as the start of a comment, so `sdd remove G20 #R282` can no longer run silently as a removal with no successor, and no folder can be named `/`. It settles and supersedes the tentative cyber-sdd#289 Q358 O655 (`#<ID>`, with nothing before the `#`), so UC24.8 and R414 are approved, and the statements judge finding cyber-sdd#289 F233 named for spelling a tentative form, UC25.11, UC30.13, R457, and the parent's R295, now cite an approved one.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". Read as O674, on judge finding cyber-sdd#289 F239: two items of one list whose covered statements overlap are a duplicate wherever each sits in the list, so overlapping ranges, as `R1..R5, R4..R8`, and a range inside a range, as `R1..R5, R2..R4`, fail the check; and as O663, on cyber-sdd#289 Q365: the formatter merges overlapping or adjacent ranges of one spec file into one range now, not later. The Council's earlier words on Q365, "q365 o662: that can be an improvement.", were asked again since O674 reverses O662; O663 withdraws the agent choice cyber-sdd#289 Q365 O662 of the last Write (the formatter does not merge overlapping ranges). cyber-sdd#289 Q366 O664 stands: an ID next to a range is not a check failure, and only the formatter changes it.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." The Council's message labels it "q364 o658"; it answers Q363, whose agent choice O658 of the last Write had a design spec cite a functional spec's item by a path relative to the citing file. Read as O680: a design spec keeps, at the top of its file, a keyed record of the functional specs it cites by key, as the components or code that implement it, the mirror of a functional spec's `implements:`, and cites their items `<key>#<ID>`; a relative path stays valid when read, and the form a command writes is the key (R472, R487). It supersedes O658. The record's name, `implementedBy:`, is an agent's choice.

Council 2026-12-19, on cyber-sdd#289 F244, the Council's words: "Reword R446 (Recommended)". Read as: since cyber-sdd#289 Q356 O650 has a command add an `implements:` entry for a file a functional spec only cites by key, a functional spec's `implements:` maps each key to a file the spec implements or cites by key (R446, UC24.13).

An agent revised, as a subagent, the paragraph under the title: the parent's terms are cited `/#{K1..K11, K13}` and its items `/#<ID>`, several as one braced group (cyber-sdd#289 Q372 O682, Q373 O679); and the What section: the format command also groups and merges a list's items (UC33). An agent removed, as a subagent, UC20.10, UC20.11, UC24.2, UC33.4, and R338, which rested on the carry-forward cyber-sdd#289 Q372 O682 retires: R338 is replaced by R481 and UC24.2 by UC24.18, which qualify several IDs with one qualifier by a braced group; UC20.10, UC20.11, and UC33.4 have no successor, since with a bare ID local wherever it sits no add, removal, rewrite, or drop changes what another item names. Each citing statement's entry names the removal.

Council 2026-12-19, cyber-sdd#289 F234, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." and cyber-sdd#289 F235, F238, F240, F242, F243, F245, and F247. An agent fixed, as a subagent, each in the statements whose entries name it: the root realization's key form in the parent and in implement (F234, recorded in their own records); the write form of a realization key and an Untraced line (F235, R472, UC24.17); a deterministic formatter (F238, R474..R478); ranges under a move and an update's removal (F240, UC20.12, UC25.13, R485, R486); a realization key as its whole section and the resolution of a bare ID in an edge's annotation (F242, R483, R484, UC24.16); a verdict row's `Inputs` cell as hash inputs, not references (F243, R480, after reading `src/verdicts/hash.spec.md`, whose cell lists `<path>@<hash>` inputs and goes stale when one changes); the test-name and recorded-beside cases of the bare-ID write form (F245, R472, UC24.17); and the bold `**serves:**` bullets of functional specs, which the parent's R286 quotes as `parent#R6`, left as they are with a design note in realization.md (F247). No Council question was raised for these.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Read as O715: every spec file may carry two keyed records, `implements:`, the files it implements, as a functional spec implements a design spec, and `imports:`, the files it names only to cite their items; the keys of both are cited `<key>#<ID>`, an `implements:` entry also being an import, and a key is unique across both records of one file (UC24.12, UC24.13, R445, R446). The design spec's `implementedBy:` record placed for cyber-sdd#289 Q363 O680 is dropped: who implements a design spec is read from the functional specs' `implements:`, which the registry can derive, and a design spec that cites a functional spec's item declares it in its `imports:`, which carries out O680's "import syntax to key them". A command that needs a key the citing file lacks adds an `imports:` entry and says so (R473). This supersedes O680's `implementedBy:` record, and the Council's earlier rename of `implementedBy` to `implemented-by` is moot. It also supersedes the wording of R446 and UC24.13 the Council approved on cyber-sdd#289 F244, "implements or cites by key": citing only now goes to `imports:`. Judge findings cyber-sdd#289 F259 and F260, on `implementedBy:`, dissolve with it; cyber-sdd#289 F255 is settled in R320 and R322, which name a key of the file's `implements:` or `imports:` record. cyber-sdd#289 Q378 is moot under this decision and nothing places it.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. Read as O716: `/` means the project's tree of design specs, `.agents/spec/`, throughout, so `/billing#R7` names R7 of `.agents/spec/billing/` and `/billing/invoices#{R1..R4, R9}` items of its child, as `/#R12` names the root's (UC24.1, R337). It changes the write form (R472, UC24.17) and the read form (R337, UC24.1, UC24.4), and supersedes cyber-sdd#289 Q355's unrooted folder path, `a/b#UC1`, now `/a/b#UC1`. An agent chose, with the fewest changes, that the unrooted path and the last folder name alone stay valid on read while they name one design spec (UC24.20, R489, induced), as cyber-sdd#289 Q360's "short names need to be resolvable" kept them; it is put to the Council as cyber-sdd#289 Q390. This spec's own design spec items that illustrate the write form are rewritten rooted; its realization's Untraced lines, `spec-integrity#R<n>`, stay in the unrooted read form until a command rewrites them.

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. Read as O706, on judge finding cyber-sdd#289 F252: `UC20..UC22` covers UC20, UC21, and UC22 and no `UC21.<m>`, `UC21.1..UC21.5` covers UC21.1 to UC21.5, and two items are next to each other only at the same level (UC24.21, R490, R475).

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Read as O708 with the Council's addition, on judge finding cyber-sdd#289 F254: removing a spec file that another file's `implements:` or `imports:` names follows the to-be-removed approach of a statement's removal (cyber-sdd#289 Q305 O544, Q307 O547, `sdd.removing`): the first removal marks the file to be removed and names each entry and citer; the agent adjusts them; a second removal completes it and drops, in the same all-or-nothing change, each entry no `<key>#<ID>` uses, and it is refused while one still does (UC27.9, UC27.10, R494, R495). UC27.8 and R488, which dropped an `implementedBy:` entry, are removed with UC27.10 and R495 as their successors.

Council 2026-12-19, cyber-sdd#289 Q387: the Council confirmed as approved that the old `#<ID>` root form no longer resolves and that a qualified range is written only inside braces. UC24.8, R414, UC24.18, and R481 already held that state; their entries record the confirmation.

An agent removed, as a subagent, UC24.19 and R487, the design spec's `implementedBy:` record (cyber-sdd#289 Q388 O715), with UC24.12 and R445 as their successors, which now resolve a `<key>#<ID>` item through either record of any spec file; and UC27.8 and R488 (cyber-sdd#289 Q386 O708), with UC27.10 and R495 as their successors. Each citing statement's entry names the removal, and root R295 is revised in its own record.

Judge round 15, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F248 (R457's `/#<new ID>`); F249 (R474 and UC33's first clause limited to items that name the same statement or are written alike where no range covers the other, and a range covering only its own spec file's IDs, UC24.21, R490); F250 (an add or a remove matched by the same statement or the same range as written; an added item that covers a statement in common is refused, UC20.13, R492; a range removed that the list does not hold as written is refused, UC20.12, R486); F251 (a braced group's members count as items, R491, a group of one range keeping its braces); F253 (realization edge annotations rewritten on a move and a renumbering, R483, R370, R323); F256 (the write commands take reference forms and refuse an ambiguous bare ID, R493, UC20.14, UC21.16, UC22.10, UC25.14); F258 (UC24.8's "in a design spec's file, a realization key, or an Untraced line"); and F261 (R482's "the first such group in list order"). No Council question was raised for these.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q390, whether the unrooted design spec path and the last folder name alone stay valid on read (O719 both stay valid, chosen, UC24.20, R489; O720 only the rooted form resolves, so UC24.14, R447, UC26.9, R439, UC26.10, UC30.12, and R449 could go and every unrooted reference, this realization's keys among them, is rewritten; O721 the unrooted full path stays and the last folder name alone goes); cyber-sdd#289 Q391, whether an `imports:` entry may name a file that is not a spec, as a research dossier's `evidence.md` (O722 spec files only, as `implements:`, chosen, UC32.5, R469; O723 any file whose items are cited); cyber-sdd#289 Q392, whether a spec file that no entry names, but whose statements are cited, is also marked to be removed (O724 no, UC27.2 and R383 refuse it as before, chosen; O725 yes, marked as UC27.9 marks a named file); cyber-sdd#289 Q393, what adding an ID that a range of the list covers does, as R3 to a list that holds `R1..R5` (O726 refused, naming the range, chosen, UC20.13, R492, as an overlapping range is; O727 said to be carried already, changing nothing, R348); cyber-sdd#289 Q394, how an entry moves from `imports:` to `implements:` while its key is in use, since a removal is refused while the key is used and an add is refused for a key already declared (O728 UC32 moves an entry between the records, keeping its key, chosen, UC32.8, R497; O729 no move, the agent rewrites each use, removes the entry, and adds it to the other record); and cyber-sdd#289 Q395, what else a spec file's mark to be removed does (O730 the check warns of it and a command refuses a new reference or entry to it, and the mark can be withdrawn, as for a marked statement, chosen, UC27.11, R496; O731 the check warns of it only).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised, as a subagent, the paragraph under the title: the parent's items are cited through the key `parent`, which the file's new `implements:` record declares as `../README.md`, the file on disk, as parent#R282 and parent#{K1..K11, K13}, no longer `/#<ID>`; and the file opts into `ail` through `metadata.ail` in that front matter (parent#{R284, R301}) in place of the `<!-- ail 1.0 -->` line.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Read as O744: a reference names no root and no absolute path, and nothing falls back; the part before a `#` is a key, always one the citing file's `implements:` or `imports:` declares (in `sdd.decided-by`, its `sources:`) and never a folder; a path beginning `./` or `../`, read from the citing file; a path holding a `/` or a `.`, read from the skill root inside a skill and from the citing file's folder outside one (cyber-sdd#289 Q405 O753, quoted below); or a path beginning `~/`, read from the home folder; a path with no `#` cites the whole file. The root design spec is cited through a key as any file is, as parent#R282 through `implements: parent: ../spec.md`, `parent` being an ordinary key (cyber-sdd#289 Q361). The project stays the scope of the registry and of ID uniqueness, with no path syntax (R385). It supersedes cyber-sdd#289 Q373 O679 (`/#<ID>`), Q389 O716 (the rooted folder path, as `/billing#R7`), Q355 (the folder path from the spec folder), the reading of Q360 that short names must resolve, the agent choice Q390 O719 (the unrooted path and the last folder name valid on read), the feature-name part of Q337 O611 and Q342 O619 (a key equal to a design spec's folder name refused, and a folder name equal to a key), what remained of Q316 O567 (a feature named by its folder), and Q345 O628 (an item of the root written `/#`, never relative and never through `parent`). Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Read as O753, with the Agent Skills specification's "use relative paths from the skill root" (https://agentskills.io/specification, File references).

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q403 O749, the Council's words: "q402 q403: ok.": a relative, skill-root, or `~/` path followed by `#` stays valid when read. Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Read as O755: a key follows the Agent Skills `name` rule. Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. They change the write form (UC24.17, R472, R473), the key rule (UC24.13, R446), and the command line (R493, which resolves judge finding cyber-sdd#289 F265), and add UC32.9 and R504 (judge finding cyber-sdd#289 F266).

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." They place a realization's `implements:` and `imports:` (UC24.25, R484), replacing R484's implicit "the design spec beside it", and add a realization's own records and edge annotations to what a move rewrites (R458, R461, R473, R483; judge finding cyber-sdd#289 F267).

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read as O757 with Q407, O760, O762, and O765: `sdd.from` and `sdd.serves` hold only references that resolve, and the decisions a statement rests on move to a new annotation field, `sdd.decided-by`, each item a source, `<key>#<number>` with the key declared in a `sources:` record or `Council <YYYY-MM-DD>`, optionally followed by one label, unbraced, or a braced group of labels, every label after a source (UC24.24, R501, R502). It supersedes, for `sdd.from`, cyber-sdd#289 Q297 O523's bare `Q` and `O` labels checked by form, Q337's "a number after `#` is an issue", the issue form of UC24.7 and R401, the clauses "a decision or issue item qualifies nothing" of G21, UC24.18, and R481, and N17's placing of the decision IDs of this field in a later increment. The annotations of this spec, and of every other, still hold their decision items in `sdd.from`: the statement form allows no `sdd.decided-by` key yet, so they move when the migration the realization's design notes name runs, and this Write left them as they are.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Read as O734: a range whose ends differ in level, in their use case at an extension level, or in prefix does not resolve; the check reports it and the format command never forms one (UC24.21, R490, R475; judge finding cyber-sdd#289 F264). cyber-sdd#289 Q385 O706 stays.

An agent removed, as a subagent, each statement the decisions above leave without a rule: UC24.1 and R337 (the rooted folder path), UC24.4 and R340 (a rooted path or a last folder name refused with candidates), UC24.5 and R386 (an undeclared `parent#<ID>` read as a folder name), and UC24.8 and R414 (`/#<ID>`), each with UC24.12 or R445 as its successor; UC24.6 (an item of another project qualified by where it lives) and UC24.7 and R401 (an issue reference in `sdd.from`), with UC24.24 or R501 as successor; UC25.11 and R457 (a moved reference to the root written `/#`), with UC25.7 or R454 as successor, and UC30.13, with UC30.11; and, with no successor, UC24.14 and R447 (a key equal to a folder name), UC24.20 and R489 (the unrooted path and the last folder name on read), UC26.9 and R439 (rewriting a last folder name a new design spec makes shared), and UC26.10, UC30.12, and R449 (a folder name equal to a key). Each citing statement's entry names the removal, and the realization's Untraced lines for the removed criteria go.

Judge round 16, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F262 (G21's last clause, rewritten to the new model); F263, which dissolves with the fallback cyber-sdd#289 Q396 O744 removes; F264 (UC24.21, R490, R475, under Q397 O734); F265 (R493, under Q398 O737); F266 (UC24.13, UC32.9, R504, under Q399 O738); F267 (UC24.25, R484, R473, R483, R458, UC25.8, R461, under Q400 O741 and Q402 O747); F268 (UC18.10, UC25.15, R506); F269 (UC23.18, R507); and F270 (UC27.11, R496). F271, UC32's Trigger adding "or moves one to the other record", is not applied: the Trigger is approved, and the move it would name rests on the agent choice cyber-sdd#289 Q394 O728, so adding it would put an agent choice under an approved state; it is left for the Council, and UC32's Inputs and UC32.8 already carry the move.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q411, how a command names a key it adds to `imports:` (O766 derived from the file or folder name in kebab case, made unique with `-2`, `-3`, chosen, R498; O767 the caller names it, and a command that needs one it was not given refuses; O768 derived from the file's whole path); Q412, whether a key is unique across `implements:`, `imports:`, and `sources:` (O769 across all three, chosen, UC24.26, R503, as a cold reader suggested; O770 the `sources:` keys apart); Q413, the form of a realization key (O771 the bare `R<n>`, chosen, UC24.27, R505; O772 `<key>#R<n>` through the realization's `implements:` key, as `spec#R5`; O773 keep `<feature>#R<n>` as a form of its own); Q414, whether a key `parent` stays limited to the root design spec (O774 keep UC24.15 and R448, chosen as the fewest changes; O775 remove both, since their reason, a second meaning of `parent#`, went with the built-in `parent#`, and the limit keeps a design spec nested below a child of the root from naming its own parent `parent`; an agent recommends O775); Q415, in which increment the check covers `sdd.decided-by` (O776 the first, chosen, R508; O777 a later one, with only the syntax fixed now); and Q416, whether a commit and a URL stay items of `sdd.from`, checked by their form, since the Council's list of what those lists hold names statements, keys, paths, and whole files (O778 they stay, chosen, root R295 unchanged on them; O779 they leave `sdd.from` as decision items do).

Council 2026-12-20, cyber-sdd#289 Q418 O782, the Council's words: "ok with q411 to q423." Read as O782, on judge finding cyber-sdd#289 F276: a child design spec declares its parent under `imports:`, not `implements:`. An agent moved, as a subagent, this file's front-matter entry `parent: ../README.md` from `implements:` to `imports:`, and revised the paragraph under the title to say so (R509).

Council 2026-12-20, cyber-sdd#289 Q411 to Q423, the Council's words: "ok with q411 to q423." Each answer is read as its chosen option: Q411, the spec states only the property of a derived key (R498, judge finding cyber-sdd#289 F283); Q412 O769, Q413 O771, and Q415 O776 confirm the agent choices UC24.26, R503, UC24.27, R505, and R508, set approved; Q414 O775 removes the limit of a key `parent` to the root design spec (UC24.15, R448, with UC26.11, UC32.1, R467, and R473 dropping their mention of it; judge findings cyber-sdd#289 F279 and F280, F280 moot); Q416, answered by Q417 O780, keeps a URL and a commit ID in `sdd.from`, recognized by their form before the path rule (UC24.28, R510, UC24.10, UC24.22, R499; judge finding cyber-sdd#289 F272); Q418 O782 has a child design spec declare its parent under `imports:` (UC24.12, UC24.29, R509, this file's front matter; judge finding cyber-sdd#289 F276); Q420 O788 has a move copy the source spec's `sources:` entry for a decision key the destination lacks, refused on a key clash (UC25.16, R511; judge finding cyber-sdd#289 F278); Q421 O790 covers `sources:` edits by extending UC32 and lets create and update add `sdd.decided-by` items, refusing invalid ones (UC32, UC32.2, UC32.3, UC32.10, R465, R466, R516, UC18, UC18.11, UC20, UC20.15, R512; judge finding cyber-sdd#289 F278); Q422 O792 names the move between `implements:` and `imports:` in UC32's Trigger, confirming cyber-sdd#289 Q394 O728 (UC32.8, R497 set approved; judge findings cyber-sdd#289 F271 and F279); and Q423 O794 gives `sdd.decided-by` a file source (UC24.24, R501, R508; judge finding cyber-sdd#289 F282). Q419 O786 is answered in the URL form of Q424 O803, below.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803: a relative path that crosses the project's boundary is refused, since a project installed on its own, as from npm, lacks the other project's files, and an `imports:` entry may name a spec file of another project, for now, as the URL of that specific file; the lasting form is deferred. It widens UC23.18, UC32.5, R469, and R507 in that form, and places UC24.30 and R513, with UC24.12, UC24.13, R445, and R446 taking the URL entry. Council 2026-12-20, cyber-sdd#289 Q425: deferred; naming another project by its package name, and specs shipped in npm packages, are not specified. An agent chose, as a subagent, how the check treats a URL entry and each item through it, and whether a command may add one (UC24.31, R514, UC32.5, R469), each put to the Council below.

Judge round 17, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F273 (an item beginning `/` excluded from the skill-root path, UC24.22, R499); F274 (the records removed with a spec file, its own realization among them, do not count as another file naming it, UC27.2, UC27.9, UC27.10, R383, R494, R495); F275 (a realization's own `implements:` and `imports:` are held to a spec file's records by the check, UC32's commands, and a move, UC32.11, R515); F281 (the walk up to a skill root stops at the project's folder, UC24.22, R499); and F284 (the migration items of the realization's design notes gain the bare parent IDs of child specs, the project-rooted paths, and the root realization's front matter). No Council question was raised for these.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q426, whether a child design spec's `implements:` entry naming its parent is enforced (O804 the check reports it and a command refuses to add it or move it there, chosen, UC24.29, R509; O805 the rule is stated and nothing enforces it); Q427, how the check treats an `imports:` entry written as another project's URL and each `<key>#<ID>` through it (O806 the entry and each item checked by form, items not resolved and never rewritten, chosen, UC24.30, UC24.31, R513, R514, as N20 and cyber-sdd#289 Q300 O530 keep other projects' content out; O807 the check fetches the file and resolves the items); Q428, whether a command may add such an entry (O808 the agent adds it through UC32, checked by form, and no command adds one on its own, chosen, UC32.5, R469, R514; O809 no command writes one, it is written by hand only); Q429, whether the refusal of a relative path that leaves the project covers every reference path or only `implements:` and `imports:` entries (O810 the entries only, chosen as the fewest changes, so `sdd.from` paths into the repository's `.research/`, as in N16, R362, and R435's example, stay valid; O811 every path, since the Council's reason, an installed project lacks the files outside it, holds for any path, and those paths become URLs; an agent recommends O811); and Q430, on the Council's note that a realization is in effect the design spec's `implemented-by`, whether the realization keeps its `implements:` entry for the design spec beside it (O812 keep it, as cyber-sdd#289 Q402 O747 set, the realization being an implementer that names what it implements, with no reverse link in the design spec, chosen, nothing changed; O813 drop it, the realization's place beside the design spec being its link; an agent recommends O812, and found only F274's case, the realization counted as another file naming its spec, to adjust, fixed in UC27.9).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On the decided-by items, the Council's words: "f288: all of them are references, shouldn't they follow the name logic already?", and on a URL entry moved into `implements:`: "f286: why move is refused?" Read as O816: `implements:`, `imports:`, and `sources:` are each a record from key to a reference in any form a reference takes, a relative path, a path from the skill root, a path from the home folder, or a URL, a URL checked by its form only; the one refusal of a form is a relative path that leaves the project (Q429 O811); and every item that cites through a key, the `sdd.decided-by` items included, follows one set of rules for adding, removing, duplicates, braced groups, moves, and re-keys. A URL in `implements:` was refused for no reason, so that refusal goes, and with it the refusal of a move of a URL entry into `implements:`. An agent revised, as a subagent, G21, N17, UC18.11, UC23.18, UC24.12, UC24.13, UC24.17, UC24.24, UC24.30, UC24.31, UC25.7, UC25.8, UC30, UC30.10, UC32, UC32.2, UC32.5, UC32.8, R320, R322, R436, R440, R445, R446, R454, R458, R465..R469, R472, R473, R497, R498, R501, R502, R507, R508, R512, R513, and R514, and placed UC24.33 and R518. An agent removed, as a subagent, R516 and UC32.10 (a `sources:` entry must be a URL), with R469 and UC32.5 as their successors, which now hold what an entry of any record is held to; and R511 and UC25.16 (a move copies the source spec's `sources:` entry for a key the destination lacks, refused on a key clash, cyber-sdd#289 Q420 O788), with R454, R458, and R473, and UC25.7 and UC25.8, as their successors, which now move a `sdd.decided-by` item through a key as any item through a key moves, under the agent choice cyber-sdd#289 Q436 below. The file source `<path> D8` of cyber-sdd#289 Q423 O794 is replaced by a reference to the file's item, `<key>#D8` through a `sources:` key or `<path>#D8`, as the Council's words directed an agent to try, under the agent choice cyber-sdd#289 Q433 below. No statement cited the removed ones but each other.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. Read as O811: the refusal of a relative path that leaves the project covers every path the project's files hold, a `sdd.from`, `sdd.serves`, or `sdd.decided-by` item and every record entry among them, since the Council's reason, an installed project lacks the files outside it, holds for any path; a file outside the project, as the repository's `.research/` dossiers outside `packages/cyber-sdd`, is named by its URL. An agent placed, as a subagent, UC24.32 and R517, and revised G21, UC24.10, UC24.30, UC32.5, R385, R435, R469, R507, and R513; it rewrote this spec's own such paths as URLs: the sources of N16 and R362, and the examples of R435 (now a dossier beside the citing file) and of UC24.24 and R501 (now `research#D8`). A path from `packages/cyber-sdd/.agents/spec/spec-integrity/` to `../../../src/` stays inside the project. The root realization's link to ADR-0040, which leaves the project, is rewritten as its URL too, and root R295 is revised in its own record.

Council 2026-12-20, cyber-sdd#289 Q426 O804, the Council's words: "q426: o804, as the check here is specific to sdd, and sdd knows the different meaning of `implements` and `imports`. We know that child spec (i.e. nested design spec) doesn't implement anything. If the check is generic AIL syntax check, then I agree that it should not." Read as O804: the check reports a child design spec's `implements:` entry for its parent and a command refuses it, since sdd knows the meanings of `implements:` and `imports:`. The agent choice is confirmed: UC24.29 and R509 are set approved, their text unchanged.

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819: the check stays offline and checks a URL entry by its form only; a command of its own fetches each URL entry and reports it verified, broken, or unverified, an unverified entry being a note and never a failure, and the registry keeps no result. An agent placed, as a subagent, UC34 with UC34.1 to UC34.5, and R520 to R523, and revised UC24.31, R514, and UC29's Trigger.

Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Read as O818, on the Council's question why no command added such an entry: the reason was only the agent choice O808, and nothing in the spec needed it. A command that writes a reference takes a key and a URL from the agent and adds the entry in the same change, and never derives a URL, since another project's files are not in the registry. An agent placed, as a subagent, UC20.16 and R519, and revised UC24.31 and R514; a re-key still rewrites each item through a URL entry (R465, judge finding cyber-sdd#289 F286).

Council 2026-12-20, cyber-sdd#289 Q430 O812, the Council's words: "q430: ok. does `realization.md` covers child spec? In that case need more than `spec: ./spec.md`." Read as O812: a realization keeps `implements: spec: ./spec.md`, since a realization covers only its own design spec, the root's by parent#R190, and a design spec nested below it has a realization of its own. An agent added, as a subagent, that statement to UC24.25 and R484.

Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." Read as: the check does not report a URL entry that names a file of the project itself; the verifying command notes it (UC34.2, R522), and a failure met in use is reported and fixed. An agent revised, as a subagent, UC24.31 and R514.

Judge round 18, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F285 (a `sources:` path and a `sdd.decided-by` item through a key or a path are rewritten on a statement move or a spec file move to name the same file, UC25.7, UC25.8, UC30, UC30.10, R436, R440, R454, R458, R472, R473); F286 (a re-key rewrites every item through the entry, a URL entry among them, and the "no command rewrites" of R514 covers only rewrites for what an item resolves to, UC24.31, UC32, R465, R514); F287 (the form of a commit ID, R510); F288 (the `sdd.decided-by` items follow the rules of every reference list, removing an absent item, adding a carried one, and removing one label of a braced group among them, UC24.33, R512, R518); F289 (one rule for the three records, the check reporting what the commands refuse, UC23.18, UC24.13, R446, R507); and F291 (in the scope of cyber-sdd#289 Q429 O811, above). No Council question was raised for these.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q433, how a `sdd.decided-by` item cites a decision recorded in a file (O821 as a reference to the file's item, `<key>#D8` through a `sources:` key or `<path>#D8`, resolved as a reference is and checked by form through a URL entry, chosen, UC24.24, R501, R508, R512, UC18.11, since under cyber-sdd#289 Q432 O816 it is a reference used for a purpose and the separate form goes; O822 keep the file source `<path> D8` of cyber-sdd#289 Q423 O794); Q434, whether a path from the home folder, `~/`, is refused as a relative path that leaves the project is (O823 not refused, chosen, UC24.32, R517, since the Council kept home-folder paths in cyber-sdd#289 Q396 O744 and refused only relative paths; O824 refused in every file of the project too, since an installed project lacks the user's home files as well); Q435, what the verifying command looks up (O825 each URL entry's file and the IDs cited through its key, a repository's URL only for being reached, no issue number or label looked up, chosen, UC34.3, R522; O826 also each issue or pull request a `<key>#<number>` item names); Q436, how a move treats a `sdd.decided-by` item through a `sources:` key the destination lacks (O827 as any item through a key moves, rewritten through the destination's key for the same repository or file, an entry added with a derived key as R473 and R498 say, R511 and UC25.16 removed, chosen, as cyber-sdd#289 Q432 O816 has every item through a key follow one rule for moves; O828 keep R511's copy of the source spec's entry under the same key, refused on a key clash); and Q437, whether an `implements:` or `imports:` path must name a spec file of the project while a `sources:` path may name any file (O829 yes, chosen as the fewest changes, UC23.18, UC32.5, R469, R507; O830 any record's path may name any file, an item through it resolving as a path item does).

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O811, confirmed: a file outside the project but within the repository is named by its URL, and such a URL may not name a reachable file until the change is merged to the default branch, which cyber-sdd#289 Q438 O831 below answers. Round 19's record relayed Q429 O811 through the words "q432: o816." and "f291: ok.", which answered other items; an agent replaced, as a subagent, that relayed wording with the Council's words above in the Section paragraph of round 19 and in the entries of G21, N16, R362, R385, UC24.10, R435, UC24.30, UC32.5, R469, R507, R513, UC23.18, UC24.32, and R517, and in the root's record entry of root R295. Each statement still induced that rests on it, UC23.18, R507, UC32.5, and R469, is set approved, with cyber-sdd#289 Q437 O833 below.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item, `research#D8` through a `sources:` key or a path or URL followed by `#D8`. UC24.24, R501, R508, R512, and UC18.11 were already approved; each now cites the answer.

Council 2026-12-20, cyber-sdd#289 Q434 O823, the Council's words: "q434 o823. `~/` cannot be represented as URL." Read as O823: a path from the home folder stays allowed under the project boundary. UC24.32 and R517 now cite it.

Council 2026-12-20, cyber-sdd#289 Q435 O825, the Council's words: "q435: o825 for now. we can file an issue to improve that later." Read as O825, for now: UC34.3 and R522 are set approved; a later improvement is tracked as an issue.

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827: UC25.7, UC25.8, and R458 are set approved, and R454 and R473 cite it.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. An agent revised, as a subagent, UC23.18, UC24.12, UC24.13, UC32.5, R445, R446, R469, and R507, in place of the restriction of O829, and set UC23.18, UC32.5, R469, and R507 approved.

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent placed, as a subagent, UC34.6 and R524, and revised UC34's Success and R520.

Stale content an agent fixed, as a subagent, on the Council's standing rule to fix what is found rather than defer it: this record's opening line cited the root's R292 as `/#R292`, a form that no longer resolves (cyber-sdd#289 Q396 O744), now `parent R292` as in every other record; and the realization's design note said the shared resolver reads the records as key to path, now key to a reference, a path or a URL (cyber-sdd#289 Q432 O816).

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q439, how a command writes an item of a file that is not a spec when the citing file's `imports:` declares a key for that file, as cyber-sdd#289 Q437 O833 now allows (O834 as a path relative to the citing file, as UC24.17 and R472 write every item of such a file, the key's items staying valid when read, chosen, nothing changed; O835 through the declared key, `<key>#<ID>`, as a spec file's item is written, a path written only when no record declares the file; an agent recommends O835, as cyber-sdd#289 Q401 O745 has a command write another file's item through a key, but O834 changes nothing now).

Council 2026-12-20, cyber-sdd#289 Q439 to Q442, the Council's words: "ok", to the recommendations O835, O836, O840, and O841, and on Q441: "um... your aced "implements" sdd should apply to child spec too. The question is whether the word `implements` creates confusion or not." Each is read as its option: Q439 O835, a command writes an item of any file, a spec file or not, through the key the citing file declares for that file, `implements:` or `imports:` for a statement or file item and `sources:` for a `sdd.decided-by` item, adding an entry when none exists (R473, R498), and writes a relative path only for a file inside the project that no record declares; it settles judge finding cyber-sdd#289 F292 (UC24.17, R472, UC30.11, R436). Q440 O836, the verifying command also verifies a URL written inline in `sdd.from` or another reference list, a URL of the citing file's own repository read locally and a `#<ID>` fragment checked as a cited ID (UC24.28, R510, UC34, UC34.4, UC34.6, UC34.7, R523, R524, R525). Q441 O840, the rule stays: any design spec, a child or the root, may declare under `implements:` a spec whose statements it carries out, and the one refusal is a spec's own parent under `implements:` (UC24.29, R509; no statement said a child design spec implements nothing). Q442 O841, the record name `implements:` stays, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers finding the contrast with `imports:` clear and one asking that each record be defined in one sentence; G21 now closes with those definitions, and UC24.12, UC24.13, and R446 use the same words.

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F292 (settled by Q439 O835, above); F293 (a move adds a URL entry with the URL the source's entry holds, under a key R498 derives, UC24.31, R514); F294 (the working tree is read only for a URL that names the default branch, and a URL pinned to another branch, a tag, or a commit is read from the local git objects or fetched, UC34.6, R524); and F295, which does not count (an `implements:` URL entry whose file holds no spec is reported broken, UC34.9, R527). On the same round, an agent revised, as a subagent, the paragraph under the title: "This spec carries out parent#{R282, R295}" now reads "This spec serves parent#{R282, R295}", since a child's relation to its parent's statements is `sdd.serves`, not implementation.

Stale content an agent fixed, as a subagent, on the Council's standing rule to fix what is found rather than defer it: the What section named the check and the format command but not the verifying command placed in round 19 (UC34), and now names it; R498 named only an added `imports:` entry, while R473 also adds a `sources:` entry, and now names both; and the realization's design note on the format command's optional rewrite of a path into `<key>#<ID>` named only a spec file's item, and now names an item of any file, a key being added only for a spec file's item (cyber-sdd#289 Q439 O835).

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q443, how a command writes an item of a file inside the project that is not a spec when no record of the citing file declares it (O843 as a path relative to the citing file, chosen, as the words of O835, "a path written only when no record declares the file", have it, UC24.17, R472; O844 add an `imports:` entry for it as R473 does for a spec file, so every item of another file is written through a key; an agent recommends O843, the Council's words); Q444, how a command writes a reference to a whole file (O845 as a path relative to the citing file, as before, chosen, since no form names a whole file through a key, UC24.17, R472; O846 a new form, a bare key naming the whole file its entry names; an agent recommends O845); Q445, how the verifying command treats a URL item whose fragment is not an ID, as a heading anchor (O847 it checks only that the file is reached and notes the fragment as not checked, chosen, UC34.8, R526; O848 it reports the item broken; an agent recommends O847, since a heading anchor is no statement the spec set cites); Q446, what the verifying command reports for an `implements:` URL entry whose file holds no spec (O849 broken, chosen, as R469 refuses such a path, UC34.9, R527; O850 a note, as an unverified entry is; an agent recommends O849); and Q447, how the verifying command reads a same-repository URL pinned to another branch, a tag, or a commit that the local git objects do not hold (O851 it fetches the file, and reports the URL unverified when neither reaches it, chosen, UC34.6, R524, reading judge finding cyber-sdd#289 F294's "or fetched"; O852 it reports the URL unverified without fetching; an agent recommends O851).

Council 2026-12-20, cyber-sdd#289 Q443 to Q451, the Council's words: "ok", to the recommendations O844, O847, O849, O851, O854, and O857; on Q444: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?"; on Q450: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861; and on Q451, the option put to it on the `$` idea: "q451 o864." The rule they settle together: every reference to another file that a command writes goes through a key the citing file declares, an entry added under a key R498 derives when none does; and a URL is a reference form valid anywhere a reference is. Each is read as its option: Q443 O844, in place of the agent choice O843, an item of a file inside the project that no record declares gets an `imports:` entry and is written `<key>#<ID>`, with no relative-path exception (UC24.17, R472, R473, UC30.11, R436); Q444 O846, a whole file is named by its key alone, as `research` in `sdd.from: research, R12`, told apart from a bare ID by the key rule, after a cold-reader check (Haiku and Sonnet) read it correctly at confidence 4 and split on the alternatives `research#` and `research#*` (G21, UC24.10, UC24.12, UC24.34, R528, and parent R295); Q451 O864, no sigil marks a key, a `$key` form having been tested and rejected for shell expansion and for GitHub's inline math in visible prose (UC24.34, R528); Q445 O847, Q446 O849, and Q447 O851, the agent choices of round 21, approved (UC34.8, R526, UC34.9, and R527 set approved; UC34.6 and R524 cite O851); Q448 O854, on judge finding cyber-sdd#289 F296, a URL item the agent gives with no record declaring its file gets an entry holding the URL under a key derived from the file's name, a key derived from a URL being no URL derived, so R514 allows a derived key on an update as on a move (UC24.31, R514, R473, R498); Q449 O857, on judge finding cyber-sdd#289 F297, a child design spec's entry for its parent is not required, `parent` being an ordinary key (cyber-sdd#289 Q414 O775) added when something first cites the parent, and a move rewrites its path so it keeps naming the same file, the agent re-keying it through UC32 when the name then misleads (the opening paragraph, UC24.12, UC24.29, R509, UC26, R377, UC30, R462); Q450 O861, a URL is valid in every reference list, `sdd.from`, `sdd.serves`, and as the source of a `sdd.decided-by` item, as in the records, so R525 verifies every inline URL and nothing excludes one, which settles judge finding cyber-sdd#289 F298 (UC24.24, R501, UC24.28, R510, UC34.3, R522). R499 needs no text change: it reads no URL as a path by R510, whose `sdd.from` scope was the exclusion F298 found.

Each change was made at the level of its rule: the write form is stated once, in UC24.17 and R472, and carried to every file and every item through a key by R473, in place of a clause for each kind of file; and the key alone is held to every rule for an item through a key by one sentence of UC24.34 and R528, in place of a clause each in R440, R465, R466, R494, and R495.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F296, F297, and F298, settled by Q448 O854, Q449 O857, and Q450 O861 above; the third part of F297, which an agent settled: a move that would put a design spec under a spec its `implements:` declares is refused, as R509 refuses that entry to a child (UC30.3, R417, UC24.29, R509); and F299: the verifying command's note on a URL that names a file of the project itself covers an item written inline as well as an entry (UC34.2, R522).

Stale content an agent fixed, as a subagent, on the Council's standing rule to fix what is found rather than defer it: the What section said each reference a command writes is in one form, and now says that a reference to another file goes through a key the citing file declares, the entry added when none does (R472, R473); UC24.12's last sentence kept only a `<key>#<ID>` reference as it is when its file moves, now each item through the key; and the realization's design notes on a child's parent entry, the resolver's reading of a URL, a command given a URL item, and the format command's optional rewrite now agree with the answers above.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q452, how a bare item is read when it is both a key the citing file declares and in a commit ID's form, 7 to 40 hexadecimal digits holding a letter, as a key `deadbeef` (O866 it is read as the key, a commit ID only when the item is no declared key, chosen, UC24.28, UC24.34, R510, R528; O867 the key rule bars a key in a commit ID's form, so no bare item is both; an agent recommends O866, which leaves the key rule, the Agent Skills name rule, as it is); and Q453, how a command writes a URL item the agent gives that no form through a key carries without deriving a URL, one whose fragment is not an ID, as a heading anchor, or an issue's or pull request's URL given as a `sdd.decided-by` source, whose `<key>#<number>` form needs its repository's URL (O868 it writes the item as given, the one URL it writes inline, chosen, UC24.35, R529; O869 it refuses, names the item, and the agent gives a key and the repository's URL (R519) or cites an ID or the whole file; an agent recommends O868, since a URL is valid wherever a reference is, cyber-sdd#289 Q450 O861, and a command never derives a URL, R514).


Agent-settled finding, cyber-sdd#304 F55, from the build of unit 7: each `### UC<n>` under Criteria repeats the label of the use case heading `### UC<n> (induced) — …` under Use cases, so a reader declares each use case twice and `spec-integrity#UC26` fails to resolve, "declared 2 times". The parent spec groups its criteria under headings that begin with no label (`### UC*`, `### The plugin's use cases`), and the `session` and `sdd` design specs repeat their labels as this spec does. A trial heading `### Criteria of UC<n>` removed the duplicates and broke V5, which reads the use case a criterion belongs to from a group heading that begins with `UC<n>` (`src/spec/validate.ts`, `headingCite`): 184 criteria then cited no use case. No heading form satisfies the label reader (`src/spec/labels.ts`, a label opens a heading when a space, `.`, `:`, `)`, `|`, or `—` follows it) and V5 at once without a change to one of the two rules, so the headings stay as they were and the question is cyber-sdd#304 Q27 (Q344 under Open questions).

Agent asked the Council, cyber-sdd#304 Q26 (Q343 under Open questions), from unit 7j F3 (cyber-sdd#304 F76): the remove-spec command has no refusal for the project's root design spec, and the spec said nothing. Options O46, O47, and O48 are under Open questions; none is chosen, and no refusal is written.

Agent asked the Council, cyber-sdd#304 Q28 (Q345 under Open questions), from cyber-sdd#304 F86 (cold judge on commit 063dfa19): R543 refuses moving or renaming a design spec's folder that holds any file that is not a Markdown file, though `.feature`, `.json`, or image files are common there, and it is not said whether the files of nested design specs count. Options O52, O53, and O54 are under Open questions; R543's text stays as it is until the Council answers.

## G17

Council 2026-12-19, an agent placed this (induced) on "the graph needs to be complete".

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Removed the lifecycle edges; the graph checks the current state only.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): the graph holds the current state, and the sentence now links N13, the one home of "no history" (cyber-sdd#289 F113).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F136: the graph is complete for the reference kinds G22 covers in each of its increments, not for every kind at once.

On judge finding cyber-sdd#304 F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the goal said every reference of the kinds G22 covers is an edge, while R530 and UC24.36 hold that a wildcard has no edge (settled by cyber-sdd#304 Q3 O7). It now excepts the wildcard placeholder (R530). It stays induced.

On judge finding cyber-sdd#304 F15 (round 24, on debac0cf), a level finding, settled by the agent. An agent revised this (induced), as a subagent: G17 named only a wildcard as a reference with no edge, yet URL items, items through a URL-keyed entry, commit IDs, and `sdd.decided-by` sources and labels also name no statement and are held by their form (UC24.24, UC24.28, UC24.31, UC24.36). It now states the rule: a reference that names a statement is an edge, and one that names none is held by its form. The wildcard clause and the R530 cite are dropped, R530 keeping the case. It stays induced.

Judge round 25 (cyber-sdd#304 F17), agent-settled: G17 gave a status only to a reference that names a statement and to four kinds held by form, leaving record entries, a key alone, and items of a file that is not a spec (`research#D8`, `evidence#E07`) with none. An agent revised this: every reference that names no statement is held by what it names, a file, an item of a file that is not a spec, or its form alone, as UC24 says; the goal points at UC24 instead of listing its cases (Level).

## G18

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) on "every changes need to go through the graph" and "crud needs to go thrugh the code to make sure the spec does not get to an invalid state".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q282 O490, on cyber-sdd#289 F145: `code-controller` writes only through the command (R345), so the command also creates functional spec files. An agent revised this, as a subagent, from (approved): it names the creation and removal of a spec file, design or functional, beside the statements and references.

Approved by the Council 2026-12-19, cyber-sdd#289 Q282 O490.

## G19

Council 2026-12-19, an agent placed this (induced) on "We should have a validation/check command to make sure the graph is in valid state." The functional-spec reach is cyber-sdd#289 Q146 O364.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q286 O498: a reference list that holds the same item twice is invalid (UC23.10 covers it). An agent revised this, as a subagent, from (approved): it names the duplicate item as a fourth kind of invalid reference.

Approved by the Council 2026-12-19, cyber-sdd#289 Q286 O498.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." The Council revised this: "the same item" in a reference list is two items that name the same statement, in whatever form they are written, since relative, `parent#`, path, and key forms let one statement be written several ways. It tightens what the check rejects. O638 (identical written text only) was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q350 O637.

Council 2026-12-19, cyber-sdd#289 F229, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent corrected the Q350 O637 wording, which read strictly dropped the duplicates Q286 O498 already covered (a decision or issue item, a file, or a dossier item written twice): the same item is a statement in any form (Q350 O637) or any other item written alike (Q286 O498). This adds nothing either decision did not settle, so no Council question was raised. Still approved by the Council 2026-12-19, cyber-sdd#289 Q286 O498 and Q350 O637.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this, as a subagent: an ID beside a range of the list that already covers it is the same item twice.

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". An agent revised this, as a subagent: the duplicate "an ID beside a range of the list that already covers it" becomes two items that cover a statement in common wherever they sit in the list, as an ID a range covers, two ranges that overlap, or a range inside another.

Approved by the Council 2026-12-19, cyber-sdd#289 Q371 O674.

## G20

An agent placed this (induced) on the Council's decisions cyber-sdd#289 Q145 and cyber-sdd#289 Q151 O374: cite the removed ID's successor, drop only when there is none.

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that." Added that the command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): it no longer says "no history is stored" but that the graph keeps none (N13), and it cites R282 as the home of the successor rule (cyber-sdd#289 F113).

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: the clause "and is dropped only when there is none" is gone; when there is no successor and anything still cites the statement, the command marks it to be removed and the agent repairs each citer before a second removal completes it (UC21.12). It cites the decision in its `sdd.from`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F188 (C7, one home): it is cut to its goal. The rules it restated have their homes: the successor rewrite at a removal or a renumbering in parent R282, R315, and R323; no history in N13; the mark to be removed and the second removal in UC21.12, R406, and R407.

## G21

An agent placed this (induced) on cyber-sdd#289 Q152 O378: the three resolver fixes in one feature. Source of the three defects: the code Ask of src/spec/resolve.ts.

cyber-sdd#289 Q154 O381 and O383 (the Council chose both recommendations). Replaced the old text, which stated the defects: a bare ID after a qualified one names the same spec as the qualified one; a bare ID matching more than one file is refused and asks for a qualifier.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent revised this, as a subagent: the refusal of a bare ID that matches both the citing file and an `implements:` file is gone, since a bare ID never names an `implements:` file's item (cyber-sdd#289 Q332 O603); a functional spec names an item of a file it implements by the key its `implements:` declares, as `ctl#E60`. It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q341 O617, the Council's words: "ok with your recommendations". Read as: G21's example `session/README.md R42, R43` becomes `session#R42, R43`, the form of cyber-sdd#289 Q277 O480; the space form is no way to write a reference. O618 was not chosen. An agent changed the example, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q341 O617.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a qualifier covers the one ID after it or the braced group after it and nothing beyond, as `session#{R42, R43}`, replacing the carry-forward example `session#R42, R43`; a bare ID outside a group names an item of the citing file wherever it sits; a decision or issue item qualifies nothing (Q372 O682); and a design spec names an item of a functional spec by the key its `implementedBy:` declares, as a functional spec does through its `implements:` (Q363 O680).

Approved by the Council 2026-12-19, cyber-sdd#289 Q372 O682 and Q363 O680.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: a design spec is named by its folder path rooted with `/`, as `/session#R42`, and an item of another spec file by a key its `implements:` or `imports:` declares; the design spec's `implementedBy:` record of cyber-sdd#289 Q363 O680 is dropped. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." On judge finding cyber-sdd#289 F262, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a design spec is no longer named by a folder path rooted with `/` nor the root design spec by `/#<ID>` (superseding cyber-sdd#289 Q373 O679 and Q389 O716); an item of another file is named through a key or read through a path relative to the citing file, from the skill root, or from the home folder; and the decisions a statement rests on go in a field of their own, so the clause "a decision or issue item qualifies nothing" goes. The last clause, which F262 found had lost its scope, now says a bare ID names the citing file's own item and another file's item is named through a key or read through a path. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: an item of another file is named through a key of any of the three keyed records, `sources:` among them, each entry a reference in any form, a URL among them; no path leaves the project; and the decisions a statement rests on go in `sdd.decided-by`, never in `sdd.from` or `sdd.serves`. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q442 O841, the Council's words: "ok", to the recommendation O841, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers found the contrast with `imports:` clear, and one asked that each record be defined in one sentence. Read as O841: the record name `implements:` stays, and each record is defined in one sentence where the spec introduces them. An agent revised this, as a subagent: the inline phrases "`implements:` for the files it implements, `imports:` for the files it names only to cite their items, and `sources:` for the sources of the decisions it rests on" give way to three closing sentences: `implements:` names the files whose statements this file carries out, `imports:` names the files this file only cites, and `sources:` names where the decisions this file rests on are recorded.

Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent: an item of another file is named through a key, and a whole file through its key alone, as `ctl`.

Council 2026-12-20, cyber-sdd#304 Q6 O14, the Council's words: "q6: I think o14 is right, but try it out". An agent revised this, as a subagent: an item of another file is named through a key the citing file's `implements:` or `imports:` declares, and a `sources:` key serves `sdd.decided-by` only, as UC24.12, UC24.34, UC24.37, and R445 already say (cyber-sdd#289 Q399, Q406); the key alone is for `sdd.from` and `sdd.serves`. The try-out over the design and functional specs of this repository found no item that O14 leaves without a way through a key (see the round's report). It stays approved.

## N11

(assumed) No source: the boundary with `spec-controller`.

Council 2026-12-19, cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466: an agent revised this from (assumed) to (induced), adding that the command carries out what it is told and who may change a settled statement stays with `spec-controller` and the Council. The Council's words: "The command is called with direction. e.g. `delete id X`."

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q269 O462, Q271 O466, the option this statement places.

## N12

(assumed) cyber-sdd#289 Q149 O370 builds it here so it can move to DNA later.

Council 2026-12-19, cyber-sdd#289 Q153, an agent revised this (induced) on the Council's words: "note that this should go to cyber-agentkit as it is really about instruction references. Right now we are creating it here to get things working". Changed from not moving it into DNA now to not moving it out now, to cyber-agentkit, its long-term home; the DNA-datum modeling of Q149 O370 stays as the shape it is built in. The What section's last sentence was revised to match.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced), and the Council's words of cyber-sdd#289 Q153. An agent revised this (induced), as a subagent, from (approved): removed "with its statements modeled as DNA datums", a mechanism; it keeps that moving the graph to cyber-agentkit now is not a goal and that it is built here for now to get it working. The statement is now the one home of the long-term home (cyber-sdd#289 F113). The session restores its state.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q153 O379, Q274 O473, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed the clause "because what it guards is references between instructions". That reason is kept here: the graph guards references between instructions, which is why cyber-agentkit is its long-term home. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379, Q279.

## A1

Record before 2026-12-18: (directed), the same A1 as the parent's.

## A8

Council 2026-12-19, an agent placed this (induced) on "agents ... changes" in cyber-sdd#289 Q150: the agents that change specs.

Council 2026-12-19, cyber-sdd#289 Q302 O534, on cyber-sdd#289 F170: the migration is taken out of the actors that change specs through the command; it converts files once, and its output must then pass the check (R345). An agent revised this, as a subagent: A8 names `spec-controller` and `code-controller` only.

Approved by the Council 2026-12-19, cyber-sdd#289 Q302 O534.

## G22

Council 2026-12-19, an agent placed this (induced) on the Council's words, cyber-sdd#289 Q155 (answering the spec's question on which graphs it covers): "We really need to cover all references in the spec, not just reference graph. But we can start from there. The bottom line is there should be not invalid links".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q278 O484: delete, renumber, and move also rewrite the references outside the spec files that cite a statement's ID, and the command creates and removes spec files. An agent revised this (induced), as a subagent, from (approved): the first increment now also covers the test names that cite criterion IDs, the `verdicts.md` rows, and the realization keys; realization edges left the list of later kinds. The command's creation and removal of spec files is UC26 and UC27. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q155, Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q347 O632, the Council's words: "q347: Need to see G22 and R375." and then "o632.": an agent revised this, as a subagent: "the `verdicts.md` rows" now reads "the verdict record rows (a design spec's `verdicts.md` and a functional spec's `<name>.verdicts.md`)", as R375 and UC24.16 already count both. O631 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q347 O632.

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: the decision IDs that follow in a later increment are those in prose, since a statement's decisions move to `sdd.decided-by` (R501); and a realization key is named by what it is, the criterion headings and Untraced lines of a realization, since its form no longer holds the feature's folder name (R505). It stays approved.

On judge finding cyber-sdd#304 F4 (round 22, on b3d0ca39), settled by the agent. An agent revised this for consistency, as a subagent, under the Council's cyber-sdd#289 Q404 O757, which gave a statement's decisions the list `sdd.decided-by`, and Q432 O816, which holds the reference lists and the keyed records to one syntax, and under N17, which names a spec file's `implements:`, `imports:`, and `sources:` paths and a functional spec's `tests:` paths among the file links the commands keep current: the first increment also names the `sdd.decided-by` items and the entries of the `implements:`, `imports:`, `sources:`, and `tests:` records, which R507, R508, R518, and N17 already have the check cover, and the later kinds name the other file links. It stays approved.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the first increment names the items in the annotation of a realization's edge lines among the references outside the spec files that cite a statement's ID; R323, R370, R483, R472, R473, and R484 already handle them for a renumbering and a move, and R333, R307, R315, R369, R318, R316, R406, R383 now name them. It stays approved.

On judge finding cyber-sdd#304 F15 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: it called the `sdd.decided-by` items "reference edges", which G17 as restated does not hold them to be; it now names the `sdd.from` and `sdd.serves` items and the `sdd.decided-by` items, held as G17 says. It stays approved.

## G23

cyber-sdd#289 Q155 O385: the Council answered yes to rebuilding the graph from the files on each run (answering the spec's question on whether the graph is stored or rebuilt). An agent placed this (induced).

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q290 and cyber-sdd#289 Q293 O514. The Council's words (Q290): "The registry is a interim solution before AST is ready. I need to get this working so thas I can use SDD to build at proper AST for AIL. Then we can get rid of the registry". Read: a registry for each project holds the current graph, its statements, its references, and its retired IDs, current state only with no other history; for the registry's life this supersedes cyber-sdd#289 Q155 O385 ("rebuilt from the files each run, never stored"). Q293 O514: when the files and the registry disagree, as after a hand edit, the check reports each difference. An agent revised this, as a subagent, from (approved): the graph is held in a registry until the syntax tree of N18 replaces it; the check still judges the files and reports where they and the registry disagree. The registry's format and place are in realization.md (cyber-sdd#289 Q274 O473).

Approved by the Council 2026-12-19, cyber-sdd#289 Q290, Q293 O514.

## N13

Council 2026-12-19, an agent placed this (induced) on the Council's words, cyber-sdd#289 Q155 (answering the spec's question on how a lifecycle is encoded): "We don't need to keep history like that. We only concern about the current integraty of the graphs".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced), as a subagent, from (approved): the non-goal is a history kept in the graph, not a record kept at all; it names the record entries as outside the graph. The session restores its state.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q155, Q273 O471, which this statement places.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The list `(R282, R317)` is written `(R317, parent#R282)`, so the `parent#` qualifier does not carry forward to R317 (R338).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in `(R317, parent#R282)` to `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the parent's R282 is cited parent#R282, through the key the file's `implements:` declares, no longer `/#R282`. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC18

An agent placed this (induced), as a subagent, from the approved goals G18, G17 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: the Success states the ID by outcome (the next ID of its prefix, as R303 says).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129: the Success cites R365 for the next ID in a functional spec as well.

An agent added UC18.6 and UC18.7, as a subagent, on cyber-sdd#289 F164 (an ID in use, and an unused ID that is not the next), and UC18.8 on cyber-sdd#289 F165 (a creation writes more than one file, the registry among them, so R320's all-or-nothing rule covers it).

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): UC18.3 now reads "used before and removed in the spec file it names"; UC18.7 now reads "no statement of the spec file it names holds or held". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790: the create and update commands may add `sdd.decided-by` items, and refuse one that is not valid. An agent revised, as a subagent, the Inputs, to carry the decisions a statement rests on, and the Success, to have each `sdd.decided-by` item valid (UC24.24); UC18.11 is added (judge finding cyber-sdd#289 F278).

On judge finding cyber-sdd#304 F25 (round 26), settled by the agent. An agent revised this, as a subagent: the Inputs add "and, when it asks for one, the ID it wants", which UC18.3, UC18.6, and UC18.7 act on. It stays induced.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: the Success reads "the next ID (R303, R365)", and the rule for a prefix that is itself an ID is R303's. It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC18.1

An agent placed this (induced), as a subagent, as a failure path of UC18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: the three kinds of unresolved reference are named apart, and "an ID that no longer exists" became an ID that names no statement, since no history says what once existed.

## UC18.2

An agent placed this (induced), as a subagent, as a failure path of UC18.

## UC18.3

An agent placed this (induced), as a subagent, as a failure path of UC18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F117: it offers the next ID of its prefix, and R306 now says so.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F130: the command reads the git history at run time for the IDs ever used and stores none (N13); V3 is the home of the rule, so G23's "from the files" is not contradicted.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290 and cyber-sdd#289 F146: the command learns the IDs used before from the IDs the registry holds as retired, not from the git history at run time. V3 stays the home of the rule.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F157: it now states the outcome, that the command never offers or accepts an ID V3 would flag; how the command learns the retired IDs, from the registry, moved to realization.md as a design note.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "used before and removed" now reads "used before and removed in the spec file it names". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## UC19

An agent placed this (induced), as a subagent, from the approved goals G17, G22 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers with its kind, file, and line, the use case field bullets and outcome sentences among them (R307, R402).

Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. An agent revised this, as a subagent: the Inputs name the statement as R493 says, a shell path to its spec file with `#` and the ID, or a bare ID, in place of "its ID, qualified by its spec when the ID alone is not enough".

On judge findings cyber-sdd#304 F10 and F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: Success lists the items in the annotation of a realization's edge lines among the citers a read shows (R307), and shows a wildcard among the items it cites as a placeholder (R530). It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC19.1

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC19.2

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC20

An agent placed this (induced), as a subagent, from the approved goals G18, G19 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): every reference the statement carries that resolved before still resolves; an invalid reference it already carried does not block the update (R384).

An agent revised its Inputs (induced), as a subagent, on cyber-sdd#289 F159: a line that carries references but no ID is named by its address (R402). An agent added UC20.8, as a subagent, on cyber-sdd#289 F165: an update writes more than one file, the registry among them, so R320's all-or-nothing rule covers it.

Council 2026-12-19, cyber-sdd#289 F226, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Success (induced): a reference that resolved before still resolves to the statement it resolved to before, not merely to some statement, since removing or adding an item of a list can re-qualify the bare IDs after it (UC24.2). An agent added UC20.10 (induced); see its entry.

Council 2026-12-19, cyber-sdd#289 F236, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: a reference the update adds goes into its list as R482 says; with no carry-forward (cyber-sdd#289 Q372 O682) where it sits changes nothing it or another item names. UC20.10 and UC20.11, its extensions on a bare ID that took or would take a qualifier from an item before it, are removed with no successor (cyber-sdd#289 Q372 O682).

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the Inputs name the statement as R493 says.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790. An agent revised, as a subagent, the Trigger and the Inputs: an update may add or remove a `sdd.decided-by` item; UC20.15 is added (judge finding cyber-sdd#289 F278).

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC20.1

An agent placed this (induced), as a subagent, as a failure path of UC20.

## UC20.2

An agent placed this (induced), as a subagent, as a failure path of UC20.

Council 2026-12-19, cyber-sdd#289 F231, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced): after Q350 O637 an add matches by the item named (R348), so a removal does too; a reference the statement carries in another form counts as carried.

On cyber-sdd#289 F250, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a reference the statement carries is one an item of its list names as the same statement, or as the same range as written, a member of a braced group counting as an item (R491); a removal a range covers is refused as UC20.12 says.

Judge round 31 finding cyber-sdd#304 F47, settled by the agent. An agent revised this, as a subagent: R312, R348, and R472 read a hyphen range the agent gives as its `..` form first, compare it by the IDs it covers, and write it as `..` (cyber-sdd#304 Q12 O32, F38), and this use case said "the same range as written" without the hyphen reading; it now carries it.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: a use case extension does not take its source from the criterion that derives from it; the text still names R535. Updated through the command: removed sdd.from R535.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the extension's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## UC20.3

An agent placed this (induced), as a subagent, as a failure path of UC20.

## UC20.4

An agent placed this (induced), as a subagent, as a failure path of UC20.

## UC21

An agent placed this (induced), as a subagent, from the approved goals G20, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised its Success (induced); it was resting on the recommendation, and now rests on the decision.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md; and the Success no longer names how the change is made all-or-nothing (computed in memory and checked first), which moved to realization.md. An agent revised its Entry points and Success (induced).

Council 2026-12-19, cyber-sdd#289 Q278 O484: a removal also rewrites the test names, `verdicts.md` rows, and realization keys that cite the ID. An agent revised this (induced), as a subagent: the Success says so (R369) and cites R282 for the record paragraph (cyber-sdd#289 F122).

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised its Success (induced), as a subagent: its ID is retired on removal; the successor rewrite applies when a successor is named; when none is named, the removal is made only once nothing cites it (UC21.12), and its own `verdicts.md` row and realization key go with it (R369); the clause "or is dropped when there is none" is gone. An agent removed UC21.7 and UC21.11 under this decision and added UC21.12, UC21.13, and UC21.14; see their entries.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In the Success field.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised the Success (induced), as a subagent: the removed statement's own `verdicts.md` row and realization key are dropped while the successor keeps its own, and a test name names the successor once (R369). On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the Inputs name the statement and its successor as R493 says.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Success cites parent#R282, no longer `/#R282`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: Success names the items in the annotation of a realization's edge lines among the citations a removal with a successor rewrites (R369), so no other realization keeps citing a removed ID (G20). It stays induced.

On judge finding cyber-sdd#304 F14 (round 24, on debac0cf), settled by the agent. An agent revised the Success bullet, as a subagent: it lacked the own-section exclusion R369, R406, and R409 carry. Items in the annotation of edge lines within the removed statement's own realization section (R483) are not citers and are removed with it; only those outside it are rewritten to the successor. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC21.1

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.2

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.3

An agent placed this (induced), as a subagent, as a failure path of UC21.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed "because the successor of an end is not the next ID". That reason is kept here: the successor of an end is not the next ID, so the command cannot guess the new range. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q270 O464, Q279.

## UC21.4

An agent placed this (induced), as a subagent, as a failure path of UC21.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced). An agent also revised this (induced), as a subagent, on cyber-sdd#289 F109: a failure found before writing begins leaves every file as it was; a failure during the writes is not undone, and the command reports which files it wrote while the check reports any invalid reference left. That is what cyber-sdd#289 Q266 O455 said: a crash during the writes themselves is not covered, and the check reports it.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q266 O455, which this statement places.

## UC21.5

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC22

An agent placed this (induced), as a subagent, from the approved goals G20, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q276 O479: a renumbering of an ID inside a cited range leaves the range, as a removal does (cyber-sdd#289 Q275 O475). An agent revised this (induced), as a subagent: the Success states the exception, the record paragraph of R282 (cyber-sdd#289 F122), and the outside references (cyber-sdd#289 Q278 O484).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `N5` to `parent#N5`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. N5 in the Trigger field, R282 in the Success field.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#N5` in the Trigger and `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F256, cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the Inputs name the statement as R493 says (F256), and the Success also rewrites an item of a realization edge's annotation that cites the old ID (F253).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Trigger and the Success cite parent#N5 and parent#R282, no longer `/#N5` and `/#R282`. They keep their states.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC22.1

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "in use, or was used before and removed" now reads "in use in the statement's spec file, or was used there before and removed". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

## UC22.2

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed "because the successor of an end is not the next ID", kept in the record entry of UC21.3. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q270 O464, Q279.

## UC22.3

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced). An agent also revised this (induced), as a subagent, on cyber-sdd#289 F109: a failure found before writing begins leaves every file as it was; a failure during the writes is not undone, and the command reports which files it wrote while the check reports any invalid reference left (cyber-sdd#289 Q266 O455).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q266 O455, which this statement places.

## UC23

An agent placed this (induced), as a subagent, from the approved goals G19, G22, G23 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised its Inputs (induced), as a subagent, on cyber-sdd#289 F108: a part is the spec files or folders the caller names.

An agent revised this (induced), as a subagent: the Success says the check also covers the references outside the spec files of G22 (cyber-sdd#289 Q278 O484).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 Q290: the check judges the files as they are when it runs, whatever the registry holds; "not a stored copy" no longer holds now that a registry is stored (G23).

An agent added UC23.14, as a subagent, on cyber-sdd#289 Q297 O523 (duplicate IDs, moved out of R385), and UC23.15 (assumed) on cyber-sdd#289 F156 (a registry that cannot be read).

Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent added UC23.16, as a subagent; see its entry.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC23.1

An agent placed this (induced), as a subagent, as a failure path of UC23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: it now covers a path to no file or an item of no recognized kind; a citation of an ID that names no statement is UC23.3's.

## UC23.2

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.3

An agent placed this (induced), as a subagent, as a failure path of UC23.

Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. An agent revised this (induced).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: the cited ID names no statement.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q268 O460, which this statement places.

## UC23.4

An agent placed this (induced), as a subagent, as a failure path of UC23.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, which this statement places.

## UC23.6

An agent placed this (induced), as a subagent, as a failure path of UC23.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the check says which kinds it covered so that a pass is not read as covering more. Every rule is kept; the state is unchanged.

## UC24

An agent placed this (induced), as a subagent, from the approved goals G21, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the resolver is not an entry point, so its Entry points name no module; the commands and the check resolve every reference the same way (R341). An agent revised its Entry points (induced).

An agent revised its Entry points (induced), as a subagent, on cyber-sdd#289 F141: the spec's validation resolves every reference as the commands and the check do (R341).

An agent added UC24.7 (induced), as a subagent, on cyber-sdd#289 F152: an item whose part after the `#` is a number is an issue or pull request reference, told apart by its form.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised its Trigger (induced), as a subagent: an agent writes a reference by a design spec's path or folder name, no longer by a feature's name.

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q331: an agent may also write a reference relative to the citing file (UC24.10).

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q335 O608: an agent may also write a reference in a functional spec by a key its `implements:` declares (UC24.12). An agent added UC24.12 to UC24.15, as a subagent, from cyber-sdd#289 Q335 O608, Q336 O610, and Q337 O611.

Council 2026-12-19, cyber-sdd#289 Q341 O617 and cyber-sdd#289 F211: the extension UC24.2 changed; see its entry.

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Inputs (induced), as a subagent: a reference item may also be written in a row of a verdict record (UC24.16). An agent added UC24.16 (induced); see its entry.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root design spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised the Trigger and the Success (induced), as a subagent: an agent may write `#<ID>` for the root design spec, a command writes a reference as UC24.17 says, and a reference a command writes is in that one form.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised the Trigger, as a subagent: a reference by a key of either key record, `/#<ID>` for the root, and a qualifier over a braced group replace a key in a functional spec only, `#<ID>`, and a list in which a bare ID follows a qualified one. UC24.2 is removed, replaced by UC24.18.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. An agent revised this, as a subagent: the Trigger names the rooted folder path, the unrooted path and folder name, a key of the citing file's `implements:` or `imports:`, and a range.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: the Trigger lists the forms a reference now takes, a key, a relative path, a path from the skill root or the citing file's folder, or a path from the home folder, and drops the rooted folder path, the folder name without the `/`, and `/#<ID>`; the Inputs add an item of a realization and of `sdd.decided-by`; the Success drops "refused as ambiguous with a request for a qualifier", since with no folder names and no fallback no item in a file is ambiguous. They keep their states.

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423."; Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised, as a subagent, the Trigger, to name a URL or a commit ID (UC24.28) and an entry of a keyed record (UC24.13, UC24.30), and the Inputs, to take an entry of an `implements:`, `imports:`, or `sources:` record.

## UC24.3

An agent placed this (induced), as a subagent, as a failure path of UC24.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this, as a subagent: a bare ID in a functional spec that is also an ID of an `implements:` file names the citing file's item and is no longer refused with a request for a qualifier; an `implements:` file's item is named `<key>#<ID>`. Its state is now approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a bare ID is the citing file's also when a file its `imports:` declares holds the same ID. It stays approved.

## R303

An agent placed this (induced), as a subagent, from UC18, to check G18, G17.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: "the next free ID of the spec's family" now says the intended reading, the next number of the ID's prefix after the highest it ever had in the parent spec and its children, with a removed ID not reused (V2, V3), as `rules.mjs next-id` allocates (src/spec/ids.ts).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129 and Q279 (c): it says it covers a design spec (R365 covers a functional spec), replaces "made in one change" with the outcome that one command run writes all three or none, and drops "(so a removed ID is not reused)". That reason is kept here: counting the highest ID ever had means a removed ID is not reused.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the next ID is one past the highest its prefix ever had in the project's tree of design specs (R385), no longer in the parent spec and its children.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this (induced), as a subagent: the next ID is one past the highest its prefix ever had in that spec file, as the registry tells it (R444), so each spec file numbers its own IDs from 1, no longer in the project's tree of design specs.

Council 2026-12-19, cyber-sdd#289 F208, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: the next ID is one past the highest number the prefix has in that spec file, counting the IDs the spec files hold, those the registry holds, and those it holds as retired from that file (R444), in place of "the highest that prefix ever had in that spec file, as the registry tells it".

Council 2026-12-19, cyber-sdd#289 F216, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: the count reads "the IDs that spec file holds, and the IDs the registry holds in use or retired for that file (R444)", in place of "the IDs the spec files hold, those the registry holds, and those the registry holds as retired from that file", which counted every spec file's IDs and every ID of the registry.

Council 2026-12-20, cyber-sdd#304 Q5 O18: a spec's statement IDs are list identifiers in the one form (R532). An agent revised this, as a subagent: it cites that form and defines no second one. The rest is unchanged. It stays induced.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: R532's open label form makes an extension such as `UC24.39` a label whose prefix is an ID, so "the next ID of its prefix" refused it as short of the next top-level `UC`. A prefix that is itself an ID, as `UC24` or `A1`, now gives the next extension at its level (R490), one past the highest extension number it has had in the file (R444); the rule is `src/spec/ids.spec.md` E6, moved up here and not given a separate rule. It stays induced.

## R304

An agent placed this (induced), as a subagent, from UC18.1, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: dropped "no longer exists", which cannot be told from absent without history; the three failures are now a path to no file or item of no recognized kind, the statement itself, and an ID that names no statement.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F168: the refusal is R384's, which it now links; the kinds of invalid reference, the naming of each, and the unchanged files stay.

## R305

An agent placed this (induced), as a subagent, from UC18.2, to check G18.

## R306

An agent placed this (induced), as a subagent, from UC18.3, to check G18, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F117: the refusal also offers the next ID of its prefix, as UC18.3 says.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F130: the command learns the IDs ever used from git history when it runs and stores none (N13, V3).

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290 and cyber-sdd#289 F146: the command learns the IDs used before from the IDs the registry holds as retired, not from git history; it also serves G23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F157: it states the outcome, that the command never offers or accepts an ID V3 would flag; "it learns the IDs used before from the IDs the registry holds as retired" moved to realization.md as a design note, and G23 left its `sdd.serves`.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "used before and removed" now reads "used before and removed in the spec file it names". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## R307

An agent placed this (induced), as a subagent, from UC19, to check G17, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers, statements, use case field bullets, outcome sentences, test names, `verdicts.md` rows, and realization keys, each with its kind, file, and line.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: citers a read shows include an item in the annotation of a realization's edge lines; and, by cyber-sdd#304 F11 (Q3 O7), a wildcard among the items it cites is shown as a placeholder (R530). It stays induced.

## R308

An agent placed this (induced), as a subagent, from UC19.1, to check G17, G21.

## R309

An agent placed this (induced), as a subagent, from UC19.2, to check G17.

## R310

An agent placed this (induced), as a subagent, from UC20, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): every reference the statement carries that resolved before still resolves, so an invalid reference it already carried does not block the update (R384).

Council 2026-12-19, cyber-sdd#289 F226, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as UC20's Success: each reference still resolves to the statement it resolved to before.

Agent-settled (induced), cyber-sdd#304 F58 (unit 7b F4): what the update’s record paragraph holds. The exact sentence stays in the functional spec, an encoding (C4). Updated through the command: text; added sdd.from cyber-sdd#304 F58.

## R311

An agent placed this (induced), as a subagent, from UC20.1, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F168: the refusal is R384's, which it now links.

Council 2026-12-19, cyber-sdd#289 F227, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), to check G21: R470 kept the other items of a list naming what they named, but nothing said where an added reference goes or that it resolves there to what the agent named. The added reference is read on its own (R437) and never takes a qualifier from an item before it (R338), as the writer had to do by hand when it reordered `(R282, R317)` to `(R317, parent#R282)`; the annotation and record entry agree with an add, as R471 says for a removal. How the command places or qualifies the item is left to the build. Settled by G21 and R437; no Council question was raised.

Council 2026-12-19, cyber-sdd#289 F231, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), on round 13's note: "is not the statement's own ID" compared text, while UC20.1 and R304 say "names the statement itself"; it now says it does not name the statement itself in any form (R374). The outcome is unchanged, since R384 already refused a self-citation in another form.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this (induced), as a subagent: the reference added is written in the form R472 gives, naming the item the agent named.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". On cyber-sdd#289 F236, an agent revised this, as a subagent: an added reference goes into the list as R482 says, and where it sits changes nothing it or another item names (R481), replacing "never taking a qualifier from an item before it (R338)". UC20.11, which it cited, and R338 are removed (cyber-sdd#289 Q372 O682).

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an add is also stopped by R348 and R492.

## R312

An agent placed this (induced), as a subagent, from UC20.2, to check G18.

Council 2026-12-19, cyber-sdd#289 F231, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as UC20.2.

On cyber-sdd#289 F250, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a carried reference is matched by the same statement or the same range as written, a group's members counting as items (R491), and a removal a range covers goes to R486.

Judge round 28 finding cyber-sdd#304 F38, settled by the agent. An agent revised this, as a subagent, as R348's revision says: a hyphen range the agent gives to remove is read as its `..` form first (R490) and compared by the IDs it covers. R486 agrees: removing `R2-R3` from `R1..R5` reads as `R2..R3` and is refused.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the criterion's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## R313

An agent placed this (induced), as a subagent, from UC20.3, to check G18.

## R314

An agent placed this (induced), as a subagent, from UC20.4, to check G18, G17.

## R315

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282, the home of the successor rule.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.serves`.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a removal with a successor also rewrites an item in the annotation of a realization's edge line that cited the removed ID, as R369 says, so no realization keeps citing a removed ID (G20). It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R316

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F106 and F113: a removal that would leave a citing statement with no source is refused (R350), and it serves R282.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself.

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: a removal with no successor no longer drops the citing items; the command removes the statement only when nothing cites it (R409), marked or not, and retires its ID, and it drops no citing item itself (R406). R350, which this cited for the sole-source refusal, is removed under the same decision.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its `sdd.serves`.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: an item in the annotation of a realization's edge line counts as a citer that holds back a removal with no successor, except those in the removed criterion's own section (R409, R483). It stays induced.

On judge finding cyber-sdd#304 F14 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: the clause on edge-line annotation items now says "outside its own section (R483)", as R406 and R369 do. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R317

An agent placed this (induced), as a subagent, from UC21, to check G20, G18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282. The Council's cyber-sdd#289 Q273 O471 keeps this paragraph in the record entries, outside the graph.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself. R317 no longer restates the paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a removed `E` ID of a functional spec also loses the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7). The finding named R315; R317 is the criterion that says what a removal takes away, so the change went here. N17 still keeps the edge-legend cites out.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.serves`; the path and ID are written as one item relative to the citing file (R435).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R318

An agent placed this (induced), as a subagent, from UC21.2, to check G20, G19, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q275 O475: it says that a range spanning the removed ID without ending on it does not cite it (R351).

An agent revised this (induced), as a subagent: the check also reports no reference in a realization key, verdict row, or test name (cyber-sdd#289 Q278 O484).

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: after a removal the check also reports no remaining an item in the annotation of a realization's edge line that cites the removed ID. It stays induced.

## R319

An agent placed this (induced), as a subagent, from UC21.1, to check G20, G18.

## R320

An agent placed this (induced), as a subagent, from UC21.4, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F109: a failure found before writing begins leaves every file as it was; a failure during the writes is not undone, and the command reports which files it wrote while the check reports any invalid reference left (cyber-sdd#289 Q266 O455, F109). The whole-result check is no longer named as the means (Council 2026-12-19, cyber-sdd#289 Q274 O473).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q266 O455, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: each repeated rule is merged into one criterion citing its use cases, keeping the lowest ID. An agent merged R325 (a renumbering, UC22.3) and R360 (a move, UC25.3) into this one, as a subagent, and removed them; it now covers a removal, a renumbering, and a move. Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): "would leave an invalid reference" now reads "would create or leave an invalid reference among the references it touches" (R384). By Q285 O496 a merged criterion takes the lightest state of its parts: R320 and R325 were approved and R360 induced, so this is now (induced).

Council 2026-12-19, cyber-sdd#289 Q296 O521: the merged R320 stays induced. An agent revised this (induced), as a subagent, on cyber-sdd#289 F165: the all-or-nothing rule now covers every command that writes more than one file, a creation, an update, and a spec file's creation or removal as well as a removal, a renumbering, and a move, with the registry among the files; the registry holds at most the files' state recorded before the change (R394). It now cites UC18.8, UC20.8, UC26.5, and UC27.4.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the commands it covers include the move of a spec file or folder (UC30.6).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: a change to a functional spec's `implements:` record (UC32.7) is among the commands that write more than one file.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this (induced), as a subagent: a format of reference lists (UC33.7) is among the commands it covers.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". On cyber-sdd#289 F255, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the record change it covers is a spec file's `implements:` or `imports:`.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a change to a `sources:` record is among the commands it covers.

## R321

An agent placed this (induced), as a subagent, from UC21.3, to check G20.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R344 (the renumbered ID is an end of a cited range, UC22.2) into this one, as a subagent, and removed it; it now covers a removal and a renumbering. Both parts were approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q270 O464, Q285 O496.

## R322

An agent placed this (induced), as a subagent, from UC21.5, to check G18.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R346 (UC18.4), R347 (UC20.5), R352 (UC22.4), R358 (UC25.1), and R382 (UC27.1) into this one, as a subagent, and removed them: a command that names an item that does not exist says which and changes no file. R358's note that a missing destination can be created first through the command (R377) is kept. Every part was induced, so it stays (induced).

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the items that may not exist include a spec file or folder to move (UC30.1).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: a functional spec, or a key of its `implements:` record, to change (UC32.3) is among the items that may not exist.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this (induced), as a subagent: a spec file or folder to format (UC33.2) is among the items it names.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". On cyber-sdd#289 F255, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the item that may not exist is a spec file, or a key of its `implements:` or `imports:` record (F255).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a key of a `sources:` record is among the items a command names.

## R323

An agent placed this (induced), as a subagent, from UC22, to check G20, G18.

Council 2026-12-19, cyber-sdd#289 Q276 O479. An agent revised this (induced), as a subagent: the exception for a range that holds the old ID without it being an end, and, on cyber-sdd#289 F122, the record paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F142: it names the reference kinds a renumbering rewrites, each `sdd.from` and `sdd.serves` item, and the realization keys, `verdicts.md` rows, and test names of R370, in place of "every citation"; a reference in prose is outside the first increment (N17).

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a renumbered `E` ID of a functional spec is also rewritten in the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.serves`; the path and ID are written as one item relative to the citing file (R435).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item of a realization edge's annotation that cites the old ID is rewritten as R370 says.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R324

An agent placed this (induced), as a subagent, from UC22.1, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "in use, or was used before and removed" now reads "in use in the statement's spec file, or was used there before and removed", and "the new ID" reads "the new ID of a renumbering" so the criterion stands on its own. It cites the decision and the finding in its `sdd.from`; the state is unchanged.

## R326

An agent placed this (induced), as a subagent, from UC22, to check G19, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F119: it uses R318's scope, any design or functional spec, and says a range does not cite the old ID.

Council 2026-12-19, cyber-sdd#289 Q276 O479 and Q278 O484. An agent revised this (induced), as a subagent: it now says the range is reported valid (R372) and covers realization keys, verdict rows, and test names.

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent.  Found in the same sweep as F10, and fixed now: An agent revised this, as a subagent: after a renumbering the check also reports no remaining an item in the annotation of a realization's edge line that cites the old ID, as R323 and R370 rewrite them. It stays induced.

## R327

An agent placed this (induced), as a subagent, from UC23, to check G19.

## R328

An agent placed this (induced), as a subagent, from UC23, to check G19.

## R329

An agent placed this (induced), as a subagent, from UC23.1, to check G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: it now covers a path to no file or an item of no recognized kind, so it differs from R331, the citation of an ID that names no statement.

## R330

An agent placed this (induced), as a subagent, from UC23.2, to check G19.

## R331

An agent placed this (induced), as a subagent, from UC23.3, to check G19.

Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. An agent revised this (induced).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: it is the absent-ID case, an ID that names no statement.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q268 O460, which this statement places.

## R332

An agent placed this (induced), as a subagent, from UC23, to check G19, G22.

## R333

An agent placed this (induced), as a subagent, from UC23.6, to check G22.

Council 2026-12-19, cyber-sdd#289 Q278 O484. An agent revised this (induced), as a subagent: the list of covered kinds adds the realization keys, `verdicts.md` rows, and test names that cite a statement's ID.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the check says which kinds it covered so that a pass is not read as covering more. Every rule is kept; the state is unchanged.

On judge finding cyber-sdd#304 F4 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the check also covers each `sdd.decided-by` item and each entry of a spec file's or a realization's `implements:`, `imports:`, and `sources:` records and of a functional spec's `tests:` record, as G22's first increment now names them and as R507, R508, R518, and N17 have it cover them, and its report of the kinds it covered names them. It stays induced.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the check's covered kinds name an item in the annotation of a realization's edge lines, which G22's first increment covers. It stays induced.

## R334

An agent placed this (induced), as a subagent, from UC23, to check G23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: it no longer says that no stored copy of the graph is read, since a registry is now stored (G23); the check still judges the files as they are, whatever the registry holds.

## R335

An agent placed this (induced), as a subagent, from UC23.4, to check G18, G19.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, which this statement places.

## R339

An agent placed this (induced), as a subagent, from UC24.3, to check G21.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this, as a subagent, as UC24.3: a bare ID that is also an ID of an `implements:` file resolves to the citing file's item and is not refused; an `implements:` file's item is named `<key>#<ID>` (R445). Its state is now approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a bare ID is the citing file's also when a file its `imports:` declares holds the same ID. It stays approved.

## R341

An agent placed this (induced), as a subagent, from UC24, to check G21, G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F141 and the Council's reading of cyber-sdd#289 Q291 (for now, the commands, the check, and the spec's validation resolve through one shared resolver): the spec's validation resolves a reference exactly as the commands and the check do. The shared resolver is a mechanism, in realization.md; parent R295 and `src/spec/resolve.spec.md` are not changed here.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `parent R295` to `parent#R295`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R295`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## N14

Council 2026-12-19, cyber-sdd#289 Q267 O458, an agent placed this (induced): no adopt command; the check reports a hand edit that bypassed the command.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, the option this statement places.

## N15

Council 2026-12-19, cyber-sdd#289 Q268 O460, an agent placed this (induced): with no history, a removed ID is an absent one, and the check of V3 against git stays the guard against reusing an ID.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q268 O460, the option this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed the sentence "The graph sees the current state only". That reason is kept here: the graph sees the current state only (N13), so it cannot detect an ID reused for another statement. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q268 O460, Q279.

## R342

Council 2026-12-19, cyber-sdd#289 Q265 O454, an agent placed this (induced), from UC18 and UC23, to check G18, G19: the command is offered both ways and each gives the same result.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q265 O454, the option this statement places.

## R343

Council 2026-12-19, cyber-sdd#289 Q269 O462 and cyber-sdd#289 Q271 O466. The Council's words: "The command is called with direction. e.g. `delete id X`." Read (Q271 O466): the caller decides and the command carries out exactly what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). An agent placed this (induced), from UC20, to check G18.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q271 O466, the option this statement places.

## UC18.4

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F108: the spec file or section named does not exist.

## UC20.5

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the statement named does not exist.

## UC20.6

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the reference to add is already carried.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): a reference the statement already carries in another form that names the same statement counts as carried.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its example to `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an added reference is already carried only when an item names the same statement or the same range as written; one that covers a statement in common otherwise is refused (UC20.13).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the example's root item is written parent#R282, through a key, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`, and the example's key `parent` naming `../spec.md` became `spec`.

Judge round 31 finding cyber-sdd#304 F47, settled by the agent. An agent revised this, as a subagent: R312, R348, and R472 read a hyphen range the agent gives as its `..` form first, compare it by the IDs it covers, and write it as `..` (cyber-sdd#304 Q12 O32, F38), and this use case said "the same range as written" without the hyphen reading; it now carries it.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: a use case extension does not take its source from the criterion that derives from it; the text still names R535. Updated through the command: removed sdd.from R535.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the extension's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## UC21.6

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F108: the statement holds others.

## UC21.8

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 Q275 O475: removing an ID inside a cited range leaves the range, which resolves by its two ends (parent R295) and now covers the IDs that remain.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed "so it stays valid and now covers the IDs that remain". That reason is kept here: the range stays valid and now covers the IDs that remain. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q279.

Council 2026-12-19, cyber-sdd#289 Q284 O494: a range is written `R1 to R5`, not `R1-R5`. An agent revised its example, as a subagent; the meaning is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q279, Q284 O494.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `parent R295` to `parent#R295`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q359, the Council's words: "use `..`. It's localization netural." A range is written `R1..R5`; this supersedes cyber-sdd#289 Q284 O494's `R1 to R5`. An agent revised its example to `R1..R5`, as a subagent; the meaning is unchanged.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R295`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q279, Q359.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R295, no longer `/#R295`. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC22.4

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the old ID does not exist.

## UC22.5

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID has another prefix, or names another spec.

## UC22.6

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID is the old one.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: a use case extension does not take its source from the criterion that derives from it; the text still names R535. Updated through the command: removed sdd.from R535.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the extension's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## UC23.7

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a part the caller names names nothing.

## UC23.8

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a reference leaving the named part resolves against the whole set.

## UC25

An agent placed this (induced), as a subagent, from the goals G18 and G20, on cyber-sdd#289 F105 (the cold spec judge): moving a statement between specs, as a split into a child does, was neither a use case nor a non-goal, and G18 claims every change to a spec.

An agent revised this (induced), as a subagent: the Success adds the record paragraph for a rewritten reference (cyber-sdd#289 F122) and the verdict rows and realization keys that follow the statement (cyber-sdd#289 Q278 O484).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F162: a bare citation that would no longer resolve after the move, as one in the source when the destination is its sibling, is rewritten to `<destination feature>#<ID>`.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised its Trigger and Success (induced), as a subagent: the statement moves to another design spec of the project's tree (R385), no longer of the same family; and a bare citation that would no longer resolve now names the destination by its path, `<destination path>#<ID>` (UC24.1), no longer `<destination feature>#<ID>`.

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F172 and cyber-sdd#289 Q313 O562: each reference the moved statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.7).

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q334 O604: the project's tree of design specs is cited by R413, which defines it, since R385 no longer speaks of the tree.

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations". Read as: moving a statement into another spec gives it the destination's next ID (R303) and rewrites every citer, references, realization keys, `verdicts.md` rows, and test names, to the new ID, as an editor does; the source ID is retired in the source. O616 was not chosen. An agent revised this, as a subagent: the Success field no longer keeps the ID: the statement takes the destination's next ID (R303), its old ID is retired in the source, and every reference to it, a `sdd.from` or `sdd.serves` item, a realization key, a `verdicts.md` row, or a test name, names it by its new ID. On cyber-sdd#289 F210, the outdated example "as one in the source when the destination is the source's sibling" is gone: every bare citation of it in the source is rewritten, since a bare ID is local (UC24.11). The R282 cite is written parent#R282 (cyber-sdd#289 F205). The field's state is approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615.

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Trigger (induced), as a subagent: a statement also moves from one functional spec to another (UC25.8). Council 2026-12-19, cyber-sdd#289 F214, on the same instruction: the root design spec has no folder under `.agents/spec/` for the path form of UC24.1 to name, so a bare citation of a statement moved to the root cannot be written `<destination path>#<new ID>`. An agent revised its Success, as a subagent: the bare citation names the root as UC25.11 says. The Success stays approved: the revision fills a case its path form could not name, and changes no case it could. An agent added UC25.8 to UC25.11 (induced) on cyber-sdd#289 F214, F219, and F221; see their entries.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised the Success, as a subagent: each rewritten citer names the moved statement in the form UC24.17 gives, by the destination's folder path or, in the destination, by the bare new ID.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: the Success names the destination by its folder path rooted with `/`. On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." The Inputs name the statement and the destination as R493 says.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: a bare citation of the moved statement in the source is rewritten `<key>#<new ID>` through the key the source declares for the destination, an `imports:` entry added when it declares none, in place of the rooted folder path and the root case of UC25.11, removed; and the Success cites parent#R282. It stays approved.

An agent removed, as a subagent, UC24.1, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names it.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Agent-settled (induced), cyber-sdd#304 F79: the section is an input of the move, so R540 reads it from the Inputs. Updated through the command: text; added sdd.from R540; added sdd.from cyber-sdd#304 F79.

## UC25.1

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q278 O484. An agent revised this (induced), as a subagent: a destination that does not exist can be created first through the command (UC26).

## UC25.2

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the move is refused when the destination is not a design spec of the source's project tree (R385), no longer when it is not in the same family.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this (induced), as a subagent: the destination is cited as a design spec of the project's tree by R413; and since an ID is unique only within its spec file, the move is also refused when the destination held the ID before, so a retired ID is not reused there (V3).

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations". Read as: moving a statement into another spec gives it the destination's next ID (R303) and rewrites every citer, references, realization keys, `verdicts.md` rows, and test names, to the new ID, as an editor does; the source ID is retired in the source. O616 was not chosen. An agent revised this, as a subagent: the case "holds that ID now or held it before (R385, V3)" is gone, since the move gives the statement the destination's next ID; the extension refuses only a destination that is not a design spec of the source's project tree (R413). The cite of cyber-sdd#289 Q334 O604 in its `sdd.from` is replaced by the decision.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615.

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the refusal is for a design spec's statement, since a functional spec's statement now moves to another functional spec (UC25.8), and a move between a design spec and a functional spec is refused as UC25.9 says. It stays approved: for a design spec's statement it refuses the same moves as before.

## UC25.3

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105, and F109.

## UC25.4

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

## R345

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, to check G18, on cyber-sdd#289 F104: each writer of A8 makes its changes only through the command, which serves G18. Wiring the writers is the build's work; the criterion states the outcome.

Council 2026-12-19, cyber-sdd#289 Q302 O534, on cyber-sdd#289 F170: the migration converts files once, and its output must then pass the check. An agent revised this, as a subagent: the migration is out of the writers bound to the command, and its output passes the check.

Approved by the Council 2026-12-19, cyber-sdd#289 Q302 O534.

Council 2026-12-19, cyber-sdd#289 Q321 O578, on cyber-sdd#289 F178: "that's refers to migrating from the old format to the new format. leave it as is right now." and "q321: ok". This stays as it is, "the migration" being the one-time migration from the old spec format to the new. O577 was not chosen. The rule that the writers create, remove, move, and rename spec files only through the commands is R442 (cyber-sdd#289 F186), and the inline reason cyber-sdd#289 F187 names in this statement is left in place, since the Council said to leave it as it is.

Council 2026-12-19, cyber-sdd#289 Q344, on cyber-sdd#289 F218, the Council's words: "q344: reference to the actual file and ID. create one as needed." An agent revised this, as a subagent: "the migration" now names what it meant, the one-time migration from the old spec format to the new (cyber-sdd#289 Q321 O578), and cites it by its file and ID, `../../../src/spec/migrate.spec.md#E1` (the migration rewrites every statement line of every spec file under the root in one pass), which is also added to its sources. The rule is unchanged, so it stays approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q302 O534). O625 and O626 were superseded by the Council's own answer.

## R348

An agent placed this (induced), as a subagent, from UC20.6, to check G18, on cyber-sdd#289 F108.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): the same item as R374 says.

On cyber-sdd#289 F250, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: already carried means an item naming the same statement or the same range as written, a group's members counting as items.

Judge round 28 finding cyber-sdd#304 F38, settled by the agent. An agent revised this, as a subagent: a hyphen range the agent gives is read as its `..` form first (R490), compared by the IDs it covers, and written as `..` (R472), so `R1-R5` added to a list that holds `R1..R5` is already carried and not an overlap refused by R492. R311 and R492 agree: R311 writes the item as R472 gives, and R492's overlap cases read the hyphen range by its covered IDs.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the criterion's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## R349

An agent placed this (induced), as a subagent, from UC21.6, to check G18, G20, on cyber-sdd#289 F108.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R361 (a move, UC25.4) and R371 (a renumbering, UC22.7) into this one, as a subagent, and removed them. Every part was induced, so it stays (induced).

## R351

An agent placed this (induced), as a subagent, from UC21.8, to check G20, G19, on cyber-sdd#289 Q275 O475.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R372 (a renumbered ID inside a cited range, UC22.8) into this one, as a subagent, and removed it; it now covers a removed or a renumbered ID. Both parts were approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q276 O479, Q285 O496.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). This supersedes this criterion's reading that a range does not cite an ID inside it, for duplicates. An agent revised this, as a subagent: the range still covers each ID inside it, so the same ID written beside it in the list is a duplicate (R374); a removed or renumbered ID inside it still leaves it valid.

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". An agent revised this, as a subagent: the same ID anywhere else in the list, or a range that overlaps the range, is a duplicate. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q22 O39, the Council's words: "q22: yes", to keeping the range gap rule. An agent revised this, as a subagent, settling judge finding cyber-sdd#304 F19 (R351 against R490): "still covers each ID inside it" became "spans it without covering or citing it", so the same ID written elsewhere in the list is no duplicate of the range. It stays approved.

## R353

An agent placed this (induced), as a subagent, from UC22.5, to check G18, G20, on cyber-sdd#289 F108.

## R354

An agent placed this (induced), as a subagent, from UC22.6, to check G18, on cyber-sdd#289 F108.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the criterion's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

## R355

An agent placed this (induced), as a subagent, from UC23.7, to check G19, on cyber-sdd#289 F108.

## R356

An agent placed this (induced), as a subagent, from UC23.8, to check G19, on cyber-sdd#289 F108.

## R357

An agent placed this (induced), as a subagent, from UC25, to check G18, G20, on cyber-sdd#289 F105.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F122: a record paragraph naming the old reference and the new one.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F142: it names the reference kinds a move rewrites, each `sdd.from` and `sdd.serves` item, and the realization key, `verdicts.md` row, and test names of R376, in place of "every qualified reference".

An agent revised this (induced), as a subagent, on cyber-sdd#289 F162: a bare item that would no longer resolve after the move, as one in the source when the destination is its sibling, is rewritten to `<destination feature>#<ID>`.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent, as UC25: another design spec of its project's tree (R385), and `<destination path>#<ID>` (R337).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, and cyber-sdd#289 Q331: each item the moved statement carries that would no longer resolve from the destination to what it resolved to before, a relative reference or a `parent#` item, is rewritten to name the same item, a relative reference by its relative path from the destination (R436), with a paragraph in the moved statement's record entry. It cites UC25.7.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q334 O604: the project's tree of design specs is cited by R413, which defines it, since R385 no longer speaks of the tree.

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations". Read as: moving a statement into another spec gives it the destination's next ID (R303) and rewrites every citer, references, realization keys, `verdicts.md` rows, and test names, to the new ID, as an editor does; the source ID is retired in the source. O616 was not chosen. An agent revised this, as a subagent: the statement takes the next ID of its prefix in the destination (R303) and its old ID is retired in the source, in place of "its ID is unchanged"; each `sdd.from` and `sdd.serves` item that cites it is rewritten to its new ID, a bare item in the source to `<destination path>#<new ID>` since a bare ID is local (R437), a qualified item to the destination, and a relative one as R436 says; its test names cite the new ID (R376). On cyber-sdd#289 F210, the outdated example "as one in the source when the destination is the source's sibling" is gone. The R282 cite is written parent#R282 (cyber-sdd#289 F205). Its state is approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615.

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent split this, as a subagent, into one criterion for each behavior, with no change of meaning: this ID keeps the first, the statement in the destination with the destination's next ID and its old ID retired; R451 holds the bare citers in the source, R452 the citers that qualified it by the source spec, R453 the relative citers, R454 the moved statement's own references, and R455 the record paragraphs; the clause on its realization key, `verdicts.md` row, and test names, which said "as R376 says", is left to R376, which states it whole. Its `sdd.from` keeps the sources of this behavior, and each part cites the sources of its own. Each part stays approved, as this text was (cyber-sdd#289 Q340 O615). The root design spec's case (cyber-sdd#289 F214) and a `<key>#<ID>` citer (cyber-sdd#289 F219) are new: R457 and R456 hold them, induced.

## R359

An agent placed this (induced), as a subagent, from UC25.2, to check G18, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent, as UC25.2.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this (induced), as a subagent, as UC25.2: the tree is cited by R413, and the move is also refused when the destination held the ID before (V3).

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations". Read as: moving a statement into another spec gives it the destination's next ID (R303) and rewrites every citer, references, realization keys, `verdicts.md` rows, and test names, to the new ID, as an editor does; the source ID is retired in the source. O616 was not chosen. An agent revised this, as a subagent: the case "holds the ID now or held it before (R385, V3)" is gone, since the move gives the statement the destination's next ID; it refuses only a destination that is not a design spec of the source's project tree (R413). Its state is approved, and the cite of cyber-sdd#289 Q334 O604 in its `sdd.from` is replaced by the decision.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615.

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the refusal is for a move of a design spec's statement, since a functional spec's statement now moves to another functional spec (R458), and R459 refuses a move between a design spec and a functional spec. It stays approved: for a design spec's statement it refuses the same moves as before.

## N16

An agent placed this (induced, assumed), as a subagent, from the dossier `.research/spec-integrity/conclusion.md` risk 1, on cyber-sdd#289 Q272 O469: flagging suspect citers is not handled, since the graph holds no history (N13).

Council 2026-12-19, cyber-sdd#289 Q279 (a) did not accept N16 as drafted (suspect links out of scope). Q280 asked what the spec should say about them, and the Council answered: "I don't understadnd. That's judgement. CLI does not judge. agent makes the judgement and makes the right cli call". An agent revised this (induced), as a subagent, from (assumed): the non-goal is now that the command does not judge whether a citer still fits after a cited statement's text changes, or any other judgment of content; the agent judges and makes the right command call. It links N11 and R343 and does not restate them. The earlier second sentence (the graph holds no history, so it cannot tell that a statement changed) is dropped.

Approved by the Council 2026-12-19, cyber-sdd#289 Q280.

Council 2026-12-19, cyber-sdd#289 F204, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, each research path item from `../../.research/spec-integrity/` to `../../../../../.research/spec-integrity/`, which resolves from the citing file's folder (`packages/cyber-sdd/.agents/spec/spec-integrity/`) to the repository root's `.research/spec-integrity/` (R435, cyber-sdd#289 Q331). It names the same file as before; text and state unchanged. Today's `validate` resolves a path item from the package root and reports it as no file; that is expected until the resolver changes.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent rewrote, as a subagent, the source `../../../../../.research/spec-integrity/conclusion.md`, which leaves the project, as its URL (R513, R517). It stays approved.

## R362

An agent placed this (induced), as a subagent, from UC23.4 and the dossier `.research/spec-integrity/conclusion.md` risk 2, to check G19, G18, on cyber-sdd#289 Q272 O469.

Council 2026-12-19, cyber-sdd#289 Q279 (b): accepted; the Council sets it approved. An agent left its text as it is.

Approved by the Council 2026-12-19, cyber-sdd#289 Q279.

An agent added cyber-sdd#289 Q279 to its sources, as a subagent, on cyber-sdd#289 F148: the decision that set it approved. Its text and state are unchanged.

Council 2026-12-19, cyber-sdd#289 F204, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, each research path item from `../../.research/spec-integrity/` to `../../../../../.research/spec-integrity/`, which resolves from the citing file's folder (`packages/cyber-sdd/.agents/spec/spec-integrity/`) to the repository root's `.research/spec-integrity/` (R435, cyber-sdd#289 Q331). It names the same file as before; text and state unchanged. Today's `validate` resolves a path item from the package root and reports it as no file; that is expected until the resolver changes.

Council 2026-12-19, cyber-sdd#289 Q343 O622, on cyber-sdd#289 F215, the Council's words: "q343: yes." An agent rewrote, as a subagent, the source item `../../../../../.research/spec-integrity/evidence.md E07`, which was not one reference item, as `../../../../../.research/spec-integrity/evidence.md#E07`, a reference relative to the citing file that names the evidence item E07 (R435, UC24.10). Its text and state are unchanged. O621 and O623 were not chosen.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent rewrote, as a subagent, its sources in the repository's `.research/`, which leave the project, as their URLs (R513, R517). It stays approved.

## R363

An agent placed this (induced), as a subagent, from UC23 and the dossier `.research/spec-integrity/conclusion.md` risk 3, to check G19, on cyber-sdd#289 Q272 O469.

Council 2026-12-19, cyber-sdd#289 Q292 O512, on cyber-sdd#289 F144: the check reports each invalid reference with its file and line and, from the registry when known, what it resolved to before, and proposes no repair; the repair is the agent's judgment (cyber-sdd#289 Q280: the command does not judge). An agent revised this, as a subagent: it no longer names a command that repairs the reference.

Approved by the Council 2026-12-19, cyber-sdd#289 Q292 O512.

An agent dropped from its `sdd.from`, as a subagent, on cyber-sdd#289 F167, the research sources `../../.research/spec-integrity/conclusion.md` and `../../.research/spec-integrity/evidence.md E05`: they argued for naming the repairing command, which cyber-sdd#289 Q292 O512 reversed. The reversal is recorded in the research's changes.md. Its text and state are unchanged.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the check proposes no repair because the repair is the agent's judgment (N16). Every rule is kept; the state is unchanged.

## UC18.5

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC20.7

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC21.10

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC22.9

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC25.5

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC26.4

An agent placed this (induced), as a subagent, as a failure path of UC26, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC27.3

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 F124: another writer changed a file between the command's read and its write; the command writes nothing and names the file. R364 is the shared criterion.

## UC19.3

An agent placed this (induced), as a subagent, as a failure path of UC19, on cyber-sdd#289 F126: a cited item that does not resolve is shown as unresolved with its cause, and the read does not fail.

On judge finding cyber-sdd#304 F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a wildcard where V5 allows it is shown as a placeholder, not as unresolved, as UC24.36 and R530 hold that it has no edge and no resolution to show. It stays induced.

## UC21.9

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F123: a citer that already cites the successor would otherwise hold a duplicate item.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `G20, R282` to `G20, parent#R282`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The example keeps its meaning: G20 is removed with the parent's R282 as its successor.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): a list holds the successor when it holds any form that names it; the rewrite keeps the item the list already held, so the write changes as little as it can.

Council 2026-12-19, cyber-sdd#289 F230, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced): the item the list already held is rewritten as R470 says when it is a bare ID that took its qualifier from the dropped item, as `session#R42, R43` becoming `session#R43`; R367 and R470 otherwise disagree.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this (induced), as a subagent: the citing statement's record paragraph names the item dropped. On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the examples `G20, parent#R282` and `parent#R282` to `G20, #R282` and `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: the example of a list that keeps the successor is `session#{R42, R43}` becoming `session#R43`, a braced group keeping the successor once, in place of a rewrite through R470 of a bare ID that carried its qualifier. An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: its braced-group example names the design spec `/session`.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples write the root item parent#R282 and session's items `session#{R42, R43}` through keys, no longer `/#R282` and `/session#{R42, R43}` (superseding cyber-sdd#289 Q389 O716).

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC22.7

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F120: it mirrors UC21.6 and UC25.4.

## UC22.8

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 Q276 O479: renumbering R3 to R60 when a citation reads `R1-R5` leaves the range.

Approved by the Council 2026-12-19, cyber-sdd#289 Q276 O479.

Council 2026-12-19, cyber-sdd#289 Q284 O494: a range is written `R1 to R5`, not `R1-R5`. An agent revised its example, as a subagent; the meaning is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q276 O479, Q284 O494.

Council 2026-12-19, cyber-sdd#289 Q359, the Council's words: "use `..`. It's localization netural." A range is written `R1..R5`; this supersedes cyber-sdd#289 Q284 O494's `R1 to R5`. An agent revised its example to `R1..R5`, as a subagent; the meaning is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q276 O479, Q359.

## UC23.9

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F125.

## UC23.10

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F123: the check reports a duplicate item in one list as an invalid reference. G19 is unchanged; it names dangling, self, and removed citations, and this adds a fourth kind of invalid reference.

Council 2026-12-19, cyber-sdd#289 Q286 O498: G19 now names a duplicate item as invalid, so this extension carries out G19 rather than adding to it. An agent left its text as it is.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282, R282` to `parent#R282, parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The example still holds one item twice.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): two items that name the same statement in different forms are the same item, as `parent#R282, ../README.md#R282` in a child of the root.

Council 2026-12-19, cyber-sdd#289 F229, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced) as G19, with the example `cyber-sdd#289 F108, cyber-sdd#289 F108`.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this (induced), as a subagent: an ID beside a range that already covers it is a duplicate, as R3 in `R1..R5, R3`, and a duplicate is reported as a failure of its own kind, told apart from an invalid reference, which the format command removes (UC33). On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the examples `parent#R282, parent#R282` and `parent#R282, ../README.md#R282` to `#R282, #R282` and `#R282, ../spec.md#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged. The file name follows the Council's rename of 2026-12-19 to `spec.md`.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". An agent revised this, as a subagent, from (induced) to (approved), as it places that decision: the duplicate is two items that cover a statement in common wherever each sits in the list, an ID a range covers, two ranges that overlap, or a range inside another; an ID or a range next to a range's end is not a duplicate, and only the formatter merges it (cyber-sdd#289 Q366 O664). An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: the examples write the root item through the key `parent`, no longer `/#R282`, and the example of another item written alike is a whole-file path, since a decision item no longer sits in `sdd.from` (R502). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`, and the example's key `parent` naming `../spec.md` became `spec`.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Judge finding cyber-sdd#304 F44, settled by the agent. An agent revised this, as a subagent: a duplicate is an ID the file declares; an ID it does not declare covers nothing and duplicates nothing (R374, R490).

Judge finding cyber-sdd#304 F50, settled by the agent. An agent revised this, as a subagent: the sentence about a duplicate now says what R374 says, that an ID inside a range the file does not declare duplicates nothing, in place of a rule that contradicted the non-ID duplicates.

## UC23.11

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 Q278 O484: the check covers the references outside the spec files that the commands rewrite.

## UC26

An agent placed this (induced), as a subagent, from G18, G22 and the Council's decision cyber-sdd#289 Q278 O484: "Both in scope now", so no spec file is made by hand. The table row and the link to the parent's terms follow the split's added lines (V11).

Council 2026-12-19, cyber-sdd#289 Q282 O490, on cyber-sdd#289 F145: the command also creates functional spec files (`*.spec.md`), since `code-controller` writes only through it (R345). An agent revised its Trigger, Inputs, and Success (induced), as a subagent: a functional spec is created beside its code, naming the design specs it implements. Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): its Success says the change creates no invalid reference (R384), in place of "the graph is still valid".

An agent added UC26.5 (induced), as a subagent, on cyber-sdd#289 F165: creating a spec file writes more than one file, the parent's table and the registry among them, so R320's all-or-nothing rule covers it.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised its Inputs (induced), as a subagent: the parent spec a child belongs to can be any design spec of the project's tree (R413).

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent revised its Inputs and Success (induced), as a subagent: a functional spec is created with the files it implements, each with its key, and its `implements:` declares a key and a path for each (UC24.13).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC26.11 (induced), as a subagent; see its entry.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec folder's `spec.md`, in the Trigger); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised the Success, as a subagent: a child is created with no entry for its parent, which is added only when something first cites it (UC24.29).

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: Inputs: each file a functional spec implements comes with its key, or none for the command to derive (R498). It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Agent-settled (induced), cyber-sdd#304 F65 (unit 7e F2): the input with neither a name nor a parent. Updated through the command: text; added sdd.from cyber-sdd#304 F65.

Agent-settled (induced), cyber-sdd#304 F79: the no-name, no-parent case is for a design spec. Updated through the command: text; added sdd.from cyber-sdd#304 F79.

## UC26.1

An agent placed this (induced), as a subagent, as a failure path of UC26, on cyber-sdd#289 Q278 O484: the file or folder exists.

## UC26.2

An agent placed this (induced), as a subagent, as a failure path of UC26, on cyber-sdd#289 Q278 O484: the parent does not exist.

## UC26.3

An agent placed this (induced), as a subagent, as a failure path of UC26, on cyber-sdd#289 Q278 O484: the name is a delivery or a layer, which V13 forbids.

## UC27

An agent placed this (induced), as a subagent, from G18, G22 and the Council's decision cyber-sdd#289 Q278 O484: "Both in scope now". The records beside the README (changes, realization, verdicts) go with it; the Council to confirm that reading.

Council 2026-12-19, cyber-sdd#289 Q288 O502: removing a spec file also removes its changes.md, realization.md, and verdicts.md. This confirms the reading above; an agent left the Success as it is and added the decision to its sources.

An agent added UC27.4 (induced), as a subagent, on cyber-sdd#289 F165: removing a spec file writes or removes more than one file, so R320's all-or-nothing rule covers it.

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent revised this, as a subagent: the Success also leaves no `implements:` or `imports:` entry naming the removed file (UC27.10).

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: no `sources:` entry names the file removed either, as UC27.9 and UC27.10 handle every entry that names it.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC27.1

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 Q278 O484.

## UC27.2

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 Q278 O484: the Council said removal is refused while any statement in the file is cited. An agent read "cited" as cited from another file, since the file's own citations go with it; the Council to confirm.

Council 2026-12-19, cyber-sdd#289 Q288 O502, on cyber-sdd#289 F151: "cited from another file" means any other spec file, realization key, `verdicts.md` row, or test name citing its IDs, and each blocks the removal. An agent revised this, as a subagent: it names those citers and excludes the records removed with the file, which go with it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q288 O502.

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent revised this, as a subagent: a file another file's `implements:` or `imports:` names is marked to be removed instead (UC27.9, UC27.10). It stays approved.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." a design spec's own realization declares it in its `implements:`, so it counted as another file naming the spec. An agent revised this, as a subagent: only an `implements:` or `imports:` outside the records removed with the file routes the removal to UC27.9 and UC27.10.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is (UC27.9, UC27.10).

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: an item in the annotation of a realization's edge line, outside the records removed with the file, is among the citations that block a file's removal. It stays approved.

## R364

An agent placed this (induced), as a subagent, from UC18.5, UC20.7, UC21.10, UC22.9, UC25.5, UC26.4, UC27.3, to check G18, on cyber-sdd#289 F124.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: the files a command may find changed include the registry, and it now covers sync (UC28.4).

UC28.4 was removed with UC28 (cyber-sdd#289 Q294 O536); UC29.3, which carries the same rule for the registry step every command takes first, replaces it in this statement's `sdd.from`.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent added UC30.5 to its sources, as a subagent: a move of a spec file or folder is refused the same way when another writer changed a file it writes.

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC32.6 to its `sdd.from`, as a subagent: the change of an `implements:` record is a command it covers. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33.6 to its `sdd.from`, as a subagent: the format command is a command it covers. Text and state unchanged.

## R365

An agent placed this (induced), as a subagent, from UC18, to check G18, G17, on cyber-sdd#289 F129: the next-ID rule for a functional spec, as `E`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: creating an `E` ID in a functional spec also writes the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The path and ID written apart are written as one item relative to the citing file (R435).

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: the same rule for a functional spec: a prefix that is itself an ID gives the next extension of it, as `src/spec/ids.spec.md` E6 says. It stays induced.

## R366

An agent placed this (induced), as a subagent, from UC19.3, to check G17, G22, on cyber-sdd#289 F126.

On judge finding cyber-sdd#304 F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a wildcard where V5 allows it is shown as a placeholder, not as unresolved (R530). It stays induced.

## R367

An agent placed this (induced), as a subagent, from UC21.9, to check G20, G18, on cyber-sdd#289 F123.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `G20, R282` to `G20, parent#R282`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The example keeps its meaning.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): the same item as R374 says; the list keeps the successor in the form it already held, so the write changes as little as it can.

Council 2026-12-19, cyber-sdd#289 F230, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as UC21.9: the kept form is rewritten as R470 says when dropping the other item would change what it names.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this (induced), as a subagent: the citing statement's record paragraph names the item dropped. On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the examples `G20, parent#R282` and `parent#R282` to `G20, #R282` and `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: the example of a list that keeps the successor is `session#{R42, R43}` becoming `session#R43`, a braced group keeping the successor once, in place of a rewrite through R470 of a bare ID that carried its qualifier. An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: its braced-group example names `/session`.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples are written through keys, parent#R282 and `session#{R42, R43}`, no longer `/#R282` and `/session#{R42, R43}`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R369

An agent placed this (induced), as a subagent, from UC21, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent: the realization key is written `<path>#R<n>`, as UC24.1 now names a design spec, no longer `<feature>#R<n>`.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this, as a subagent: the removed statement's own `verdicts.md` row and realization key are removed whether a successor is named or not, the successor keeping its own; a test name cites the successor once; and the successor's record entry gets a paragraph naming each row, key, and test-name item dropped. Which record entry carries that paragraph was not settled; an agent chose the successor's, since the removed statement's entry goes with it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q352 O641.

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a realization key is named by what it is, a criterion heading and an Untraced line, since its form no longer holds a path (R505). It stays approved.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a removal with a successor also rewrites each item in the annotation of an edge line of any realization that cited the removed ID, outside the removed criterion's own section (R483), naming the successor once, and the successor's record entry names each annotation item dropped. It stays approved.

Agent-settled (induced), cyber-sdd#304 F88: cyber-sdd#304 F88 (cold judge on commit 063dfa19): the statement's own verdicts rows are those R536 says, which may be several; the text is otherwise as the Council approved it, and it is now induced because an agent changed it, so the Council may restore it. Updated through the command: state approved to induced; text; added sdd.from R536; added sdd.from cyber-sdd#304 F88.

## R370

An agent placed this (induced), as a subagent, from UC22, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

R325 was removed, merged into R320 (cyber-sdd#289 Q285 O496); its citation here now cites R320.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent, as R369.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item in an edge's annotation of any realization that cites the old ID cites the new one.

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a realization key is named by what it is, a criterion heading and an Untraced line, since its form no longer holds a path (R505).

## R373

An agent placed this (induced), as a subagent, from UC23.9, to check G19, on cyber-sdd#289 F125.

## R374

An agent placed this (induced), as a subagent, from UC23.10, to check G19, on cyber-sdd#289 F123.

Council 2026-12-19, cyber-sdd#289 Q286 O498: G19 now names a duplicate item as invalid. An agent added the decision to its sources; its text is unchanged.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this: two items are the same when they resolve to the same statement, whatever form each is written in; this criterion is the one place that defines it, and R348 and R367 link to it. O638 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q350 O637.

Council 2026-12-19, cyber-sdd#289 F229, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent corrected this as G19: any other item written alike is the same item too (Q286 O498). Still approved by the Council 2026-12-19, cyber-sdd#289 Q350 O637.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this, as a subagent: the check reports a duplicate as a failure of its own kind, told apart from an invalid reference, and an ID beside a range that already covers it is a duplicate, as R3 in `R1..R5, R3`. On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the example `parent#R282, ../README.md#R282` to `#R282, ../spec.md#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged. The file name in the example follows the Council's rename of 2026-12-19 to `spec.md`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q350 O637, Q354 O645.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". An agent revised this, as a subagent: the duplicate is two items that cover a statement in common wherever each sits in the list, an ID a range covers, two ranges that overlap, or a range inside another; an ID or a range next to a range's end is not reported (cyber-sdd#289 Q366 O664). An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: as UC23.10, the root item is written through the key `parent`, and the example of another item written alike is a whole-file path, since a decision item no longer sits in `sdd.from` (R502). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`, and the example's key `parent` naming `../spec.md` became `spec`.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Council 2026-12-20, cyber-sdd#304 Q22 O39, the Council's words: "q22: yes", to keeping the range gap rule. An agent revised this, as a subagent, settling judge finding cyber-sdd#304 F19: an ID inside a range that the file does not declare, a removed one among them, is covered by nothing, so nothing duplicates there; two ranges overlapping only at such an ID have nothing in common. It stays approved.

## R375

An agent placed this (induced), as a subagent, from UC23.11, to check G19, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent, to agree with R450: "a `verdicts.md` row" reads "a row of a verdict record (a design spec's `verdicts.md` or a functional spec's `<name>.verdicts.md`, resolved as R450 says)".

## R376

An agent placed this (induced), as a subagent, from UC25, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

R360 was removed, merged into R320 (cyber-sdd#289 Q285 O496); its citation here now cites R320.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: another design spec of its project's tree (R385), no longer of its family.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q334 O604: the project's tree of design specs is cited by R413, which defines it, since R385 no longer speaks of the tree.

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations": a move gives the statement the destination's next ID and rewrites every citer to it. O616 was not chosen. An agent revised this (induced), as a subagent, to agree with R357: the `verdicts.md` row and realization key move under the new ID, and each test name that cited the old ID cites the new one, in place of "each test name that cites its ID still cites it".

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." R357 was split; its clause on the realization key, the `verdicts.md` row, and the test names of a moved statement, which said "as R376 says", is now this criterion's alone. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q346 O629, the Council's words: "o629: kinda approve. The thing is with what we are building, the agent should call the cli anyway. Keeping that prose there can be confusing to the user and the agent." An agent revised this, as a subagent: it states the command's outcome when an agent moves a statement through the command, the command moving each `verdicts.md` row and realization key into the destination's records and rewriting each test name, not steps the agent carries out by hand. The records clause is not restored in R357. O630 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q346 O629.

## R377

An agent placed this (induced), as a subagent, from UC26, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): "the check reports the graph valid" now reads "the change creates no invalid reference" (R384). Council 2026-12-19, cyber-sdd#289 Q282 O490 (cyber-sdd#289 F145): it covers functional spec files too. An agent revised this (induced), as a subagent.

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent revised this (induced), as a subagent: a created functional spec's `implements:` declares a key and a path for each file it implements (R446), no longer only names the design specs it implements.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: the command adds no entry for a child's parent, which is added as R473 says when something first cites it (R509).

## R378

An agent placed this (induced), as a subagent, from UC26.1, to check G18, on cyber-sdd#289 Q278 O484.

## R379

An agent placed this (induced), as a subagent, from UC26.2, to check G18, on cyber-sdd#289 Q278 O484.

## R380

An agent placed this (induced), as a subagent, from UC26.3, to check G18, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the refusal also covers moving or renaming a design spec to a folder name that is that of a delivery or a layer (UC30.4).

## R381

An agent placed this (induced), as a subagent, from UC27, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q288 O502: removing a spec file also removes its changes.md, realization.md, and verdicts.md. This confirms the text; an agent added the decision to its sources.

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent revised this, as a subagent: no `implements:` or `imports:` entry names the removed file afterwards (R495).

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is (R494, R495).

## R383

An agent placed this (induced), as a subagent, from UC27.2, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q288 O502, on cyber-sdd#289 F151: "cited from another file" means any other spec file, realization key, `verdicts.md` row, or test name citing its IDs, and each blocks the removal; the records removed with the file go with it. An agent revised this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q288 O502.

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent revised this, as a subagent: a file another file's `implements:` or `imports:` names is marked to be removed instead (R494, R495). It stays approved.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC27.2: an `implements:` or `imports:` in the records removed with the file does not route the removal to R494 and R495.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is (R494, R495).

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: an item in the annotation of a realization's edge line, outside the records removed with the file, is among the citations that block a file's removal. It stays approved.

## N17

Council 2026-12-19, cyber-sdd#289 Q283 O492, on cyber-sdd#289 F147: G22's later increments are outside this spec's criteria. An agent placed this, as a subagent, listing every remaining reference kind: edge-legend cites, qualified IDs in prose, bare IDs in prose, file links, and decision IDs.

Approved by the Council 2026-12-19, cyber-sdd#289 Q283 O492.

Council 2026-12-19, cyber-sdd#289 Q317, and cyber-sdd#289 F175: the commands keep a spec's link to its parent's terms and its table of children current (R438; the Council kept this when it retracted O580, see the Section entry), and rewrite a functional spec's `implements:` and `tests:` paths on a move (R440), so those file links are not outside what a criterion here requires. An agent revised this, as a subagent: the file links outside the first increment are now those other than the ones the commands keep current, which it names. It stays approved: the carve-out names only file links the commands already write under R377, R381, and R415, and the Council's direction on Q317 to keep them current.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent added, as a subagent, a design spec's `implementedBy:` paths to the file links the commands keep current (R440). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the file links the commands keep current are a spec file's `implements:` and `imports:` paths and a functional spec's `tests:` paths; the `implementedBy:` paths are dropped. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: the decision IDs of a later increment are those in prose. A statement's decisions move out of `sdd.from` into `sdd.decided-by` (R501, R502), whose shape the check covers now (R508, an agent choice put to the Council as cyber-sdd#289 Q415). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a spec file's `sources:` paths are among the file links the commands keep current. It stays approved.

## N18

Council 2026-12-19, cyber-sdd#289 Q291. The Council's words: "The registry is a interim solution before AST is ready. I need to get this working so thas I can use SDD to build at proper AST for AIL. Then we can get rid of the registry". Read: an AIL syntax tree with references as first-class nodes is a later feature, built with SDD, that removes the registry. An agent placed this, as a subagent, as a non-goal.

Approved by the Council 2026-12-19, cyber-sdd#289 Q291.

## UC23.12

An agent placed this, as a subagent, as a failure path of UC23, on cyber-sdd#289 Q293 O514: when the files and the registry disagree (a hand edit), the check reports each difference with the registry's prior value, and the agent decides the fix.

Approved by the Council 2026-12-19, cyber-sdd#289 Q293 O514.

Council 2026-12-19, cyber-sdd#289 Q294 O536: there is no sync command; each command that changes the spec set first records the files' state in the registry when they hold no invalid reference. Council 2026-12-19, cyber-sdd#289 Q299 O528, on cyber-sdd#289 F158: when the files and the registry differ and every reference is valid, the check's outcome is valid. An agent revised this, as a subagent: "records a valid result in the registry with sync (UC28)" now reads that the next command records the files' state once they hold no invalid reference (UC29), and a sentence adds that the outcome is valid when every reference is (R398). UC28 was removed by cyber-sdd#289 Q294 O536; UC29 carries its rule.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q299 O528.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: "records the files' state in the registry once they hold no invalid reference (UC29)" now reads that the next command records in the registry the files' state of each statement whose references are all valid (UC29).

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

## UC23.13

An agent placed this (induced), as a subagent, as a failure path of UC23, from cyber-sdd#289 Q290: a project has no registry until it is first created, so the check has no prior value to compare.

## R384

Council 2026-12-19, cyber-sdd#289 Q281 O488, on cyber-sdd#289 F138: a write is refused only for an invalid reference it creates or leaves among the references it touches; an invalid reference already present elsewhere does not block it. An agent placed this, as a subagent, from UC18, UC20, UC21, UC22, UC25, and UC26, to check G18 and G19, as the one home of that rule; R320 and R377 cite it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q281 O488.

## R385

Council 2026-12-19, cyber-sdd#289 Q289 O504: references resolve within one scope, the project; statement IDs are unique per spec file, Q and O labels unique per project, and a reference outside the project is written qualified. The Council's words name duplicate detection as the reason ("so that is can properly detect duplicate references"). An agent placed this, as a subagent, from UC24 and UC24.6, to check G21 and G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q289 O504.

Council 2026-12-19, cyber-sdd#289 Q297 O523, on cyber-sdd#289 F153, F154, and F155: statement IDs are unique across the family, the parent and its children, as V2 and R303 say, not per spec file; a bare `Q` or `O` label is checked by its form only, as parent R295 does; and duplicate detection moves out to its own criterion, R399. An agent revised this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q297 O523.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this, as a subagent: a statement ID names one item within the project's tree of design specs, the root design spec and every design spec nested below it at any depth (R413), no longer within its family, the parent spec and its children. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this, as a subagent: a statement ID is unique within its spec file, design or functional, and not across the project's tree of design specs, and each file numbers its own; the tree itself stays R413's. It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q334 O604.

Council 2026-12-19, cyber-sdd#289 F206: V2 of `spec-controller` still says an ID labels one item across the parent and its children, so it is no support for an ID unique within its spec file. An agent replaced, as a subagent, the cite of V2 with R444 (cyber-sdd#289 Q334 O604); the change of V2 itself is fan-out for the build (realization.md). Text otherwise and state unchanged. Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `parent R295` to `parent#R295`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R295`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read: the project still exists as the scope of the registry and of ID uniqueness, with no path syntax. An agent revised this, as a subagent: no reference names the project, a reference reaches another file through a key or a path, and a decision label is checked by its shape in `sdd.decided-by`, in place of "an item of another project is written qualified by where it lives (as `cyber-sdd#289 Q280`), and the commands and the check resolve an item with no such qualifier only within the citing file's project" and "a `Q` or `O` label is checked by its form only" (superseding cyber-sdd#289 Q297 O523's labels checked by form in `sdd.from`); UC24.6, removed, leaves its `sdd.from`. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: a reference may reach another file through a URL, and no path leaves the project (R517). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18: a spec's statement IDs are list identifiers in the one form (R532). An agent revised this, as a subagent: it cites that form and defines no second one. The rest is unchanged. It stays approved.

## R387

An agent placed this (induced), as a subagent, from UC23.11, to check G22 and G19, on cyber-sdd#289 F143: which tests the check scans, and that a test name's ID resolves against the functional spec whose tests list the file.

An agent dropped the citation (parent R194), as a subagent, on the judge's X1: R194 is about which rules need no judgment, not the functional spec's list of its tests, and no spec states that list's form, so no citation replaces it.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this (induced), as a subagent: an ID in a test name resolves as an item written in the functional spec that lists the file: a bare ID to that spec's own item (R437, R339), and `<key>#<ID>` to the item of the file its `implements:` declares under that key (R445), no longer as a bare ID that may also name an `implements:` file's item.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a test name's `<key>#<ID>` resolves through either record of its functional spec.

Agent-settled (induced), cyber-sdd#304 F60 (unit 7c F3): which IDs of a test name the check reads. Updated through the command: text; added sdd.from cyber-sdd#304 F60.

Agent-settled (induced), cyber-sdd#304 F82: a whole token is defined with an example, the `<key>#<ID>` alternative is said to be one token read through its key, and a range in a test name is said to be neither cited nor reported. Updated through the command: text; added sdd.from cyber-sdd#304 F82.

## R388

An agent placed this, as a subagent, from UC23.12, to check G23 and G19, on cyber-sdd#289 Q293 O514.

Approved by the Council 2026-12-19, cyber-sdd#289 Q293 O514.

## R391

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, UC26, and UC27, to check G23 and G18, from cyber-sdd#289 Q290: the registry holds the current graph and the retired IDs, so every command that changes the spec set keeps it current, and R306 can learn the retired IDs from it.

Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527: the registry is never written from a state with an invalid reference. An agent revised this (induced), as a subagent: the registry is written only from a result that holds no invalid reference (R395), in the same all-or-nothing change as the files (R320).

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this (induced), as a subagent: "it is written only from a result that holds no invalid reference (R395)" now reads that the registry holds the result for each statement whose references are all valid, a statement that still holds an invalid reference keeps its previous registry value or is absent when new (R395), and the registry never holds an invalid reference. It stays induced: it is derived from UC18 to UC27 and the decisions, as before.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the registry also holds the result of a move of a spec file or folder (UC30).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC32 to its `sdd.from`, as a subagent: the change of an `implements:` record changes references, which its text covers. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33 to its `sdd.from`, as a subagent: a format changes a reference, so the registry holds its result. Text and state unchanged.

## R392

An agent placed this (induced), as a subagent, from UC23.13, to check G23 and G19, from cyber-sdd#289 Q290.

## N19

Council 2026-12-19, cyber-sdd#289 Q300 O530, on cyber-sdd#289 F160: content that is not a statement, the What section, the References, the Open-questions items, the grouping headings, and the decision-graph edges other than the edge label that defines an `E` ID, stays hand-edited and the check guards it. An agent placed this, as a subagent, as a non-goal.

Approved by the Council 2026-12-19, cyber-sdd#289 Q300 O530.

## N20

Council 2026-12-19, cyber-sdd#289 Q300 O530, on cyber-sdd#289 F163: citers in other projects are neither repaired nor checked. An agent placed this, as a subagent, as a non-goal.

Approved by the Council 2026-12-19, cyber-sdd#289 Q300 O530.

## UC18.6

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F164: an ID a statement holds now is refused, its holder named, and the next ID offered.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the ID is held by a statement of the project's tree of design specs (R385), no longer of the family.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F200: it also covers a functional spec, where an ID a statement of that file holds now, as an `E` ID, is refused as one held in the design-spec tree is, and the next ID offered is R365's.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this (induced), as a subagent: the ID is refused when a statement of the spec file the agent names holds it, design or functional, no longer when any statement of the project's tree of design specs holds it.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## UC18.7

An agent placed this (assumed), as a subagent, as a failure path of UC18, on cyber-sdd#289 F164: nothing decides whether an unused ID that is not the next may be taken; refusing it keeps R303's next-ID rule.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "no statement holds and none held" now reads "no statement of the spec file it names holds or held". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## UC18.8

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC20.8

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC23.14

Council 2026-12-19, cyber-sdd#289 Q297 O523, on cyber-sdd#289 F153, F154, and F155: duplicate detection moves out of R385 into its own UC23 extension and criterion; a pointer line that lists IDs moved to the parent, as V9 treats one, is exempt; a duplicate makes the check's outcome not valid. An agent placed this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q297 O523.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this, as a subagent: an ID labels two items of the project's tree of design specs (R385, V2), no longer of one family, the parent spec and its children. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this, as a subagent: an ID labels two items of one spec file, no longer of the project's tree of design specs, and the same ID in two spec files is not a duplicate. It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q334 O604.

Council 2026-12-19, cyber-sdd#289 F206: V2 of `spec-controller` still says an ID labels one item across the parent and its children, so it is no support for an ID unique within its spec file. An agent replaced, as a subagent, the cite of V2 with R444 (cyber-sdd#289 Q334 O604); the change of V2 itself is fan-out for the build (realization.md). Text otherwise and state unchanged.

## UC23.15

An agent placed this (assumed), as a subagent, as a failure path of UC23, on cyber-sdd#289 F156: nothing decides what the check does with a registry it cannot read; reporting it and the outcome not valid keeps a broken registry from passing verify.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## UC26.5

An agent placed this (induced), as a subagent, as a failure path of UC26, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC27.4

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC29

Council 2026-12-19, cyber-sdd#289 Q294 O536: there is no sync command; every command first writes a valid file state into the registry, its statements, its references, and the retiring of each ID the registry held that the files no longer hold, and refuses while a reference is broken. Council 2026-12-19, cyber-sdd#289 Q295 O520: a command run when the project has no registry creates it first from the files, when they hold no invalid reference, seeding the retired IDs from the spec set's history (V3), then goes on. Council 2026-12-19, cyber-sdd#289 Q298 O527, on cyber-sdd#289 F156: when the files and the registry disagree, the command first writes the files' state when they hold no invalid reference, and refuses, naming each, when they hold one; the registry is never written from a state with an invalid reference. An agent placed this, as a subagent, from G23 and G18, as the step every command that changes the spec set takes first; it has no entry point of its own, so it is not a sync command. Its Trigger, Entry points, and Inputs are (induced) from those decisions; the Trigger reads the read (UC19) and the check (UC23) as writing nothing, from R366 (the read does not fail on an unresolved item) and cyber-sdd#289 Q299 O528 (the check lists the differences). Its Success places the decisions (approved). It carries the rule of the removed UC28 (cyber-sdd#289 Q293 O514), whose sync command Q294 O536 removed; N14 stands.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, and cyber-sdd#289 Q298 O527, for its Success.

The refusal while the files hold an invalid reference conflicts with approved R384, N14, R335, and UC23.4; the conflict is held as Q303.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. Q303 is answered and removed from Open questions. An agent revised the Success, as a subagent: the registry holds the files' state for each statement whose references are all valid, a statement that still holds an invalid reference keeps its previous registry value or is absent when new until it is repaired (UC29.1), a registry created from the files leaves out each statement that holds an invalid reference, and the registry never holds an invalid reference; "when they agree" now reads "when the registry already holds that state". The refusal while the files hold an invalid reference is gone, so the conflict with R384, N14, R335, and UC23.4 no longer stands.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539, for its Success.

Council 2026-12-19, cyber-sdd#289 Q304 O540, for UC29.2. An agent added UC29.4 (assumed), as a subagent; see its entry.

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. An agent revised UC29.4 to the rule for its first case and set it to approved, as a subagent; see its entry. The second case needs no rule: through the command a reference to a statement that does not exist is refused (R384), so the agent creates that statement first; from a hand edit it is an invalid reference the check reports as any other, and the citing statement stays out of the registry, since the registry never holds an invalid reference (UC29 Success, R395).

Council 2026-12-19, cyber-sdd#289 Q312 O557: approved R394 and UC29's Success name R405's exception: a statement removed by hand while still cited stays in the registry, marked, and its ID is not yet retired. O558 was not chosen. An agent revised its Success, as a subagent: the ID retirement names R405's exception, a statement that something still cites stays in the registry marked to be removed and its ID is not yet retired (UC29.4). It stays approved. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised its Trigger (induced), as a subagent: the commands that change the spec set include the move of a spec file or folder (UC30).

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): the project is read as a whole and the registry is updated as the references are resolved. An agent revised its Inputs (induced), as a subagent: the spec set as a whole, with each reference as the command resolves it (R434).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Trigger (induced), as a subagent: the commands that change the spec set include the change of an `implements:` record (UC32).

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33 to the Trigger's list (induced), as a subagent; the ranges in the list are written with `..` (cyber-sdd#289 Q359).

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" An agent revised the Trigger, as a subagent: the verifying command (UC34) writes nothing to the registry, as the read and the check do.

On judge finding cyber-sdd#304 F26 (round 26), settled by the agent. An agent revised this, as a subagent: the Trigger's claim that the read, the check, and the verifying command write nothing to the registry cites R434 instead of R366, which is about a read's unresolved item; R434 now says it. It stays induced.

## UC29.1

Council 2026-12-19, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, and cyber-sdd#289 Q298 O527: the command refuses while the files hold an invalid reference, and the registry is never written from such a state. An agent placed this, as a subagent, as a failure path of UC29; it carries the rule of the removed UC28.1.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: the command no longer refuses while the files hold an invalid reference; it refuses only as R384 says, and the statement that holds the invalid reference keeps its previous registry value, or is absent when new, until it is repaired, so repairs go one reference at a time and a break elsewhere blocks no unrelated write.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the statement keeps its previous registry value so the agent can repair it one reference at a time, and a break elsewhere blocks no unrelated write. The rule that the command is not refused for it stays in the text. Every rule is kept; the state is unchanged.

## UC29.2

An agent placed this (assumed), as a subagent, as a failure path of UC29, on cyber-sdd#289 F156: nothing decides what a command does with a registry it cannot read; refusing keeps the command from writing over it, and removing it lets the next command create it again from the files (R396).

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement. cyber-sdd#289 Q303 O539: the registry is recreated from the valid statements. An agent set its state from assumed to approved, as a subagent, and revised "creates it again from the files" to read that it creates it again from the files leaving out each statement that holds an invalid reference (R396).

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540 and cyber-sdd#289 Q303 O539.

## UC29.3

An agent placed this (induced), as a subagent, as a failure path of UC29, on cyber-sdd#289 F124: another writer changed the registry or a file between the command's read and its write. R364 is the shared criterion. It carries the rule of the removed UC28.4.

## UC29.4

An agent placed this (assumed), as a subagent, as a failure path of UC29, from cyber-sdd#289 Q303 O539: the decision has the registry take the files' state statement by statement and never hold an invalid reference, but does not say what happens when a statement kept at its previous value cites a statement the files no longer hold, or a statement whose references are all valid cites one the registry leaves out; keeping the removed statement until nothing in the registry cites it, and keeping the citer at its previous value until what it cites enters, keeps the registry free of invalid references. Held for the Council's confirmation as Q305.

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. An agent revised this, as a subagent, from (assumed) to (approved): it now covers only the first case, a statement the files no longer hold, as after a hand removal, that a statement in the files or the registry still cites; the registry keeps it marked to be removed and does not retire its ID while anything cites it, and the check reports it (UC23.16). The second case is gone: it needs no rule (see UC29). Q305 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544.

Council 2026-12-19, cyber-sdd#289 Q324 O583: "q324: ok." Read as: a statement removed by hand takes its own references out of the files with it, so only a statement the files hold can keep a removed statement in the registry, and two statements removed by hand that cite only each other are both retired in one update. O584 (the statements stay; the agent restores both, drops the reference between them, and removes each through the command) was not chosen. Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement the files hold that keeps its previous registry value (R395) cites what that value cites as well as what its text cites, so a statement removed by hand that the kept value cites stays marked to be removed until the citer is repaired. O588 (only a reference in the files counts) was not chosen. An agent amended this, as a subagent: "a statement in the files or in the registry" now reads "a statement the files hold", which cites by its text in the files or by the previous registry value it keeps; the removed statement cites nothing itself and keeps no other statement in the registry; "once nothing does" now reads "once no statement the files hold cites it either way". No reason clause is written into it (cyber-sdd#289 F187). It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587.

Council 2026-12-20, cyber-sdd#304 Q20, the Council's words: "q20: ok". The question: "`sdd.removing` holds a short reason, such as `sdd.removing: replaced by R540`, rather than a fixed word." An agent revised this, as a subagent, to agree with R405.

Judge finding cyber-sdd#304 F12 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, to drop the reason clause: a hand removal has no mark to hold a reason, and the registry carries the mark as before. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent: after a hand removal the registry records the mark with no reason, settling judge finding cyber-sdd#304 F23. It stays approved.

Judge finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: `cyber-sdd#304 Q23 O41` is in its `sdd.from`, where it was missing.

## R394

Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527: a command first writes the files' state into the registry when they and the registry differ and the files hold no invalid reference, retiring each ID the registry held that the files no longer hold (which also answers cyber-sdd#289 F157), then goes on. An agent placed this, as a subagent, from UC29, to check G23 and G18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: the clause "and the files hold no invalid reference" is gone; the command writes into the registry each statement of the files whose references are all valid, with its references, and a statement that still holds an invalid reference is kept as R395 says.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

Council 2026-12-19, cyber-sdd#289 Q312 O557: approved R394 and UC29's Success name R405's exception: a statement removed by hand while still cited stays in the registry, marked, and its ID is not yet retired. O558 was not chosen. An agent revised this, as a subagent: the ID retirement names R405's exception, a statement that something still cites stays in the registry marked to be removed and its ID is not yet retired. It stays approved.

## R395

Council 2026-12-19, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, and cyber-sdd#289 Q298 O527: a command refuses and names each invalid reference while the files hold one, and the registry is never written from such a state. An agent placed this, as a subagent, from UC29.1, to check G23, G18, and G19; it carries the rule of the removed R389.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527.

It conflicts with approved R384, N14, R335, and UC23.4; the conflict is held as Q303.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: the command no longer refuses while the files hold an invalid reference; the statement that holds one keeps its previous registry value, or is absent when new, until it is repaired, so the registry never holds an invalid reference, and the command refuses only as R384 says. The conflict with R384, N14, R335, and UC23.4 that Q303 held no longer stands.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

## R396

Council 2026-12-19, cyber-sdd#289 Q295 O520: a command run when the project has no registry creates it first from the files, when they hold no invalid reference, seeding the retired IDs from the history (V3), then goes on. An agent placed this, as a subagent, from UC29, to check G23 and G20; it carries the rule of the removed R393.

Approved by the Council 2026-12-19, cyber-sdd#289 Q295 O520.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: the clause "and the files hold no invalid reference" is gone; the registry is created from the files, leaving out each statement that holds an invalid reference and taking in the rest.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

## R397

An agent placed this (assumed), as a subagent, from UC29.2, to check G23 and G18, on cyber-sdd#289 F156.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## R398

Council 2026-12-19, cyber-sdd#289 Q299 O528, on cyber-sdd#289 F158: when the files and the registry differ and every reference is valid, the check's outcome is valid, it lists the differences, and verify passes. An agent placed this, as a subagent, from UC23.12, to check G23 and G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q299 O528.

## R399

Council 2026-12-19, cyber-sdd#289 Q297 O523, on cyber-sdd#289 F153, F154, and F155: the check reports an ID that labels two items of one family, a pointer line is exempt, and a duplicate makes the outcome not valid. An agent placed this, as a subagent, from UC23.14, to check G19 and G21; it carries the duplicate check that R385 held.

Approved by the Council 2026-12-19, cyber-sdd#289 Q297 O523.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this, as a subagent: an ID labels two items of the project's tree of design specs (R385, V2, R303), no longer of one family, the parent spec and its children. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this, as a subagent, as UC23.14: an ID labels two items of one spec file, and the same ID in two spec files of the project is not reported. It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q334 O604.

Council 2026-12-19, cyber-sdd#289 F206: V2 of `spec-controller` still says an ID labels one item across the parent and its children, so it is no support for an ID unique within its spec file. An agent replaced, as a subagent, the cite of V2 with R444 (cyber-sdd#289 Q334 O604); the change of V2 itself is fan-out for the build (realization.md). Text otherwise and state unchanged.

## R400

An agent placed this (assumed), as a subagent, from UC23.15, to check G23 and G19, on cyber-sdd#289 F156.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## R402

An agent placed this (induced), as a subagent, from UC19, UC20, UC21, UC22, and UC25, to check G18 and G17, on cyber-sdd#289 F159: how the commands address a line that carries references but no ID, and where its record paragraph goes, as the controller's record entries put a use case's field bullets in one `## UC<n>` entry and a line with no ID in its section's entry.

Agent-settled (induced), cyber-sdd#304 F56 (unit 7b F1): the command-line form of the address of a field bullet and of an outcome sentence. Updated through the command: text; added sdd.from cyber-sdd#304 F56.

Agent-settled (induced), cyber-sdd#304 F57 (unit 7b F2): an outcome sentence’s record paragraph goes under the nearest heading above the sentence; "its section" did not say which heading. Updated through the command: text; added sdd.from cyber-sdd#304 F57.

Agent-settled (induced), cyber-sdd#304 F87: the address is stated as a property (it names the use case and the field), its form and shell quoting are left to `src/spec/statement-update.spec.md`, and the record placement of an outcome sentence is the record entry of the section it belongs to. Updated through the command: text; added sdd.from statement-update; added sdd.from cyber-sdd#304 F87; imports entry statement-update.

## R403

An agent placed this (induced), as a subagent, from UC18.6, to check G18, on cyber-sdd#289 F164.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the ID is held by a statement of the project's tree of design specs (R385), no longer of the family.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F200: it also covers a functional spec, where an ID a statement of that file holds now, as an `E` ID, is refused as one held in the design-spec tree is, and the next ID offered is R365's.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of design specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of design specs). An agent revised this (induced), as a subagent, as UC18.6: the ID is held by a statement of the spec file the agent names, no longer of the project's tree of design specs.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## R404

An agent placed this (assumed), as a subagent, from UC18.7, to check G18, on cyber-sdd#289 F164.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "no statement holds or held" now reads "no statement of the spec file it names holds or held". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

## R405

An agent placed this (assumed), as a subagent, from UC29.4, to check G23 and G18, from cyber-sdd#289 Q303 O539: the registry never holds an invalid reference. Held for the Council's confirmation as Q305.

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. An agent revised this, as a subagent, from (assumed) to (approved): the registry keeps a statement gone from the files while anything in the files or the registry still cites it, marked to be removed, and does not retire its ID as R394 retires the others; the next command that brings the registry up to date after nothing cites it retires the ID. The clause on a statement that cites one the registry leaves out is gone, as the second case needs no rule (see UC29).

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544.

Council 2026-12-19, cyber-sdd#289 Q324 O583: "q324: ok." Read as: a statement removed by hand takes its own references out of the files with it, so only a statement the files hold can keep a removed statement in the registry, and two statements removed by hand that cite only each other are both retired in one update. O584 (the statements stay; the agent restores both, drops the reference between them, and removes each through the command) was not chosen. Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement the files hold that keeps its previous registry value (R395) cites what that value cites as well as what its text cites, so a statement removed by hand that the kept value cites stays marked to be removed until the citer is repaired. O588 (only a reference in the files counts) was not chosen. An agent amended this, as a subagent: "a statement in the files or in the registry still cites it" now reads "a statement the files hold still cites it"; a statement the files hold cites what its text cites and, while it keeps its previous registry value (R395), what that value cites; a statement gone from the files cites nothing and keeps no other statement in the registry; "once nothing cites it" now reads "once no statement the files hold cites it, by its text or by its kept value". No reason clause is written into it (cyber-sdd#289 F187). It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587.

Council 2026-12-20, cyber-sdd#304 Q20, the Council's words: "q20: ok". The question: "`sdd.removing` holds a short reason, such as `sdd.removing: replaced by R540`, rather than a fixed word." An agent revised this, as a subagent: the registry keeps the reason its mark held, as the marker `sdd.removing` of R406 carries it. It stays approved.

Judge finding cyber-sdd#304 F12 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, to drop the reason clause: it was an inference with no Council words, and the registry carries the mark as before. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent: after a hand removal the registry records the mark with no reason, since no command gave one, settling judge finding cyber-sdd#304 F23. It stays approved.

## UC21.12

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, as a path of UC21 that does not reach its goal at once: a removal with no successor while something cites the statement marks it to be removed with `sdd.removing` and names every citer, and a second removal completes it once the agent has repaired each citer. It replaces UC21.7 and UC21.11.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, and cyber-sdd#289 Q307 O547.

On judge finding cyber-sdd#304 F14 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: it named every citer without the own-section exclusion of R406 and R409. An item in the annotation of an edge line within the statement's own realization section (R483) is not a citer and is removed with the statement. It stays approved.

On judge finding cyber-sdd#304 F19 (round 26), settled by the agent. An agent revised this, as a subagent: it names "an annotation marker, which is not a state", as R406 does; the marker's literal, `sdd.removing`, stays in realization.md. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q20, the Council's words: "q20: ok". The question: "`sdd.removing` holds a short reason, such as `sdd.removing: replaced by R540`, rather than a fixed word." An agent revised this, as a subagent: the mark is the annotation marker `sdd.removing`, and its value is a short reason the agent gives. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent, settling judge finding cyber-sdd#304 F21. It stays approved.

Judge finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: `cyber-sdd#304 Q23 O41` is in its `sdd.from`, where it was missing.

Judge finding cyber-sdd#304 F54, settled by the agent on cyber-sdd#304 Q23 O41 ("may not contain"). An agent revised this, as a subagent: the command refuses a reason that holds `;` or `-->`, as it refuses an empty one.

## UC21.13

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, as a failure path of UC21: the second removal is refused while a citer remains.

Approved by the Council 2026-12-19, cyber-sdd#289 Q307 O547.

Judge finding cyber-sdd#304 F40, settled by the agent. An agent revised this, as a subagent: a stray inline source token, `cyber-sdd#304 Q23 O41`, written into the prose by a misplaced annotation edit, is deleted; the statement is otherwise as it was.

## UC21.14

An agent placed this (assumed), as a subagent, as a path of UC21, from cyber-sdd#289 Q307 O547: the decision adds a first step that marks a statement to be removed, and does not say whether the mark can be withdrawn; with no way to withdraw it, a statement the agent decides to keep would stay marked, and its spec could not be recorded ready (R411). Held for the Council's confirmation as Q310.

Council 2026-12-19, cyber-sdd#289 Q310 O553: a mark can be withdrawn when the agent directs it, and the statement keeps its ID, its state, and its citers. O554 was not chosen. Q310 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q310 O553.

## UC23.16

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent placed this, as a subagent, as a path of UC23: a statement marked to be removed, in its spec file or in the registry after a hand removal, is reported as a warning with its citers, or as ready for the second removal when none remain, the outcome stays valid and verify passes, and a design spec that holds one is not recorded ready.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544 and cyber-sdd#289 Q308 O549.

## R406

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, from UC21.12, to check G20 and G18. It names the mark by what it is, an annotation marker and not a state, and leaves the marker's name, `sdd.removing`, to UC21.12 and realization.md (V7). Its last clause keeps approved R321: cyber-sdd#289 Q307 O547 names the refusals it replaces (UC21.7, UC21.11, R368), and R321 is not among them, so a removal whose ID ends a cited range is still refused as R321 says.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, and cyber-sdd#289 Q307 O547.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the citers that make the command mark the statement instead of removing it include an item in the annotation of a realization's edge lines outside its own realization section (R409). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q20, the Council's words: "q20: ok". The question: "`sdd.removing` holds a short reason, such as `sdd.removing: replaced by R540`, rather than a fixed word." An agent revised this, as a subagent, to agree with UC21.12: the marker is `sdd.removing`, whose value is a short reason. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent, settling judge finding cyber-sdd#304 F21. It stays approved.

Judge finding cyber-sdd#304 F54, settled by the agent on cyber-sdd#304 Q23 O41 ("may not contain"). An agent revised this, as a subagent: the command refuses a reason that holds `;` or `-->`, as it refuses an empty one.

## R407

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, from UC21.13, to check G18 and G20.

Approved by the Council 2026-12-19, cyber-sdd#289 Q307 O547.

## R408

An agent placed this (assumed), as a subagent, from UC21.14, to check G18, from cyber-sdd#289 Q307 O547: the decision does not say whether a mark can be withdrawn. Held for the Council's confirmation as Q310.

Council 2026-12-19, cyber-sdd#289 Q310 O553: a mark can be withdrawn when the agent directs it, and the statement keeps its ID, its state, and its citers. O554 was not chosen. Q310 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q310 O553.

## R409

An agent placed this (assumed), as a subagent, from UC21 and UC21.12, to check G18 and G22, from cyber-sdd#289 Q307 O547: the read lists a statement's `verdicts.md` row and realization key among its citers (R307), and the decision holds back a removal with no successor while any citer remains; read literally, a statement's own records would hold back its own removal. The statement's own records go with it, as R369 already removes them when no successor is named. Held for the Council's confirmation as Q309.

Council 2026-12-19, cyber-sdd#289 Q309 O551: a statement's own `verdicts.md` row and realization key are not its citers; they never hold back its removal and go with it (R369). O552 was not chosen. Q309 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q309 O551.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the statement's own realization section (R483) is named, so the items in the annotations of its edge lines do not count as its citers, as its own `verdicts.md` row and realization key do not. It stays approved.

Agent-settled (induced), cyber-sdd#304 F88: the statement's own verdicts rows are those R536 says, which may be several; the text is otherwise as the Council approved it, and it is now induced because an agent changed it, so the Council may restore it. Updated through the command: state approved to induced; text; added sdd.from R536; added sdd.from cyber-sdd#304 F88.

## R410

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent placed this, as a subagent, from UC23.16, to check G19 and G23.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, and cyber-sdd#289 Q308 O549.

## R411

Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent placed this, as a subagent, from UC23.16, to check G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q308 O549.

An agent added K14 to `sdd.from`, as a subagent, annotation only: this criterion names parent K14 in its text, and parent K14 now names this condition (cyber-sdd#289 Q308 O549). Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `parent K14` to `parent#K14`; `K14` to `parent#K14`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.from`.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#K14` in its text and `sdd.from`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC27.5

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this (induced), as a subagent, as a failure path of UC27, mirroring UC21.6 and R349, which refuse to remove a statement that holds others: once design specs nest (R413), removing a design spec's `README.md` whose folder holds nested design specs would leave them with no parent.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

## R418

An agent placed this (induced), as a subagent, from UC27.5, to check G18 and G22, on cyber-sdd#289 Q313 O562 and the pattern of R349.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

## UC18.9

Council 2026-12-19, cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. O556 was not chosen. An agent placed this, as a subagent, as a failure path of UC18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q311 O555.

## UC20.9

Council 2026-12-19, cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. O556 was not chosen. An agent placed this, as a subagent, as a failure path of UC20.

Approved by the Council 2026-12-19, cyber-sdd#289 Q311 O555.

## UC21.15

Council 2026-12-19, cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. O556 was not chosen. An agent placed this, as a subagent, as a failure path of UC21: a removal's successor becomes the target of every citer the removal rewrites, so naming a marked successor adds new references to it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q311 O555.

## R412

Council 2026-12-19, cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. O556 was not chosen. An agent placed this, as a subagent, from UC18.9, UC20.9, and UC21.15, to check G18 and G20. It names the mark by what it is and leaves the marker's name, `sdd.removing`, to UC21.12 (V7). Its last clause keeps approved R410: a reference that already cites a marked statement is the check's warning, not a refusal.

Approved by the Council 2026-12-19, cyber-sdd#289 Q311 O555.

## UC30

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this use case, as a subagent: no use case covered moving or renaming a spec file or folder (UC25 moves a statement, UC26 creates a spec file, UC27 removes one). Its Trigger and Success place the Council's words; its Entry points and Inputs are induced, the Entry points as every other command's (R342). The Success states the rule once: each reference that names the moved spec by its path or folder name names the new path, and every other reference resolves to the statement it resolved to before, so a bare ID or a `parent#` item in the moved spec whose meaning would change is rewritten to name its statement by path.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562, for its Trigger and Success.

Council 2026-12-19, cyber-sdd#289 F210: the Success field's example "as a bare ID or a `parent#` item in the moved spec" is outdated, since a bare ID is local and a move of a spec file leaves it resolving (UC24.11). An agent replaced it, as a subagent, with "as a `parent#` item in a design spec moved under another parent", and named the relative reference's rewrite (UC30.11). Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The field stays approved: the change is an example and a reference form.

Council 2026-12-19, cyber-sdd#289 F214, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." The root design spec has no folder under `.agents/spec/` for the path form of UC24.1 to name. An agent revised its Success, as a subagent: a reference that must name an item of the root is rewritten as UC30.13 says. It stays approved: the revision fills a case its path form could not name, and changes no case it could. An agent added UC30.13 (induced); see its entry.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised the Success, as a subagent: a reference the move would leave not resolving is rewritten in the form UC24.17 gives; the example is a last folder name the new name makes shared, since a `parent#` item is invalid (UC24.5). Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (the records beside its `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: the Success names the references that name a moved file by its path, the path items and the `implements:` and `imports:` paths, and drops the folder name, which no reference holds now, and so a realization key's folder name; a reference the move breaks is a relative path or a path read from the citing file's folder or the skill root, no longer a shared last folder name or an item of the root design spec (UC30.13, removed); and it cites parent#R282. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: a path of a `sources:` record that names a moved file names its new path. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised the Success, as a subagent: a move under another parent neither adds nor re-points an entry for the parent, an entry the moved spec holds keeping the same file (UC30.10).

On judge finding cyber-sdd#289 F304 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: only the paths of the records name the new path; a path item of a reference list, a test name, or a realization that names a moved file is rewritten through a key in the form UC24.17 gives, as every command write is (UC30.11).

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC30.1

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC27.1 is of UC27.

## UC30.2

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. The Council's direction for the use case names this refusal: the move is refused when the destination exists. An agent placed it, as a subagent, as a failure path of UC30.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## UC30.3

An agent placed this (induced), as a subagent, as a failure path of UC30, from R385 and R413: a design spec belongs in the project's tree, inside `.agents/spec/` or a design spec's folder; a folder cannot move inside itself; a functional spec is a `*.spec.md` file; and the root design spec, which every other is nested in, has no place to move to.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on the third part of judge finding cyber-sdd#289 F297, which an agent settled: a design spec that would move under a design spec its `implements:` declares is refused, as UC24.29 refuses that entry to a child.

On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: "under" is read as the direct parent, the design spec whose folder directly holds the moved spec's folder.

Agent-settled (induced), cyber-sdd#304 F78: scoped as R417 is. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from UC30.14.

## UC30.4

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC26.3 is of UC26 (V13).

## UC30.5

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F124, as for every command that writes.

## UC30.6

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F165, as for every command that writes more than one file.

## R413

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC23, UC24, and UC26, to check G18, G19, and G21: the project's design specs form one tree at any depth, and the commands, the check, and the validation apply to a design spec at any depth what they apply to a child of the root, and to one that has children what they apply to a parent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## R415

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC30, to check G18, G20, and G22.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

Council 2026-12-19, cyber-sdd#289 F210: the example "as a bare ID or a `parent#` item in the moved spec" is outdated, since a bare ID is local and a move of a spec file leaves it resolving (R437). An agent replaced it, as a subagent, with "as a `parent#` item in a design spec moved under another parent", and named the relative reference's rewrite (R436). Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. It stays approved: the change is an example and a reference form.

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent split this, as a subagent, into one criterion for each behavior, with no change of meaning: this ID keeps the first, the spec file or folder at its new path with its records and nested specs, its IDs kept, and the change all-or-nothing; R460 holds the spec files' references that name it by its path, R461 the realization keys, `verdicts.md` rows, and test names that do, R462 the tables of children and the link to the parent's terms, R463 the other references the move would leave not resolving, and R464 the record paragraphs. Each part stays approved, as this text was (cyber-sdd#289 Q313 O562). The root design spec's case (cyber-sdd#289 F214) is new: R457 holds it, induced.

## R416

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC30.2, to check G18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## R417

An agent placed this (induced), as a subagent, from UC30.3, to check G18; see UC30.3.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC30.3 is, on the third part of judge finding cyber-sdd#289 F297: a design spec that would move under a design spec its `implements:` declares is refused, as R509 refuses that entry.

On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: "under" is read as the direct parent, the design spec whose folder directly holds the moved spec's folder.

Agent-settled (induced), cyber-sdd#304 F78: R417 refused naming the root design spec with no qualifier, which conflicted with R539; it is scoped to the root's folder, which does not move, and the in-place rename of its file is R539's. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from R539.

## UC24.10

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): "We do support relative references, just like import statement do." An agent placed this, as a subagent, as a path of UC24: an item beginning `./` or `../` resolves from the citing file's folder, as an import statement's relative path does.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331.

Council 2026-12-19, cyber-sdd#289 Q343 O622, on cyber-sdd#289 F215, the Council's words: "q343: yes." An ID in a file of a research dossier, as the evidence item `E07` of `evidence.md`, is an item a reference relative to the citing file may name, so R362's source is written `../../../../../.research/spec-integrity/evidence.md#E07`. An agent revised this, as a subagent: a relative path to a dossier's file followed by `#` and the ID of an item of that file resolves to that item, and an ID that names no item of that file does not resolve. O621 and O623 were not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q343 O622.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (`./child/spec.md#R5` and `../spec.md#R195`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: it adds the braced group after a path, names the whole-file form, `./hash.ts`, and says how the part before the `#` is told apart: a path when it holds a `/`, a `.`, or a `~`, and a key otherwise. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423." Read as O780, on judge finding cyber-sdd#289 F272: a URL and a commit ID stay items of `sdd.from`, recognized by their form before the path rule. An agent revised, as a subagent, the last sentence: an item that is a URL or a commit ID is read as UC24.28 says before the rules of a path or a key.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: a path that leaves the project does not resolve (UC24.32). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent: an item with no `#` that holds no `/`, `.`, or `~` is a bare ID or a range when written as one, and a key naming a whole file when it follows the key rule (UC24.34).

On judge findings cyber-sdd#289 F300, cyber-sdd#289 F301, cyber-sdd#289 F302 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." Council 2026-12-20, cyber-sdd#289 Q452 O866, the Council's words: "ok", to the recommendation. An agent revised this, as a subagent, at the level of the rule that orders the forms an item takes, not per case: an item is read as the first form it takes, a URL, then a statement ID, a range, or a wildcard though it holds a `.`, as `UC24.24`, then a key alone that the file's `implements:` or `imports:` declares, then a commit ID in `sdd.from`, then a path, then any other item as a key. Before, `UC24.24` and `UC21.1..UC21.5` read as paths for their `.`, and a wildcard, and a commit ID against a declared key, had no place in the order.

On judge finding cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, settled by the agent. An agent revised this, as a subagent: the general read order, which holds for every item and not only for a relative path, moves to UC24's own level as UC24.37, and this extension cites it. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the item of a file that is not a spec named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (UC24.38), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

Judge round 27 finding cyber-sdd#304 F28, settled by the agent. An agent revised this, as a subagent, so a path to a file that is not a spec, not only a file of a research dossier, names a list identifier: the dossier stays the example. A file that does not opt in resolves to no item (UC24.38, R534).

Judge finding cyber-sdd#304 F13 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, so the scope is a file that is not a spec or a file that does not opt in, as R534 covers any file that does not opt in. It stays approved.

## UC24.11

An agent placed this (assumed), as a subagent, as a path of UC24, on cyber-sdd#289 Q319, the Council's words: "that's not true. The parent and child is a connection.", and on cyber-sdd#289 Q331: a spec at any depth can cite the root and each spec between, with no root path form, and with the project read as a whole a bare ID resolves to the one item of the tree that holds it, IDs being unique there (cyber-sdd#289 Q315 O565). Whether a sibling's item resolves too is open as Q332, with O597 written. It is assumed.

Council 2026-12-19, cyber-sdd#289 Q332, the Council's own option O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". Read as: a bare ID is local, naming an item of the citing spec file; an item of another spec is named by a reference relative to the citing file, `<relative path>#<ID>`, as an import names another module; and the project is the scope the registry covers, knowing every ID used and retired in every spec of the project. O597 and O598 were not chosen. ID uniqueness across the tree (cyber-sdd#289 Q315 O565, V2, R303) is not changed by this decision. An agent revised this, as a subagent: a bare ID no longer resolves to an item anywhere in the tree; it names an item of the citing spec file, and in a functional spec also of a file its `implements:` lists, kept from UC24.3 and G21 (approved), which refuse a bare ID that matches both; another spec's item is named by a relative reference, the design spec's path, or `parent#`. Its state is now approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this, as a subagent: a bare ID in a functional spec no longer names an item of a file its `implements:` lists; such an item is named by the key its `implements:` declares (UC24.12). It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root design spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised this, as a subagent, as R437.

Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a bare ID or bare range outside any braced group is local wherever it sits, replacing "a bare statement ID that no qualified ID before it in the list qualifies (UC24.2)", UC24.2 being removed; it never names an item of a file either key record declares (UC24.19); and an item of another spec may be named over one ID or a braced group (UC24.18). An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: another spec is named by its rooted folder path, and a key by either record (UC24.12, which replaces the removed UC24.19). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: another spec's item is named by a key or read through a path; the rooted folder path (UC24.1) and `/#<ID>` (UC24.8), both removed, are gone from its list. It stays approved.

## UC25.7

An agent placed this (induced), as a subagent, as a path of UC25, on cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, and cyber-sdd#289 Q331: the command line is an editor, and a moved statement's own references that would no longer resolve from the destination, a relative reference or a `parent#` item, are rewritten, as R415 words it for a moved spec.

Council 2026-12-19, cyber-sdd#289 F214, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: an item of the root design spec, which the path form of UC24.1 cannot name, is rewritten as UC25.11 says, as `parent#R282` carried from `spec-integrity` into a child.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this (induced), as a subagent, as R454: the `parent#` example is gone, and a rewritten item is written in the form UC24.17 gives.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: an item of the root design spec is rewritten as any other, through a key (UC24.17), so the pointer to UC25.11, removed, goes; and a path read from the citing file's folder is among the items a move can break.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a reference of any of the moved statement's lists, `sdd.decided-by` among them, that would no longer resolve from the destination, an item through a key the destination does not declare among them, is rewritten, an entry added to the destination's `sources:` or `imports:` (R473). It takes the place of UC25.16, removed under the agent choice cyber-sdd#289 Q436 (O827).

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827: a move rewrites a `sdd.decided-by` item through a key the destination lacks as any item through a key moves, through the destination's key for the same repository or file or through an entry added with a derived key. An agent set this approved, as a subagent, its text unchanged.

On judge finding cyber-sdd#304 F52 (round 33), settled by the agent. An agent revised this, as a subagent: the rule named only "a bare ID" that names an item of the source, while UC24.11 and R437 say a bare item is a bare statement ID or a bare range; it now says "a bare ID or a bare range", so a moved statement carrying `sdd.from: R1..R5` has its range rewritten through the source's key in a braced group, as UC24.17 and R472 say. R485 (a range that cites the moved statement) is a different case and reads right unchanged.

## UC26.8

An agent placed this (induced), as a subagent, as a path of UC26, from R377 (a new child gets its row in the parent's table of children) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580 (see the Section entry): a parent that gains its first child gains a table of children.

## UC27.7

An agent placed this (induced), as a subagent, as a path of UC27, from R381 (a removed child leaves its parent's table of children) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580: a parent that loses its last child loses its table of children.

## UC29.6

An agent placed this (induced), as a subagent, as a path of UC29, on cyber-sdd#289 F180, from UC29.4 as cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587 decide it: statements removed by hand that cite each other, in a chain or a cycle, count as no one's citers, so both are retired in the same update; the citers that count are statements the files hold, by their text or the previous registry value they keep, which the update does not change, so one pass gives the same result in any order.

Judge finding cyber-sdd#304 F40, settled by the agent. An agent revised this, as a subagent: a stray inline source token, `cyber-sdd#304 Q23 O41`, written into the prose by a misplaced annotation edit, is deleted; the statement is otherwise as it was.

## UC30.9

An agent placed this (induced), as a subagent, as a path of UC30, from R415 (a moved spec leaves the old parent's table and gets a row in the new one's) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580: a move that leaves a parent with no child, or gives one its first, keeps each table of children current.

## UC30.10

An agent placed this (induced), as a subagent, as a path of UC30, on cyber-sdd#289 F175 and cyber-sdd#289 Q313 O562: the command line is an editor, so a moved functional spec's own `implements:` and `tests:` paths, and each `implements:` path naming a moved spec file, are rewritten.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this (induced), as a subagent: each `implements:` key, and each `<key>#<ID>` reference, stays as it is when a path in the record is rewritten.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec's `spec.md` in a moved folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent, from (induced) to (approved), as it places that decision: a design spec's `implementedBy:` path that named a moved functional spec names its new path, and its key and each `<key>#<ID>` reference stay as they are.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the paths rewritten are a moved spec's own `implements:`, `imports:`, and `tests:` paths and each `implements:` or `imports:` path naming a moved file; the `implementedBy:` paths are dropped. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the moved spec's `sources:` paths, and each `sources:` path elsewhere that names a moved file, are rewritten as `implements:` and `imports:` paths are; each `sdd.decided-by` item through a key stays as it is. It stays approved.

## UC30.11

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): "We do support relative references, just like import statement do." with cyber-sdd#289 Q313 O562: "if you move a file, the import statements in other files need to be updated." An agent placed this, as a subagent, as a path of UC30: a relative reference a move would break is rewritten as a relative reference to the same item.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes the relative write form of cyber-sdd#289 Q331 for writes. An agent revised this, as a subagent, as R436.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331, Q313 O562, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a path relative to the citing file is written only for an item of a file that is not a spec; an item of a functional spec named from a design spec is written `<key>#<ID>` (UC24.17), superseding cyber-sdd#289 Q363 O658. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q439 O835, the Council's words: "ok", to the recommendation O835 over the agent choice O834. An agent revised this, as a subagent: the rewrite's path form, once "only for an item of a file that is not a spec", is now only for a whole file or an item of a file inside the project that is not a spec and that no record of the citing file declares, as UC24.17 now writes it.

Council 2026-12-20, cyber-sdd#289 Q443 O844, the Council's words: "ok", to the recommendation O844 over the agent choice O843. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent: the rewrite names the same item or file through a key, an entry added as R473 says, and the path form for a whole file or an undeclared file that is not a spec is gone.

## R434

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): "Look at the project as a whole and update the registry as you resolve the references." An agent placed this, as a subagent, from UC29 and UC23, to check G23, G17, and G18: one pass over the project resolves its references and brings the registry up to date, and the registry records what that pass resolved; the check reads the project as a whole too and writes nothing to the registry.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331.

On judge finding cyber-sdd#304 F27 (round 26), settled by the agent. An agent revised this, as a subagent: the criterion states the outcome only: it drops "in one pass", an internal step, which stays in realization.md, drops "even when the caller names a part" as its own wording and links R356 for it, and says the read and the verifying command, as the check, write nothing to the registry (UC29 Trigger, F26). It stays approved.

## R435

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): "We do support relative references, just like import statement do." An agent placed this, as a subagent, from UC24.10, to check G21 and G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331.

Council 2026-12-19, cyber-sdd#289 Q343 O622, on cyber-sdd#289 F215, the Council's words: "q343: yes." An agent revised this, as a subagent, as UC24.10: a relative path to a file of a research dossier followed by `#` and the ID of an item of that file, as `../../../../../.research/spec-integrity/evidence.md#E07`, resolves to that item, and an ID that names no item of that file does not resolve. O621 and O623 were not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q343 O622.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (`./child/spec.md#R5` and `../spec.md#R195`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: its example `../../../../../.research/spec-integrity/evidence.md#E07`, which leaves the project, becomes a dossier beside the citing file, and a path that leaves the project does not resolve (R517). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the item of a file that is not a spec named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (R532), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

Judge round 27 finding cyber-sdd#304 F28, settled by the agent. An agent revised this, as a subagent, so a path to a file that is not a spec, not only a file of a research dossier, names a list identifier: the dossier stays the example. A file that does not opt in resolves to no item (UC24.38, R534).

## R436

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry) with cyber-sdd#289 Q313 O562: a move or rename rewrites each relative reference that would no longer resolve, as an editor updates imports. An agent placed this, as a subagent, from UC30.11 and UC25.7, to check G18, G20, and G21.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes the relative write form of cyber-sdd#289 Q331 for writes: a relative reference stays valid when read, but a rewrite is written in the one form R472 gives, a path relative to the citing file only for an item of a file that is not a spec or of a functional spec named from a design spec.

Approved by the Council 2026-12-19, cyber-sdd#289 Q331, Q353 O643, Q360.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a path relative to the citing file is written only for an item of a file that is not a spec, superseding cyber-sdd#289 Q363 O658. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: it covers a relative reference of any list, `sdd.decided-by` among them. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q439 O835, the Council's words: "ok", to the recommendation O835 over the agent choice O834. An agent revised this, as a subagent, as UC30.11 is: a path relative to the citing file's folder only for a whole file or an item of a file inside the project that is not a spec and that no record of the citing file declares, as R472 now writes it.

Council 2026-12-20, cyber-sdd#289 Q443 O844, the Council's words: "ok", to the recommendation O844 over the agent choice O843. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent, as UC30.11 is: the rewrite names the same item or file through a key, an entry added as R473 says, and "a path relative to the citing file's folder only for a whole file or an item of a file inside the project that is not a spec and that no record of the citing file declares" is gone.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R437

An agent placed this (assumed), as a subagent, from UC24.11, to check G21, on cyber-sdd#289 Q319 and cyber-sdd#289 Q331: with the project read as a whole, a bare design-spec ID the citing spec does not hold resolves to the one item of the tree that holds it, IDs being unique there (cyber-sdd#289 Q315 O565). Q332 asks the Council to confirm it, O597, or to choose O598 (only along the chain of parents and descendants). It is assumed.

Council 2026-12-19, cyber-sdd#289 Q332, the Council's own option O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". Read as: a bare ID is local, naming an item of the citing spec file; an item of another spec is named by a reference relative to the citing file, `<relative path>#<ID>`, as an import names another module; and the project is the scope the registry covers, knowing every ID used and retired in every spec of the project. O597 and O598 were not chosen. ID uniqueness across the tree (cyber-sdd#289 Q315 O565, V2, R303) is not changed by this decision. An agent revised this, as a subagent, as UC24.11 is revised: a bare ID resolves only in the citing spec file, and in a functional spec also in its `implements:` files (R339, G21); another spec's item is named by a relative reference, the design spec's path, or `parent#`. Its state is now approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this, as a subagent, as UC24.11: a bare ID in a functional spec never resolves to an item of a file its `implements:` declares, and such an item is named by the key its `implements:` declares (R445). It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root design spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised this, as a subagent: the ways to name an item of another spec are the design spec's folder path, `#<ID>` for the root design spec, a key in a functional spec, and a relative reference, no longer `parent#`; a command writes it in the form R472 gives.

Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a bare ID or bare range outside any braced group is local wherever it sits, replacing "which no qualified ID before it in the same list qualifies (R338)", R338 being removed; it never resolves to an item of a file either key record declares (R487); and an item of another spec may be named over one ID or a braced group (R481). An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: another spec is named by its rooted folder path, and a key by either record (R445, which replaces the removed R487). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: as UC24.11, another spec's item is named by a key or read through a path; R337 and R414, removed, leave its list. It stays approved.

## R438

An agent placed this (induced), as a subagent, from UC26.8, UC27.7, and UC30.9, to check G18 and G22: R377, R381, and R415 already have the commands write a child's row and its link to its parent's terms; the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580 (see the Section entry), is that the commands keep them current, so a parent gains its table of children with its first child and loses it with its last, and a moved spec's parent link moves with it.

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." R415 was split; the move of a design spec under another parent, which this cites for gaining and losing a table of children, is now R462. An agent replaced, as a subagent, each cite of R415 here with R462. Text otherwise and state unchanged.

Agent-settled (induced), cyber-sdd#304 F66 (unit 7e F6): the columns of the table of children, as the parent spec of the project has them. Updated through the command: text; added sdd.from cyber-sdd#304 F66.

Agent-settled (induced), cyber-sdd#304 F84: the column labels are no longer pinned; the criterion states what a child's row must let a reader find and names the parent's table of children as the home of its form. Updated through the command: text; added sdd.from project-spec; added sdd.from cyber-sdd#304 F84.

## R440

An agent placed this (induced), as a subagent, from UC30.10, to check G18 and G22, on cyber-sdd#289 F175 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this (induced), as a subagent: when a path in an `implements:` record is rewritten, its key and each `<key>#<ID>` reference that uses it stay as they are (R445).

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a design spec's `spec.md` with its folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent, from (induced) to (approved), as it places that decision: a design spec's `implementedBy:` path that named a moved functional spec names its new path, and its key and each `<key>#<ID>` reference stay as they are (R487).

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the paths rewritten are a moved spec's own `implements:`, `imports:`, and `tests:` paths and each `implements:` or `imports:` path naming a moved file (R445, which replaces the removed R487). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: `sources:` paths are rewritten as `implements:` and `imports:` paths are. It stays approved.

## R441

An agent placed this (induced), as a subagent, from UC29.6, to check G23 and G18, on cyber-sdd#289 F180, from R405 as cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587 decide it: the citers that count are only statements the files hold, by their text or their kept value, and the update changes neither, so one pass gives a registry that does not depend on the order the statements are taken in.

## R442

An agent placed this (induced), as a subagent, on cyber-sdd#289 F186, from G18 (approved, cyber-sdd#289 Q282 O490), which names the creation and removal of a spec file among the changes that go through the command line, and from UC26, UC27, and UC30: the writers create, remove, move, and rename spec files only through the commands, as R345 requires for statements and references. R345 itself stays as it is (cyber-sdd#289 Q321 O578).

## R443

Council 2026-12-19, cyber-sdd#289 Q333 O599: "q333: o599. it is better for spec-controller." The question arose from cyber-sdd#289 Q317, which the Council retracted: "I think still it is ok to differentiate them, but their difference are minimal." An agent placed this, as a subagent, from R413 and R438, to check G18 and G19: a spec that is both a parent and a child carries a child's parts and the parts only a parent carries. O600 (References move to a file of their own, so every spec has the same shape) and O601 (only the root carries References, and any spec with children adds the table of children) were not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q333 O599.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (a child's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

## R444

Council 2026-12-19, cyber-sdd#289 Q332, the Council's own option O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". Read as: a bare ID is local, naming an item of the citing spec file; an item of another spec is named by a reference relative to the citing file, `<relative path>#<ID>`, as an import names another module; and the project is the scope the registry covers, knowing every ID used and retired in every spec of the project. O597 and O598 were not chosen. ID uniqueness across the tree (cyber-sdd#289 Q315 O565, V2, R303) is not changed by this decision. An agent placed this, as a subagent, from UC29 and UC18, to check G23 and G18: the registry covers the project, holds every ID in use and retired in each of its spec files, and a command tells from it whether an ID has been used.

Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603.

## UC24.12

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent placed this, as a subagent, as a path of UC24, from G21 and G18, with the Council's example taken from `src/spec/statement.spec.md`'s front matter written as a record.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this, as a subagent, as R445: `parent` is a key only when the record declares it, and `#<ID>` and a relative reference still resolve. The example's path names `spec.md` (the Council 2026-12-19 rename).

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608, Q361.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: a braced group after the key, as `ctl#{E60, E61}`, names items of that file (UC24.18), replacing a bare ID after it that carried its key (UC24.2, removed). An agent also rewrote, as a subagent, its references to an item of the root design spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: a `<key>#<ID>` item resolves in any spec file through a key its `implements:` or `imports:` declares, an `implements:` entry also being an import; its example's `ctl` moves to `imports:`, and a design spec's `imports:` example is added. It succeeds UC24.19, removed, which keyed a design spec's `implementedBy:` (cyber-sdd#289 Q363 O680). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a part before the `#` with no `/`, `.`, or `~` is always a declared key and never a folder, and an undeclared key does not resolve, with no fallback (superseding the reading of cyber-sdd#289 Q360, "short names need to be resolvable"); the root design spec is cited through a key as any file is, as parent#R282 through `implements: parent: ../spec.md`; the clause that kept `/#<ID>` and the rooted folder path resolving goes; and the item may sit in a realization too. It takes the place of UC24.4, UC24.5, and UC24.8, removed. It stays approved.

An agent removed, as a subagent, UC24.1, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names it.

Council 2026-12-20, cyber-sdd#289 Q418 O782, the Council's words: "ok with q411 to q423." Read as O782, on judge finding cyber-sdd#289 F276: a child design spec declares its parent under `imports:`, not `implements:`. An agent revised, as a subagent, the example of this spec: its `imports:` declares `parent: ../spec.md`, as a child declares its parent (UC24.29), and "were its `imports:` to declare" becomes "were its `imports:` also to declare". Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent added, as a subagent, that an item through a key whose `imports:` entry is the URL of another project's spec file is checked as UC24.31 says.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: an item through a key whose entry is a URL, in any record, is checked as UC24.31 says. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. An agent revised this, as a subagent: through an `imports:` key whose entry names a file that is not a spec, the part after the `#` is the ID of an item of that file, read as UC24.10 reads it. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q442 O841, the Council's words: "ok", to the recommendation O841, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers found the contrast with `imports:` clear, and one asked that each record be defined in one sentence. An agent revised this, as a subagent: `implements:` names the files whose statements the spec carries out, as a functional spec carries out a design spec's, and `imports:` the files it only cites, in G21's words.

Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: the key alone names the whole file (UC24.34); the example's "as a child design spec declares its parent, in its `imports:` and never in its `implements:`" now reads "a child's entry for its parent sitting in its `imports:` and never in its `implements:`", so nothing reads as requiring the entry; and, as stale content, each item through the key, not only a `<key>#<ID>` reference, stays as it is when the named file moves.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`, and the example design spec's `imports:` declares `spec: ../spec.md`. The clause that `parent` is an ordinary key is dropped with UC24.15, removed by the same decision: no key has a meaning of its own, which this extension's rule that an item through an undeclared key does not resolve already holds.

On judge finding cyber-sdd#304 F2 (round 22, on b3d0ca39), settled by the agent, on the Council's cyber-sdd#289 Q432 O816 and Q433 O821. An agent revised this, as a subagent: the rule that the part before the `#` is a key the file's `implements:` or `imports:` declares holds for an item outside a `sdd.decided-by` list, and in a `sdd.decided-by` list the key is one the file's `sources:` declares (UC24.24), so an item such as `research#D8` resolves, as R472 already told the two cases apart. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the item of a file that is not a spec named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (UC24.38), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

Judge finding cyber-sdd#304 F13 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, so the scope is a file that is not a spec or a file that does not opt in, as R534 covers any file that does not opt in. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the example imports the root design spec under its key `project-spec`, not a key derived from its folder name.

## UC24.13

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent placed this, as a subagent, as a path of UC24, from G21 and G18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q336 O610.

Council 2026-12-19, on cyber-sdd#289 F244, the Council's words: "Reword R446 (Recommended)". An agent revised this, as a subagent, to match R446: `implements:` maps each key to a file the spec implements or cites by key (cyber-sdd#289 Q356 O650). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a spec file carries `implements:` for the files it implements and `imports:` for the files it only cites, a key unique across both. This supersedes the wording "implements or cites by key" placed on cyber-sdd#289 F244. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: a key follows the Agent Skills `name` rule, lowercase letters, digits, and `-`, one to 64 characters, with no leading, trailing, or doubled `-`, and no `.`; a second entry naming a file either record already declares is reported (judge finding cyber-sdd#289 F266); and the `sources:` record of `sdd.decided-by` is held to the same shape, from key to a repository's URL. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803. An agent revised, as a subagent, what an entry maps to: an `imports:` entry may also map its key to the URL of a spec file of another project (UC24.30).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F289, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: each record maps a key to a reference in any form, a path or a URL; `sources:` holds the sources of the decisions, a repository or a file; and the check reports every entry a command refuses (UC23.18). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. An agent revised this, as a subagent: `implements:` holds spec files, and `imports:` and `sources:` any file. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q442 O841, the Council's words: "ok", to the recommendation O841, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers found the contrast with `imports:` clear, and one asked that each record be defined in one sentence. An agent revised this, as a subagent: the records are described in G21's one-sentence definitions, `implements:` holding the files whose statements the spec carries out, `imports:` the files it only cites, and `sources:` where the decisions its `sdd.decided-by` items cite are recorded.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since only a spec holds statements to carry out" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: only a spec holds statements for an `implements:` entry's file to carry out. It stays approved.

On a minor judge finding of round 24 (on debac0cf), settled by the agent, with cyber-sdd#304 Q4 O9. An agent revised this, as a subagent: it said the check reports every entry a command refuses, but a keyless entry is derived by a command, not refused (R498); it now says the check reports an entry written by hand that a command refuses to add, or that has no key, as R507 and UC23.18 say. It stays approved.

## R445

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a functional spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent placed this, as a subagent, from UC24.12, to check G21.

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes cyber-sdd#289 Q335 O608's built-in `parent#` key. An agent revised this, as a subagent: `#<ID>` (R414) and a relative reference resolve in a functional spec as elsewhere, and `parent#<ID>` only through a key `parent` the record declares (R386, R448). The example's path names `../../.agents/spec/spec.md` (the Council 2026-12-19 rename to `spec.md`).

Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608, Q361.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: a `<key>#<ID>` item resolves in any spec file through a key its `implements:` or `imports:` declares, an `implements:` entry also being an import; its example's `ctl` moves to `imports:`. It succeeds R487, removed (cyber-sdd#289 Q363 O680). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: as UC24.12, a part before the `#` with no `/`, `.`, or `~` is always a declared key, never a folder, and an undeclared key does not resolve, with no fallback; the root design spec is cited through a key as any file is; `/#<ID>` and the rooted folder path no longer resolve; and the item may sit in a realization. It takes the place of R340, R386, and R414, removed. It stays approved.

An agent removed, as a subagent, R337, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names it.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised this, as a subagent: a key whose `imports:` entry is the URL of another project's spec file is the exception R514 covers, its items checked by their form and not resolved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: an item through a key whose entry is a URL, in any record, is the exception R514 covers. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. An agent revised this, as a subagent: through an `imports:` key whose entry names a file that is not a spec, a `<key>#<ID>` item names the item of that ID in that file, as R435 reads it. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent revised this, as a subagent: the clause naming `parent` among the undeclared keys, citing R448, is dropped with R448, removed by the same decision; an item through any key the citing file does not declare does not resolve.

On judge finding cyber-sdd#304 F2 (round 22, on b3d0ca39), settled by the agent, on the Council's cyber-sdd#289 Q432 O816 and Q433 O821. An agent revised this, as a subagent: the rule that the part before the `#` is a key the file's `implements:` or `imports:` declares holds for an item outside a `sdd.decided-by` list, and in a `sdd.decided-by` list the key is one the file's `sources:` declares (R501), so an item such as `research#D8` resolves, as R472 already told the two cases apart. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the item of a file that is not a spec named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (R532), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

## R446

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent placed this, as a subagent, from UC24.13, to check G21 and G19: the check reports an `implements:` written the old way, as a list, as it reports any other malformed front matter, and the commands write only the record.

Approved by the Council 2026-12-19, cyber-sdd#289 Q336 O610.

Council 2026-12-19, on cyber-sdd#289 F244, the Council's words: "Reword R446 (Recommended)". An agent revised this, as a subagent: `implements:` maps each key to a file the spec implements or cites by key, matching cyber-sdd#289 Q356 O650. Approved by the Council 2026-12-19, on cyber-sdd#289 F244.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a spec file may carry `implements:` for the files it implements and `imports:` for the files it only cites, a key unique across both. This supersedes the wording "implements or cites by key" the Council approved on cyber-sdd#289 F244. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: a key follows the Agent Skills `name` rule, and a key that breaks it is reported; and the `sources:` record of `sdd.decided-by` is held to the same shape. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised this, as a subagent: an `imports:` entry may map its key to the URL of a spec file of another project (R513).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F289, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: each record maps a key to a reference in any form; `sources:` maps it to a repository or a file; a key is unique across the three records (R503); and the check reports a list and each entry a command refuses, as R507 says. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. An agent revised this, as a subagent: `implements:` holds spec files, and `imports:` and `sources:` any file. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q442 O841, the Council's words: "ok", to the recommendation O841, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers found the contrast with `imports:` clear, and one asked that each record be defined in one sentence. An agent revised this, as a subagent, as UC24.13 is: `implements:` is for the files whose statements the spec carries out, `imports:` for the files it only cites, and `sources:` for where the decisions its `sdd.decided-by` items cite are recorded, as G21 defines each.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since only a spec holds statements to carry out" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: only a spec holds statements for an `implements:` entry's file to carry out. It stays approved.

## UC24.16

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC24, from G21 and G22: nothing said what a bare ID in a verdict record's row names now that a bare ID is local to the citing file (UC24.11, cyber-sdd#289 Q332 O603); it names an item of the spec file the record is recorded beside, the root's `verdicts.md` and a functional spec's `<name>.verdicts.md` alike.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (the `spec.md` in the same folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 F242, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a bare ID in the annotation of an edge line of a design spec's realization (/#R285) resolves as a verdict row's does, against the spec file it is recorded beside (R484).

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a bare ID in a realization, which it covered through "the design spec beside it", is now UC24.25's, read through the realization's `implements:`.

## R450

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.16, to check G21 and G22: a bare ID in a verdict record's row resolves against the spec file the record is recorded beside, as a bare ID written there resolves (R437). R375 and G22 were checked against it: R375 now names both kinds of verdict record and cites this; G22's "`verdicts.md` rows" is left as it is.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the design spec's file name in the text from `README.md` to `spec.md` (the `spec.md` in the same folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 F243, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added, as a subagent, that the row's `Inputs` cell holds no reference (R480).

## UC25.8

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC25, from G18 and G20: a statement of a functional spec moves to another functional spec as a design spec's does, with the destination's next ID (R365, the numbering of a functional spec) and every citer rewritten; a functional spec has no path form, so a bare or `<key>#<ID>` citer is rewritten relative to the citing file.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q356 O650: a command that needs a key the citing functional spec lacks adds the `implements:` entry and says so. This reverses UC25.10's "the command adds no entry to the citer's `implements:` record on its own". An agent revised this (induced), as a subagent, as R458.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a `<key>#<ID>` citer is rewritten through the key its key record declares for the destination, a design spec's `implementedBy:` as well as a functional spec's `implements:`.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a citer's key comes from its `implements:` or `imports:`, an `imports:` entry added when neither declares one.

On judge finding cyber-sdd#289 F267, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item of a realization edge's annotation that cites the moved statement is among the references the move rewrites, since a realization can now name a functional spec's item through its own `imports:` (UC24.25).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the moved statement's items of every list, `sdd.decided-by` among them, are rewritten when they would no longer resolve, an entry added as R473 says.

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827: a move rewrites a `sdd.decided-by` item through a key the destination lacks as any item through a key moves, through the destination's key for the same repository or file or through an entry added with a derived key. An agent set this approved, as a subagent, its text unchanged.

On judge finding cyber-sdd#304 F20 (round 26), settled by the agent. An agent revised this, as a subagent: a `<key>#<ID>` citer that is the destination's own file is rewritten to the bare new ID with no entry added, since a key for the file itself would be a self-import (UC24.17, R452). It stays approved.

On judge finding cyber-sdd#304 F52 (round 33), settled by the agent. An agent revised this, as a subagent: the rule named only "a bare ID" that names an item of the source, while UC24.11 and R437 say a bare item is a bare statement ID or a bare range; it now says "a bare ID or a bare range", so a moved statement carrying `sdd.from: R1..R5` has its range rewritten through the source's key in a braced group, as UC24.17 and R472 say. R485 (a range that cites the moved statement) is a different case and reads right unchanged.

## UC25.9

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC25, from G18 and G20: a move between a design spec and a functional spec is refused, naming both.

## UC25.10

Council 2026-12-19, cyber-sdd#289 F219, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC25, from G18, G20, and G21: a `<key>#<ID>` citer of a moved statement is rewritten as a reference relative to the citing file, and the command never adds an `implements:` entry on its own.

Council 2026-12-19, cyber-sdd#289 Q356 O650: a command that needs a key the citing functional spec lacks adds the `implements:` entry and says so. This reverses UC25.10's "the command adds no entry to the citer's `implements:` record on its own". An agent revised this, as a subagent: the key citer is rewritten `<key>#<new ID>` through the key declared for the destination, and the command adds that entry when the citer declares none, saying which (R473).

Approved by the Council 2026-12-19, cyber-sdd#289 Q356 O650.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the citer may be a design spec whose `implementedBy:` declares the key, as well as a functional spec whose `implements:` does. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the key comes from the citing file's `implements:` or `imports:`, and a missing one is added to `imports:`. It stays approved.

On judge finding cyber-sdd#304 F20 (round 26), settled by the agent. An agent revised this, as a subagent: a `<key>#<ID>` citer that is the destination's own file is rewritten to the bare new ID with no entry added, since a key for the file itself would be a self-import (UC24.17, R452). It stays approved.

## UC25.12

Council 2026-12-19, cyber-sdd#289 F224, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a path of UC25, from G18, G20, and G21: UC24.2 carries a qualified ID's qualifier forward to the bare IDs after it in the same list, so a move that rewrites one item would silently change what the following bare IDs name; the move keeps each of them naming what it named before. G18, G20, and G21 already settle the outcome, so no Council question was raised.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root design spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised the example (induced), as a subagent: R400 moved to the root becomes `#R<new>`, written as UC24.8 says, no longer `../README.md#R<new>`.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: with no carry-forward, the path is a rewritten item that a braced group holds and that now names another file: it leaves the group, placed as R482 says, as `session#{R42, R43}` becoming `session#R43, steer#R7`; the earlier cases, a bare ID that took its qualifier from the rewritten item (UC24.2, removed), and a refusal when one could not be kept, no longer arise.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: its examples name `/session` and `/steer`.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: the example is written through keys, `session#{R42, R43}` becoming `session#R43, steer#R7`, no longer with rooted folder paths (superseding cyber-sdd#289 Q389 O716).

## UC26.11

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC26, from G18, G22, and G21: creating a functional spec whose `implements:` declares a key that UC24.14 or UC24.15 refuses, or an entry with no key, is refused, naming it, and no file changes.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. An agent revised this, as a subagent: the key is refused when it breaks the key rule, in place of UC24.14's folder-name rule, removed; and a second entry for one file is refused too.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with UC24.15's limit removed, the clause "or that UC24.15 refuses" goes.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: an entry with no key is no longer refused: it is given a key (R498). The extension keeps the refusals of a key that breaks the key rule and of a second entry for one file. It stays induced.

## UC32

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from G18 and G21: changing a functional spec's `implements:` record, adding, removing, or re-keying an entry, is a change to a spec that G18 claims and no use case covered. Re-keying rewrites each `<key>#<ID>` reference that used the old key; the agent also counts the test names of the test files the spec lists, which resolve against it (R387), so a re-key leaves none of them invalid.

Council 2026-12-19, cyber-sdd#289 Q348 O633, the Council's words: "q348: ok." A re-key keeps rewriting the test names of the test files the spec lists, so the Success is set approved; its text is unchanged, and cyber-sdd#289 Q348 O633 is added to its sources. O634 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q348 O633, for its Success.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the use case covers a spec's key record, a design spec's `implementedBy:` as well as a functional spec's `implements:`; its title, its Trigger, from (induced) to (approved) as it places that decision, its Inputs, and its Success name the spec file, and a new key is replaced in the test names only for a functional spec.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the title, Trigger, Inputs, and Success name a spec file's `implements:` or `imports:`, a key unique across both, and the move of an entry between them (UC32.8); the citation of UC24.19, removed, is dropped, UC24.13 holding the rule. The Trigger and the Success stay approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423."; Council 2026-12-20, cyber-sdd#289 Q422 O792, the Council's words: "ok with q411 to q423." Read as O790: edits to `sources:` are covered by extending UC32, the Council approving the change to its approved Trigger; and as O792, on judge findings cyber-sdd#289 F271 and F279: moving an entry between `implements:` and `imports:` is named in the Trigger. An agent revised, as a subagent, the title and the Trigger to name `sources:` and the move, the Inputs to take a URL, and the Success to keep a key unique across all three records (UC24.26) and to re-key a `sources:` key in each `sdd.decided-by` item; UC32.10 is added. UC32.11 is added on judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break."

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised, as a subagent, the Inputs, which take an entry's reference as a path or a URL, and the Success: a new key replaces the old one in each item that cites through it, in any reference list, `sdd.decided-by` among them, whatever form the entry's reference takes, a URL among them. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: Inputs: the key of an entry to add is given or left for the command to derive (R498). It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC32.1

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: a key UC24.14 or UC24.15 refuses, or an entry with no key, is refused with the key named and no file changed.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." An agent revised this, as a subagent: a key is refused when it breaks the key rule, in place of UC24.14's folder-name rule, removed.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with UC24.15's limit removed, the clause "or that UC24.15 refuses" goes.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: an entry with no key is no longer refused: it is given a key (R498). The extension keeps the refusal of a key that breaks the key rule. It stays induced.

## UC32.2

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: removing an entry is refused while a `<key>#<ID>` reference uses it, naming each such reference.

Council 2026-12-19, cyber-sdd#289 Q348 O633, the Council's words: "q348: ok." A removal keeps counting the test names of the test files the spec lists, so this is set approved; its text is unchanged. O634 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q348 O633.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the references that block the removal are in the spec file, and in a test name only for a functional spec. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: a `sources:` entry is not removed while a `sdd.decided-by` item of the file uses its key.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent, into one rule: an entry of any of the three records is not removed while an item of any reference list cites through its key. It stays approved.

## UC32.3

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: the functional spec or the key the agent names does not exist, as UC20.5 for a statement.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the spec file named, a design spec or a functional spec, does not exist.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the key is looked up in either record, and a move is among the changes.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." An agent revised this (induced), as a subagent: with three records, the key to remove or re-key is looked up in any of them, and the key to move in `implements:` or `imports:`.

## UC32.4

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: a key the record already declares would name two files.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a key either record already declares is refused.

An agent revised this, as a subagent, from UC24.26 (the agent choice cyber-sdd#289 Q412 O769): the key is refused also when the file's `sources:` declares it.

## UC32.5

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: an entry whose path names no spec file would leave a reference that resolves to nothing.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: an `implementedBy:` entry must name a functional spec of the project.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: an entry of either record must name a spec file of the project; that an `imports:` entry names only a spec file is an agent's choice (cyber-sdd#289 Q391).

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803. An agent revised this (induced), as a subagent: a relative path that leaves the project names no spec file of the project and is refused, as is a URL for an `implements:` entry; an `imports:` entry given as the URL of another project's spec file is added, checked by its form. Whether a command may add such an entry is the agent choice cyber-sdd#289 Q428 (O808, chosen).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: the entry's reference is held to what its record allows, a path that names no file or leaves the project refused, and an entry written as a URL is added to any record, the refusal of a URL in `implements:` gone. It takes the place of UC32.10, removed.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." An agent revised this, as a subagent: an `implements:` entry is refused for a path to a file that is not a spec file, and an `imports:` or `sources:` entry may name any file. Resting on cyber-sdd#289 Q429 O811 and Q437 O833, both now the Council's, it is set approved.

On judge finding cyber-sdd#304 F24 (round 26), settled by the agent. An agent revised this, as a subagent: it adds R469's absolute-path case: an absolute path is no form a reference takes (UC24.23, R500). It stays approved.

## UC32.6

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: another writer changed a file between the read and the write, as UC30.5.

## UC32.7

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: the change cannot be completed for one file, as UC30.6.

## R451

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R357 with no change of meaning: the bare `sdd.from` and `sdd.serves` citers in the source spec file, rewritten to `<destination path>#<new ID>` since a bare ID is local (R437), from UC25, cyber-sdd#289 F162, Q316 O567, Q340 O615, and F210. It keeps R357's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615). On cyber-sdd#289 F214, on the same instruction, an agent added that an item of the root design spec is written as R457 says, since the path form of R337 cannot name the root: this fills a case the path form could not name, and changes no case it could.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this, as a subagent: the destination is named by its full folder path (R337, R472).

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: the destination is named by its folder path rooted with `/`. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: a bare citation in the source is rewritten `<key>#<new ID>` through the source's key for the destination, in place of the rooted folder path and R457, removed (superseding cyber-sdd#289 Q355 and Q389 O716). It stays approved.

An agent removed, as a subagent, R337, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names it.

## R452

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R357 with no change of meaning: the citers, in any spec file, that qualified it by the source spec, rewritten to qualify it by the destination, from UC25, cyber-sdd#289 F142, Q316 O567, and Q340 O615. It keeps R357's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615). On cyber-sdd#289 F214, on the same instruction, an agent added that an item of the root design spec is written as R457 says, since the path form of R337 cannot name the root: this fills a case the path form could not name, and changes no case it could.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this, as a subagent: the rewritten citer is written in the form R472 gives, by the destination's folder path, by the bare new ID in a file of the destination, or as R457 says for the root.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. An agent revised this, as a subagent: the destination is named by its folder path rooted with `/`. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: a qualified citer is rewritten through the key it declares for the destination, in place of the rooted folder path and R457, removed. It stays approved.

## R453

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R357 with no change of meaning: the relative citers, rewritten as R436 says, from UC25, cyber-sdd#289 Q331 and Q340 O615. It keeps R357's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615).

Council 2026-12-19, cyber-sdd#289 Q349 O635, the Council's words: "q349: ok." R453 (the relative citers) and R456 (the key citers) stay separate criteria. O636 was not chosen. Text and state unchanged.

## R454

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R357 with no change of meaning: the references the moved statement carries that would no longer resolve from the destination, from UC25.7, cyber-sdd#289 F172, Q313 O562, Q331, and Q340 O615. It keeps R357's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615). On cyber-sdd#289 F214, on the same instruction, an agent added that an item of the root design spec is written as R457 says, since the path form of R337 cannot name the root: this fills a case the path form could not name, and changes no case it could.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes the relative and path write forms of cyber-sdd#289 Q331 and cyber-sdd#289 Q316 O567 for writes. An agent revised this, as a subagent: an item the moved statement carries that no longer resolves, as a bare ID of the source or a relative reference, is rewritten in the form R472 gives; the `parent#` example is gone, since `parent#` is invalid (R386).

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: an item of the root design spec is rewritten as any other, through a key, so the pointer to R457, removed, goes; and a path read from the citing file's folder is among the items a move can break. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the moved statement's items of every list, `sdd.decided-by` among them, are rewritten when they would no longer resolve, an item through a key the destination does not declare among them, an entry added as R473 says. It takes the place of R511, removed under the agent choice cyber-sdd#289 Q436 (O827). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q436 O827 to its sources. Its text is unchanged and it stays approved.

On judge finding cyber-sdd#304 F52 (round 33), settled by the agent. An agent revised this, as a subagent: the rule named only "a bare ID" that names an item of the source, while UC24.11 and R437 say a bare item is a bare statement ID or a bare range; it now says "a bare ID or a bare range", so a moved statement carrying `sdd.from: R1..R5` has its range rewritten through the source's key in a braced group, as UC24.17 and R472 say. R485 (a range that cites the moved statement) is a different case and reads right unchanged.

## R455

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R357 with no change of meaning: the record paragraph of each citing statement whose item was rewritten (parent#R282), and of the moved statement for each item of its own that was rewritten, from UC25, UC25.7, cyber-sdd#289 F122, F172, and Q340 O615. It keeps R357's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R456

Council 2026-12-19, cyber-sdd#289 F219, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC25.10, to check G18, G20, and G21: a `<key>#<ID>` citer of a moved statement is rewritten as a reference relative to the citing functional spec, and the command adds no `implements:` entry on its own. It is the key half of the "relative and key citers" part cyber-sdd#289 F222 named; the relative half, R453, is approved and this half is new, so the two are kept apart.

Council 2026-12-19, cyber-sdd#289 Q349 O635, the Council's words: "q349: ok." R456 (the key citers) and R453 (the relative citers) stay separate criteria. O636 was not chosen. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q356 O650: a command that needs a key the citing functional spec lacks adds the `implements:` entry and says so. This reverses UC25.10's "the command adds no entry to the citer's `implements:` record on its own". An agent revised this (induced), as a subagent: the key citer is rewritten `<key>#<new ID>` through the key declared for the destination, the entry added as R473 says, no longer as a relative reference.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent, from (induced) to (approved), as it places that decision: a `<key>#<ID>` citer in a design spec whose `implementedBy:` declares the key for the source is rewritten as one in a functional spec is.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the key comes from the citing file's `implements:` or `imports:` (R445, which replaces the removed R487), and a missing one is added to `imports:`. It stays approved.

On judge finding cyber-sdd#304 F20 (round 26), settled by the agent. An agent revised this, as a subagent: a `<key>#<ID>` citer that is the destination's own file is rewritten to the bare new ID with no entry added, since a key for the file itself would be a self-import (UC24.17, R452). R456 says R452 owns the overlap, a `sdd.from` or `sdd.serves` item of a design spec's move. It stays approved.

## R458

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC25.8, to check G18 and G20: a functional spec's statement moves to another functional spec with the destination's next ID (R365) and every citer rewritten, as relative references since a functional spec has no path form.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q356 O650: a command that needs a key the citing functional spec lacks adds the `implements:` entry and says so. This reverses UC25.10's "the command adds no entry to the citer's `implements:` record on its own". An agent revised this (induced), as a subagent: citers and carried items are written in the form R472 gives, through a key of the destination or of the citer, added as R473 says, no longer as relative references.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: a `<key>#<ID>` citer is rewritten through the key its key record declares for the destination, a design spec's `implementedBy:` as well as a functional spec's `implements:`.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a key comes from the citer's or the destination's `implements:` or `imports:`, and a missing one is added to `imports:`.

On judge finding cyber-sdd#289 F267, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item of a realization edge's annotation that cites the moved statement is among the references the move rewrites.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as R454: the moved statement's items of every list, an item through a key the destination does not declare for the same file or repository among them, are rewritten, an entry added as R473 says.

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827: a move rewrites a `sdd.decided-by` item through a key the destination lacks as any item through a key moves, through the destination's key for the same repository or file or through an entry added with a derived key. An agent set this approved, as a subagent, its text unchanged.

On judge finding cyber-sdd#304 F20 (round 26), settled by the agent. An agent revised this, as a subagent: a `<key>#<ID>` citer that is the destination's own file is rewritten to the bare new ID with no entry added, since a key for the file itself would be a self-import (UC24.17, R452). It stays approved.

On judge finding cyber-sdd#304 F52 (round 33), settled by the agent. An agent revised this, as a subagent: the rule named only "a bare ID" that names an item of the source, while UC24.11 and R437 say a bare item is a bare statement ID or a bare range; it now says "a bare ID or a bare range", so a moved statement carrying `sdd.from: R1..R5` has its range rewritten through the source's key in a braced group, as UC24.17 and R472 say. R485 (a range that cites the moved statement) is a different case and reads right unchanged.

## R459

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC25.9, to check G18: a move between a design spec and a functional spec is refused, naming both.

## R460

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R415 with no change of meaning: the references in spec files that name it by its path or folder name, a `<path>#<ID>` item or a path item of a `sdd.from` list, from UC30 and cyber-sdd#289 Q313 O562. It keeps R415's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: a reference names a file by its path only, since no reference holds a folder name now. It stays approved.

On judge finding cyber-sdd#289 F304 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a path item of a reference list or a test name that names a moved file is rewritten through a key in the form R472 gives (R436), not to the new path; only the paths of the records name the new path (R440, R461).

## R461

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R415 with no change of meaning: the realization keys, `verdicts.md` rows, and test names that name it by its path or folder name, from UC30 and cyber-sdd#289 Q313 O562. It keeps R415's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." An agent revised this, as a subagent: a reference names a file by its path only, and a realization's own `implements:` and `imports:` paths are among those a move rewrites. It stays approved.

On judge finding cyber-sdd#289 F304 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: only the paths of a realization's records name the new path; a realization key and a verdict record row name a criterion by its bare ID (R505, R450) and stay as they are, and a test name's path item is rewritten as R460 says.

## R462

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R415 with no change of meaning: the old and new parents' tables of children and the link to the new parent's terms, from UC30 and cyber-sdd#289 Q313 O562. It keeps R415's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562).

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: the move neither adds nor re-points an entry for the parent; an entry the moved spec's `imports:` holds, `parent` among them, keeps naming the same file, its path rewritten as R440 says, and the agent re-keys it through R465 when its name then misleads.

On judge finding cyber-sdd#289 F307 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent revised this, as a subagent: the clause that the agent re-keys the parent's entry when its name misleads is dropped, as a step at the wrong level for a criterion, and moot: the entry's key is derived from the name of the file it names (R498), so it does not mislead after the move; the entry keeps its key, and "`parent` among them" is dropped.

## R463

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R415 with no change of meaning: every other reference the move would leave not resolving, as a `parent#` item in a design spec moved under another parent, rewritten by its path, or as a relative reference by its relative path (R436), from UC30 and cyber-sdd#289 Q313 O562. It keeps R415's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562). It also carries the example cyber-sdd#289 F210 set. On cyber-sdd#289 F214, on the same instruction, an agent added that an item of the root design spec is written as R457 says, since the path form of R337 cannot name the root: this fills a case the path form could not name, and changes no case it could.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this, as a subagent: a reference the move would leave not resolving is rewritten in the form R472 gives; the example is a last folder name the new name makes shared, since a `parent#` item is invalid (R386).

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: a reference the move breaks is a relative path or a path read from the citing file's folder or the skill root, no longer a last folder name made shared, and an item of the root design spec is rewritten as any other, so R337 and R457, removed, leave its text. It stays approved.

## R464

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this, as a subagent, as a part split from R415 with no change of meaning: the record paragraph of each citing statement whose reference was rewritten (parent#R282), from UC30 and cyber-sdd#289 Q313 O562. It keeps R415's state, approved (Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root design spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R465

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32, to check G18 and G21.

Council 2026-12-19, cyber-sdd#289 Q348 O633, the Council's words: "q348: ok." A re-key keeps rewriting the test names of the test files the spec lists, so this is set approved; its text is unchanged. O634 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q348 O633.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root design spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the change covers a spec's key record, a design spec's `implementedBy:` as well as a functional spec's `implements:`, and a new key is replaced in test names only for a functional spec. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the records are a spec file's `implements:` and `imports:`, a key unique across both (R446, which carries what the removed R487 held for a record's form). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: the command also changes a `sources:` entry, a key is unique across all three records (R503), and a new `sources:` key replaces the old one in each `sdd.decided-by` item of the file.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, into one rule: a new key replaces the old one in each item that cites through it, in any reference list, `sdd.decided-by` among them, a URL entry among them. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R466

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.2, to check G18 and G21.

Council 2026-12-19, cyber-sdd#289 Q348 O633, the Council's words: "q348: ok." A removal keeps counting the test names of the test files the spec lists, so this is set approved; its text is unchanged. O634 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q348 O633.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: an entry of either key record is held back by a reference that uses its key, in the spec file, and in a test name only for a functional spec. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the entry may be one of either record. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: a `sources:` entry is not removed while a `sdd.decided-by` item of the file uses its key.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent, into one rule over the three records and every reference list. It stays approved.

## R467

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC26.11 and UC32.1, to check G18 and G21: R446 says the commands write `implements:` only as a record with a key on every entry; this says what a command does when given an entry with no key.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the change it covers is to either key record.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the record changed may be either.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. An agent revised this, as a subagent: a key is refused when it breaks the key rule, in place of R447, removed, and a second entry for one file as R504 says.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with R448's limit removed, the clause "or that R448 refuses" goes.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a change to `sources:` is held to it too.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: a command given an entry with no key derives one as R498 says, in place of refusing the entry; a key the agent gives that breaks the key rule (R446) is still refused, and a second entry for one file as R504 says. It stays induced.

## R468

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.4, to check G18 and G21.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the record it covers is either key record.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a key either record of the file already declares is refused.

An agent revised this, as a subagent, from R503 (the agent choice cyber-sdd#289 Q412 O769): the key is refused also when the file's `sources:` declares it.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: an entry added to `sources:` is held to it too.

## R469

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.5, to check G18 and G21.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: an `implementedBy:` entry must name a functional spec of the project.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: an entry of either record must name a spec file of the project; that an `imports:` entry names only a spec file is an agent's choice (cyber-sdd#289 Q391).

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised this (induced), as a subagent, as UC32.5: a relative path leaving the project and a URL for `implements:` are refused, and an `imports:` entry given as a URL is added, checked by its form (R513).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: an entry of any of the three records is refused when its reference is not valid for its record, a path that names no file or leaves the project among them (R517), and an entry written as a URL is added to any record, the refusal of a URL in `implements:` gone. It takes the place of R516, removed, for a `sources:` entry.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." An agent revised this, as a subagent: the refusal of a path to a file that is not a spec file holds for `implements:` only, and an `imports:` or `sources:` entry may name any file. Resting on cyber-sdd#289 Q429 O811 and Q437 O833, both now the Council's, it is set approved.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since only a spec holds statements to carry out" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: only a spec holds statements for an `implements:` entry's file to carry out. It stays approved.

## R470

Council 2026-12-19, cyber-sdd#289 F224, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), from UC25.12, UC21 (R315's removal with a successor), and R338, to check G18, G20, and G21: a rewrite of one item of a reference list leaves every other item resolving to the statement it resolved to before, worded at the outcome level as R463 is for file moves. It states its own refusal under R320 instead of amending approved R384.

Council 2026-12-19, cyber-sdd#289 F225 and F226, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced) from a list of the rewrites it covers into the rule they share: any command that adds, rewrites, or drops an item of a reference list keeps every other item naming what it named, with the removal with a successor (R315, and R367's dropped duplicate), the move of a statement (R436, R451 to R458, a relative citer under R453 among them), and an update that adds or removes a reference (R311, R471) as cases. Settled by G18, G20, and G21, as F224 was; no Council question was raised.

Council 2026-12-19, cyber-sdd#289 Q359, the Council's words: "use `..`. It's localization netural." A range is written `R1..R5`; this supersedes cyber-sdd#289 Q284 O494's `R1 to R5`. An agent revised the range `R451 to R458` in its text to `R451..R458`, as a subagent; the meaning is unchanged.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: with no carry-forward, a change to one item of a list rewrites no other to keep it naming what it named, since an item's place and its neighbors never change what it names (R481), and a braced group keeps the members the change does not touch (R482); the refusal of a write that could not keep such an item no longer arises. R338 and UC20.10, which it cited, are removed.

## R471

Council 2026-12-19, cyber-sdd#289 F226, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), from UC20 and UC20.10, to check G18 and G21: no criterion covered removing a reference a statement carries (R312 covers only one it does not carry); the other items of the list resolve as R470 says.

Council 2026-12-19, cyber-sdd#289 F231, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced): the agent may name the reference in any form that names the item the list holds (R374), and the held item is removed.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: the removed item is taken out of its braced group when a group holds it (R481). On cyber-sdd#289 F240, a removal of an ID a range of the list covers is refused as R486 says. UC20.10, which it cited, is removed with no successor.

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the item removed is the one naming the same statement or the same range as written.

Judge round 32 (cyber-sdd#304 F49), agent-settled, following cyber-sdd#304 Q12 O32: a hyphen range the agent gives is read as its `..` form first (R490) before it is matched as the same range, as R312 and R348 already read it for adding. An agent revised this.

## UC24.17

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes, for writes, the relative and short write forms of cyber-sdd#289 Q331 and cyber-sdd#289 Q316 O567, and cyber-sdd#289 Q345 O628. An agent placed this, as a subagent, from those decisions, to check G21 and G18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q353 O643, Q355, Q360.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." On cyber-sdd#289 F235 and F245, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the write form covers realization keys and Untraced lines, written with the design spec's full folder path and `/#R<n>` for the root (F235); the citing file of a test name is the functional spec it resolves against, and of a verdict row or a realization edge's annotation the spec file it is recorded beside (F245); an item of a functional spec named from a design spec's file is written `<key>#<ID>` through its `implementedBy:` (Q363 O680), no longer relative to the citing file (cyber-sdd#289 Q363 O658, superseded); the root's items are written `/#<ID>` (Q373 O679); and the items of one file under one qualifier are written as one braced group (Q372 O682). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a realization key and an item of another design spec are written with the folder path rooted with `/`, as `/spec-integrity/registry#R5` and `/a/b#UC1` (superseding cyber-sdd#289 Q355's `a/b#UC1`); a functional spec's item from a design spec is written through its `implements:` or `imports:`, an `imports:` entry added when neither declares one; a realization edge's annotation is among what a command writes (F253); and a range stays in braces. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q403 O749, the Council's words: "q402 q403: ok.": a relative, skill-root, or `~/` path followed by `#` stays valid when read. Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: another spec file's item, a design spec's and the root design spec's among them, is written `<key>#<ID>` through the citing file's records, an `imports:` entry added when they declare none, which generalizes R473; the rooted folder path `/<folder path>#<ID>` and `/#<ID>` are no longer written (superseding cyber-sdd#289 Q355's folder path from the spec folder, Q373 O679, and Q389 O716); a realization's bare IDs name the design spec its `implements:` declares; and the form of a realization key is UC24.27's, an agent choice kept out of this approved statement. It stays approved.

An agent removed, as a subagent, UC24.1, UC24.20, UC24.8, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names them.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a command writes a reference into a `sdd.decided-by` list in the one form too (UC24.33). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q439 O835, the Council's words: "ok", to the recommendation O835 over the agent choice O834. Read as O835: a command writes an item of any file, a spec file or not, through the key the citing file declares for that file, `implements:` or `imports:` for a statement or file item and `sources:` for a `sdd.decided-by` item, adding an entry when none exists (R473, R498); a relative path is written only for a file inside the project that no record declares. It settles judge finding cyber-sdd#289 F292, which found R472 writing every item of a file that is not a spec as a path, against R473, R501, R514, and R517. An agent revised this, as a subagent: an item of another file is written `<key>#<ID>` through the declared key, whatever form the entry takes, a URL among them; with no record declaring the file, a spec file's item and a `sdd.decided-by` item go through an entry added as R473 says, and an item of a file inside the project that is not a spec is written as a relative path, the only case of a path for another file's item (the agent choice cyber-sdd#289 Q443 O843); a whole file stays a relative path (the agent choice cyber-sdd#289 Q444 O845).

Council 2026-12-20, cyber-sdd#289 Q443 O844, the Council's words: "ok", to the recommendation O844 over the agent choice O843. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. An agent revised this, as a subagent: any other file, a spec file or not, inside the project or outside it, is written through the key the citing file declares for it, an item as `<key>#<ID>` and the whole file as the key alone (UC24.34), an entry added as R473 says when no record declares it, for a URL item the agent gives among them; the clauses that wrote an item of an undeclared file that is not a spec, and a whole file, as a path relative to the citing file are gone, so a command writes no path in a reference list, and writes a URL inline only as UC24.35 says (the agent choice cyber-sdd#289 Q453 O868).

On judge finding cyber-sdd#289 F308 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a command writes a commit ID item as given, since no key carries a commit.

Judge round 31 finding cyber-sdd#304 F47, settled by the agent. An agent revised this, as a subagent: R312, R348, and R472 read a hyphen range the agent gives as its `..` form first, compare it by the IDs it covers, and write it as `..` (cyber-sdd#304 Q12 O32, F38), and this use case said "the same range as written" without the hyphen reading; it now carries it in the writing clause.

## R472

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another design spec, `<key>#<ID>` in a functional spec, `#<ID>` for the root design spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one design spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a functional spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. This supersedes, for writes, the relative and short write forms of cyber-sdd#289 Q331 and cyber-sdd#289 Q316 O567, and cyber-sdd#289 Q345 O628. An agent placed this, as a subagent, from UC24.17, to check G21 and G18. Two cases the decisions did not settle were chosen by the agent with the fewest changes: in a functional spec, an item of the root design spec is written through a key, as every other spec file's item is there, and `#<ID>` is the root's form in a design spec's file; and an item of a functional spec named from a design spec's file is written as a relative path, the only form that names it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q353 O643, Q355, Q360.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." On cyber-sdd#289 F235 and F245, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the write form covers realization keys and Untraced lines, written with the design spec's full folder path and `/#R<n>` for the root (F235); the citing file of a test name is the functional spec it resolves against, and of a verdict row or a realization edge's annotation the spec file it is recorded beside (F245); an item of a functional spec named from a design spec's file is written `<key>#<ID>` through its `implementedBy:` (Q363 O680), no longer relative to the citing file (cyber-sdd#289 Q363 O658, superseded); the root's items are written `/#<ID>` (Q373 O679); and the items of one file under one qualifier are written as one braced group (Q372 O682). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a realization key and an item of another design spec are written with the folder path rooted with `/` (superseding cyber-sdd#289 Q355's unrooted folder path); a functional spec's item from a design spec is written through its `implements:` or `imports:` (R445, which replaces the removed R487), an `imports:` entry added when neither declares one; a realization edge's annotation is among what a command writes (F253); and a range stays in braces. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q403 O749, the Council's words: "q402 q403: ok.": a relative, skill-root, or `~/` path followed by `#` stays valid when read. Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: as UC24.17, another spec file's item, the root design spec's among them, is written `<key>#<ID>`, an `imports:` entry added when the records declare none; the rooted folder path and `/#<ID>` are no longer written (superseding cyber-sdd#289 Q355, Q373 O679, and Q389 O716); a realization's bare IDs name the design spec its `implements:` declares; a realization key's form is R505's, an agent choice kept out of this approved statement; and a path followed by `#` stays valid when read. It stays approved.

An agent removed, as a subagent, R337, R414, R489, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names them.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a command writes an item of `sdd.decided-by` in the one form too, an issue source or a Council date followed by its labels, grouped (R518). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q439 O835, the Council's words: "ok", to the recommendation O835 over the agent choice O834. Read as UC24.17's entry says; it settles judge finding cyber-sdd#289 F292. An agent revised this, as a subagent, as UC24.17 is: an item of another file, a spec file or not, is written through the key the citing file declares for it, in `implements:` or `imports:`, or in `sources:` for a `sdd.decided-by` item, a URL entry among them (R514), the clause "and never as a path" dropping for the case below; with no record declaring the file, a spec file's item and a `sdd.decided-by` item go through an entry added as R473 says, and an item of a file inside the project that is not a spec is written as a relative path, never one that leaves the project (R517), the only case of a path for another file's item (the agent choice cyber-sdd#289 Q443 O843); a whole file stays a relative path (the agent choice cyber-sdd#289 Q444 O845).

Council 2026-12-20, cyber-sdd#289 Q443 O844, the Council's words: "ok", to the recommendation O844 over the agent choice O843. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. An agent revised this, as a subagent, as UC24.17 is: any other file is written through the key the citing file declares, an item as `<key>#<ID>` and the whole file as the key alone (R528), an entry added as R473 says, for a URL item the agent gives among them (R514); "an item of a file inside the project that is not a spec ... as a path relative to the citing file (R435), the only case in which an item of another file is written as a path, and never a path that leaves the project (R517); a whole file as a path relative to the citing file (R435)" is gone, so a command writes no path in a reference list and writes a URL inline only as R529 says (the agent choice cyber-sdd#289 Q453 O868); the forms valid when read name R510 and R528, a path and a URL among them.

On judge finding cyber-sdd#289 F308 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a command writes a commit ID item as given.

Judge round 28 finding cyber-sdd#304 F38, settled by the agent. An agent revised this, as a subagent: a hyphen range the agent gives to add or rewrite is written as its `..` form (R490), the one form a command writes, as UC24.21 and R490 say.

## R473

Council 2026-12-19, cyber-sdd#289 Q356 O650: a command that needs a key the citing functional spec lacks adds the `implements:` entry and says so. This reverses UC25.10's "the command adds no entry to the citer's `implements:` record on its own". An agent placed this, as a subagent, from UC24.17 and UC25.10, to check G21 and G18. The key's name is left to a lower rung: the design spec asks only that the record does not already declare it and that R447 and R448 accept it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q356 O650.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the command adds a missing key entry to a design spec's `implementedBy:` as it does to a functional spec's `implements:`. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a missing key is added to the citing file's `imports:`, never to its `implements:`, in any spec file. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." An agent revised this, as a subagent: the entry is added whenever a command writes a cross-file reference and the citing file has no key for that file, an update, a successor, or a move's rewrite, which generalizes the move's case; a realization gets the entry in its own `imports:` (judge finding cyber-sdd#289 F267); and the key follows the key rule, in place of R447, removed. How the command names the key is R498's, an agent choice kept out of this approved statement. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with R448's limit removed, the clause "and that R448 accepts" goes.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sdd.decided-by` item through a key the citing file lacks takes an entry in its `sources:`, as any item through a key takes one in `imports:`, a move's rewrite of the moved statement's own items among the cases. It takes the place of R511, removed under the agent choice cyber-sdd#289 Q436 (O827). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q436 O827, the Council's words: "Q436: ok." Read as O827. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q436 O827 to its sources. Its text is unchanged and it stays approved.

Council 2026-12-20, cyber-sdd#289 Q443 O844, the Council's words: "ok", to the recommendation O844 over the agent choice O843. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. An agent revised this, as a subagent: the item written through a key may be the key alone for a whole file (R528); the file it names may be any file, a spec file or not, inside the project or outside it; and the entry holds the item's URL when the agent gave the item as a URL (R514).

On judge finding cyber-sdd#289 F306 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an entry the command adds for a file of the project holds the file's path relative to the citing file.

On judge finding cyber-sdd#304 F3 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: for a move, the entry it adds holds the URL the source's entry holds, as R514 and UC24.31 say, the case of the agent choice cyber-sdd#289 Q436 O827, a moved `sdd.decided-by` item `<key>#<number>` whose repository's entry is a URL. The finding's words, "the reference the source's entry holds", are narrowed to a URL the source's entry holds: a path in the source's entry is relative to the source, and the path branch already writes the path relative to the citing file. It stays approved.

On judge finding cyber-sdd#304 F14 round 24 note (a minor finding, on debac0cf), settled by the agent, with cyber-sdd#304 Q4 O9. An agent revised this, as a subagent: it said the entry goes under a key that follows the key rule (R446) and did not cite R498; it now says the key is the one R498 derives, so one rule names the key, and R498 joins its `sdd.from`. It stays approved.

## UC33

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this use case, as a subagent; the Trigger and the Success place the Council's words, and the Entry points and Inputs are induced from the other commands.

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645, for the Trigger and the Success.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". On cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Trigger and the Success, as a subagent: the format command drops duplicates keeping the first in list order, drops an ID a range covers and a range inside another, merges overlapping ranges (Q371 O674, Q365 O663) and an ID or range next to a range's end, gathers the items of one file into one braced group (Q372 O682), and its result is the same however often it runs (F238). UC33.4, on a bare ID after a dropped or merged item, is removed with no successor (Q372 O682).

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. On cyber-sdd#289 F249, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: of two items that name the same statement, cover the same IDs, or are written alike, the first is kept, and an ID a range covers is dropped wherever it sits, as `R3, G18, R1..R5` becomes `G18, R1..R5`, so the clauses no longer contradict each other (F249); a range covers its own spec file's IDs at the level of its ends (Q385 O706); a braced group's members count as items (F251); and the example names `/session`. The Success stays approved.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Success merges an ID next to a range only at an extension level of the same use case, so no range is formed whose ends differ (judge finding cyber-sdd#289 F264), and its gathering example is written through a key, `session#R42, G18, session#R43`. It stays approved.

On judge finding cyber-sdd#304 F18 (round 26), settled by the agent. An agent revised this, as a subagent: the Success names `sdd.decided-by` beside `sdd.from` and `sdd.serves`, as UC24.33 and R518 say all three lists follow one set of rules (cyber-sdd#289 Q432 O816); the Trigger already said "the reference lists". The Success adds that a `sdd.decided-by` list drops and gathers by source and label and merges no label into a range. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the Success bullet: a resolving hyphen range is rewritten as `..` before the drop and merge, and the record paragraph names each item rewritten; one that does not resolve is left as written.

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range of either form that does not resolve, as `R5..R3` or `R5-R3`, is left as written and never merged (UC24.21, UC33.3). On judge finding cyber-sdd#304 F53 (round 33), settled by the agent: the Success gathers the items of one file, a spec file or not, under qualifiers written alike, as UC24.17 writes them, so items through a URL entry's key (UC24.31) are gathered by form; evidence UC24.17, R472.

Judge finding cyber-sdd#304 F18 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: a range covers IDs of one file that opts in (R532), as R476 says, not of its own spec file only. Its state is unchanged.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC33.1

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: nothing to format.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: nothing to format also means no items to gather into one braced group and no range next to a range's end.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the case with nothing to do to include a list with no hyphen range.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): format with nothing to format is a success (R535); the Council did not settle it. Updated through the command: text; added sdd.from cyber-sdd#304 F73.

## UC33.2

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: a part that names no spec file or folder, as UC23.7.

## UC33.3

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: an item that does not resolve.

Council 2026-12-19, cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item that does not resolve is also dropped when a range of the list covers it, as R3 in `R1..R5, R3` after R3 was removed by hand, and it is never merged into a range (an agent's choice between R474 and R478).

## UC33.5

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: a file that cannot be read as statements, as UC23.9.

## UC33.6

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: another writer, as R364.

## UC33.7

Council 2026-12-19, cyber-sdd#289 Q354 O645. An agent placed this (induced), as a subagent, as a failure path of UC33: a failure partway, as R320.

## R474

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this, as a subagent, from UC33, to check G19 and G18: the format drops each duplicate, the same item as R374 says, and an ID a range covers; its example is written `..` (cyber-sdd#289 Q359).

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". On cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: of two duplicates the first in list order is kept; an ID a range covers is dropped whether or not it names a statement (an agent's choice, F238); a range inside another is dropped; and overlapping ranges of one spec file are merged (Q371 O674, Q365 O663, withdrawing the agent choice cyber-sdd#289 Q365 O662). It stays approved.

On cyber-sdd#289 F249, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. An agent revised this, as a subagent: of two IDs naming the same statement, two ranges covering the same IDs, or two other items written alike, the first is kept, and an ID a range covers is dropped wherever it sits, as `R3, G18, R1..R5` becomes `G18, R1..R5`, so the first clause no longer contradicts the others (F249); a range covers its own spec file's IDs at the level of its ends (R490). It stays approved.

On judge finding cyber-sdd#304 F18 (round 26), settled by the agent. An agent revised this, as a subagent: the criterion names `sdd.decided-by` beside `sdd.from` and `sdd.serves`, and cites R518; R476 already said "reference lists" and is unchanged. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, to add the rewrite of a resolving hyphen range as `R1..R5` before the drop and merge; one that does not resolve stays as written (UC33.3).

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range of either form that does not resolve is left as written, as R490 says.

Judge finding cyber-sdd#304 F18 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: a range covers IDs of one file that opts in (R532), as R476 says, not of its own spec file only. It stays approved.

## R475

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this, as a subagent, from UC33, to check G19 and G18: an adjacent ID is merged into its range, at either end. Overlapping ranges are not covered: the Council's words name an ID beside a range, not two ranges.

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". On cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a range next to a range merges as an ID does (Q365 O663), an ID merges only when it names a statement, an ID next to two ranges joins the earlier in the list, and the merged range takes the place of the first item merged (F238). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. An agent revised this, as a subagent: two items are next to each other only at the same level (R490, cyber-sdd#289 F252). It stays approved.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." On judge finding cyber-sdd#289 F264, An agent revised this, as a subagent: extension IDs merge with a range only when they share its use case, as `UC21.1..UC21.3, UC21.4`, never `UC21.1..UC21.3, UC22.4`, so the format command forms no range whose ends differ (R490). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range that does not resolve is never merged with an item next to it, as UC33.3 and R478 say.

Judge finding cyber-sdd#304 F18 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: a range covers IDs of one file that opts in (R532), as R476 says, not of its own spec file only. It stays approved.

## R476

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this (induced), as a subagent, from UC33 and UC33.4, to check G18 and G21: what the format keeps names what it named before (R470), with a record paragraph and the all-or-nothing change of R320.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". On cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, from (induced) to (approved), as it places that decision: the format command gathers the items of one spec file under qualifiers written alike into one braced group, a group of one written without braces (Q372 O682), and repeats until nothing changes, so formatting a formatted list changes nothing (F238). UC33.4, which it cited, is removed with no successor.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. On cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a group of one range keeps its braces, a group's members count as items (R491), and its example names `/session`. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the gathering example is written through the key `session`. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, so the rewrite counts with the drop, merge, and gather until nothing in a list can change, and the record paragraph names each item rewritten.

On judge finding cyber-sdd#304 F53 (round 33), settled by the agent. An agent revised this, as a subagent: the items gathered are those of one file, a spec file or not, under qualifiers written alike, as R472 writes them, so items through a URL entry's key (R514) are gathered by form. Evidence: UC24.17, R472.

## R477

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this (induced), as a subagent, from UC33.1, to check G18.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: nothing to format also means no range next to a range's end and no items to gather into one braced group.

Judge round 28 finding cyber-sdd#304 F35, settled by the agent. An agent revised this, as a subagent, from UC33.1, which already lists a range written with a hyphen among the cases the format command finds nothing to change: R477's list of such cases now names it (R474), so a list holding only `R1-R5`-style items is not reported as having nothing to format. Source: cyber-sdd#304 Q12 O32. The change went to the criterion's own list of cases, the more general rule being R474, which already rewrites the hyphen range.

Judge finding cyber-sdd#304 F18 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: a range covers IDs of one file that opts in (R532), as R476 says, not of its own spec file only. It stays induced.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): format with nothing to format is a success (R535); the Council did not settle it. Updated through the command: text; added sdd.from cyber-sdd#304 F73; added sdd.from R535.

## R478

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this (induced), as a subagent, from UC33.3, to check G18 and G19: the format judges no reference, and drops an unresolved item only as a duplicate written alike.

Council 2026-12-19, cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item that does not resolve is also dropped when a range of the list covers it (R474), and is never merged into a range (R475); of the two readings F238 named for `R1..R5, R3` with R3 removed by hand, R474's drop is chosen (an agent's choice).

## R479

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this (induced), as a subagent, from UC33.5, to check G18.

## UC20.12

Council 2026-12-19, cyber-sdd#289 F240, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC20: removing an ID that a range of the list covers would leave the range still covering it, so the command refuses and names the range, as cyber-sdd#289 Q270 O464 has a removal refuse for a range's end (UC21.3).

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a range that a range of the list covers in whole or in part, and that the list does not hold as written, as `R2..R3` from `R1..R5`, is refused as an ID is.

Judge round 32 (cyber-sdd#304 F49), agent-settled, following cyber-sdd#304 Q12 O32 and F47: a hyphen range the agent gives is read as its `..` form first, so removing `R1-R5` from a list holding `R1..R5` removes that range, and `R2-R3` is refused as `R2..R3` is. An agent revised this.

## UC24.18

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent placed this (approved), as a subagent, as an extension of UC24 that places the decision: a qualifier over a braced group qualifies each member, a qualifier covers the one ID or the group after it and nothing beyond, a bare ID is local wherever it sits, and a decision or issue item qualifies nothing. It replaces UC24.2. On cyber-sdd#289 F241, a range of another file is written in a group, as `session#{R1..R5}`, and `session#R1..R5` and `/#K1../#K11` are no form (an agent's choice), superseding cyber-sdd#289 Q370 O672.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. Council 2026-12-19, cyber-sdd#289 Q387: the Council confirmed as approved that the old `#<ID>` root form no longer resolves and that a qualified range is written only inside braces. An agent revised this, as a subagent: its examples name the design spec `/session`, and the qualifiers it accepts are UC24.12's keys from either record and UC24.20's unrooted form, UC24.19 being removed. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: a qualifier is a key or a path, and the examples are written through keys, as `session#{R42, R43}` and `parent#{R195, R286}`; the clause "a decision or issue item qualifies nothing" goes, since decision items move to `sdd.decided-by` (UC24.24). It stays approved.

An agent removed, as a subagent, UC24.1, UC24.20, UC24.8, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names them.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Judge round 27 finding cyber-sdd#304 F29, settled by the agent. An agent revised this, as a subagent, so a braced-group member is a statement ID or a list identifier (R532), or a range. A range covers IDs of one spec file only (R490), so a range over the list identifiers of a file that is not a spec, as `evidence#{E1..E5}`, does not resolve.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent, to agree with R481: a range over the list identifiers of a file that opts in is written in a group and resolves.

Council 2026-12-20, cyber-sdd#304 F2, the Council's words: "Inside the brace should be `Id | IdCollection` which `IdCollection` supports list (`E60, E61`, `E60,E61`) and range (`E60..E65`)." An agent revised this, as a subagent, to agree with R481: a comma between members is read with or without a following space, and a command writes the comma and a space.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC25.13

Council 2026-12-19, cyber-sdd#289 F240, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC25: a moved statement that ends a cited range, or lies inside one, would leave the range citing what is no longer there, so the command refuses and names the range, as cyber-sdd#289 Q270 O464 has a removal and a renumbering refuse for a range's end (UC21.3, UC22.2).

## R480

Council 2026-12-19, cyber-sdd#289 F243, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, to check G22 after reading `src/verdicts/hash.spec.md`: a verdict row's `Inputs` cell lists `<path>@<hash>` hash inputs, and the row goes stale when one changes (that spec's E6, E8, E9; /#R196), so the cell is outside the graph, never rewritten, and stale rather than invalid.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R196, no longer `/#R196`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R481

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent placed this (approved), as a subagent, from UC24.18. It replaces R338. On cyber-sdd#289 F237 and F241, a qualifier covers one ID or a braced group and nothing beyond, and a range of another file is written in a group (an agent's choice for the form of a qualified range), superseding cyber-sdd#289 Q370 O672.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. Council 2026-12-19, cyber-sdd#289 Q387: the Council confirmed as approved that the old `#<ID>` root form no longer resolves and that a qualified range is written only inside braces. An agent revised this, as a subagent: its examples name `/session`, and the qualifiers it accepts are R445's keys from either record and R489's unrooted form, R487 being removed. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent revised this, as a subagent: as UC24.18, a qualifier is a key or a path, the examples are written through keys, and the clause "a decision or issue item qualifies nothing" goes. It stays approved.

An agent removed, as a subagent, R337, R414, R489, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names them.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Judge round 27 finding cyber-sdd#304 F29, settled by the agent. An agent revised this, as a subagent, so a braced-group member is a statement ID or a list identifier (R532), or a range. A range covers IDs of one spec file only (R490), so a range over the list identifiers of a file that is not a spec, as `evidence#{E1..E5}`, does not resolve.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent: a range over the list identifiers of a file that opts in is written in a group and resolves (R490); the earlier ban on one over a file that is not a spec is gone.

Council 2026-12-20, cyber-sdd#304 F2, the Council's words: "Inside the brace should be `Id | IdCollection` which `IdCollection` supports list (`E60, E61`, `E60,E61`) and range (`E60..E65`)." An agent revised this, as a subagent: the comma between members of a group is read with or without a space after it, as `{E60, E61}` or `{E60,E61}`, and a command writes the comma followed by a space, the written form R482 and UC24.18 already show. A member stays an ID or a range, and a group is the list.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R482

Council 2026-12-19, cyber-sdd#289 F236, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.17 and cyber-sdd#289 Q372 O682: an added item joins the braced group of its file under its qualifier, or goes at the end of the list; an item a command rewrites keeps its place while it names an item of its group's file, and otherwise leaves the group; and where an item sits changes nothing it names (an agent's choice of where an added item goes).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a design spec is named by its folder path rooted with `/`, as the root design spec is named `/#<ID>`. On cyber-sdd#289 F261, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an added item goes into the first such group in list order (F261), a group left with one range keeps its braces (F251), and its example names `/session`.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: the group an item joins is the one under the key R472 gives, as `session#R42` becoming `session#{R42, R43}`, no longer a rooted folder path.

## R483

Council 2026-12-19, cyber-sdd#289 F242, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC21, UC22, and UC25: a realization key is the whole section, heading, edge lines, and their annotations (/#R285), so a removal drops it and a renumbering or a move rewrites each edge ID `R<old>-E<m>` to `R<new>-E<m>`, which agrees with `src/realization/select.spec.md` E12 and E14.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a moved section's annotation items are rewritten to name the same items from the destination, as R454 does for a statement, and an annotation item elsewhere that cites the moved statement names its new ID.

Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." On judge finding cyber-sdd#289 F267, An agent revised this, as a subagent: an edge's item a move rewrites through a key the destination's realization lacks gets an `imports:` entry in that realization.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the term "realization key" meant the heading and the Untraced line in G22 and R370 but the whole section here. This statement now says "realization section" for the whole section (heading, edge lines, annotations), and keeps "realization key" for the heading and the Untraced line. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q11 O30, the Council's words: "q11: o30. and don't wait for migration, update them now. Check for reference, but likely none." An agent revised this, as a subagent, to the dotted edge ID: each edge line is `R<n>.<m>` and a renumbering or a move rewrites `R<old>.<m>` to `R<new>.<m>`, matching the rename of 0e4d565a; the hyphen is no part of an ID. No reference to the old form remains in this folder; the quoted Council words of the Q5 O18 entry keep `R5-E2`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R484

Council 2026-12-19, cyber-sdd#289 F242, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.16, as R450 places it for a verdict row: a bare ID in a realization edge's annotation resolves against the design spec beside the realization.

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." An agent revised this, as a subagent: the realization declares the design spec beside it in its `implements:`, replacing the implicit "the design spec whose realization it is", and carries its own `imports:`, through which a `<key>#<ID>` in an edge's annotation resolves (judge finding cyber-sdd#289 F267); it traces UC24.25. Its state rises from induced to approved, as it now places the Council's decisions.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q430 O812, the Council's words: "q430: ok. does `realization.md` covers child spec? In that case need more than `spec: ./spec.md`." An agent revised this, as a subagent: a realization covers only the design spec beside it, and a nested design spec has its own (parent#R190). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q1 O3 and Q2 O4, the Council's words: "o3 o4 are fine." Read as O3: no key name is fixed for a realization's `implements:` entry either; its key is derived as every other key is (R498), from the name of the design spec's folder, so spec-integrity's realization declares `spec-integrity: ./spec.md` and is free to import the root design spec under the root's derived key, `spec`, the clash the old example `spec: ./spec.md` made with that key. Read as O4, the root design spec's key stays `spec`. An agent revised this, as a subagent: the example is the key R498 derives, shown for spec-integrity's realization. Two derived keys that come out the same stay with R498's uniqueness and determinism, and no tiebreak is stated. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. On judge finding cyber-sdd#304 F8 (round 23, on 3370d302), settled by the agent.. An agent revised this, as a subagent: the realization's `implements:` key is the one R498 gives when the entry is written, no longer "derived" as if it always held; a move or rename keeps it (R440, R461), a re-key changes it (R465), and any key that follows the key rule is valid when read (R446). The statement cites R498 and no longer restates how the key is derived. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R485

Council 2026-12-19, cyber-sdd#289 F240, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC25.13.

## R486

Council 2026-12-19, cyber-sdd#289 F240, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC20.12.

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a range the list covers in whole or in part and does not hold as written, as `R2..R3` from `R1..R5`, is refused as an ID is.

Judge round 32 (cyber-sdd#304 F49), agent-settled, following cyber-sdd#304 Q12 O32: a hyphen range the agent gives is read as its `..` form first (R490), so `R2-R3` is refused as `R2..R3` is, and `R1-R5` is that range and is not refused. An agent revised this.

## UC20.13

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC20: an added reference that covers a statement in common with an item, without naming the same statement or the same range as written, would make a duplicate (UC23.10), so the command refuses and names the item, the smaller change than rewriting the list (an agent's choice for an added ID a range covers, cyber-sdd#289 Q393).

Judge round 31 finding cyber-sdd#304 F47, settled by the agent. An agent revised this, as a subagent: R312, R348, and R472 read a hyphen range the agent gives as its `..` form first, compare it by the IDs it covers, and write it as `..` (cyber-sdd#304 Q12 O32, F38), and this use case said "the same range as written" without the hyphen reading; it now carries it, and points to UC20.6 so `R1-R5` against `R1..R5` reads as already carried, not refused.

## UC20.14

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC20: an ambiguous or keyed name on the command line.

## UC21.16

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC21: an ambiguous or keyed name on the command line, for the statement or its successor.

## UC22.10

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC22: an ambiguous or keyed name on the command line.

## UC25.14

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC25: an ambiguous or keyed name on the command line, or a destination named in no form R493 gives.

## UC24.21

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. On cyber-sdd#289 F249, cyber-sdd#289 F252, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (approved), as a subagent, as an extension of UC24 that places the decision, with F249's rule that a range covers only IDs of its own spec file, which R437 and R481 already imply.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Read as O734, on judge finding cyber-sdd#289 F264: a range whose ends differ in level, in prefix, or at an extension level in their use case does not resolve. An agent revised this, as a subagent: it says so, with an example of each, and that the format command never forms one. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, to accept a hyphen range on read: `R1-R5` with both ends list identifiers of one prefix reads as `R1..R5`; a hyphen between different prefixes is no range; the format command rewrites it as `..` (UC33). The rule sits with the definition of a range.

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range whose first ID is above its last, as `R5..R3` or `R5-R3`, does not resolve: the check reports it, and the format command leaves it as written, the same as the other malformed ranges.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent, to agree with R490: a range covers IDs of one file that opts in, a spec file or not, and works over list identifiers as over statement IDs.

Judge finding cyber-sdd#304 F14, F15 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, to drop the repeated clause and cite R490 for a range over list identifiers, which holds F15's rules. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q22 O39, the Council's words: "q22: yes", to keeping the range gap rule. An agent revised this, as a subagent: UC24.21 states what R490 states, citing the Council's answer (judge finding cyber-sdd#304 F20).

Judge finding cyber-sdd#304 F46, settled by the agent. An agent revised this, as a subagent: "never used or removed" reads "never used, or removed", so the two cannot be read as one condition.

## UC27.9

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (approved), as a subagent, as a path of UC27 that places the decision, on judge finding cyber-sdd#289 F254: the first removal of a file an entry names marks it and names each entry and citer.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the records removed with the spec file (its changes, realization, and verdict files, whose `implements:` names it) do not count as another file naming it, so removing a design spec is not marked for its own realization alone. The change keeps the outcome the Council approved for every other file.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is; and, at the level of the spec's model, what holds the removal back is any item that cites through such an entry's key, `<key>#<ID>`, `<key>#{...}`, the key alone, or a `sdd.decided-by` item (UC32.2), not only a `<key>#<ID>` reference.

Judge finding cyber-sdd#304 F16 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, so the removal mark of a spec file holds a short reason the agent gives, as a statement's mark does (R406). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent: a spec file's removal mark takes its reason as a statement's does (UC21.12), settling judge finding cyber-sdd#304 F22. It stays approved.

Judge finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: `cyber-sdd#304 F16` and `cyber-sdd#304 Q23 O41` are in its `sdd.from`, where the Q23 source was missing.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the marking now writes `metadata.sdd.removing: <reason>` in the spec file's front matter, with the reason rules stated. It stays approved.

Judge findings F100 and F101, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: a spec file with no front matter is given front matter carrying `metadata.ail: "1.0"` and the mark in place of its comment-line opt-in (R532); the reason is one line, written as a quoted YAML string, a line break is refused, and the statement mark's rules hold so one reason reads the same on a statement and a file. It stays approved.

## UC27.10

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent placed this (approved), as a subagent, as a path of UC27 that places the decision: the second removal completes and drops each entry no `<key>#<ID>` uses, and is refused while one does. It succeeds UC27.8, removed.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `<key>#<ID>` reference in the records removed with the file does not hold the removal back.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is; and, at the level of the spec's model, what holds the removal back is any item that cites through such an entry's key, `<key>#<ID>`, `<key>#{...}`, the key alone, or a `sdd.decided-by` item (UC32.2), not only a `<key>#<ID>` reference.

Judge finding cyber-sdd#304 F40, settled by the agent. An agent revised this, as a subagent: a stray inline source token, `cyber-sdd#304 Q23 O41`, written into the prose by a misplaced annotation edit, is deleted; the statement is otherwise as it was.

## UC27.11

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (induced), as a subagent, as a path of UC27: the check's warning, the refusal of a new reference or entry, and the withdrawn mark follow a marked statement's (UC23.16, UC18.9, UC20.9, UC21.14), an agent's choice (cyber-sdd#289 Q395).

On judge finding cyber-sdd#289 F270, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a design spec marked to be removed is not recorded ready, as R411 says for one that holds a marked statement.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the check reads the mark from the file's `metadata.sdd.removing`. It stays induced.

Judge findings F103, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: the check reads `metadata.sdd.removing` as the only front-matter key besides `metadata.ail`. It stays induced.

## UC32.8

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent placed this (induced), as a subagent, as a path of UC32: with a key unique across both records, an entry in use could not otherwise pass from `imports:` to `implements:`, an agent's choice (cyber-sdd#289 Q394).

Council 2026-12-20, cyber-sdd#289 Q422 O792, the Council's words: "ok with q411 to q423." The Council names the move in UC32's Trigger, which confirms the agent choice cyber-sdd#289 Q394 O728; the statement is set approved, its text unchanged.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "f286: why move is refused?" and "q432: o816." Read as: the refusal of a move of a URL entry into `implements:` had no reason, and goes with the refusal of a URL in `implements:`. An agent revised this, as a subagent: the entry moves with its reference, whatever form, a URL among them, and a child's entry for its parent is not moved to `implements:` (UC24.29). It stays approved.

## R490

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. On cyber-sdd#289 F249, cyber-sdd#289 F252, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (approved), as a subagent, from UC24.21, to check G21 and G19.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Read as O734, on judge finding cyber-sdd#289 F264. An agent revised this, as a subagent: a range whose ends differ in prefix, in level, or at an extension level in their use case does not resolve, the check reports it, and the format command never forms one. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, to accept a hyphen range on read, as UC24.21 states; the format command's rewrite is R474's.

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range whose first ID is above its last, as `R5..R3` or `R5-R3`, does not resolve: the check reports it, and the format command leaves it as written, the same as the other malformed ranges. UC33's Success and R474 say it is left as written and R475 that it is never merged, so the four agree.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent: a range covers IDs of one file that opts in, a spec file or not, so a range over list identifiers, as `evidence#{E1..E5}`, resolves by the same rules as one over statement IDs; the clause that a range over the list identifiers of a file that is not a spec does not resolve is gone, with R481 and UC24.21. It stays approved.

Judge finding cyber-sdd#304 F14, F15 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, (F14) to state once that a range over list identifiers covers the labels of a file that opts in, each label read as R533 says; (F15) to say that digits compare as written (`E1..E5` covers nothing of `E01..E05`), that the level counts dots in a dotted label (`D2.1..D2.3`), and, by the agent's choice since R490 was silent for statement IDs too, that a range covers the declared labels of that prefix and level between its ends, an undeclared number between them is covered by nothing and is no failure, and an undeclared end does not resolve. It stays approved.

Judge finding cyber-sdd#304 F17, settled by the agent on cyber-sdd#304 Q16 P1 ("every AIL file declares its items through the one label reader, and ranges work in any AIL file"). An agent revised this, as a subagent, so the gap rule is stated once for every range, statement IDs included: a range covers the declared IDs of that prefix and level between its ends, an undeclared number between them is covered by nothing and is no failure, and an undeclared end does not resolve. It supersedes the list-identifier-only wording of cyber-sdd#304 F15. UC21.8, R318, and R331 already agree; no other statement changed. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q22 O39, the Council's words: "q22: yes", to keeping the range gap rule. The rule, an undeclared number between declared ends covered by nothing and no failure, an undeclared end failing, digits compared as written, is now Council-approved, which settles judge finding cyber-sdd#304 F20. An agent revised this, as a subagent: the source is cited. It stays approved.

Judge finding cyber-sdd#304 F46, settled by the agent. An agent revised this, as a subagent: "never used or removed" reads "never used, or removed", so the two cannot be read as one condition.

## R491

On cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.18, UC23.10, UC33, and UC20.2, to check G19 and G21: `/session#{R42, R42}` is a duplicate, and formatting `/session#{R1..R5}, /session#R3` ends at `/session#{R1..R5}`, a group of one range keeping its braces since a qualified range is written only in braces (R481).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples are written through the key `session`, no longer `/session`.

## R492

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC20.13, to check G18 and G19 (an agent's choice for an added ID a range covers, cyber-sdd#289 Q393).

## R493

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC20.14, UC21.16, UC22.10, and UC25.14, to check G18 and G21: on the command line no citing file declares a key, and an ambiguous bare ID is refused as R308 refuses it for a read.

Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. Read as O737, on judge finding cyber-sdd#289 F265. An agent revised this, as a subagent: a statement is named on the command line by a shell path to its spec file with `#` and its ID, or by a bare ID, and a destination by its shell path, in place of `/session#R42`, `/#R282`, `/session`, and `/`, which no longer resolve; the command accepts the absolute path the shell hands it; a bare key means nothing there. The read command is named too, as UC19's Inputs now say. Its state rises from induced to approved, as it now places the Council's decision.

## R494

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (approved), as a subagent, from UC27.9, to check G18 and G22.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the records removed with the file do not count as another file naming it.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is; and, at the level of the spec's model, what holds the removal back is any item that cites through such an entry's key (R466), not only a `<key>#<ID>` reference.

Judge finding cyber-sdd#304 F16 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, so the removal mark of a spec file holds a short reason the agent gives, as a statement's mark does (R406). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q23 O41, the Council's words: "q23: ok". The `sdd.removing` reason is free text, the command refuses an empty one, no check reads it as a reference (an ID inside it is no citer and a renumber does not rewrite it), and it holds no `;` and no `-->`; the example names no successor, `sdd.removing: no longer needed`. An agent revised this, as a subagent: a spec file's removal mark takes its reason as R406 says, settling judge finding cyber-sdd#304 F22. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the marking now writes `metadata.sdd.removing: <reason>` in the spec file's front matter, with the reason rules stated. It stays approved.

Judge findings F100, F101 and F102, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: the same two additions as UC27.9, and a sentence that `metadata.sdd.removing` is this spec's named form of the key, as `metadata.ail` is project-spec#R291's (R291 is the parent's and was not edited). It stays approved.

## R495

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent placed this (approved), as a subagent, from UC27.10, to check G18 and G22. It succeeds R488, removed.

On judge finding cyber-sdd#289 F274, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `<key>#<ID>` reference in the records removed with the file does not hold the removal back.

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is; and, at the level of the spec's model, what holds the removal back is any item that cites through such an entry's key (R466), not only a `<key>#<ID>` reference.

## R496

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (induced), as a subagent, from UC27.11, to check G18, G19, and G22; an agent's choice (cyber-sdd#289 Q395).

On judge finding cyber-sdd#289 F270, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a design spec marked to be removed is not recorded ready, as R411 says for one that holds a marked statement.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the check reads the mark from the file's `metadata.sdd.removing`. It stays induced.

Judge findings F103, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: the check reads `metadata.sdd.removing` as the only front-matter key besides `metadata.ail`. It stays induced.

## R497

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the functional spec's `implements` is), you typically don't have a reverse link". An agent placed this (induced), as a subagent, from UC32.8, to check G18 and G21; an agent's choice (cyber-sdd#289 Q394).

Council 2026-12-20, cyber-sdd#289 Q422 O792, the Council's words: "ok with q411 to q423." The Council names the move in UC32's Trigger, which confirms the agent choice cyber-sdd#289 Q394 O728; the statement is set approved, its text unchanged.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "f286: why move is refused?" and "q432: o816." Read as: the refusal of a move of a URL entry into `implements:` had no reason. An agent revised this, as a subagent: the entry moves with its reference, whatever form, a URL among them, and a child's entry for its parent is not moved to `implements:` (R509). It stays approved.
## UC18.10

An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." A command refuses a new reference to a statement of a file marked to be removed (UC27.11); creating a statement in such a file is refused the same way, so nothing new lands in a file on its way out.

## UC23.18

An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F269, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." A command refuses an entry whose path names no spec file (UC32.5, from the agent choice cyber-sdd#289 Q391 O722); the check reports one written by hand, so the rule holds for an entry that bypassed the command.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803: an `imports:` entry may name a spec file of another project as the URL of that file, and a relative path that leaves the project is refused. An agent revised this, as a subagent: a relative path that leaves the project is named as a path that is no spec file of the project, and an `imports:` entry written as such a URL is not reported for it, being checked as UC24.31 says.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. On judge finding cyber-sdd#289 F289, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: one rule for the three records, each entry written by hand that a command refuses to add being reported, a path that leaves the project among them (UC24.32); a URL entry is checked as UC24.31 says.

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." An agent revised this, as a subagent: a path that names a file that is not a spec file is refused for `implements:` only, and an `imports:` or `sources:` entry may name any file. Resting on cyber-sdd#289 Q429 O811 and Q437 O833, both now the Council's, it is set approved.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: an entry written by hand with no key stays reported, but is no longer one a command refuses to add: a command gives such an entry a key (R498). It stays approved.

On judge finding cyber-sdd#304 F24 (round 26), settled by the agent. An agent revised this, as a subagent: it adds R469's absolute-path case: an absolute path is no form a reference takes (UC24.23, R500). It stays approved.

## UC24.22

Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Read as O753: a path with a `/` or a `.` and no leading `./`, `../`, or `~/` resolves from the skill root inside a skill, the nearest folder holding a `SKILL.md` found by walking up from the citing file, as the Agent Skills specification says ("use relative paths from the skill root", https://agentskills.io/specification, File references), and from the citing file's folder outside a skill. Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent placed this (approved), as a subagent, as a path of UC24.

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423." Read as O780, on judge finding cyber-sdd#289 F272: a URL or a commit ID is no path. On judge finding cyber-sdd#289 F273, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." an item beginning `/` is excluded here, as UC24.23 already reads it as no form. On judge finding cyber-sdd#289 F281, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." the walk up to a skill root stops at the project's folder (R385). An agent revised this, as a subagent; the fixes for F273 and F281 change no outcome the Council approved, since UC24.23 already refuses an item beginning `/` and the project is already the scope of every reference.

On judge finding cyber-sdd#289 F300 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item that takes a form UC24.10 reads before a path, a URL, a commit ID, or a statement ID, a range, or a wildcard, is no path, so `UC24.24` is not read as a path for its `.`.

On judge finding cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, settled by the agent. An agent revised this, as a subagent: the forms read before a path are those of the read order UC24.37 now holds, cited in place of UC24.10. It stays approved.

## UC24.23

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. Read as O744: no reference names a root or an absolute path, and a path may begin `~/`, read from the home folder. An agent placed this (approved), as a subagent, as a path of UC24; the absolute paths the shell hands the command line are R493's.

## UC24.24

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read as O757 with the field name of Q407, O760, O762, and O765: decisions move out of `sdd.from` and `sdd.serves` into a field of their own, `sdd.decided-by`; an item is a source, `<key>#<number>` with its key declared in a `sources:` record from key to repository URL, or `Council <YYYY-MM-DD>`, optionally followed by one label, unbraced, or a braced group of labels; every label needs a source; the check validates an item by its shape and its source key. It supersedes, for `sdd.from`, cyber-sdd#289 Q297 O523's bare `Q` and `O` labels checked by form, cyber-sdd#289 Q337's "a number after `#` is an issue", and the issue form of UC24.7 and R401, removed. A cold reader's suggestion that a key be unique across all three records, so a key names one kind of thing, is UC24.26. An agent placed this (approved), as a subagent, as a path of UC24.

Council 2026-12-20, cyber-sdd#289 Q423 O794, the Council's words: "ok with q411 to q423." Read as O794, on judge finding cyber-sdd#289 F282: `sdd.decided-by` gains a file source, written `<path> D8`, as a decision of a research dossier's `conclusion.md`. An agent revised this, as a subagent: a source may be a path to a file, read as any reference path, and an item is valid by its source, a declared key or a path that names a file.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." An agent revised this, as a subagent, under the agent choice cyber-sdd#289 Q433 (O821), as the Council's words directed it to try: a decision recorded in a file is cited as a reference to the file's item, `research#D8` through a `sources:` key or a path followed by `#`, resolved as a reference is, and checked by form through a URL entry; the file source `<path> D8` of cyber-sdd#289 Q423 O794 goes; a `<key>#<number>` source through a key whose entry is not a URL does not resolve. Its example, which left the project, is now `research#D8` (cyber-sdd#289 Q429 O811). It stays approved, as the Council's words directed the change.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q433 O821 to its sources. Its text is unchanged and it stays approved.

Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent revised this, as a subagent: an issue's or pull request's URL may stand in place of `<key>#<number>`, and a decision recorded in a file may be cited as the file's URL followed by `#` and the item's ID, each checked by its form.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the decision recorded in a file named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (UC24.38), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "the E or D are not fixed" and "The key is they are not necessarily fixed". An agent revised this, as a subagent, so a decision label is any list identifier (R532), `Q`, `O`, `J`, `P`, `F`, and `D` being examples, checked by its shape alone.

## UC24.25

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." Read as O747 and O741: a realization declares the design spec beside it in its `implements:`, its bare IDs name that design spec's items, and it carries its own `imports:`, through which a `<key>#<ID>` in an edge's annotation resolves (judge finding cyber-sdd#289 F267). An agent placed this (approved), as a subagent, as a path of UC24.

Council 2026-12-20, cyber-sdd#289 Q430 O812, the Council's words: "q430: ok. does `realization.md` covers child spec? In that case need more than `spec: ./spec.md`." An agent revised this, as a subagent: a realization covers only the design spec beside it, and a nested design spec has its own (parent#R190). It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root design spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q1 O3 and Q2 O4, the Council's words: "o3 o4 are fine." Read as O3: no key name is fixed for a realization's `implements:` entry either; its key is derived as every other key is (R498), from the name of the design spec's folder, so spec-integrity's realization declares `spec-integrity: ./spec.md` and is free to import the root design spec under the root's derived key, `spec`, the clash the old example `spec: ./spec.md` made with that key. Read as O4, the root design spec's key stays `spec`. An agent revised this, as a subagent: the example is the key R498 derives, shown for spec-integrity's realization and for the root's. Two derived keys that come out the same stay with R498's uniqueness and determinism, and no tiebreak is stated. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. On judge finding cyber-sdd#304 F8 (round 23, on 3370d302), settled by the agent.. An agent revised this, as a subagent: as R484 is: the key is the one R498 gives when the entry is written; a move or rename keeps it (UC30.10), a re-key changes it (UC32), and any key that follows the key rule is valid when read (UC24.13). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root's realization declares its design spec under `project-spec`.

## UC24.26

An agent placed this (induced), as a subagent, as a path of UC24, from UC24.13 and UC24.24, extending cyber-sdd#289 Q399 O738 and Q406 O755 to the `sources:` record, as a cold reader suggested, so that the text before a `#` names one kind of thing in a file. It is an agent choice, the fewest-changes fit, put to the Council as cyber-sdd#289 Q412 (O769 unique across all three records, chosen; O770 the `sources:` keys apart from the other two).

Council 2026-12-20, cyber-sdd#289 Q412 O769, the Council's words: "ok with q411 to q423." The agent choice O769, a key unique across `implements:`, `imports:`, and `sources:`, is confirmed; the statement is set approved, its text unchanged.

## UC24.27

An agent placed this (induced), as a subagent, as a path of UC24, from UC24.17 and UC24.25 (cyber-sdd#289 Q402 O747): since a realization's bare IDs name the design spec its `implements:` declares, its key is the bare criterion ID. It is an agent choice, the fewest-changes fit, put to the Council as cyber-sdd#289 Q413 (O771 the bare `R<n>`, chosen; O772 `<key>#R<n>` through the realization's `implements:` key, as `spec#R5`; O773 keep `<feature>#R<n>` as a form of its own outside the reference syntax).

Council 2026-12-20, cyber-sdd#289 Q413 O771, the Council's words: "ok with q411 to q423." The agent choice O771, the bare `R<n>` as a realization key, is confirmed; the statement is set approved, its text unchanged.

## UC25.15

An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." A move whose destination is marked to be removed would land a statement, and the references rewritten to it, in a file on its way out; it is refused as a new reference to a marked file is (UC27.11).

## UC32.9

Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. Read as O738, on judge finding cyber-sdd#289 F266. An agent placed this (approved), as a subagent, as a path of UC32.

Agent-settled (induced), cyber-sdd#304 F68 (unit 7f F2): `sources:` counts too, as R504 now says. Revised from approved, which the Council may restore. Updated through the command: state approved to induced; text; added sdd.from cyber-sdd#304 F68.

Agent-settled (induced), cyber-sdd#304 F77 (cold judge on commit 063dfa19): the Council's approved text wins. UC24.13 and R507, both approved, count only `implements:` and `imports:` for a second entry for one file; the widening to `sources:` (cyber-sdd#304 F68) is reverted, and the text and the state (approved) are those of commit 063dfa19^. The code is being brought to match this text. Updated through the command: state induced to approved; text; added sdd.from cyber-sdd#304 F77; removed sdd.from cyber-sdd#304 F68.

## R498

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent placed this (induced), as a subagent, from UC24.17 and R473, to check G21 and G18: the Council left how a command names a new key open. It is an agent choice, the fewest-changes fit, put to the Council as cyber-sdd#289 Q411 (O766 derived from the file or folder name, made unique with a number, chosen; O767 the caller names the key, and a command that needs one it was not given refuses; O768 derived from the file's whole path).

Council 2026-12-20, cyber-sdd#289 Q411, the Council's words: "ok with q411 to q423." Read as the Council's answer on judge finding cyber-sdd#289 F283: the spec states only the property of a key a command derives, deterministic, derived from the file or folder name, unique within the file, and obeying the key rule, and leaves the exact transform to the build. An agent revised this, as a subagent, and set it approved: the lowercase, `-`, cut, and `-2`, `-3` transform goes to the build.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a key derived for a `sources:` entry is derived from the repository's name, as R473 now adds such entries. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q439 O835, the Council's words: "ok", to the recommendation O835 over the agent choice O834, which cites R498 with R473 for the entry a command adds. Stale content an agent fixed, as a subagent: R498 named only an added `imports:` entry, while R473 also adds a `sources:` entry for a `sdd.decided-by` item (cyber-sdd#289 Q432 O816, Q436 O827); it now reads "an `imports:` or `sources:` entry".

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. An agent revised this, as a subagent: the file whose name the key is derived from may be one a URL names.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent revised this, as a subagent: a design spec's key is derived from the name of its folder, so a child at any depth gets its parent's key with no special name and no extra rule for a grandparent.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: R498 covers the key a command gives an entry in any of the three records, `implements:` included, whenever the agent gives none, and no longer only an `imports:` or `sources:` entry a reference adds. A key the agent gives is written as given when it follows the key rule (R446) and is unique (R503); a key stays through a move or rename (R440, R461), and only a re-key changes it (R465). This changes no rule about what an entry may name: `implements:` still names a spec file or a URL (R469, R514). It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." It reverses cyber-sdd#304 Q2 O4 (the root key stays `spec`) and answers cyber-sdd#304 F1: the root design spec's key is `project-spec` in every citing file, the import key and the name in an Ask, a verdict row, and the gate once the built-in `parent` key retires, and it is not derived from the root's folder name, `.agents/spec/`; every other design spec's key is derived from its folder name as before. An agent revised this, as a subagent. It stays approved.

Judge finding cyber-sdd#304 F42, settled by the agent. An agent revised this, as a subagent: the intro line that cites the root through `project-spec` says it is the key a command gives the root design spec in every file, since a key the agent gives stays valid (R498, UC24.12).

## R499

Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Read as O753, with the Agent Skills specification's "use relative paths from the skill root" (https://agentskills.io/specification, File references). An agent placed this (approved), as a subagent, from UC24.22, to check G21 and G19.

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423." On judge findings cyber-sdd#289 F272, F273, and F281, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC24.22: a URL or a commit ID is no path (R510), an item beginning `/` is excluded (R500), and the walk up to a skill root stops at the project's folder.

On judge findings cyber-sdd#289 F300, cyber-sdd#289 F302 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a statement ID, a range, or a wildcard is read before the rule of a path, so its `.` makes it no path.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the forms read before a path (URL, commit ID, statement ID, range, wildcard) are no longer restated: R499 cites R531, the one read order. The `/` or `.` test of a path is unchanged. It stays approved.

## R500

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. An agent placed this (approved), as a subagent, from UC24.23, to check G21 and G19. It takes the place of the `/#<ID>` form of R414 and the rooted folder path of R337, both removed.

## R501

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read as O757 with Q407, O760, O762, and O765. An agent placed this (approved), as a subagent, from UC24.24, to check G21 and G19. It takes the place of the issue form of R401, removed.

Council 2026-12-20, cyber-sdd#289 Q423 O794, the Council's words: "ok with q411 to q423." Read as O794, on judge finding cyber-sdd#289 F282. An agent revised this, as a subagent: a source may be a path to a file, read as R435, R499, and R500 read a path, and an item is valid by its source, a declared key or a path that names a file.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." An agent revised this, as a subagent, under the agent choice cyber-sdd#289 Q433 (O821), as UC24.24: a decision recorded in a file is cited as a reference to the file's item, `research#D8` or a path followed by `#`, in place of `<path> D8`; a `<key>#<number>` source through a key whose entry is not a URL does not resolve. Its example, which left the project, is now `research#D8` (cyber-sdd#289 Q429 O811). It stays approved, as the Council's words directed the change.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q433 O821 to its sources. Its text is unchanged and it stays approved.

Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent revised this, as a subagent, as UC24.24 is: an issue's or pull request's URL in place of `<key>#<number>`, and a file's URL followed by `#` and a decision's ID, each checked by its form (R510).

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent revised this, as a subagent: the decision recorded in a file named by a list identifier is no longer "the item of that ID", which the spec left undefined; it cites the list identifier (R532), which a file that opts in declares. The rest of the statement is unchanged. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "the E or D are not fixed" and "The key is they are not necessarily fixed". An agent revised this, as a subagent, so a decision label is any list identifier (R532), `Q`, `O`, `J`, `P`, `F`, and `D` being examples, checked by its shape alone.

## R502

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read as O757: `sdd.from` and `sdd.serves` hold only references that resolve, and decision items move out of them. It supersedes the decision items in `sdd.from` that cyber-sdd#289 Q297 O523 and Q337 allowed by form. An agent placed this (approved), as a subagent, from UC24.24, to check G21 and G19.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." An agent revised this, as a subagent: each reference list takes the items of its purpose, a decision item being misplaced in `sdd.from` or `sdd.serves`, and the three lists are held otherwise to the same rules (R518); it no longer sets the decision items apart from references. It stays approved.

## R503

An agent placed this (induced), as a subagent, from UC24.26, to check G21 and G19. It is the agent choice cyber-sdd#289 Q412 (O769, chosen; O770 the `sources:` keys apart).

Council 2026-12-20, cyber-sdd#289 Q412 O769, the Council's words: "ok with q411 to q423." The agent choice O769 is confirmed; the statement is set approved, its text unchanged.

## R504

Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. Read as O738, on judge finding cyber-sdd#289 F266. An agent placed this (approved), as a subagent, from UC24.13 and UC32.9, to check G21, G19, and G18.

Agent-settled (induced), cyber-sdd#304 F68 (unit 7f F2): the check and the commands count `sources:` too; the text named two records. Revised from approved, which the Council may restore. Updated through the command: state approved to induced; text; added sdd.from cyber-sdd#304 F68.

Agent-settled (induced), cyber-sdd#304 F77 (cold judge on commit 063dfa19): the Council's approved text wins. UC24.13 and R507, both approved, count only `implements:` and `imports:` for a second entry for one file; the widening to `sources:` (cyber-sdd#304 F68) is reverted, and the text and the state (approved) are those of commit 063dfa19^. The code is being brought to match this text. Updated through the command: state induced to approved; text; added sdd.from cyber-sdd#304 F77; removed sdd.from cyber-sdd#304 F68.

## R505

An agent placed this (induced), as a subagent, from UC24.27 and R484 (cyber-sdd#289 Q402 O747), to check G21 and G22. It is the agent choice cyber-sdd#289 Q413 (O771 the bare `R<n>`, chosen; O772 `spec#R<n>`; O773 keep `<feature>#R<n>`).

Council 2026-12-20, cyber-sdd#289 Q413 O771, the Council's words: "ok with q411 to q423." The agent choice O771 is confirmed; the statement is set approved, its text unchanged.

## R506

An agent placed this (induced), as a subagent, from UC18.10 and UC25.15, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." to check G18 and G20.

## R507

An agent placed this (induced), as a subagent, from UC23.18, on judge finding cyber-sdd#289 F269, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." to check G19 and G21. It follows the agent choice cyber-sdd#289 Q391 O722.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised this (induced), as a subagent: a relative path that leaves the project is reported as a path that is no spec file of the project, and an `imports:` entry written as the URL of another project's spec file is checked as R514 says.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. On judge finding cyber-sdd#289 F289, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, into the one rule: the check reports each record written as a list and each entry written by hand that a command refuses to add, over the three records, a path that leaves the project among them (R517).

Council 2026-12-20, cyber-sdd#289 Q437 O833, superseding the agent choice O829, the Council's words: "q437: `imports` can be any file. I lean o829 unless there is a reason to restrict with special rulings." and, on the option O833 then put to it, "q427: 833." (read as Q437, whose option O833 is). Read as O833: `implements:` names a spec file, since only a spec holds statements to carry out and SDD knows what the record means (as cyber-sdd#289 Q426 O804 has it), while `imports:` and `sources:` may name any file; an item through an `imports:` key whose entry names a file that is not a spec is read as a path to such a file is (UC24.10, R435), the file's existence checked as any entry's is. Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." An agent revised this, as a subagent: a reference not valid for its record includes, for `implements:`, a path to a file that is not a spec file. Resting on cyber-sdd#289 Q429 O811 and Q437 O833, both now the Council's, it is set approved.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: as UC23.18: an entry with no key written by hand stays reported, and is no longer listed among what a command refuses (R467, R498). It stays approved.

## R508

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." An agent placed this (induced), as a subagent, from UC24.24 and R501, to check G19 and G21. The Council's words fix the field's syntax now and leave open in which increment the check covers it; as a criterion of this spec, it puts the shape check in the first increment (N17). It is an agent choice, the fewest-changes fit, put to the Council as cyber-sdd#289 Q415 (O776 the first increment checks it, chosen; O777 a later increment, the syntax only fixed now).

Council 2026-12-20, cyber-sdd#289 Q415 O776, the Council's words: "ok with q411 to q423." The agent choice O776, the shape check in the first increment, is confirmed; the statement is set approved. Council 2026-12-20, cyber-sdd#289 Q423 O794, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: a source path that names no file is reported too.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." An agent revised this, as a subagent, under the agent choice cyber-sdd#289 Q433 (O821): an item that is a reference to a file's item and does not resolve is reported, in place of a source path that names no file. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q433 O821 to its sources. Its text is unchanged and it stays approved.

## UC18.11

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790, on judge finding cyber-sdd#289 F278: create and update may add `sdd.decided-by` items, refusing invalid ones. An agent placed this (approved), as a subagent, as a path of UC18.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." An agent revised this, as a subagent, under the agent choice cyber-sdd#289 Q433 (O821): a `sdd.decided-by` item that is a reference to a file's item and does not resolve is not valid, in place of a source path that names no file. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q433 O821 to its sources. Its text is unchanged and it stays approved.

## UC20.15

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790, on judge finding cyber-sdd#289 F278. An agent placed this (approved), as a subagent, as a path of UC20.

## UC24.28

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423." Read as O780, on judge finding cyber-sdd#289 F272: a URL and a commit ID stay items of `sdd.from` (the question cyber-sdd#289 Q416), recognized by their form before the path rule, since a URL holds a `/`, a `.`, and often a `#`, and the path rule would read it as a path from the skill root. An agent placed this (approved), as a subagent, as a path of UC24; a commit ID is named as the hexadecimal name git gives a commit, and its exact form is the build's.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. Read as O836: the verifying command (UC34) also verifies a URL written inline in `sdd.from` or any other reference list, not only a record entry, a URL of the citing file's own repository read locally and a `#<ID>` fragment checked as a cited ID. An agent revised this, as a subagent: the check fetches nothing, and the verifying command checks a URL item against the file it names (UC34.7).

Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent revised this, as a subagent: a URL is recognized in any reference list, `sdd.from`, `sdd.serves`, or `sdd.decided-by`, as in a record entry; a commit ID stays a `sdd.from` item, and is read as a commit only when the item is no key the citing file declares (UC24.34, the agent choice cyber-sdd#289 Q452 O866).

Council 2026-12-20, cyber-sdd#289 Q452 O866, the Council's words: "ok", to the recommendation. An agent revised this, as a subagent: only a key the citing file's `implements:` or `imports:` declares outranks the commit form, and the order is UC24.10's.

On judge finding cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, settled by the agent. An agent revised this, as a subagent: it cites UC24.37 for the read order, in place of UC24.10. On judge finding cyber-sdd#304 F7, settled by the agent: it names a commit ID by R510's form, 7 to 40 lowercase hexadecimal digits holding at least one letter, in place of "the hexadecimal name git gives a commit", which took an abbreviation of digits only as valid where R510 and R528 refuse it; as the record of cyber-sdd#289 F287 has it, the author of such an abbreviation writes a longer one that holds a letter. It stays approved.

## UC24.29

Council 2026-12-20, cyber-sdd#289 Q418 O782, the Council's words: "ok with q411 to q423." Read as O782, on judge finding cyber-sdd#289 F276. An agent placed this (induced), as a subagent, as a path of UC24, to enforce the rule UC24.12 states; that the check reports such an entry and a command refuses it is the agent choice cyber-sdd#289 Q426 (O804, chosen).

Council 2026-12-20, cyber-sdd#289 Q426 O804, the Council's words: "q426: o804, as the check here is specific to sdd, and sdd knows the different meaning of `implements` and `imports`. We know that child spec (i.e. nested design spec) doesn't implement anything. If the check is generic AIL syntax check, then I agree that it should not." The agent choice O804 is confirmed; the statement is set approved, its text unchanged.

Council 2026-12-20, cyber-sdd#289 Q441 O840, the Council's words: "um... your aced "implements" sdd should apply to child spec too. The question is whether the word `implements` creates confusion or not." and "ok", to the recommendation O840. Read as O840: the rule stays as it is; any design spec, a child or the root, may declare under `implements:` a spec whose statements it carries out, as a contract another project defines, and the one refusal stays this one, a spec's own parent under `implements:` (cyber-sdd#289 Q426 O804). The Council's words under Q426, "We know that child spec (i.e. nested design spec) doesn't implement anything", are read as about its parent only. An agent added, as a subagent, the sentence that this is the one entry refused for it.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: "A child declares its parent in its `imports:` ... and never in its `implements:`" now reads that a child needs no entry for its parent, `parent` being an ordinary key added to its `imports:` as R473 says when something first cites the parent; the refusal of the entry in `implements:` stays; and, on the third part of F297, which an agent settled, a move that would put a spec under a spec its `implements:` declares is refused (UC30.3).

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a child's entry for its parent takes the key R498 derives from the name of the parent's folder, at any depth, as `billing: ../spec.md` in `billing/invoice/spec.md`, in place of the name `parent` and the citation of UC24.15, removed; and the move refused is one that makes a spec its `implements:` declares its direct parent, "under" read as the design spec whose folder directly holds its folder.

In judge round 22, on b3d0ca39, a minor level note, settled by the agent. An agent revised this, as a subagent: the derivation it restated, "from the name of the parent's folder", left from the retired key `parent`, is replaced by a citation of R498, the derivation's home, so the statement no longer repeats it. It stays approved.

On judge finding cyber-sdd#304 F23 (round 26), settled by the agent. An agent revised this, as a subagent: it opens as R509 does, "a child design spec needs no entry for its parent's spec file until something first cites it", and states the `implements:` entry as the refused case; the opening no longer says a child's `implements:` declares its parent. It stays approved.

## UC24.30

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803: an `imports:` entry may name a spec file of another project as the URL of that specific file, for now, and a relative path that leaves the project is refused. An agent placed this (approved), as a subagent, as a path of UC24. How the entry is checked is UC24.31's, an agent choice. The package-name form is deferred (cyber-sdd#289 Q425).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: an entry of any of the three records may name a file outside the project by its URL, as a research dossier outside it; a relative path that leaves the project is refused as UC24.32 says. It stays approved.

## UC24.31

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent placed this (induced), as a subagent, as a path of UC24, from UC24.30 and N20 (cyber-sdd#289 Q300 O530): another project's content is no concern of this one, so an item through a URL entry is checked by form and not resolved. It is the agent choices cyber-sdd#289 Q427 (O806, chosen) and Q428 (O808, chosen).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a URL entry of any record is checked by form and not reported for naming a file of the project itself; a command rewrites an item through it only for a change to the citing file's records or the item's place, never for what it resolves to; it adds such an entry with the key and the URL the agent gives (UC20.16), never deriving a URL; and the verifying command checks it (UC34).

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on judge finding cyber-sdd#289 F293: a command adds a URL entry only with the key and the URL the agent gives, or, for a move, with the URL the source's entry holds, under a key R498 derives (R473), and never derives a URL.

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent: an entry is added only with a URL the command is given or already holds, the URL of a URL item the agent gives among them, under a key R498 derives from the file's name, on a creation or an update as on a move; a key derived from a URL is no URL derived; and the key alone (UC24.34) is among the items checked through a URL entry by form.

## UC32.11

On judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC32, from UC24.25: a realization carries its own `implements:` and `imports:` (cyber-sdd#289 Q402 O747, Q400 O741), which UC32 did not cover; the entry for the design spec beside it is kept, since the realization's bare IDs resolve through it.

On judge finding cyber-sdd#304 F13 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the reason "since the realization's bare IDs resolve through it" moves out of the statement into this record, as the spec holds rationale only as links, and R515 already states the refusal without it. The reason stands: the realization's bare IDs resolve through that `implements:` entry (R484). It stays induced.

## R509

Council 2026-12-20, cyber-sdd#289 Q418 O782, the Council's words: "ok with q411 to q423." An agent placed this (induced), as a subagent, from UC24.29, on judge finding cyber-sdd#289 F276, to check G21 and G19. It is the agent choice cyber-sdd#289 Q426 (O804, chosen).

Council 2026-12-20, cyber-sdd#289 Q426 O804, the Council's words: "q426: o804, as the check here is specific to sdd, and sdd knows the different meaning of `implements` and `imports`. We know that child spec (i.e. nested design spec) doesn't implement anything. If the check is generic AIL syntax check, then I agree that it should not." The agent choice O804 is confirmed; the statement is set approved, its text unchanged.

Council 2026-12-20, cyber-sdd#289 Q441 O840, the Council's words: "um... your aced "implements" sdd should apply to child spec too. The question is whether the word `implements` creates confusion or not." and "ok", to the recommendation O840. Read as UC24.29's entry says. An agent added, as a subagent, that no other `implements:` entry of a design spec, a child or the root, is refused for it.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: "a child design spec declares its parent's spec file in its `imports:`" now reads that a child needs no entry for its parent, `parent` being an ordinary key (R448) added to its `imports:` as R473 says when something first cites the parent, and never to its `implements:`; and, on the third part of F297, which an agent settled, a move that would put a spec under a spec its `implements:` declares is refused as R417 says.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a child's entry for its parent takes the key R498 derives from the name of the parent's folder, in place of the name `parent`, `parent: ../spec.md`, and the citation of R448, removed; and the move refused is one that makes a spec its `implements:` declares its direct parent.

In judge round 22, on b3d0ca39, a minor level note, settled by the agent. An agent revised this, as a subagent: the derivation it restated, "from the name of the parent's folder", left from the retired key `parent`, is replaced by a citation of R498, the derivation's home, so the statement no longer repeats it. It stays approved.

## R510

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423." Read as O780, on judge finding cyber-sdd#289 F272. An agent placed this (approved), as a subagent, from UC24.28, to check G21 and G19.

On judge finding cyber-sdd#289 F287, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a commit ID is 7 to 40 lowercase hexadecimal digits holding at least one letter, read as a commit only when the item is not a bare ID, as the shared resolver reads it. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent revised this, as a subagent, as UC24.28 is: nothing is fetched by the check, and the verifying command checks a URL item against the file it names (R525).

Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent revised this, as a subagent: a URL is recognized wherever a reference is read, an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by`, the source of a `sdd.decided-by` item among them, or a record entry's reference; a commit ID stays a `sdd.from` item, read as a commit only when the item is neither a bare ID nor a key the citing file declares (R528, the agent choice cyber-sdd#289 Q452 O866).

Council 2026-12-20, cyber-sdd#289 Q452 O866, the Council's words: "ok", to the recommendation. An agent revised this, as a subagent: only a key the citing file's `implements:` or `imports:` declares keeps an item from being read as a commit.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the order in which a URL or a commit ID is read against a path or a key is no longer restated: R510 cites R531. It stays approved.

## R512

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790, on judge finding cyber-sdd#289 F278. An agent placed this (approved), as a subagent, from UC18.11 and UC20.15, to check G18 and G21.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." On judge finding cyber-sdd#289 F288, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sdd.decided-by` item is added and removed as R518 says for every reference list, and an item that is a reference to a file's item that does not resolve is refused. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q433 O821, confirmed by the Council's words on cyber-sdd#289 Q429: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Read as O821: a decision recorded in a file is cited as a reference to the file's item. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q433 O821 to its sources. Its text is unchanged and it stays approved.

## R513

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803. An agent placed this (approved), as a subagent, from UC24.30, to check G21 and G19.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. An agent revised this, as a subagent: an entry of any of the three records may name a file outside the project by its URL; a relative path that leaves the project is refused as R517 says. It stays approved.

## R514

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent placed this (induced), as a subagent, from UC24.31, R513, and N20, to check G21 and G19: the entry and each item through it are checked by their form, a URL with nothing fetched, and the items are not resolved. It is the agent choices cyber-sdd#289 Q427 (O806, chosen) and Q428 (O808, chosen).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a URL entry of any record is checked by form and not reported for naming a file of the project itself; a command rewrites an item through it only for a change to the citing file's records or the item's place, as a re-key or a move, never for what it resolves to; it adds such an entry with the key and the URL the agent gives (R519); and the verifying command checks it (R520).

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC24.31 is, on judge finding cyber-sdd#289 F293: or, for a move, the URL the source's entry holds, under a key R498 derives (R473).

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent, as UC24.31 is: an entry is added only with a URL the command is given or already holds, the URL of a URL item the agent gives among them, on a creation or an update as on a move, under a key R498 derives from the file's name, which resolves its conflict with R473; and the key alone (R528) is among the items checked through a URL entry by form.

## R515

On judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.11, UC24.25, and R484, to check G18, G19, and G21.

## UC20.16

Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Read as O818. An agent placed this (approved), as a subagent, as a path of UC20.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since the registry holds no other project's files" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: the registry holds no other project's files, so a command has nothing to derive another project's URL from (cyber-sdd#289 Q428 O818). It stays approved.

## UC24.32

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. Read as O811, with the Council's reason of cyber-sdd#289 Q419 O786, "User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." An agent placed this (approved), as a subagent, as a path of UC24. That a path from the home folder is not refused for it is the agent choice cyber-sdd#289 Q434 (O823, chosen).

Council 2026-12-20, cyber-sdd#289 Q434 O823, the Council's words: "q434 o823. `~/` cannot be represented as URL." Read as O823: a path from the home folder is not refused as one that leaves the project, since it has no URL to take its place. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q434 O823 to its sources. Its text is unchanged and it stays approved.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since a project installed on its own, as from npm, lacks the files outside it" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: a project installed on its own, as from npm, lacks the files outside it (cyber-sdd#289 Q419 O786). It stays approved.

## UC24.33

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." On judge finding cyber-sdd#289 F288, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC24: that a `sdd.decided-by` item counts as one item for each label, its source the qualifier, is how the agent maps the decision items onto the rules of a reference list.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text.

## UC24.34

Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent placed this (induced), as a subagent, from O846 and O864: a key alone names the whole file its entry names, cites through the key, and is told apart from a bare ID by the key rule, with no sigil; it is induced for its one clause on a bare item in a commit ID's form, read as a declared key (the agent choice cyber-sdd#289 Q452 O866).

Council 2026-12-20, cyber-sdd#289 Q452 O866, the Council's words: "ok", to the recommendation. On judge finding cyber-sdd#289 F301 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: its clause on a bare item in a commit ID's form is now the Council's, so it is approved; a key only `sources:` declares does not make a bare item a key, and a bare item read as a commit ID in `sdd.from` is not an undeclared key.

On judge finding cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, settled by the agent. An agent revised this, as a subagent: it cites UC24.37, the read order's new home, beside UC24.28. It stays approved.

On judge finding cyber-sdd#304 F16 (round 24, on debac0cf), a one-home finding, settled by the agent. An agent revised this, as a subagent: its closing sentence repeated the read order of UC24.37 and R531; it now cites the order and says a key-rule item read as none of its forms does not resolve. The case that a key only `sources:` declares does not make it one lives in UC24.37's key-alone step and the realization. It stays approved.

## UC24.35

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent placed this (induced), as a subagent, on a case the two leave open: a URL item that no form through a key carries without deriving a URL, as one with a heading anchor or an issue's URL given as a `sdd.decided-by` source, is written as given (the agent choice cyber-sdd#289 Q453 O868).

Council 2026-12-20, cyber-sdd#289 Q453 O868, the Council's words: "ok", to the recommendation. An agent revised this, as a subagent: the case it placed as the agent's choice is now the Council's, so it is approved. Its text is unchanged.

## UC24.36

On judge finding cyber-sdd#289 F302 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as one general rule for a wildcard, which parent R295 resolves as V5 expands it and which no extension of UC24 read: what it expands to counts member by member as a braced group does, so the duplicate check, the format command, and an update hold it to the rules they hold a group's members to, with no list of cases.

Council 2026-12-20, cyber-sdd#304 Q3 O7, on judge finding cyber-sdd#304 F1, the Council's words: "q3 o7." Read as O7: a wildcard such as `UC*` is a placeholder for the child spec a criterion is applied to, valid by its form where V5 allows it, in a parent whose family holds a use case; the graph holds no edge for it, and no rule counts its members; it is neither expanded to a list nor counted as a braced group's members. An agent revised this, as a subagent, in place, since it stays the statement of how a wildcard is read: it no longer resolves as V5 expands it, and its IDs no longer count as members of a braced group; the case `UC*, UC3` shows a list that holds no duplicate. An agent set this approved, as a subagent.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## UC24.37

On judge findings cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, and cyber-sdd#304 F2, settled by the agent. An agent placed this (induced), as a subagent: the general read order moves here from UC24.10, the extension for relative paths, to UC24's own level, where it holds for every item. Two steps change: a `sdd.decided-by` item is read first by the forms UC24.24 gives, an issue or pull request source or a Council date with its labels, and any other item there through a key the file's `sources:` declares (the Council's cyber-sdd#289 Q432 O816 and Q433 O821); and a wildcard is read by its form, as cyber-sdd#304 Q3 O7 has it. The order's other steps are UC24.10's as the Council's cyber-sdd#289 Q452 O866 left them. UC24.10, UC24.22, UC24.28, and UC24.34 cite it.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: two disagreements fixed. (1) The path step counted a `~` anywhere, while UC24.22 and R499 count a `/` or a `.` and UC24.23 and R500 a leading `~/`; the step now reads "holds a `/` or a `.`, or begins `~/`", and the closing key step says a key's part before the `#` holds no `/`, `.`, or `~` (R445). (2) The key-alone step applies only in a `sdd.from` or `sdd.serves` list (UC24.34, R528), not in `sdd.decided-by`; the step now says so. It stays induced.

On judge finding cyber-sdd#304 F16 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: the key-alone step now says a key `implements:` or `imports:` declares is read as that key even when it has a commit ID's form, and a key that only `sources:` declares does not count, so the case has one home. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the read order's statement-ID-or-range step to include a hyphen range, `R1-R5`, beside the `.` of `UC24.24`.

## UC24.38

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent placed this extension, as a subagent, for the cases: UC24.10, UC24.12, UC24.24, R435, R445, and R501 said "the item of that ID" of a file that is not a spec without defining what declares one; the rule is R532 and its resolution R533 and R534. On cyber-sdd#304 Q7 O19, the Council's words: "q7 o19. the `.` and `:` should be optional?", answered yes: a paragraph declares an item only when it starts with a bold label, bold being the guard against prose read as a definition, with the separators of a list item and no `,` or `;`. On cyber-sdd#304 Q8 O22, the Council's words: "q8: ok": a fenced code block has no placement of its own and belongs to the heading or list item that holds it. The definition is `.research/list-identifiers/conclusion.md`, section 2, items 1 to 10.

Judge round 27 finding cyber-sdd#304 F31, F32, and F33, settled by the agent. An agent revised this, as a subagent, with the opt-in value (only `"1.0"`, spec#R302), the extent of a paragraph (through the line before the next blank line), and the outcome: a reference that does not resolve makes the check's outcome not valid (R328).

Judge round 28 findings cyber-sdd#304 F37 and F40, settled by the agent. An agent revised this, as a subagent, mirroring R533: a reference resolves only to a label written the same way, so `E1` does not name `E01` (F37), and a paragraph declares an item through the line before the next blank line or before a fenced code block opens, whichever comes first (F40).

Judge round 29 finding cyber-sdd#304 F42, settled by the agent. An agent revised this, as a subagent, mirroring R533: an ID declared twice anywhere in a file a reference names, cited or not, is reported with each place and makes the outcome not valid (R328); an uncited duplicate in a cited file fails the check.

Council 2026-12-20, cyber-sdd#304 Q13 O34, the Council's words: "q13: o34." The Council's choice: a file that is not a spec opts in only through `metadata.ail` in its front matter, with the value rule of a spec file (only `"1.0"`); the comment-line opt-in that parent R284 allows a spec file without front matter does not apply, so such a file must gain front matter before anything cites its items. Earlier this opt-in was the agent's reading of the Council's words for Q5 O18; Q13 O34 makes it the Council's choice. An agent revised this, as a subagent: the opt-in sentence says plainly there is no comment-line opt-in, and "as for a spec file" now covers the value only. Judge round 30 finding cyber-sdd#304 F44, settled by the agent: UC24.38 states the declaring positions only by reference to R532, so the follower reading is stated in R532 alone.

Judge round 31 finding cyber-sdd#304 F48, settled by the agent. An agent revised this, as a subagent, mirroring R533: two labels of one prefix and number, padding aside, as `E01` and `E1`, are a duplicate (`.research/list-identifiers/conclusion.md` §2 item 1, as R533 cites it).

Council 2026-12-20, cyber-sdd#304 F51, the Council's words: "F51: non-spec file I assume you refer to reference files. The ID rule applies to all Agent Instruction files. And 'list-identifier rule' I assume you mean the ID rules we define, not the user global rule (which is not portable)." An agent revised this, as a subagent, at a higher level of abstraction: the extension still concerns an item of a file that is not a spec, and now says its label form, declaring positions, and resolution rules are those of every file that opts in (R532, R533), naming as its difference that such a file opts in by front matter alone. No requirement changed.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent, to agree with R532 and R534: a file that is not a spec opts in as every file does, through `metadata.ail` in its front matter or, with no front matter, the comment line `<!-- ail 1.0 -->` before its first heading (spec#R284); the earlier exclusion of the comment line (cyber-sdd#304 Q13 O34) is reversed.

Judge finding cyber-sdd#304 F13 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, so the scope is a file that is not a spec or a file that does not opt in, as R534 covers any file that does not opt in. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Judge finding cyber-sdd#304 F43, settled by the agent. An agent revised this, as a subagent: it keeps its form, its resolution, and its links to R532, R533, and R534, and no longer restates their rules; the resolved item is limited to a file that opts in, and a file that does not opt in does not resolve (R534).

## UC34

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819. An agent placed this use case, as a subagent, from G19 and G21: the Trigger and the Success carry the Council's option and are approved; the Entry points and the Inputs, as UC23's, are induced.

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent revised the Success, as a subagent: an entry is fetched, or read from the local checkout as UC34.6 says. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. Read as UC24.28's entry says. An agent revised, as a subagent, the heading, now "Verify the URLs against their files"; the Trigger, now each URL of the spec set, an entry of a keyed record or an item written inline in a reference list; and the Success, which now verifies each inline URL item as UC34.7 says and tells the caller whether any entry or item is broken.

On judge finding cyber-sdd#304 F51 (round 33), settled by the agent. An agent revised this, as a subagent: the Success said a file "holds each ID cited through the entry's key" without saying what holds means for a file that is not a spec; it now says such a file holds an ID only as UC24.38, R533, and R534 say, as UC34.7 already says for an inline URL.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC34.1

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819: an unverified entry is a note and never a failure. An agent placed this (approved), as a subagent, as a path of UC34.

## UC34.2

Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." An agent placed this (induced), as a subagent, as a path of UC34: the check does not report such an entry (UC24.31), and the verifying command notes it.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on judge finding cyber-sdd#289 F299: the note on a URL that names a file of the project itself covers an item written inline (UC34.7) as well as an entry, and says a path in a record entry can name it.

## UC34.3

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" An agent placed this (induced), as a subagent, as a path of UC34. It is the agent choice cyber-sdd#289 Q435 (O825, chosen).

Council 2026-12-20, cyber-sdd#289 Q435 O825, the Council's words: "q435: o825 for now. we can file an issue to improve that later." Read as O825, for now: the verifying command looks up each URL entry's file and the IDs cited through its key, checks a repository's URL only for being reached, and looks up no issue number or label; a later improvement is tracked as an issue. An agent set this approved, as a subagent, its text unchanged.

Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent added, as a subagent: an issue's or pull request's URL written as a `sdd.decided-by` source is reported on whether it is reached, its labels not looked up.

## UC34.4

An agent placed this (induced), as a subagent, as a path of UC34.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent revised this, as a subagent: the case is now no entry and no reference list item that is a URL.

## UC34.5

An agent placed this (induced), as a subagent, as a path of UC34, as UC23.7 has the check do.

## UC34.6

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent placed this (approved), as a subagent, as a path of UC34.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836; and judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: it covers a URL written inline (UC34.7) as well as an entry (Q440 O836); and, on judge finding cyber-sdd#289 F294, it reads the working tree only for a URL that names the repository's default branch, while a URL pinned to another branch, a tag, or a commit is read at that ref from the local git objects, or fetched when they do not hold it, and is reported unverified when neither reaches it (the agent choice cyber-sdd#289 Q447 O851).

Council 2026-12-20, cyber-sdd#289 Q447 O851, the Council's words: "ok", to the recommendation O851. UC34.6 was already approved; it now cites the answer.

## UC34.7

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent placed this (approved), as a subagent, from O836: a URL item written inline in a reference list is verified as an entry is, read locally as UC34.6 says, and a fragment that is an ID is checked as a cited ID.

Judge round 27 finding cyber-sdd#304 F28, settled by the agent. An agent revised this, as a subagent, to point at UC24.38: an item whose file is not a spec and does not opt in holds no such ID, so the item is reported broken, not verified.

## UC34.8

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent placed this (induced), as a subagent, on a case O836 leaves open: a fragment that is not an ID, as a heading anchor, is not checked, and the item is reported on whether its file is reached, with a note (the agent choice cyber-sdd#289 Q445 O847).

Council 2026-12-20, cyber-sdd#289 Q445 O847, the Council's words: "ok", to the recommendation O847. An agent set this approved, as a subagent.

## UC34.9

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F295: an `implements:` entry written as a URL whose file, once reached, holds no spec is reported broken, as UC32.5 refuses an `implements:` path to a file that is not a spec (the agent choice cyber-sdd#289 Q446 O849).

Council 2026-12-20, cyber-sdd#289 Q446 O849, the Council's words: "ok", to the recommendation O849. An agent set this approved, as a subagent.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since only a spec holds statements to carry out" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: only a spec holds statements for an `implements:` entry's file to carry out. It stays approved.

## R517

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. Read as O811. An agent placed this (approved), as a subagent, from UC24.32 and R513, to check G21 and G19. That a path from the home folder is not refused for it is the agent choice cyber-sdd#289 Q434 (O823, chosen).

Council 2026-12-20, cyber-sdd#289 Q434 O823, the Council's words: "q434 o823. `~/` cannot be represented as URL." Read as O823: a path from the home folder is not refused as one that leaves the project, since it has no URL to take its place. The agent choice is confirmed; an agent added, as a subagent, cyber-sdd#289 Q434 O823 to its sources. Its text is unchanged and it stays approved.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since a project installed on its own lacks the files outside it" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: a project installed on its own, as from npm, lacks the files outside it (cyber-sdd#289 Q419 O786). It stays approved.

## R518

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." On judge finding cyber-sdd#289 F288, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.33, R501, and R502, to check G21, G19, and G18.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text.

## R519

Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Read as O818. An agent placed this (approved), as a subagent, from UC20.16 and UC18, to check G18 and G21.

On judge finding cyber-sdd#304 F5 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the inline rationale "since the registry holds no other project's files" moves out of the statement into this record, as the spec holds rationale only as links. The reason stands: the registry holds no other project's files, so a command has nothing to derive another project's URL from (cyber-sdd#289 Q428 O818). It stays approved.

## R520

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819. An agent placed this (approved), as a subagent, from UC34, to check G19 and G21.

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent revised this, as a subagent: an entry is fetched, or read from the local checkout as R524 says. It stays approved.

On judge finding cyber-sdd#304 F51 (round 33), settled by the agent. An agent revised this, as a subagent: a file that is not a spec holds a cited ID only as R533 and R534 say, as R525 already says for an inline URL.

## R521

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819. An agent placed this (approved), as a subagent, from UC34.1 and R514, to check G19 and G21.

## R522

Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" An agent placed this (induced), as a subagent, from UC34.2, UC34.3, R514, and R501, to check G19 and G21. Its second clause is the agent choice cyber-sdd#289 Q435 (O825, chosen).

Council 2026-12-20, cyber-sdd#289 Q435 O825, the Council's words: "q435: o825 for now. we can file an issue to improve that later." Read as O825, for now: the verifying command looks up each URL entry's file and the IDs cited through its key, checks a repository's URL only for being reached, and looks up no issue number or label; a later improvement is tracked as an issue. An agent set this approved, as a subagent, its text unchanged.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent revised this, as a subagent: on judge finding cyber-sdd#289 F299, the note on a URL that names a file of the project itself covers an item written inline (R525) as well as an entry; and an issue's or pull request's URL written as a `sdd.decided-by` source is reported on whether it is reached, its labels not looked up.

## R523

An agent placed this (induced), as a subagent, from UC34.4 and UC34.5, to check G19.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent revised this, as a subagent, as UC34.4 is: no entry and no reference list item that is a URL.

## R524

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent placed this (approved), as a subagent, from UC34.6, to check G19 and G21.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836; and judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC34.6 is: it covers an inline URL item (R525), reads the working tree only for a URL that names the default branch, and reads a URL pinned to another branch, a tag, or a commit from the local git objects, or fetches it when they lack it, reporting it unverified when neither reaches it (judge finding cyber-sdd#289 F294; the agent choice cyber-sdd#289 Q447 O851).

Council 2026-12-20, cyber-sdd#289 Q447 O851, the Council's words: "ok", to the recommendation O851. R524 was already approved; it now cites the answer.

## R525

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent placed this (approved), as a subagent, from O836, with UC34.7.

Judge round 27 finding cyber-sdd#304 F28, settled by the agent. An agent revised this, as a subagent, to point at R533 and R534: an item whose file is not a spec and does not opt in holds no such ID, so the item is reported broken, not verified.

## R526

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent placed this (induced), as a subagent, with UC34.8 (the agent choice cyber-sdd#289 Q445 O847).

Council 2026-12-20, cyber-sdd#289 Q445 O847, the Council's words: "ok", to the recommendation O847. An agent set this approved, as a subagent.

## R527

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, with UC34.9, on judge finding cyber-sdd#289 F295 (the agent choice cyber-sdd#289 Q446 O849).

Council 2026-12-20, cyber-sdd#289 Q446 O849, the Council's words: "ok", to the recommendation O849. An agent set this approved, as a subagent.

## R528

Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent placed this (induced), as a subagent, with UC24.34; it holds the key alone to each rule for an item through a key in one sentence, and is induced for its clause on a bare item in a commit ID's form (the agent choice cyber-sdd#289 Q452 O866).

Council 2026-12-20, cyber-sdd#289 Q452 O866, the Council's words: "ok", to the recommendation. On judge finding cyber-sdd#289 F301 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: its clause on a bare item in a commit ID's form is now the Council's, so it is approved; a key only `sources:` declares does not make a bare item a key, and a bare item read as a commit ID in `sdd.from` is not an undeclared key.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the order in which a bare item that has a commit ID's form is read is no longer restated: R528 cites R531. It stays approved.

## R529

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q450 O861, the Council's words: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861, which settles judge finding cyber-sdd#289 F298. An agent placed this (induced), as a subagent, with UC24.35 (the agent choice cyber-sdd#289 Q453 O868).

Council 2026-12-20, cyber-sdd#289 Q453 O868, the Council's words: "ok", to the recommendation. An agent revised this, as a subagent: the case it placed as the agent's choice is now the Council's, so it is approved; and, at the level of a criterion, it states the rule, a URL item no form through a key carries without deriving a URL, and leaves its cases, a heading anchor and an issue's URL as a `sdd.decided-by` source, to UC24.35.

## R530

On judge finding cyber-sdd#289 F302 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, with UC24.36: a wildcard resolves as V5 expands it, and each ID it expands to counts as one member of a braced group (R491).

Council 2026-12-20, cyber-sdd#304 Q3 O7, on judge finding cyber-sdd#304 F1, the Council's words: "q3 o7." Read as O7: a wildcard such as `UC*` is a placeholder for the child spec a criterion is applied to, valid by its form where V5 allows it, in a parent whose family holds a use case; the graph holds no edge for it, and no rule counts its members; it is neither expanded to a list nor counted as a braced group's members. An agent revised this, as a subagent, in place, since it stays the statement of how a wildcard is read: it no longer resolves as V5 expands it, and its IDs no longer count as members of a braced group (R491); the duplicate check, the format command, and an update take it as one item. An agent set this approved, as a subagent.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: R530 says a wildcard is read by its form before a key or a path, as R531 orders it. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R531

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent added this (induced), as a subagent, from UC24.37: no criterion cited the one read order, so R499, R510, R528, and R530 each restated their slice of it, and the order's steps disagreed with UC24.22, UC24.23, UC24.34, R445, R499, R500, and R528. R531 states the one order: in a `sdd.decided-by` list a decision source first; in every list a URL, then a statement ID, range, or wildcard, then in `sdd.from` and `sdd.serves` a key alone, then in `sdd.from` a commit ID, then a path (a `/` or a `.` in the part before the `#`, or a leading `~/`), then a key; R499, R510, R528, and R530 cite it. The path test matches R499 and R500, and the key test R445.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the read order's statement-ID-or-range step to include a hyphen range, `R1-R5`, beside the `.` of `UC24.24`.

## R532

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent placed this criterion, as a subagent, from UC24.38: the one open form of a list identifier, where a label declares an item, the opt-in through `metadata.ail`, the separators, and the paragraph and fenced code block rules. On cyber-sdd#304 Q7 O19, the Council's words: "q7 o19. the `.` and `:` should be optional?", answered yes: a paragraph declares an item only when it starts with a bold label, bold being the guard against prose read as a definition, with the separators of a list item and no `,` or `;`. On cyber-sdd#304 Q8 O22, the Council's words: "q8: ok": a fenced code block has no placement of its own and belongs to the heading or list item that holds it. The definition is `.research/list-identifiers/conclusion.md`, section 2, items 1 to 10. The research's items 1, 3, and 10 are taken as written, except that a hyphen joining two labels (item 1) is left out, since the spec's realization edge IDs, as `R5-E2`, are one ID of the statement form (spec#R285).

Judge round 27 finding cyber-sdd#304 F31 and F32, settled by the agent. An agent revised this, as a subagent, with the value of the opt-in: only the string `"1.0"` opts a file in, as for a spec file (spec#R302); a fenced code block belongs to its heading or list item, never to a paragraph. On cyber-sdd#304 Q11 O30 and Q12 O32 (the Council's words in the entries of R483 and UC24.21): the hyphen is no part of an identifier, and a hyphen between two labels of one prefix reads as a range (R490). On the Council's words of 2026-12-20, "the E or D are not fixed", decision labels of `sdd.decided-by` are this one form (R501).

Judge round 28 finding cyber-sdd#304 F39, settled by the agent. An agent revised this, as a subagent, so the reading of a hyphen between two labels as a range (R490) applies to statement IDs in `sdd.from` and `sdd.serves`; a hyphen item in a `sdd.decided-by` list is no form R501 takes (one label or a braced group of labels after a decision source, merged into no range by R518), so it is not valid by shape (R508). Evidence: R501, R518, UC24.24.

Council 2026-12-20, cyber-sdd#304 Q13 O34, the Council's words: "q13: o34." The Council's choice: no comment-line opt-in for a file that is not a spec; the value rule is a spec file's (spec#R302), the forms are not. An agent revised this, as a subagent: "as for a spec file" now covers the value only, and the comment-line opt-in is named as a spec file's alone. Judge round 30 finding cyber-sdd#304 F44, settled by the agent, on cyber-sdd#304 Q7 O19 (`.` and `:` optional): the closing `**` or backtick of a bold or backticked label is skipped before the follower is read; a `.` or `:` just inside that closing marker counts as the follower (`- **E07**: text`, `**E07:** text`); a heading's label and a table's first-cell label are bare.

Council 2026-12-20, cyber-sdd#304 F51, the Council's words: "F51: non-spec file I assume you refer to reference files. The ID rule applies to all Agent Instruction files. And 'list-identifier rule' I assume you mean the ID rules we define, not the user global rule (which is not portable)." An agent revised this, as a subagent, at a higher level of abstraction: the list-identifier form and its rules apply to every file that opts in, a spec file, a reference file, a research dossier, or any other agent instruction file, and a spec's statement IDs are that context's vocabulary on this one form; a file that is not a spec differs only in opting in by front matter alone (cyber-sdd#304 Q13 O34), and a spec file's own statement rules (R303, R385) and its registry apply besides. The text needs no personal conversation-label convention; the research cites it as evidence of usage only. No requirement changed.

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". The proposal as put: a file is an AIL file if it opts in with the comment line or with `metadata.ail`; every AIL file declares its items through the one label reader, and ranges work in any AIL file; "spec file" matters only to the commands that write statements, not to resolving. The Council's context: files that start with `<!-- ail 1.0 -->` are instruction files, not necessarily spec files, and the classification, if it serves resolving references and IDs, is wider than spec files. This reverses cyber-sdd#304 Q13 O34 (no comment-line opt-in for a file that is not a spec) and supersedes cyber-sdd#304 F4, a builder's reading that the comment line marks a spec file. An agent revised this, as a subagent: a file opts in through `metadata.ail` (a file with front matter) or the comment line (a file without front matter), the same for every file, and "spec file" matters only to the commands that write statements, never to resolving. The approved state stays: the Council's words approve the revision.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R533

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent placed this criterion, as a subagent, from UC24.38: the extent, the uniqueness and duplicate rule, the inline-only and never-reuse rules, and the qualifiers, items 4 to 9 of the research's definition. The definition is `.research/list-identifiers/conclusion.md`, section 2, items 1 to 10.

Council 2026-12-20, cyber-sdd#304 Q10 O26, the Council's words: "Q10: o26. agree. The ID can occurs anywhere and in any format, such as html, typescript, python, etc. It is not feasible for the AIL to check those. AIL (the syntax and structure part) is an subset of Markdown." An agent revised this, as a subagent, to say that the rule "a removed label is never given to a new item" stays an authoring rule, and that nothing in this spec detects it in a file that is not a spec, as N15 does for a spec's IDs. The Council's reason: the ID can occur anywhere and in any format, such as HTML, TypeScript, or Python, so AIL cannot check those, AIL, the syntax and structure part, being a subset of Markdown. Judge round 27 finding cyber-sdd#304 F32: a paragraph runs through the line before the next blank line. Finding F33: a duplicate or an inline-only label is reported when a reference names the file, that reference does not resolve, and the outcome is not valid (R328).

Judge round 28 findings cyber-sdd#304 F37 and F40, settled by the agent. An agent revised this, as a subagent: (F37) a reference resolves only to a label written the same way, the digits compared as written, so `evidence#E1` does not name an item labeled `E01`, though the two labels in one file are still a duplicate; the source is `.research/list-identifiers/conclusion.md` section 2 item 1, the definition the Council took with cyber-sdd#304 Q5 O18. (F40) a paragraph's extent ends at the line before the next blank line or before a fenced code block opens, whichever comes first, since R532 says a fence never belongs to a paragraph, and a fence directly under a bold-label paragraph satisfies both.

Judge round 29 finding cyber-sdd#304 F42, settled by the agent. An agent revised this, as a subagent, to attach the outcome to every duplicate and not only to the inline-only case: a duplicate anywhere in a file a reference names, cited or not, is reported with each of its places and makes the outcome not valid (R328), and a reference to a duplicated label does not resolve. The source is `.research/list-identifiers/conclusion.md` section 2 item 6, the definition the Council took with cyber-sdd#304 Q5 O18, which says the check reports each place with its file and line.

Council 2026-12-20, cyber-sdd#304 F51, the Council's words: "F51: non-spec file I assume you refer to reference files. The ID rule applies to all Agent Instruction files. And 'list-identifier rule' I assume you mean the ID rules we define, not the user global rule (which is not portable)." An agent revised this, as a subagent, at a higher level of abstraction: the extent, uniqueness, and resolution rules apply to a list identifier of any file that opts in, a spec file included; "a file that is not a spec" stays only where the rule differs (the never-reuse rule, which this spec detects for a spec's IDs through N15). No requirement changed.

## R534

Council 2026-12-20, cyber-sdd#304 Q5 O18, the Council's words: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." An agent placed this criterion, as a subagent, from UC24.38: a `<key>#<ID>` naming a file that is not opted in does not resolve, and the check names the file and says it is not opted in, as the Council's words "opted in with the metadata in the frontmatter" require.

Judge round 27 finding cyber-sdd#304 F30, F31, and F33, settled by the agent. An agent revised this, as a subagent, so the rule covers an item that names a list identifier of a non-spec file by key, by path, or in `sdd.decided-by` through `sources:`, states the opt-in value (only `"1.0"`, spec#R302), and says the outcome is not valid (R328).

Council 2026-12-20, cyber-sdd#304 Q13 O34, the Council's words: "q13: o34." The Council's choice: a comment-line opt-in does not opt a file that is not a spec in. An agent revised this, as a subagent, so the criterion says a comment-line opt-in does not opt the file in and a file without front matter is not opted in (R532).

Council 2026-12-20, cyber-sdd#304 Q16 P1, the Council's words: "q16: yes". An agent revised this, as a subagent, with R532: the rule covers a list identifier of any file that does not opt in, by either way of opting in (`metadata.ail` or the comment line, spec#R284), and no longer exempts a comment-line opt-in; it reverses cyber-sdd#304 Q13 O34 as R532 says. It stays approved.

Judge finding cyber-sdd#304 F13 (the round on 208c3583), settled by the agent. An agent revised this, as a subagent, to say that for a spec file the missing opt-in is the validation failure of spec#R284, which the check reports once. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root design spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Judge finding cyber-sdd#304 F24 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: the clause that a missing opt-in is a spec file's validation failure, reported once, holds only for a spec file that holds a statement, the scope of the project-spec#R284 failure; any other file, a spec file with no statement among them, is reported not opted in. It stays approved.

## R303.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R303.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R304.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R305.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R306.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R307.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R308.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R309.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R310.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R311.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R312.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R313.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R314.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R315.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R316.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R317.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R318.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R319.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R320.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R320.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R320.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R320.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R320.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R320.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R320.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R320.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R320.9

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R320.10

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R320.11

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R320.12

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/update.ts`, built in commit 77d25bf1.

## R320.13

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reading.ts`, built in commit 77d25bf1.

## R320.14

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/files.ts`, built in commit 77d25bf1.

## R321.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R321.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R322.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R322.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R322.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R322.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R322.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R322.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R322.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R322.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R323.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R324.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R326.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R327.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R327.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/root.ts`, built in commit 4f703480.

## R328.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R328.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R328.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R329.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R329.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R329.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R330.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R330.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R330.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R331.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R331.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R331.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R331.4


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R331.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reading.ts`, built in commit 77d25bf1.

## R332.1

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec/project.ts`, built in the commit that follows unit 7 (create takes a key and URL; the check's scope criteria).

## R334.1

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec/project.ts`, built in the commit that follows unit 7 (create takes a key and URL; the check's scope criteria).

## R335.1

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec/project.ts`, built in the commit that follows unit 7 (create takes a key and URL; the check's scope criteria).

## R341.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R341.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R341.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R342.1

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec-command.ts`, built in the commit that adds the spec commands to the cyber-sdd-2 command line.

## R343.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R348.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R349.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R349.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R349.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R351.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R351.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R353.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R354.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R355.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R356.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R357.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R359.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R363.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R363.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R364.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R364.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R364.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R364.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R364.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R364.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R364.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R364.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R364.9

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R364.10

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R364.11

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R365.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R365.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R366.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R367.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R369.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R370.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R373.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R373.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R374.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R374.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R374.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R376.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R377.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R378.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R379.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R380.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R380.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R381.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R383.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R384.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R384.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R384.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R384.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R384.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R384.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R384.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R384.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R384.9

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R385.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R385.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R385.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R385.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/root.ts`, built in commit 4f703480.

## R385.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R388.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R388.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R391.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R391.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R391.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R391.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R391.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R391.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R391.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R391.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R392.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R394.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R394.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R394.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R394.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/update.ts`, built in commit 77d25bf1.

## R395.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R395.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R396.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R396.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R396.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R396.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R396.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R396.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/update.ts`, built in commit 77d25bf1.

## R397.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R397.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R397.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R397.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R397.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R397.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R397.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R397.8

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R397.9

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R397.10

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/update.ts`, built in commit 77d25bf1.

## R398.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R398.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R399.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R399.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R399.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R399.4


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

## R400.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R400.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R402.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R402.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R402.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R402.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R403.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R404.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R405.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R405.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R405.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R405.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R406.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R406.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R407.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R408.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R408.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R409.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R410.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R411.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/ready.ts`, built in commit 585723bd.

## R411.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R412.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R412.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R412.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R412.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R413.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R413.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R413.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R413.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R415.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R416.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R417.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R418.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R434.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R434.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R434.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/update.ts`, built in commit 77d25bf1.

## R434.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reading.ts`, built in commit 77d25bf1.

## R434.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/files.ts`, built in commit 77d25bf1.

## R435.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R435.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R436.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R436.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R438.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R438.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R438.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R440.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R441.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R441.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R443.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R443.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R444.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R444.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R444.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R445.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R445.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R445.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R445.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R446.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R446.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R446.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/entries.ts`, built in commit f62370c7.

## R446.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R446.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R446.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R446.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R451.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R452.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R453.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R454.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R455.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R456.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R458.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R459.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R460.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R461.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R462.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R463.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R464.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R465.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R466.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R467.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R467.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R468.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R469.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R470.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R470.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R470.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R471.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R472.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R472.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R472.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R472.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R472.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R473.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R473.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R473.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R473.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R473.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R473.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R474.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R475.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R476.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R477.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R478.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R479.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R481.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R481.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R481.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R481.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R481.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R481.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R482.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R482.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R482.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R482.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R482.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R482.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R482.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R483.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R483.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R483.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R485.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R486.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R490.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R490.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R490.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R490.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R490.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R490.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R491.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R491.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R492.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R493.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R493.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R493.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R493.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R493.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R494.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R494.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R495.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R496.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R496.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R496.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R496.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

## R496.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/ready.ts`, built in commit bfc98005.

## R496.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/write.ts`, built in commit 77d25bf1.

## R497.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R498.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R498.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R498.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R498.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R498.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R499.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R499.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R500.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R500.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R500.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R501.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R501.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R501.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R501.4


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R501.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R501.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R502.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R502.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R502.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R503.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R503.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R503.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/entries.ts`, built in commit f62370c7.

## R503.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R503.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R503.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R503.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R504.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R504.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R504.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/entries.ts`, built in commit f62370c7.

## R504.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R504.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R505.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in commit c52ad665.

## R505.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in commit f3abc714.

## R505.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R506.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R506.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R507.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R507.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R507.3


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R507.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R507.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R508.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R509.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

## R509.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R509.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R509.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R509.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R510.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R510.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R512.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R512.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R513.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R514.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R514.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R514.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R514.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R515.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R517.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R517.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R518.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R518.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R518.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R518.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in commit 360afeed.

## R518.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in commit e6683e3c.

## R518.6

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in commit ae00aaed.

## R518.7

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R519.1

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec/create.ts`, built in the commit that follows unit 7 (create takes a key and URL; the check's scope criteria).

## R519.2

Induced by the Architect, from how the unit of spec-integrity that added the criterion split the code: the edge into `src/spec/statement-update.ts`, built in the commit that follows unit 7 (create takes a key and URL; the check's scope criteria).

## R520.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R521.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R522.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R523.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R524.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R525.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R526.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R527.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R528.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R528.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R529.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R529.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R530.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R530.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/show.ts`, built in commit 4f703480.

## R531.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R531.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R532.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R532.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

## R532.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R532.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R533.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R533.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

## R533.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R534.1


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R534.2


Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

## R534.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R535

Agent-settled finding (induced), cyber-sdd#304 F73 with unit 7b F6 (cyber-sdd#304 F59), unit 7d F1 (cyber-sdd#304 F63) and unit 7i F1: the extensions that say "says so and changes nothing" did not say whether the call fails or succeeds. One rule, drawn from what the Council settled (nothing): a request for a specific change that has no effect is refused, and a request to bring the set to a state succeeds when it holds it. No Council decision was reversed; the Council may revise it.

Agent-settled (induced), cyber-sdd#304 F80: 'has no effect' is defined in outcome terms (the files the command would write equal the files as they are); the cases R535 missed are named (the same text or state, the mark of an unmarked statement, an entry moved to its own record, a move to the same path); a mixed call refuses as a whole; a removal whose successor a citing list already holds (UC21.9, R367) is not a no-effect call. Updated through the command: text; added sdd.from UC20.17; added sdd.from UC21.9; added sdd.from UC21.14; added sdd.from UC21.18; added sdd.from UC25.19; added sdd.from UC30.16; added sdd.from UC32.4; added sdd.from UC32.8; added sdd.from UC32.13; added sdd.from R367; added sdd.from R497; added sdd.from R541; added sdd.from cyber-sdd#304 F80.

## R536

Agent-settled (induced), cyber-sdd#304 F61 (unit 7c F5): what a statement’s own verdicts row is; the text said "its own row" only.

Agent-settled (induced), cyber-sdd#304 F79: R536 cited only a bare use case; UC21.17 is the path of a statement with several rows, for a removal and as UC22 and UC25 say for a renumbering and a move. Updated through the command: added sdd.from UC21.17; added sdd.from cyber-sdd#304 F79.

## R537

Agent-settled (induced), cyber-sdd#304 F65 (unit 7e F2): how the root design spec is created; the Inputs named a name and, for a child, a parent.

Agent-settled (induced), cyber-sdd#304 F85 and F79: the remaining cases of the call, built as a child of the root for a name with no parent, a refusal for a parent with no name, and the refusal of a second root (R413), are stated; the extensions UC26.12, UC26.13, and UC26.14 are cited. Updated through the command: text; added sdd.from UC26.12; added sdd.from UC26.13; added sdd.from UC26.14; added sdd.from R413; added sdd.from cyber-sdd#304 F79; added sdd.from cyber-sdd#304 F85.

## R538

Agent-settled (induced), cyber-sdd#304 F67 (unit 7f F1): from where an entry’s path is read; R493 reads the paths of the other arguments from the working directory.

Agent-settled (induced), cyber-sdd#304 F79: UC32.12 and UC26.15 are the paths R538 needs, for an entry added to a record and for the entries of a functional spec the command creates. Updated through the command: added sdd.from UC32.12; added sdd.from UC26.15; added sdd.from cyber-sdd#304 F79.

## R539

Agent-settled (induced), cyber-sdd#304 F69 (unit 7g F1): a rename of the design spec’s file in place; R417 refused the root only for a folder move.

Agent-settled (induced), cyber-sdd#304 F78: the named file is not already `spec.md`, and the in-place rename holds for the root as well; the Council decided (2026-12-19 and 2026-12-20) that the design-spec files stay `README.md` on disk until the move command renames them to `spec.md`. A file already `spec.md` given that path is a change with no effect. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from UC30.14; added sdd.from R535.

## R540

Agent-settled (induced), cyber-sdd#304 F71 (unit 7h F1): which section of the destination a moved statement goes under.

Agent-settled (induced), cyber-sdd#304 F79: UC25.17 and UC25.18 are the paths R540 settles, a section not named and a destination with none of the three. Updated through the command: added sdd.from UC25.17; added sdd.from UC25.18; added sdd.from cyber-sdd#304 F79.

## R541

Agent-settled (induced), cyber-sdd#304 F72 (unit 7h F2): a move to the statement’s own spec is a request with no effect (R535).

Agent-settled (induced), cyber-sdd#304 F80 and F79: R541 no longer restates R535's refusal; it cites R535 and says only what is its own, the spec file named. UC25.19 is its extension. Updated through the command: text; added sdd.from UC25.19; added sdd.from cyber-sdd#304 F79; added sdd.from cyber-sdd#304 F80.

## R542

Agent-settled (induced), cyber-sdd#304 F74 (unit 7k F2): how an answer of the host and the limits of the fetch decide broken or unverified.

Agent-settled (induced), cyber-sdd#304 F83: a timeout is retried once and then unverified, and any request still failing after its retry is unverified, which settles the two readings of the earlier text; other statuses are given (3xx followed and judged by the end status, other 4xx unverified); a 429 is the rate limit R521 names, so it is retried and, failing again, unverified with that cause. The pinned numbers (10 seconds, one retry, four files at once) are removed from this spec: it states the bounded wait, the bounded retries, and the bounded concurrency, and the values are left to `src/spec/spec-urls.spec.md`, which holds them. Updated through the command: text; added sdd.from spec-urls; added sdd.from cyber-sdd#304 F83; imports entry spec-urls.

Agent-settled (induced), cyber-sdd#304 F83: wording of the clause for a request that may pass made plain; no change of meaning. Updated through the command: text.

## R543

Agent-settled (induced), cyber-sdd#304 F70 (unit 7g F2): a folder with a non-Markdown file is not moved.

Agent-settled (induced), cyber-sdd#304 F79: UC30.15 is the path R543 refuses on. The Council is asked what a move does with the files that are not Markdown (cyber-sdd#304 Q28, Q345 under Open questions); the text stays as it is until it answers. Updated through the command: added sdd.from UC30.15; added sdd.from cyber-sdd#304 F79; added sdd.from cyber-sdd#304 F86.

## R535.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in units 7b–7k.

## R535.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in units 7b–7k.

## R535.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in units 7b–7k.

## R535.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in units 7b–7k.

## R535.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-format.ts`, built in units 7b–7k.

## R536.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-remove.ts`, built in units 7b–7k.

## R536.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-renumber.ts`, built in units 7b–7k.

## R536.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in units 7b–7k.

## R537.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in units 7b–7k.

## R538.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-entry.ts`, built in units 7b–7k.

## R538.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in units 7b–7k.

## R539.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in units 7b–7k.

## R540.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in units 7b–7k.

## R541.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in units 7b–7k.

## R542.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in units 7b–7k.

## R543.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in units 7b–7k.

## UC30.14

Agent-settled (induced), cyber-sdd#304 F78 and F79 (cold judge on commit 063dfa19): the in-place rename of a design spec's file to `spec.md` is its own path from the trigger, so R539 cites it; it holds for the root design spec as well, whose folder UC30.3 keeps from moving. The Council decided on 2026-12-19 and 2026-12-20 that the design-spec files stay `README.md` on disk until the move command renames them to `spec.md`.

## UC30.15

Agent-settled (induced), cyber-sdd#304 F79 (cold judge on commit 063dfa19): R543's refusal had only the bare use case UC30 to cite; this extension is its path from the trigger.

## UC30.16

Agent-settled (induced), cyber-sdd#304 F80: a move or a rename to the same path is a change with no effect, which R535 now names.

## UC20.17

Agent-settled (induced), cyber-sdd#304 F80: an update to the same text or state is a change with no effect, which R535 now names.

## UC21.17

Agent-settled (induced), cyber-sdd#304 F79: R536's several rows are a path from the trigger of the removal (and of the renumbering UC22 and the move UC25, whose Success names the same rows); this extension is its home.

## UC21.18

Agent-settled (induced), cyber-sdd#304 F80: removing the mark from an unmarked statement is a change with no effect, which R535 now names.

## UC25.17

Agent-settled (induced), cyber-sdd#304 F79: the destination section R540 settles is an alternate path from the trigger; this extension is its home.

## UC25.18

Agent-settled (induced), cyber-sdd#304 F79: the refusal R540 states had only the bare use case UC25 to cite.

## UC25.19

Agent-settled (induced), cyber-sdd#304 F79 and F80: R541's refusal had only the bare use case UC25 to cite, and a move to the spec file the statement is in is a change with no effect that R535 names.

## UC26.12

Agent-settled (induced), cyber-sdd#304 F79 and F85: R537's root case, and the second root it refuses, are paths from the trigger; this extension is their home.

## UC26.13

Agent-settled (induced), cyber-sdd#304 F85: a parent with no name was not covered; a child needs a name, so the command refuses.

## UC26.14

Agent-settled (induced), cyber-sdd#304 F85: a name with no parent was built as a child of the root and is now stated.

## UC26.15

Agent-settled (induced), cyber-sdd#304 F79: R538's reading of an entry's path also holds for the entries of a functional spec the command creates; this extension is that path from the trigger.

## UC32.12

Agent-settled (induced), cyber-sdd#304 F79: R538's reading of a relative path is an alternate path from the trigger; this extension is its home.

## UC32.13

Agent-settled (induced), cyber-sdd#304 F80: moving an entry to the record it is already in (UC32.8, R497) is a change with no effect, which R535 now names.
