# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

Code compared with the spec up to f58d71c07f03b1841e4b510cc600bc6c1633785d.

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

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised the What section, as a subagent: it says project specs nest to any depth under the project (R413) and the command line works as an editor, each structural change rewriting every reference that names what moved (UC25, UC26, UC30).

Council 2026-12-19, cyber-sdd#289 Q314 O563: the nesting rules go in the spec now; the split of this spec itself, into a reference-resolution child and an interim-registry child (cyber-sdd#289 Q301 O532), is made with the built commands as their first real use (UC26 to create each child, UC25 to move each statement), and the README stays whole until then. O564 was not chosen. No statement places it: it is a step of the build, recorded as a design note in realization.md, since a criterion that names this spec's own split would be a task (V8).

Council 2026-12-19, cyber-sdd#289 Q331, the Council's own direction: "You are applying the Truss model wrong. Let's revert what you have changed about Truss. Let's focus on the registry and the project. Look at the project as a whole and update the registry as you resolve the references. We do support relative references, just like import statement do." Read as: the commands and the check read the project as a whole, and resolving the references and updating the registry happen in one pass over the project, the registry recording what was resolved (R434); a reference may be written relative to the citing file and resolves from the citing file's folder, as an import does, and a move or rename rewrites each relative reference that would no longer resolve, as an editor updates imports (R435, R436, cyber-sdd#289 Q313 O562). It withdraws cyber-sdd#289 Q322 (the Truss frame), cyber-sdd#289 Q323 O581, and cyber-sdd#289 Q325 O585; the commits that placed them were reverted (4e024195), and no statement here places them.

Council 2026-12-19, cyber-sdd#289 Q317: "q317: retract. nested specs exists. The parent contains references. Can make them the same by moving the references to a different file? I think still it is ok to differentiate them, but their difference are minimal." This retracts cyber-sdd#289 Q317 O580 (no spec kinds): project specs are still told apart as parent and child, the difference between them is small, and R413 stays as it was. The commands still keep each spec's link to its parent's terms and its table of children current (R438). Council 2026-12-19, cyber-sdd#289 Q333 O599: "q333: o599. it is better for spec-controller." A spec that is both a parent and a child carries a child's parts and the parts only a parent carries (R443). O600 (References move to a file of their own, so every spec has the same shape) and O601 (only the root carries References, and any spec with children adds the table of children) were not chosen.

An agent revised the What section, as a subagent, on cyber-sdd#289 F188 (C7, one home) and cyber-sdd#289 Q331: it keeps the problem and the outcome, and links the goals, use cases, and criteria that hold each rule instead of restating them. Each rule it dropped has its home: every change through the command line, and the refusal of a write that would leave an invalid reference, in G18 and R384; the check in G19; the successor repair and the mark to be removed in G20, R315, UC21.12, R406, and R407; the command called with direction in N11 and R343; resolution within one project in R385; nesting in R413; the editor's rewrites in UC25, UC26, UC30, R415, R436, and R439; the registry, its retired IDs, and no history in G23, N13, N18, UC29, R394, R395, and R405. The outcome now also names reading the project as a whole, relative references, and the registry recording what was resolved (cyber-sdd#289 Q331). No rule changed.

An agent added Q320 under Open questions, as a subagent, from cyber-sdd#289 Q320 O575, on cyber-sdd#289 F179: C9 holds this spec several specs' worth, and its split stays deferred to the built commands' first use (cyber-sdd#289 Q314 O563); it is kept open by the Council's choice, so it does not count against readiness. O576 was not chosen. An agent added Q332 under Open questions, as a subagent: which item a bare project-spec ID resolves to when the citing spec does not hold it, now that the project is read as a whole (cyber-sdd#289 Q331, cyber-sdd#289 Q319); R437 and UC24.11 assume O597, and parent R295 is amended to match.

Council 2026-12-19, cyber-sdd#289 Q332, the Council's own option O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". Read as: a bare ID is local, naming an item of the citing spec file; an item of another spec is named by a reference relative to the citing file, `<relative path>#<ID>`, as an import names another module; and the project is the scope the registry covers, knowing every ID used and retired in every spec of the project. O597 and O598 were not chosen. ID uniqueness across the tree (cyber-sdd#289 Q315 O565, V2, R303) is not changed by this decision. Q332 is answered and removed from Open questions.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of project specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of project specs). Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a code spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. Council 2026-12-19, cyber-sdd#289 Q337 O611: "q337: o611." Read as: a number after `#` always means an issue or pull request (R401); a declared key that is a feature folder name of the project is refused, unless it points to that same spec, so `x#R5` never means two things. O612 was not chosen. An agent placed these, as a subagent, in the statements whose entries below name each decision; the What section needed no change. An agent removed UC23.5 and R336, as a subagent: a bare ID now names an item of the citing file only, so no bare ID matches more than one file, and an ambiguous last folder name is refused as R340 says.

An agent relabeled the kept-open item Q320 as Q338, as a subagent: V3 flagged the label Q320, which 4e024195 removed from this spec and dfe01ceb added back, as a removed ID that labels an item again. Q338 carries the same item, cyber-sdd#289 Q320 O575 (C9 kept open; the split is the built commands' first use, cyber-sdd#289 Q314 O563), and keeps its kept-open form, so V9 does not count it. An agent added Q339 under Open questions, as a subagent, from cyber-sdd#289 Q335 O608: whether a code spec may declare the key `parent`; UC24.15 and R448 assume O613, and O614 is written. It is assumed.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent reworded, as a subagent, the sentence "A cited statement not defined here, such as R282 or R295, is the parent's" to the current rule: a bare ID names an item of this file, and an item of the parent is cited `parent#<ID>` (R437, R386, cyber-sdd#289 Q332 O603). The terms K1 to K11 and K13 and R282 and R295 in that paragraph are now written parent#K1 to parent#K11, parent#K13, parent#R282, and parent#R295.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root project spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised, as a subagent, the paragraph under the title: the terms and statements of the parent, the project's root project spec, are cited `#K1..#K11`, `#K13`, `#R282`, and `#R295`, and an item of the parent is cited `#<ID>`, no longer `parent#<ID>`; the range is written with `..` (cyber-sdd#289 Q359). It also revised the What section: the command line writes each reference it adds or rewrites in one form (R472), and a format command drops each duplicate a reference list holds (UC33, cyber-sdd#289 Q354 O645).

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Read as O682, on judge finding cyber-sdd#289 F237 (how far a qualifier carries): a qualifier covers the one ID written after it, or the braced group written after it, as `import { a, b } from 'x'` covers its names, as in `session#{R42, R43}` and `/#{R195, R286}`; a bare ID always names an item of the citing file, wherever it sits in the list; a decision or issue item qualifies nothing; and the formatter gathers the items of one file into one braced group. It retires the carry-forward of R338 and UC24.2, by which a bare ID took the qualifier of a qualified ID before it in the list, and it supersedes the agent choice cyber-sdd#289 Q370 O672 of the last Write (a range of the root written `#K1..#K11`, each end qualified): a range of another file is written inside a group, as `/#{K1..K11}`. It also settles cyber-sdd#289 F236 (where an added item goes: R482) and cyber-sdd#289 F241 (a qualified range: R481).

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Read as O679, on judge finding cyber-sdd#289 F246: an item of the root project spec is written `/#<ID>`, the `/` read as the root of the spec tree as an absolute import is; a shell leaves it alone where it reads an unquoted `#R282` as the start of a comment, so `sdd remove G20 #R282` can no longer run silently as a removal with no successor, and no folder can be named `/`. It settles and supersedes the tentative cyber-sdd#289 Q358 O655 (`#<ID>`, with nothing before the `#`), so UC24.8 and R414 are approved, and the statements judge finding cyber-sdd#289 F233 named for spelling a tentative form, UC25.11, UC30.13, R457, and the parent's R295, now cite an approved one.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". Read as O674, on judge finding cyber-sdd#289 F239: two items of one list whose covered statements overlap are a duplicate wherever each sits in the list, so overlapping ranges, as `R1..R5, R4..R8`, and a range inside a range, as `R1..R5, R2..R4`, fail the check; and as O663, on cyber-sdd#289 Q365: the formatter merges overlapping or adjacent ranges of one spec file into one range now, not later. The Council's earlier words on Q365, "q365 o662: that can be an improvement.", were asked again since O674 reverses O662; O663 withdraws the agent choice cyber-sdd#289 Q365 O662 of the last Write (the formatter does not merge overlapping ranges). cyber-sdd#289 Q366 O664 stands: an ID next to a range is not a check failure, and only the formatter changes it.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." The Council's message labels it "q364 o658"; it answers Q363, whose agent choice O658 of the last Write had a project spec cite a code spec's item by a path relative to the citing file. Read as O680: a project spec keeps, at the top of its file, a keyed record of the code specs it cites by key, as the components or code that implement it, the mirror of a code spec's `implements:`, and cites their items `<key>#<ID>`; a relative path stays valid when read, and the form a command writes is the key (R472, R487). It supersedes O658. The record's name, `implementedBy:`, is an agent's choice.

Council 2026-12-19, on cyber-sdd#289 F244, the Council's words: "Reword R446 (Recommended)". Read as: since cyber-sdd#289 Q356 O650 has a command add an `implements:` entry for a file a code spec only cites by key, a code spec's `implements:` maps each key to a file the spec implements or cites by key (R446, UC24.13).

An agent revised, as a subagent, the paragraph under the title: the parent's terms are cited `/#{K1..K11, K13}` and its items `/#<ID>`, several as one braced group (cyber-sdd#289 Q372 O682, Q373 O679); and the What section: the format command also groups and merges a list's items (UC33). An agent removed, as a subagent, UC20.10, UC20.11, UC24.2, UC33.4, and R338, which rested on the carry-forward cyber-sdd#289 Q372 O682 retires: R338 is replaced by R481 and UC24.2 by UC24.18, which qualify several IDs with one qualifier by a braced group; UC20.10, UC20.11, and UC33.4 have no successor, since with a bare ID local wherever it sits no add, removal, rewrite, or drop changes what another item names. Each citing statement's entry names the removal.

Council 2026-12-19, cyber-sdd#289 F234, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." and cyber-sdd#289 F235, F238, F240, F242, F243, F245, and F247. An agent fixed, as a subagent, each in the statements whose entries name it: the root realization's key form in the parent and in implement (F234, recorded in their own records); the write form of a realization key and an Untraced line (F235, R472, UC24.17); a deterministic formatter (F238, R474..R478); ranges under a move and an update's removal (F240, UC20.12, UC25.13, R485, R486); a realization key as its whole section and the resolution of a bare ID in an edge's annotation (F242, R483, R484, UC24.16); a verdict row's `Inputs` cell as hash inputs, not references (F243, R480, after reading `src/verdicts/hash.spec.md`, whose cell lists `<path>@<hash>` inputs and goes stale when one changes); the test-name and recorded-beside cases of the bare-ID write form (F245, R472, UC24.17); and the bold `**serves:**` bullets of code specs, which the parent's R286 quotes as `parent#R6`, left as they are with a design note in realization.md (F247). No Council question was raised for these.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Read as O715: every spec file may carry two keyed records, `implements:`, the files it implements, as a code spec implements a project spec, and `imports:`, the files it names only to cite their items; the keys of both are cited `<key>#<ID>`, an `implements:` entry also being an import, and a key is unique across both records of one file (UC24.12, UC24.13, R445, R446). The project spec's `implementedBy:` record placed for cyber-sdd#289 Q363 O680 is dropped: who implements a project spec is read from the code specs' `implements:`, which the registry can derive, and a project spec that cites a code spec's item declares it in its `imports:`, which carries out O680's "import syntax to key them". A command that needs a key the citing file lacks adds an `imports:` entry and says so (R473). This supersedes O680's `implementedBy:` record, and the Council's earlier rename of `implementedBy` to `implemented-by` is moot. It also supersedes the wording of R446 and UC24.13 the Council approved on cyber-sdd#289 F244, "implements or cites by key": citing only now goes to `imports:`. Judge findings cyber-sdd#289 F259 and F260, on `implementedBy:`, dissolve with it; cyber-sdd#289 F255 is settled in R320 and R322, which name a key of the file's `implements:` or `imports:` record. cyber-sdd#289 Q378 is moot under this decision and nothing places it.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. Read as O716: `/` means the project's tree of project specs, `.agents/spec/`, throughout, so `/billing#R7` names R7 of `.agents/spec/billing/` and `/billing/invoices#{R1..R4, R9}` items of its child, as `/#R12` names the root's (UC24.1, R337). It changes the write form (R472, UC24.17) and the read form (R337, UC24.1, UC24.4), and supersedes cyber-sdd#289 Q355's unrooted folder path, `a/b#UC1`, now `/a/b#UC1`. An agent chose, with the fewest changes, that the unrooted path and the last folder name alone stay valid on read while they name one project spec (UC24.20, R489, induced), as cyber-sdd#289 Q360's "short names need to be resolvable" kept them; it is put to the Council as cyber-sdd#289 Q390. This spec's own project spec items that illustrate the write form are rewritten rooted; its realization's Untraced lines, `spec-integrity#R<n>`, stay in the unrooted read form until a command rewrites them.

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. Read as O706, on judge finding cyber-sdd#289 F252: `UC20..UC22` covers UC20, UC21, and UC22 and no `UC21.<m>`, `UC21.1..UC21.5` covers UC21.1 to UC21.5, and two items are next to each other only at the same level (UC24.21, R490, R475).

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Read as O708 with the Council's addition, on judge finding cyber-sdd#289 F254: removing a spec file that another file's `implements:` or `imports:` names follows the to-be-removed approach of a statement's removal (cyber-sdd#289 Q305 O544, Q307 O547, `sdd.removing`): the first removal marks the file to be removed and names each entry and citer; the agent adjusts them; a second removal completes it and drops, in the same all-or-nothing change, each entry no `<key>#<ID>` uses, and it is refused while one still does (UC27.9, UC27.10, R494, R495). UC27.8 and R488, which dropped an `implementedBy:` entry, are removed with UC27.10 and R495 as their successors.

Council 2026-12-19, cyber-sdd#289 Q387: the Council confirmed as approved that the old `#<ID>` root form no longer resolves and that a qualified range is written only inside braces. UC24.8, R414, UC24.18, and R481 already held that state; their entries record the confirmation.

An agent removed, as a subagent, UC24.19 and R487, the project spec's `implementedBy:` record (cyber-sdd#289 Q388 O715), with UC24.12 and R445 as their successors, which now resolve a `<key>#<ID>` item through either record of any spec file; and UC27.8 and R488 (cyber-sdd#289 Q386 O708), with UC27.10 and R495 as their successors. Each citing statement's entry names the removal, and root R295 is revised in its own record.

Judge round 15, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F248 (R457's `/#<new ID>`); F249 (R474 and UC33's first clause limited to items that name the same statement or are written alike where no range covers the other, and a range covering only its own spec file's IDs, UC24.21, R490); F250 (an add or a remove matched by the same statement or the same range as written; an added item that covers a statement in common is refused, UC20.13, R492; a range removed that the list does not hold as written is refused, UC20.12, R486); F251 (a braced group's members count as items, R491, a group of one range keeping its braces); F253 (realization edge annotations rewritten on a move and a renumbering, R483, R370, R323); F256 (the write commands take reference forms and refuse an ambiguous bare ID, R493, UC20.14, UC21.16, UC22.10, UC25.14); F258 (UC24.8's "in a project spec's file, a realization key, or an Untraced line"); and F261 (R482's "the first such group in list order"). No Council question was raised for these.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q390, whether the unrooted project spec path and the last folder name alone stay valid on read (O719 both stay valid, chosen, UC24.20, R489; O720 only the rooted form resolves, so UC24.14, R447, UC26.9, R439, UC26.10, UC30.12, and R449 could go and every unrooted reference, this realization's keys among them, is rewritten; O721 the unrooted full path stays and the last folder name alone goes); cyber-sdd#289 Q391, whether an `imports:` entry may name a file that is not a spec, as a research dossier's `evidence.md` (O722 spec files only, as `implements:`, chosen, UC32.5, R469; O723 any file whose items are cited); cyber-sdd#289 Q392, whether a spec file that no entry names, but whose statements are cited, is also marked to be removed (O724 no, UC27.2 and R383 refuse it as before, chosen; O725 yes, marked as UC27.9 marks a named file); cyber-sdd#289 Q393, what adding an ID that a range of the list covers does, as R3 to a list that holds `R1..R5` (O726 refused, naming the range, chosen, UC20.13, R492, as an overlapping range is; O727 said to be carried already, changing nothing, R348); cyber-sdd#289 Q394, how an entry moves from `imports:` to `implements:` while its key is in use, since a removal is refused while the key is used and an add is refused for a key already declared (O728 UC32 moves an entry between the records, keeping its key, chosen, UC32.8, R497; O729 no move, the agent rewrites each use, removes the entry, and adds it to the other record); and cyber-sdd#289 Q395, what else a spec file's mark to be removed does (O730 the check warns of it and a command refuses a new reference or entry to it, and the mark can be withdrawn, as for a marked statement, chosen, UC27.11, R496; O731 the check warns of it only).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised, as a subagent, the paragraph under the title: the parent's items are cited through the key `parent`, which the file's new `implements:` record declares as `../README.md`, the file on disk, as parent#R282 and parent#{K1..K11, K13}, no longer `/#<ID>`; and the file opts into `ail` through `metadata.ail` in that front matter (parent#{R284, R301}) in place of the `<!-- ail 1.0 -->` line.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Read as O744: a reference names no root and no absolute path, and nothing falls back; the part before a `#` is a key, always one the citing file's `implements:` or `imports:` declares (in `sdd.decided-by`, its `sources:`) and never a folder; a path beginning `./` or `../`, read from the citing file; a path holding a `/` or a `.`, read from the skill root inside a skill and from the citing file's folder outside one (cyber-sdd#289 Q405 O753, quoted below); or a path beginning `~/`, read from the home folder; a path with no `#` cites the whole file. The root project spec is cited through a key as any file is, as parent#R282 through `implements: parent: ../spec.md`, `parent` being an ordinary key (cyber-sdd#289 Q361). The project stays the scope of the registry and of ID uniqueness, with no path syntax (R385). It supersedes cyber-sdd#289 Q373 O679 (`/#<ID>`), Q389 O716 (the rooted folder path, as `/billing#R7`), Q355 (the folder path from the spec folder), the reading of Q360 that short names must resolve, the agent choice Q390 O719 (the unrooted path and the last folder name valid on read), the feature-name part of Q337 O611 and Q342 O619 (a key equal to a project spec's folder name refused, and a folder name equal to a key), what remained of Q316 O567 (a feature named by its folder), and Q345 O628 (an item of the root written `/#`, never relative and never through `parent`). Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Read as O753, with the Agent Skills specification's "use relative paths from the skill root" (https://agentskills.io/specification, File references).

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q403 O749, the Council's words: "q402 q403: ok.": a relative, skill-root, or `~/` path followed by `#` stays valid when read. Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Read as O755: a key follows the Agent Skills `name` rule. Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. They change the write form (UC24.17, R472, R473), the key rule (UC24.13, R446), and the command line (R493, which resolves judge finding cyber-sdd#289 F265), and add UC32.9 and R504 (judge finding cyber-sdd#289 F266).

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." They place a realization's `implements:` and `imports:` (UC24.25, R484), replacing R484's implicit "the project spec beside it", and add a realization's own records and edge annotations to what a move rewrites (R458, R461, R473, R483; judge finding cyber-sdd#289 F267).

Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Read as O757 with Q407, O760, O762, and O765: `sdd.from` and `sdd.serves` hold only references that resolve, and the decisions a statement rests on move to a new annotation field, `sdd.decided-by`, each item a source, `<key>#<number>` with the key declared in a `sources:` record or `Council <YYYY-MM-DD>`, optionally followed by one label, unbraced, or a braced group of labels, every label after a source (UC24.24, R501, R502). It supersedes, for `sdd.from`, cyber-sdd#289 Q297 O523's bare `Q` and `O` labels checked by form, Q337's "a number after `#` is an issue", the issue form of UC24.7 and R401, the clauses "a decision or issue item qualifies nothing" of G21, UC24.18, and R481, and N17's placing of the decision IDs of this field in a later increment. The annotations of this spec, and of every other, still hold their decision items in `sdd.from`: the statement form allows no `sdd.decided-by` key yet, so they move when the migration the realization's design notes name runs, and this Write left them as they are.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Read as O734: a range whose ends differ in level, in their use case at an extension level, or in prefix does not resolve; the check reports it and the format command never forms one (UC24.21, R490, R475; judge finding cyber-sdd#289 F264). cyber-sdd#289 Q385 O706 stays.

An agent removed, as a subagent, each statement the decisions above leave without a rule: UC24.1 and R337 (the rooted folder path), UC24.4 and R340 (a rooted path or a last folder name refused with candidates), UC24.5 and R386 (an undeclared `parent#<ID>` read as a folder name), and UC24.8 and R414 (`/#<ID>`), each with UC24.12 or R445 as its successor; UC24.6 (an item of another project qualified by where it lives) and UC24.7 and R401 (an issue reference in `sdd.from`), with UC24.24 or R501 as successor; UC25.11 and R457 (a moved reference to the root written `/#`), with UC25.7 or R454 as successor, and UC30.13, with UC30.11; and, with no successor, UC24.14 and R447 (a key equal to a folder name), UC24.20 and R489 (the unrooted path and the last folder name on read), UC26.9 and R439 (rewriting a last folder name a new project spec makes shared), and UC26.10, UC30.12, and R449 (a folder name equal to a key). Each citing statement's entry names the removal, and the realization's Untraced lines for the removed criteria go.

Judge round 16, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F262 (G21's last clause, rewritten to the new model); F263, which dissolves with the fallback cyber-sdd#289 Q396 O744 removes; F264 (UC24.21, R490, R475, under Q397 O734); F265 (R493, under Q398 O737); F266 (UC24.13, UC32.9, R504, under Q399 O738); F267 (UC24.25, R484, R473, R483, R458, UC25.8, R461, under Q400 O741 and Q402 O747); F268 (UC18.10, UC25.15, R506); F269 (UC23.18, R507); and F270 (UC27.11, R496). F271, UC32's Trigger adding "or moves one to the other record", is not applied: the Trigger is approved, and the move it would name rests on the agent choice cyber-sdd#289 Q394 O728, so adding it would put an agent choice under an approved state; it is left for the Council, and UC32's Inputs and UC32.8 already carry the move.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q411, how a command names a key it adds to `imports:` (O766 derived from the file or folder name in kebab case, made unique with `-2`, `-3`, chosen, R498; O767 the caller names it, and a command that needs one it was not given refuses; O768 derived from the file's whole path); Q412, whether a key is unique across `implements:`, `imports:`, and `sources:` (O769 across all three, chosen, UC24.26, R503, as a cold reader suggested; O770 the `sources:` keys apart); Q413, the form of a realization key (O771 the bare `R<n>`, chosen, UC24.27, R505; O772 `<key>#R<n>` through the realization's `implements:` key, as `spec#R5`; O773 keep `<feature>#R<n>` as a form of its own); Q414, whether a key `parent` stays limited to the root project spec (O774 keep UC24.15 and R448, chosen as the fewest changes; O775 remove both, since their reason, a second meaning of `parent#`, went with the built-in `parent#`, and the limit keeps a project spec nested below a child of the root from naming its own parent `parent`; an agent recommends O775); Q415, in which increment the check covers `sdd.decided-by` (O776 the first, chosen, R508; O777 a later one, with only the syntax fixed now); and Q416, whether a commit and a URL stay items of `sdd.from`, checked by their form, since the Council's list of what those lists hold names statements, keys, paths, and whole files (O778 they stay, chosen, root R295 unchanged on them; O779 they leave `sdd.from` as decision items do).

Council 2026-12-20, cyber-sdd#289 Q418 O782, the Council's words: "ok with q411 to q423." Read as O782, on judge finding cyber-sdd#289 F276: a child project spec declares its parent under `imports:`, not `implements:`. An agent moved, as a subagent, this file's front-matter entry `parent: ../README.md` from `implements:` to `imports:`, and revised the paragraph under the title to say so (R509).

Council 2026-12-20, cyber-sdd#289 Q411 to Q423, the Council's words: "ok with q411 to q423." Each answer is read as its chosen option: Q411, the spec states only the property of a derived key (R498, judge finding cyber-sdd#289 F283); Q412 O769, Q413 O771, and Q415 O776 confirm the agent choices UC24.26, R503, UC24.27, R505, and R508, set approved; Q414 O775 removes the limit of a key `parent` to the root project spec (UC24.15, R448, with UC26.11, UC32.1, R467, and R473 dropping their mention of it; judge findings cyber-sdd#289 F279 and F280, F280 moot); Q416, answered by Q417 O780, keeps a URL and a commit ID in `sdd.from`, recognized by their form before the path rule (UC24.28, R510, UC24.10, UC24.22, R499; judge finding cyber-sdd#289 F272); Q418 O782 has a child project spec declare its parent under `imports:` (UC24.12, UC24.29, R509, this file's front matter; judge finding cyber-sdd#289 F276); Q420 O788 has a move copy the source spec's `sources:` entry for a decision key the destination lacks, refused on a key clash (UC25.16, R511; judge finding cyber-sdd#289 F278); Q421 O790 covers `sources:` edits by extending UC32 and lets create and update add `sdd.decided-by` items, refusing invalid ones (UC32, UC32.2, UC32.3, UC32.10, R465, R466, R516, UC18, UC18.11, UC20, UC20.15, R512; judge finding cyber-sdd#289 F278); Q422 O792 names the move between `implements:` and `imports:` in UC32's Trigger, confirming cyber-sdd#289 Q394 O728 (UC32.8, R497 set approved; judge findings cyber-sdd#289 F271 and F279); and Q423 O794 gives `sdd.decided-by` a file source (UC24.24, R501, R508; judge finding cyber-sdd#289 F282). Q419 O786 is answered in the URL form of Q424 O803, below.

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" Read as O786 in the URL form of O803: a relative path that crosses the project's boundary is refused, since a project installed on its own, as from npm, lacks the other project's files, and an `imports:` entry may name a spec file of another project, for now, as the URL of that specific file; the lasting form is deferred. It widens UC23.18, UC32.5, R469, and R507 in that form, and places UC24.30 and R513, with UC24.12, UC24.13, R445, and R446 taking the URL entry. Council 2026-12-20, cyber-sdd#289 Q425: deferred; naming another project by its package name, and specs shipped in npm packages, are not specified. An agent chose, as a subagent, how the check treats a URL entry and each item through it, and whether a command may add one (UC24.31, R514, UC32.5, R469), each put to the Council below.

Judge round 17, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F273 (an item beginning `/` excluded from the skill-root path, UC24.22, R499); F274 (the records removed with a spec file, its own realization among them, do not count as another file naming it, UC27.2, UC27.9, UC27.10, R383, R494, R495); F275 (a realization's own `implements:` and `imports:` are held to a spec file's records by the check, UC32's commands, and a move, UC32.11, R515); F281 (the walk up to a skill root stops at the project's folder, UC24.22, R499); and F284 (the migration items of the realization's design notes gain the bare parent IDs of child specs, the project-rooted paths, and the root realization's front matter). No Council question was raised for these.

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q426, whether a child project spec's `implements:` entry naming its parent is enforced (O804 the check reports it and a command refuses to add it or move it there, chosen, UC24.29, R509; O805 the rule is stated and nothing enforces it); Q427, how the check treats an `imports:` entry written as another project's URL and each `<key>#<ID>` through it (O806 the entry and each item checked by form, items not resolved and never rewritten, chosen, UC24.30, UC24.31, R513, R514, as N20 and cyber-sdd#289 Q300 O530 keep other projects' content out; O807 the check fetches the file and resolves the items); Q428, whether a command may add such an entry (O808 the agent adds it through UC32, checked by form, and no command adds one on its own, chosen, UC32.5, R469, R514; O809 no command writes one, it is written by hand only); Q429, whether the refusal of a relative path that leaves the project covers every reference path or only `implements:` and `imports:` entries (O810 the entries only, chosen as the fewest changes, so `sdd.from` paths into the repository's `.research/`, as in N16, R362, and R435's example, stay valid; O811 every path, since the Council's reason, an installed project lacks the files outside it, holds for any path, and those paths become URLs; an agent recommends O811); and Q430, on the Council's note that a realization is in effect the project spec's `implemented-by`, whether the realization keeps its `implements:` entry for the project spec beside it (O812 keep it, as cyber-sdd#289 Q402 O747 set, the realization being an implementer that names what it implements, with no reverse link in the project spec, chosen, nothing changed; O813 drop it, the realization's place beside the project spec being its link; an agent recommends O812, and found only F274's case, the realization counted as another file naming its spec, to adjust, fixed in UC27.9).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On the decided-by items, the Council's words: "f288: all of them are references, shouldn't they follow the name logic already?", and on a URL entry moved into `implements:`: "f286: why move is refused?" Read as O816: `implements:`, `imports:`, and `sources:` are each a record from key to a reference in any form a reference takes, a relative path, a path from the skill root, a path from the home folder, or a URL, a URL checked by its form only; the one refusal of a form is a relative path that leaves the project (Q429 O811); and every item that cites through a key, the `sdd.decided-by` items included, follows one set of rules for adding, removing, duplicates, braced groups, moves, and re-keys. A URL in `implements:` was refused for no reason, so that refusal goes, and with it the refusal of a move of a URL entry into `implements:`. An agent revised, as a subagent, G21, N17, UC18.11, UC23.18, UC24.12, UC24.13, UC24.17, UC24.24, UC24.30, UC24.31, UC25.7, UC25.8, UC30, UC30.10, UC32, UC32.2, UC32.5, UC32.8, R320, R322, R436, R440, R445, R446, R454, R458, R465..R469, R472, R473, R497, R498, R501, R502, R507, R508, R512, R513, and R514, and placed UC24.33 and R518. An agent removed, as a subagent, R516 and UC32.10 (a `sources:` entry must be a URL), with R469 and UC32.5 as their successors, which now hold what an entry of any record is held to; and R511 and UC25.16 (a move copies the source spec's `sources:` entry for a key the destination lacks, refused on a key clash, cyber-sdd#289 Q420 O788), with R454, R458, and R473, and UC25.7 and UC25.8, as their successors, which now move a `sdd.decided-by` item through a key as any item through a key moves, under the agent choice cyber-sdd#289 Q436 below. The file source `<path> D8` of cyber-sdd#289 Q423 O794 is replaced by a reference to the file's item, `<key>#D8` through a `sources:` key or `<path>#D8`, as the Council's words directed an agent to try, under the agent choice cyber-sdd#289 Q433 below. No statement cited the removed ones but each other.

Council 2026-12-20, cyber-sdd#289 Q429 O811, the Council's words: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." It scopes judge finding cyber-sdd#289 F291. Read as O811: the refusal of a relative path that leaves the project covers every path the project's files hold, a `sdd.from`, `sdd.serves`, or `sdd.decided-by` item and every record entry among them, since the Council's reason, an installed project lacks the files outside it, holds for any path; a file outside the project, as the repository's `.research/` dossiers outside `packages/cyber-sdd`, is named by its URL. An agent placed, as a subagent, UC24.32 and R517, and revised G21, UC24.10, UC24.30, UC32.5, R385, R435, R469, R507, and R513; it rewrote this spec's own such paths as URLs: the sources of N16 and R362, and the examples of R435 (now a dossier beside the citing file) and of UC24.24 and R501 (now `research#D8`). A path from `packages/cyber-sdd/.agents/spec/spec-integrity/` to `../../../src/` stays inside the project. The root realization's link to ADR-0040, which leaves the project, is rewritten as its URL too, and root R295 is revised in its own record.

Council 2026-12-20, cyber-sdd#289 Q426 O804, the Council's words: "q426: o804, as the check here is specific to sdd, and sdd knows the different meaning of `implements` and `imports`. We know that child spec (i.e. nested project spec) doesn't implement anything. If the check is generic AIL syntax check, then I agree that it should not." Read as O804: the check reports a child project spec's `implements:` entry for its parent and a command refuses it, since sdd knows the meanings of `implements:` and `imports:`. The agent choice is confirmed: UC24.29 and R509 are set approved, their text unchanged.

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819: the check stays offline and checks a URL entry by its form only; a command of its own fetches each URL entry and reports it verified, broken, or unverified, an unverified entry being a note and never a failure, and the registry keeps no result. An agent placed, as a subagent, UC34 with UC34.1 to UC34.5, and R520 to R523, and revised UC24.31, R514, and UC29's Trigger.

Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Read as O818, on the Council's question why no command added such an entry: the reason was only the agent choice O808, and nothing in the spec needed it. A command that writes a reference takes a key and a URL from the agent and adds the entry in the same change, and never derives a URL, since another project's files are not in the registry. An agent placed, as a subagent, UC20.16 and R519, and revised UC24.31 and R514; a re-key still rewrites each item through a URL entry (R465, judge finding cyber-sdd#289 F286).

Council 2026-12-20, cyber-sdd#289 Q430 O812, the Council's words: "q430: ok. does `realization.md` covers child spec? In that case need more than `spec: ./spec.md`." Read as O812: a realization keeps `implements: spec: ./spec.md`, since a realization covers only its own project spec, the root's by parent#R190, and a project spec nested below it has a realization of its own. An agent added, as a subagent, that statement to UC24.25 and R484.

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

Council 2026-12-20, cyber-sdd#289 Q439 to Q442, the Council's words: "ok", to the recommendations O835, O836, O840, and O841, and on Q441: "um... your aced "implements" sdd should apply to child spec too. The question is whether the word `implements` creates confusion or not." Each is read as its option: Q439 O835, a command writes an item of any file, a spec file or not, through the key the citing file declares for that file, `implements:` or `imports:` for a statement or file item and `sources:` for a `sdd.decided-by` item, adding an entry when none exists (R473, R498), and writes a relative path only for a file inside the project that no record declares; it settles judge finding cyber-sdd#289 F292 (UC24.17, R472, UC30.11, R436). Q440 O836, the verifying command also verifies a URL written inline in `sdd.from` or another reference list, a URL of the citing file's own repository read locally and a `#<ID>` fragment checked as a cited ID (UC24.28, R510, UC34, UC34.4, UC34.6, UC34.7, R523, R524, R525). Q441 O840, the rule stays: any project spec, a child or the root, may declare under `implements:` a spec whose statements it carries out, and the one refusal is a spec's own parent under `implements:` (UC24.29, R509; no statement said a child project spec implements nothing). Q442 O841, the record name `implements:` stays, after a cold-reader check (Haiku and Sonnet, 2026-12-20) split between `implements:` and `fulfills:`, both readers finding the contrast with `imports:` clear and one asking that each record be defined in one sentence; G21 now closes with those definitions, and UC24.12, UC24.13, and R446 use the same words.

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F292 (settled by Q439 O835, above); F293 (a move adds a URL entry with the URL the source's entry holds, under a key R498 derives, UC24.31, R514); F294 (the working tree is read only for a URL that names the default branch, and a URL pinned to another branch, a tag, or a commit is read from the local git objects or fetched, UC34.6, R524); and F295, which does not count (an `implements:` URL entry whose file holds no spec is reported broken, UC34.9, R527). On the same round, an agent revised, as a subagent, the paragraph under the title: "This spec carries out parent#{R282, R295}" now reads "This spec serves parent#{R282, R295}", since a child's relation to its parent's statements is `sdd.serves`, not implementation.

Stale content an agent fixed, as a subagent, on the Council's standing rule to fix what is found rather than defer it: the What section named the check and the format command but not the verifying command placed in round 19 (UC34), and now names it; R498 named only an added `imports:` entry, while R473 also adds a `sources:` entry, and now names both; and the realization's design note on the format command's optional rewrite of a path into `<key>#<ID>` named only a spec file's item, and now names an item of any file, a key being added only for a spec file's item (cyber-sdd#289 Q439 O835).

Agent choices, each the fewest-changes fit, put to the Council and not approved: cyber-sdd#289 Q443, how a command writes an item of a file inside the project that is not a spec when no record of the citing file declares it (O843 as a path relative to the citing file, chosen, as the words of O835, "a path written only when no record declares the file", have it, UC24.17, R472; O844 add an `imports:` entry for it as R473 does for a spec file, so every item of another file is written through a key; an agent recommends O843, the Council's words); Q444, how a command writes a reference to a whole file (O845 as a path relative to the citing file, as before, chosen, since no form names a whole file through a key, UC24.17, R472; O846 a new form, a bare key naming the whole file its entry names; an agent recommends O845); Q445, how the verifying command treats a URL item whose fragment is not an ID, as a heading anchor (O847 it checks only that the file is reached and notes the fragment as not checked, chosen, UC34.8, R526; O848 it reports the item broken; an agent recommends O847, since a heading anchor is no statement the spec set cites); Q446, what the verifying command reports for an `implements:` URL entry whose file holds no spec (O849 broken, chosen, as R469 refuses such a path, UC34.9, R527; O850 a note, as an unverified entry is; an agent recommends O849); and Q447, how the verifying command reads a same-repository URL pinned to another branch, a tag, or a commit that the local git objects do not hold (O851 it fetches the file, and reports the URL unverified when neither reaches it, chosen, UC34.6, R524, reading judge finding cyber-sdd#289 F294's "or fetched"; O852 it reports the URL unverified without fetching; an agent recommends O851).

Council 2026-12-20, cyber-sdd#289 Q443 to Q451, the Council's words: "ok", to the recommendations O844, O847, O849, O851, O854, and O857; on Q444: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?"; on Q450: "I don't think we need anything special for `sdd.from` or `sdd.serves`. It should support URL by default?", read as O861; and on Q451, the option put to it on the `$` idea: "q451 o864." The rule they settle together: every reference to another file that a command writes goes through a key the citing file declares, an entry added under a key R498 derives when none does; and a URL is a reference form valid anywhere a reference is. Each is read as its option: Q443 O844, in place of the agent choice O843, an item of a file inside the project that no record declares gets an `imports:` entry and is written `<key>#<ID>`, with no relative-path exception (UC24.17, R472, R473, UC30.11, R436); Q444 O846, a whole file is named by its key alone, as `research` in `sdd.from: research, R12`, told apart from a bare ID by the key rule, after a cold-reader check (Haiku and Sonnet) read it correctly at confidence 4 and split on the alternatives `research#` and `research#*` (G21, UC24.10, UC24.12, UC24.34, R528, and parent R295); Q451 O864, no sigil marks a key, a `$key` form having been tested and rejected for shell expansion and for GitHub's inline math in visible prose (UC24.34, R528); Q445 O847, Q446 O849, and Q447 O851, the agent choices of round 21, approved (UC34.8, R526, UC34.9, and R527 set approved; UC34.6 and R524 cite O851); Q448 O854, on judge finding cyber-sdd#289 F296, a URL item the agent gives with no record declaring its file gets an entry holding the URL under a key derived from the file's name, a key derived from a URL being no URL derived, so R514 allows a derived key on an update as on a move (UC24.31, R514, R473, R498); Q449 O857, on judge finding cyber-sdd#289 F297, a child project spec's entry for its parent is not required, `parent` being an ordinary key (cyber-sdd#289 Q414 O775) added when something first cites the parent, and a move rewrites its path so it keeps naming the same file, the agent re-keying it through UC32 when the name then misleads (the opening paragraph, UC24.12, UC24.29, R509, UC26, R377, UC30, R462); Q450 O861, a URL is valid in every reference list, `sdd.from`, `sdd.serves`, and as the source of a `sdd.decided-by` item, as in the records, so R525 verifies every inline URL and nothing excludes one, which settles judge finding cyber-sdd#289 F298 (UC24.24, R501, UC24.28, R510, UC34.3, R522). R499 needs no text change: it reads no URL as a path by R510, whose `sdd.from` scope was the exclusion F298 found.

Each change was made at the level of its rule: the write form is stated once, in UC24.17 and R472, and carried to every file and every item through a key by R473, in place of a clause for each kind of file; and the key alone is held to every rule for an item through a key by one sentence of UC24.34 and R528, in place of a clause each in R440, R465, R466, R494, and R495.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent fixed, as a subagent, each in the statements whose entries name it: cyber-sdd#289 F296, F297, and F298, settled by Q448 O854, Q449 O857, and Q450 O861 above; the third part of F297, which an agent settled: a move that would put a project spec under a spec its `implements:` declares is refused, as R509 refuses that entry to a child (UC30.3, R417, UC24.29, R509); and F299: the verifying command's note on a URL that names a file of the project itself covers an item written inline as well as an entry (UC34.2, R522).

Spec-integrity unit 8c, the decisions of sdd.from move to sdd.decided-by. Updated through the command: removed sdd.from cyber-sdd#289 Q153 O379; removed sdd.from Council 2026-12-18; removed sdd.from Council 2026-12-19; removed sdd.from cyber-sdd#289 Q149 O370; removed sdd.from cyber-sdd#289 Q150; removed sdd.from cyber-sdd#289 Q152 O378; added sdd.decided-by cyber-sdd#289 Q153; added sdd.decided-by cyber-sdd#289 O379; added sdd.decided-by Council 2026-12-18; added sdd.decided-by Council 2026-12-19; added sdd.decided-by cyber-sdd#289 Q149; added sdd.decided-by cyber-sdd#289 O370; added sdd.decided-by cyber-sdd#289 Q150; added sdd.decided-by cyber-sdd#289 Q152; added sdd.decided-by cyber-sdd#289 O378.

## G17

Council 2026-12-19, an agent placed this (induced) on "the graph needs to be complete".

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Removed the lifecycle edges; the graph checks the current state only.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): the graph holds the current state, and the sentence now links N13, the one home of "no history" (cyber-sdd#289 F113).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F136: the graph is complete for the reference kinds G22 covers in each of its increments, not for every kind at once.

On judge finding cyber-sdd#304 F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the goal said every reference of the kinds G22 covers is an edge, while R530 and UC24.36 hold that a wildcard has no edge (settled by cyber-sdd#304 Q3 O7). It now excepts the wildcard placeholder (R530). It stays induced.

On judge finding cyber-sdd#304 F15 (round 24, on debac0cf), a level finding, settled by the agent. An agent revised this (induced), as a subagent: G17 named only a wildcard as a reference with no edge, yet URL items, items through a URL-keyed entry, commit IDs, and `sdd.decided-by` sources and labels also name no statement and are held by their form (UC24.24, UC24.28, UC24.31, UC24.36). It now states the rule: a reference that names a statement is an edge, and one that names none is held by its form. The wildcard clause and the R530 cite are dropped, R530 keeping the case. It stays induced.

Judge round 25 (cyber-sdd#304 F17), agent-settled: G17 gave a status only to a reference that names a statement and to four kinds held by form, leaving record entries, a key alone, and items of a file that is not a spec (`research#D8`, `evidence#E07`) with none. An agent revised this: every reference that names no statement is held by what it names, a file, an item of a file that is not a spec, or its form alone, as UC24 says; the goal points at UC24 instead of listing its cases (Level).

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F136.

## G18

An agent placed this (induced) on the Council's words of 2026-12-18 and 2026-12-19: "every changes need to go through the graph" and "crud needs to go thrugh the code to make sure the spec does not get to an invalid state". Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok". Council 2026-12-19, Q282 O490, on F145: `code-controller` writes only through the command (R345), so the statement also names the creation and removal of a spec file, project or code; approved under Q282 O490.

## G19

An agent placed this (induced) on the Council's words of 2026-12-19: "We should have a validation/check command to make sure the graph is in valid state." The code-spec reach is cyber-sdd#289 Q146 O364. Approved, Q153 O379: "ok". Q286 O498 made a duplicate list item invalid. Q350 O637: "o637. they are the same.", so two items naming one statement in any form are duplicates, as is any item written alike. Q354 O645: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Q371 O674 and Q365 O663: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)", so items covering a statement in common are duplicates. All approved by the Council 2026-12-19.

Updated through the command: text.

## G20

An agent placed this (induced) on the Council's decisions cyber-sdd#289 Q145 and cyber-sdd#289 Q151 O374: cite the removed ID's successor, drop only when there is none.

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that." Added that the command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): it no longer says "no history is stored" but that the graph keeps none (N13), and it cites R282 as the home of the successor rule (cyber-sdd#289 F113).

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: the clause "and is dropped only when there is none" is gone; when there is no successor and anything still cites the statement, the command marks it to be removed and the agent repairs each citer before a second removal completes it (UC21.12). It cites the decision in its `sdd.from`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F188 (C7, one home): it is cut to its goal. The rules it restated have their homes: the successor rewrite at a removal or a renumbering in parent R282, R315, and R323; no history in N13; the mark to be removed and the second removal in UC21.12, R406, and R407.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F188.

## G21

An agent placed this (induced) on cyber-sdd#289 Q152 O378; approved by the Council 2026-12-19, Q153 O379: "ok". Q332 O603 makes a bare ID local; Q335 O608: "The implements declares an alias which the reference can use as the key." Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Q372 O682 (a qualifier covers one ID or a braced group): "Let's work on that syntax to eliminate any ambiguity." Q396 O744: "shouldn't have fallback" and "The only other thing we should support is home folder, i.e. `~/<path>`." Q405 O753: "we should be compatible with the skill spec when possible." Q432 O816: "The syntax should support all format (unless it doesn't make sense for a specific case)." Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." Q442 O841: "ok", so `implements:` keeps its name and each record is defined in one sentence. Q444 O846: "q444: ok with o846." and Q451 O864: "q451 o864." let a key alone name a whole file. cyber-sdd#304 Q6 O14: "q6: I think o14 is right, but try it out". cyber-sdd#342 Q35 O52 Q38 (2026-12-23): `sources:` goes away into `imports:`, and a key is valid in every reference list; the Council approved these exact words. Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## N11

First (assumed): the boundary with `spec-controller`. Council 2026-12-19, cyber-sdd#289 Q269 O462 and Q271 O466, made it (induced), adding that the command carries out what it is told and who may change a settled statement stays with `spec-controller` and the Council. The Council's words: "The command is called with direction. e.g. `delete id X`." Approved by the Council 2026-12-19, which chose these options. The Council 2026-12-27 approved that it may ask first, as R343 says: "q170 o376".

## N12

Placed (assumed) from cyber-sdd#289 Q149 O370, which builds it here so it can move to DNA later. Council 2026-12-19, Q153: "note that this should go to cyber-agentkit as it is really about instruction references. Right now we are creating it here to get things working". So the non-goal is moving it out now, to cyber-agentkit, its long-term home. Approved, Q153 O379: "ok". Q274 O473 keeps outcomes only, mechanisms going to realization.md, and Q279 (c) moved the reason to this record: the graph guards references between instructions, which is why cyber-agentkit is its long-term home.

## A1

Record before 2026-12-18: (directed), the same A1 as the parent's.

## A8

An agent placed this (induced) on "agents ... changes" in cyber-sdd#289 Q150: the agents that change specs. Council 2026-12-19, Q302 O534, on F170: the migration is taken out of the actors that change specs through the command, because it converts files once and its output must then pass the check (R345). So it names `spec-controller` and `code-controller` only; approved by the Council 2026-12-19, Q302 O534.

## G22

An agent placed this (induced) on the Council's words, cyber-sdd#289 Q155: "We really need to cover all references in the spec, not just reference graph. But we can start from there. The bottom line is there should be not invalid links". Approved, Q153 O379: "ok". Q278 O484 added the citations outside the spec files (test names, verdict rows, realization keys). Q347 O632: "q347: Need to see G22 and R375." and then "o632.", naming both verdict record files. Q404 O757: "We should work on it now to make sure the syntax is good for all cases"; decisions move to `sdd.decided-by` (R501). The agent settled cyber-sdd#304 F4, F10, and F15, naming the keyed records and edge-line items. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes away into `imports:`; the Council approved these exact words. Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## G23

cyber-sdd#289 Q155 O385 first had the graph rebuilt from the files each run (induced); approved, Q153 O379: "ok". Council 2026-12-19, Q290 and Q293 O514: "The registry is a interim solution before AST is ready. I need to get this working so thas I can use SDD to build at proper AST for AIL. Then we can get rid of the registry". So a registry holds the current state only, superseding O385 for its life, until the syntax tree of N18 replaces it; when the files and the registry disagree, as after a hand edit, the check reports each difference. Approved by the Council 2026-12-19, Q290, Q293 O514.

## N13

An agent placed this (induced) on the Council's words, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Approved, Q153 O379: "ok". Q273 O471: the non-goal is a history kept in the graph, not a record at all, so the record entries stay outside the graph and keep naming a removed ID and what replaced it (R282, R317). Its cite of the root project spec's R282 was rekeyed to `project-spec` on cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`."

## UC18

An agent placed this (induced), as a subagent, from the approved goals G18, G17 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: the Success states the ID by outcome (the next ID of its prefix, as R303 says).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129: the Success cites R365 for the next ID in a code spec as well.

An agent added UC18.6 and UC18.7, as a subagent, on cyber-sdd#289 F164 (an ID in use, and an unused ID that is not the next), and UC18.8 on cyber-sdd#289 F165 (a creation writes more than one file, the registry among them, so R320's all-or-nothing rule covers it).

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): UC18.3 now reads "used before and removed in the spec file it names"; UC18.7 now reads "no statement of the spec file it names holds or held". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." Read as O790: the create and update commands may add `sdd.decided-by` items, and refuse one that is not valid. An agent revised, as a subagent, the Inputs, to carry the decisions a statement rests on, and the Success, to have each `sdd.decided-by` item valid (UC24.24); UC18.11 is added (judge finding cyber-sdd#289 F278).

On judge finding cyber-sdd#304 F25 (round 26), settled by the agent. An agent revised this, as a subagent: the Inputs add "and, when it asks for one, the ID it wants", which UC18.3, UC18.6, and UC18.7 act on. It stays induced.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: the Success reads "the next ID (R303, R365)", and the rule for a prefix that is itself an ID is R303's. It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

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

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F130; removed sdd.decided-by cyber-sdd#289 F146; removed sdd.decided-by cyber-sdd#289 F157.

## UC19

An agent placed this (induced), as a subagent, from the approved goals G17, G22 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers with its kind, file, and line, the use case field bullets and outcome sentences among them (R307, R402).

Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. An agent revised this, as a subagent: the Inputs name the statement as R493 says, a shell path to its spec file with `#` and the ID, or a bare ID, in place of "its ID, qualified by its spec when the ID alone is not enough".

On judge findings cyber-sdd#304 F10 and F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: Success lists the items in the annotation of a realization's edge lines among the citers a read shows (R307), and shows a wildcard among the items it cites as a placeholder (R530). It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F166; removed sdd.decided-by cyber-sdd#289 F159.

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

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F159.

A passage is an input too (R564).

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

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

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised the Success (induced), as a subagent: the removed statement's own `verdicts.md` row and realization key are dropped while the successor keeps its own, and a test name names the successor once (R369). On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the Inputs name the statement and its successor as R493 says.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Success cites parent#R282, no longer `/#R282`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: Success names the items in the annotation of a realization's edge lines among the citations a removal with a successor rewrites (R369), so no other realization keeps citing a removed ID (G20). It stays induced.

On judge finding cyber-sdd#304 F14 (round 24, on debac0cf), settled by the agent. An agent revised the Success bullet, as a subagent: it lacked the own-section exclusion R369, R406, and R409 carry. Items in the annotation of edge lines within the removed statement's own realization section (R483) are not citers and are removed with it; only those outside it are rewritten to the successor. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

## UC21.1

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.2

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.3

An agent placed this (induced) as a failure path of UC21. Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an end of a cited range is refused and names the range, and the caller directs the rewrite through update. Approved by the Council 2026-12-19, which chose Q270 O464. Q279 (c) moved the reason to this record: the successor of an end is not the next ID, so the command cannot guess the new range.

## UC21.4

An agent placed this (induced) as a failure path of UC21. Council 2026-12-19, cyber-sdd#289 Q266 O455: a write touching several files computes every edit in memory, checks the whole result, and writes only when it is valid. On F109 the agent stated that a failure before writing leaves every file as it was, while one during the writes is not undone and the check reports it, which is what Q266 O455 said. Q274 O473 moved mechanisms to realization.md. Approved by the Council 2026-12-19, which chose Q266 O455.

## UC21.5

An agent placed this (induced), as a subagent, as a failure path of UC21.

Eval round 1's rerun, spec-controller `write-hand-edit-recorded`, 2 of 3 runs: the Council had deleted R2 by hand, `remove` refused since the statement was gone, and its record entry stayed, which `validate` V2 fails. Updated through the command: text.

## UC22

An agent placed this (induced), as a subagent, from the approved goals G20, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q276 O479: a renumbering of an ID inside a cited range leaves the range, as a removal does (cyber-sdd#289 Q275 O475). An agent revised this (induced), as a subagent: the Success states the exception, the record paragraph of R282 (cyber-sdd#289 F122), and the outside references (cyber-sdd#289 Q278 O484).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `N5` to `parent#N5`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. N5 in the Trigger field, R282 in the Success field.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#N5` in the Trigger and `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F256, cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the Inputs name the statement as R493 says (F256), and the Success also rewrites an item of a realization edge's annotation that cites the old ID (F253).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Trigger and the Success cite parent#N5 and parent#R282, no longer `/#N5` and `/#R282`. They keep their states.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Revised by an agent (derived): a renumber adds no record paragraph to a citing statement, as project-spec#R282 says since cyber-sdd#345 Q71 O152.

## UC22.1

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "in use, or was used before and removed" now reads "in use in the statement's spec file, or was used there before and removed". It cites the decision and the finding in its `sdd.from`; the state is unchanged.

## UC22.2

An agent placed this (induced) as a failure path of UC22. Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an end of a cited range is refused and names the range, because the successor of an end is not the next ID; the caller directs the rewrite through update. Approved by the Council 2026-12-19, Q270 O464; Q279 (c) moved the reason to UC21.3's record entry.

## UC22.3

An agent placed this (induced) as a failure path of UC22. Council 2026-12-19, cyber-sdd#289 Q266 O455: a write touching several files computes every edit in memory, checks the whole result, and writes only when valid. On F109 the agent stated that a failure before writing leaves every file as it was, and one during the writes is not undone and the check reports it. Q274 O473 moved mechanisms to realization.md. Approved by the Council 2026-12-19, which chose Q266 O455.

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

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): the check of one code spec, which UC23.19 and R568 use, was no entry point.

## UC23.1

An agent placed this (induced), as a subagent, as a failure path of UC23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: it now covers a path to no file or an item of no recognized kind; a citation of an ID that names no statement is UC23.3's.

## UC23.2

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.3

An agent placed this (induced) as a failure path of UC23. Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. Approved by the Council 2026-12-19, which chose Q268 O460.

## UC23.4

An agent placed this (induced) as a failure path of UC23. Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. Approved by the Council 2026-12-19, which chose Q267 O458.

## UC23.6

An agent placed this (induced), as a subagent, as a failure path of UC23.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the check says which kinds it covered so that a pass is not read as covering more. Every rule is kept; the state is unchanged.

## UC24

An agent placed this (induced), as a subagent, from the approved goals G21, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the resolver is not an entry point, so its Entry points name no module; the commands and the check resolve every reference the same way (R341). An agent revised its Entry points (induced).

An agent revised its Entry points (induced), as a subagent, on cyber-sdd#289 F141: the spec's validation resolves every reference as the commands and the check do (R341).

An agent added UC24.7 (induced), as a subagent, on cyber-sdd#289 F152: an item whose part after the `#` is a number is an issue or pull request reference, told apart by its form.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested project spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other project spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest project spec above the citing file. O568 was not chosen. An agent revised its Trigger (induced), as a subagent: an agent writes a reference by a project spec's path or folder name, no longer by a feature's name.

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q331: an agent may also write a reference relative to the citing file (UC24.10).

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q335 O608: an agent may also write a reference in a code spec by a key its `implements:` declares (UC24.12). An agent added UC24.12 to UC24.15, as a subagent, from cyber-sdd#289 Q335 O608, Q336 O610, and Q337 O611.

Council 2026-12-19, cyber-sdd#289 Q341 O617 and cyber-sdd#289 F211: the extension UC24.2 changed; see its entry.

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Inputs (induced), as a subagent: a reference item may also be written in a row of a verdict record (UC24.16). An agent added UC24.16 (induced); see its entry.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root project spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised the Trigger and the Success (induced), as a subagent: an agent may write `#<ID>` for the root project spec, a command writes a reference as UC24.17 says, and a reference a command writes is in that one form.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised the Trigger, as a subagent: a reference by a key of either key record, `/#<ID>` for the root, and a qualifier over a braced group replace a key in a code spec only, `#<ID>`, and a list in which a bare ID follows a qualified one. UC24.2 is removed, replaced by UC24.18.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. An agent revised this, as a subagent: the Trigger names the rooted folder path, the unrooted path and folder name, a key of the citing file's `implements:` or `imports:`, and a range.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." Council 2026-12-19, cyber-sdd#289 Q404 O757, the Council's words: "We should work on it now to make sure the syntax is good for all cases"; cyber-sdd#289 Q407, the Council's words: "I would still stick to kebab case as `sdd.decided-by`."; cyber-sdd#289 Q408 O760 and Q409 O762, the Council's words: "q408: ok. q409: ok."; and cyber-sdd#289 Q410 O765, the Council's words: "q410: o765." Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: the Trigger lists the forms a reference now takes, a key, a relative path, a path from the skill root or the citing file's folder, or a path from the home folder, and drops the rooted folder path, the folder name without the `/`, and `/#<ID>`; the Inputs add an item of a realization and of `sdd.decided-by`; the Success drops "refused as ambiguous with a request for a qualifier", since with no folder names and no fallback no item in a file is ambiguous. They keep their states.

Council 2026-12-20, cyber-sdd#289 Q417 O780, the Council's words: "ok with q411 to q423."; Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent revised, as a subagent, the Trigger, to name a URL or a commit ID (UC24.28) and an entry of a keyed record (UC24.13, UC24.30), and the Inputs, to take an entry of an `implements:`, `imports:`, or `sources:` record.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## UC24.3

An agent placed this (induced) as a failure path of UC24. Council 2026-12-19, cyber-sdd#289 Q335 O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". So a bare ID is local (Q332 O603) and names the citing file's item without being refused, and another file's item is `<key>#<ID>`. Approved by the Council 2026-12-19, Q335 O608. Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", extends this to `imports:` files.

## R303

An agent placed this (induced), as a subagent, from UC18, to check G18, G17.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: "the next free ID of the spec's family" now says the intended reading, the next number of the ID's prefix after the highest it ever had in the parent spec and its children, with a removed ID not reused (V2, V3), as `rules.mjs next-id` allocates (src/spec/ids.ts).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129 and Q279 (c): it says it covers a project spec (R365 covers a code spec), replaces "made in one change" with the outcome that one command run writes all three or none, and drops "(so a removed ID is not reused)". That reason is kept here: counting the highest ID ever had means a removed ID is not reused.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of project specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the next ID is one past the highest its prefix ever had in the project's tree of project specs (R385), no longer in the parent spec and its children.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of project specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of project specs). An agent revised this (induced), as a subagent: the next ID is one past the highest its prefix ever had in that spec file, as the registry tells it (R444), so each spec file numbers its own IDs from 1, no longer in the project's tree of project specs.

Council 2026-12-19, cyber-sdd#289 F208, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: the next ID is one past the highest number the prefix has in that spec file, counting the IDs the spec files hold, those the registry holds, and those it holds as retired from that file (R444), in place of "the highest that prefix ever had in that spec file, as the registry tells it".

Council 2026-12-19, cyber-sdd#289 F216, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: the count reads "the IDs that spec file holds, and the IDs the registry holds in use or retired for that file (R444)", in place of "the IDs the spec files hold, those the registry holds, and those the registry holds as retired from that file", which counted every spec file's IDs and every ID of the registry.

Council 2026-12-20, cyber-sdd#304 Q5 O18: a spec's statement IDs are list identifiers in the one form (R532). An agent revised this, as a subagent: it cites that form and defines no second one. The rest is unchanged. It stays induced.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: R532's open label form makes an extension such as `UC24.39` a label whose prefix is an ID, so "the next ID of its prefix" refused it as short of the next top-level `UC`. A prefix that is itself an ID, as `UC24` or `A1`, now gives the next extension at its level (R490), one past the highest extension number it has had in the file (R444); the rule is `src/spec/ids.spec.md` E6, moved up here and not given a separate rule. It stays induced.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F129.

Updated through the command: text.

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

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F130; removed sdd.decided-by cyber-sdd#289 F146; removed sdd.decided-by cyber-sdd#289 F157.

## R307

An agent placed this (induced), as a subagent, from UC19, to check G17, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers, statements, use case field bullets, outcome sentences, test names, `verdicts.md` rows, and realization keys, each with its kind, file, and line.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: citers a read shows include an item in the annotation of a realization's edge lines; and, by cyber-sdd#304 F11 (Q3 O7), a wildcard among the items it cites is shown as a placeholder (R530). It stays induced.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F166; removed sdd.decided-by cyber-sdd#289 F159.

## R308

An agent placed this (induced), as a subagent, from UC19.1, to check G17, G21.

## R309

An agent placed this (induced), as a subagent, from UC19.2, to check G17.

## R310

An agent placed this (induced), as a subagent, from UC20, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): every reference the statement carries that resolved before still resolves, so an invalid reference it already carried does not block the update (R384).

Council 2026-12-19, cyber-sdd#289 F226, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as UC20's Success: each reference still resolves to the statement it resolved to before.

Agent-settled (induced), cyber-sdd#304 F58 (unit 7b F4): what the update’s record paragraph holds. The exact sentence stays in the code spec, an encoding (C4). Updated through the command: text; added sdd.from cyber-sdd#304 F58.

Eval round 1 of 2026-12-23: no command recorded an edit the Council made by hand. Updated through the command: text.

Council 2026-12-24, cyber-sdd#345 Q20 O40 (part of O43) and Q23 O44: the command adds no change summary beside the caller's record text. Updated through the command: text.

## R311

An agent placed this (induced), as a subagent, from UC20.1, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F168: the refusal is R384's, which it now links.

Council 2026-12-19, cyber-sdd#289 F227, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), to check G21: R470 kept the other items of a list naming what they named, but nothing said where an added reference goes or that it resolves there to what the agent named. The added reference is read on its own (R437) and never takes a qualifier from an item before it (R338), as the writer had to do by hand when it reordered `(R282, R317)` to `(R317, parent#R282)`; the annotation and record entry agree with an add, as R471 says for a removal. How the command places or qualifies the item is left to the build. Settled by G21 and R437; no Council question was raised.

Council 2026-12-19, cyber-sdd#289 F231, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), on round 13's note: "is not the statement's own ID" compared text, while UC20.1 and R304 say "names the statement itself"; it now says it does not name the statement itself in any form (R374). The outcome is unchanged, since R384 already refused a self-citation in another form.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised this (induced), as a subagent: the reference added is written in the form R472 gives, naming the item the agent named.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". On cyber-sdd#289 F236, an agent revised this, as a subagent: an added reference goes into the list as R482 says, and where it sits changes nothing it or another item names (R481), replacing "never taking a qualifier from an item before it (R338)". UC20.11, which it cited, and R338 are removed (cyber-sdd#289 Q372 O682).

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an add is also stopped by R348 and R492.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F168.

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

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a removal with a successor also rewrites an item in the annotation of a realization's edge line that cited the removed ID, as R369 says, so no realization keeps citing a removed ID (G20). It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F137.

Revised by an agent (derived) to follow project-spec#R282 as changed for cyber-sdd#396: the item rewrite now covers `sdd.decided-by`.

## R316

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F106 and F113: a removal that would leave a citing statement with no source is refused (R350), and it serves R282.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself.

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: a removal with no successor no longer drops the citing items; the command removes the statement only when nothing cites it (R409), marked or not, and retires its ID, and it drops no citing item itself (R406). R350, which this cited for the sole-source refusal, is removed under the same decision.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its `sdd.serves`.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: an item in the annotation of a realization's edge line counts as a citer that holds back a removal with no successor, except those in the removed criterion's own section (R409, R483). It stays induced.

On judge finding cyber-sdd#304 F14 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: the clause on edge-line annotation items now says "outside its own section (R483)", as R406 and R369 do. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F137.

## R317

An agent placed this (induced), as a subagent, from UC21, to check G20, G18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282. The Council's cyber-sdd#289 Q273 O471 keeps this paragraph in the record entries, outside the graph.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself. R317 no longer restates the paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a removed `E` ID of a code spec also loses the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7). The finding named R315; R317 is the criterion that says what a removal takes away, so the change went here. N17 still keeps the edge-legend cites out.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.serves`; the path and ID are written as one item relative to the citing file (R435).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): a label shared with other IDs, other edge forms, and more than one defining edge were unsaid.

Revised after the next review round (cyber-sdd#473, #451, #452): a table row was unsaid.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): which rows go was open, and a graph holding both a chart and a table.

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

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the commands it covers include the move of a spec file or folder (UC30.6).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: a change to a code spec's `implements:` record (UC32.7) is among the commands that write more than one file.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this (induced), as a subagent: a format of reference lists (UC33.7) is among the commands it covers.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". On cyber-sdd#289 F255, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the record change it covers is a spec file's `implements:` or `imports:`.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a change to a `sources:` record is among the commands it covers.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R321

An agent placed this (induced) from UC21.3, to check G20. Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an end of a cited range is refused and names the range, because the successor of an end is not the next ID; the caller directs the rewrite through update. Q285 O496, on F150, merged R344 into this, so it covers removal and renumbering. Approved by the Council 2026-12-19, Q270 O464, Q285 O496.

## R322

An agent placed this (induced), as a subagent, from UC21.5, to check G18.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R346 (UC18.4), R347 (UC20.5), R352 (UC22.4), R358 (UC25.1), and R382 (UC27.1) into this one, as a subagent, and removed them: a command that names an item that does not exist says which and changes no file. R358's note that a missing destination can be created first through the command (R377) is kept. Every part was induced, so it stays (induced).

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the items that may not exist include a spec file or folder to move (UC30.1).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent: a code spec, or a key of its `implements:` record, to change (UC32.3) is among the items that may not exist.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent revised this (induced), as a subagent: a spec file or folder to format (UC33.2) is among the items it names.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". On cyber-sdd#289 F255, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: the item that may not exist is a spec file, or a key of its `implements:` or `imports:` record (F255).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a key of a `sources:` record is among the items a command names.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108; removed sdd.decided-by cyber-sdd#289 F105.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

Eval round 1's rerun, spec-controller `write-hand-edit-recorded`, 2 of 3 runs: the Council had deleted R2 by hand, `remove` refused since the statement was gone, and its record entry stayed, which `validate` V2 fails. The removal of a statement already gone from its file is finished rather than refused. Updated through the command: text.

## R323

An agent placed this (induced), as a subagent, from UC22, to check G20, G18.

Council 2026-12-19, cyber-sdd#289 Q276 O479. An agent revised this (induced), as a subagent: the exception for a range that holds the old ID without it being an end, and, on cyber-sdd#289 F122, the record paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F142: it names the reference kinds a renumbering rewrites, each `sdd.from` and `sdd.serves` item, and the realization keys, `verdicts.md` rows, and test names of R370, in place of "every citation"; a reference in prose is outside the first increment (N17).

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a renumbered `E` ID of a code spec is also rewritten in the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. In its text and its `sdd.serves`; the path and ID are written as one item relative to the citing file (R435).

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its text and `sdd.serves`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item of a realization edge's annotation that cites the old ID is rewritten as R370 says.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R282, through the key the file's `implements:` declares, in its text and its `sdd.serves`, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F161.

Revised by an agent (derived) to follow project-spec#R282 as changed for cyber-sdd#396: the item rewrite now covers `sdd.decided-by`. It also drops the claim that a citing statement gets a record paragraph, which project-spec#R282 and `statement-renumber.spec.md` E1 no longer make (cyber-sdd#345 Q71 O152).

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): a label shared with other IDs, other edge forms, and more than one defining edge were unsaid.

Revised after the next review round (cyber-sdd#473, #451, #452): a table row was unsaid.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): which rows are rewritten was open.

## R324

An agent placed this (induced), as a subagent, from UC22.1, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 F207, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, to the scope cyber-sdd#289 Q334 O604 set, an ID unique within its spec file (R385): "in use, or was used before and removed" now reads "in use in the statement's spec file, or was used there before and removed", and "the new ID" reads "the new ID of a renumbering" so the criterion stands on its own. It cites the decision and the finding in its `sdd.from`; the state is unchanged.

## R326

An agent placed this (induced), as a subagent, from UC22, to check G19, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F119: it uses R318's scope, any project or code spec, and says a range does not cite the old ID.

Council 2026-12-19, cyber-sdd#289 Q276 O479 and Q278 O484. An agent revised this (induced), as a subagent: it now says the range is reported valid (R372) and covers realization keys, verdict rows, and test names.

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent.  Found in the same sweep as F10, and fixed now: An agent revised this, as a subagent: after a renumbering the check also reports no remaining an item in the annotation of a realization's edge line that cites the old ID, as R323 and R370 rewrite them. It stays induced.

## R327

An agent placed this (induced), as a subagent, from UC23, to check G19.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the check also fails on what R374, R399, R400, and R507 name. Updated through the command: text.

## R328

An agent placed this (induced), as a subagent, from UC23, to check G19.

## R329

An agent placed this (induced), as a subagent, from UC23.1, to check G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: it now covers a path to no file or an item of no recognized kind, so it differs from R331, the citation of an ID that names no statement.

## R330

An agent placed this (induced), as a subagent, from UC23.2, to check G19.

## R331

An agent placed this (induced) from UC23.3, to check G19. Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. Approved by the Council 2026-12-19, which chose Q268 O460.

## R332

An agent placed this (induced), as a subagent, from UC23, to check G19, G22.

Updated through the command: text.

## R333

An agent placed this (induced), as a subagent, from UC23.6, to check G22.

Council 2026-12-19, cyber-sdd#289 Q278 O484. An agent revised this (induced), as a subagent: the list of covered kinds adds the realization keys, `verdicts.md` rows, and test names that cite a statement's ID.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the check says which kinds it covered so that a pass is not read as covering more. Every rule is kept; the state is unchanged.

On judge finding cyber-sdd#304 F4 (round 22, on b3d0ca39), settled by the agent. An agent revised this, as a subagent: the check also covers each `sdd.decided-by` item and each entry of a spec file's or a realization's `implements:`, `imports:`, and `sources:` records and of a code spec's `tests:` record, as G22's first increment now names them and as R507, R508, R518, and N17 have it cover them, and its report of the kinds it covered names them. It stays induced.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the check's covered kinds name an item in the annotation of a realization's edge lines, which G22's first increment covers. It stays induced.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R334

An agent placed this (induced), as a subagent, from UC23, to check G23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: it no longer says that no stored copy of the graph is read, since a registry is now stored (G23); the check still judges the files as they are, whatever the registry holds.

## R335

An agent placed this (induced) from UC23.4, to check G18 and G19. Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. Approved by the Council 2026-12-19, which chose Q267 O458.

## R339

An agent placed this (induced) from UC24.3, to check G21. Council 2026-12-19, cyber-sdd#289 Q335 O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". So a bare ID is local (Q332 O603), resolving to the citing file's item, and another file's item is named `<key>#<ID>` (R445). Approved, Q335 O608. Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", extends this to `imports:` files.

## R341

An agent placed this (induced), as a subagent, from UC24, to check G21, G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F141 and the Council's reading of cyber-sdd#289 Q291 (for now, the commands, the check, and the spec's validation resolve through one shared resolver): the spec's validation resolves a reference exactly as the commands and the check do. The shared resolver is a mechanism, in realization.md; parent R295 and `src/spec/resolve.spec.md` are not changed here.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `parent R295` to `parent#R295`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R295`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## N14

An agent placed this (induced) on the Council's decision, 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command. Approved by the Council 2026-12-19, which chose the option this statement places.

## N15

An agent placed this (induced) on the Council's decision, 2026-12-19, cyber-sdd#289 Q268 O460: with no history a removed ID is an absent one, and the check of V3 against git stays the guard against reusing an ID. Approved by the Council 2026-12-19. Q279 (c) moved the reason to this record: the graph sees the current state only (N13), so it cannot detect an ID reused for another statement.

## R342

An agent placed this (induced) on the Council's decision, 2026-12-19, cyber-sdd#289 Q265 O454, from UC18 and UC23, to check G18, G19: the command is offered both ways and each gives the same result. Approved by the Council 2026-12-19, which chose Q265 O454.

## R343

An agent placed this (induced) from UC20, to check G18. Council 2026-12-19, cyber-sdd#289 Q269 O462 and Q271 O466: "The command is called with direction. e.g. `delete id X`." So the caller decides and the command carries out what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). Approved by the Council 2026-12-19, which chose Q271 O466. The Council 2026-12-27 approved the words that let it ask first, on today, after, and an example: "q170 o376". An agent had made a line follow an edit that broke a settled statement above it, and nothing had shown that statement. The Council 2026-12-27 then widened what it may ask to whether the settled ones still hold, since words drafted before their code have no true answer about the code alone: "q173 o383".

## UC18.4

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F108: the spec file or section named does not exist.

## UC20.5

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the statement named does not exist.

## UC20.6

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the reference to add is already carried.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): a reference the statement already carries in another form that names the same statement counts as carried.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in its example to `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an added reference is already carried only when an item names the same statement or the same range as written; one that covers a statement in common otherwise is refused (UC20.13).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the example's root item is written parent#R282, through a key, no longer `/#R282`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`, and the example's key `parent` naming `../spec.md` became `spec`.

Judge round 31 finding cyber-sdd#304 F47, settled by the agent. An agent revised this, as a subagent: R312, R348, and R472 read a hyphen range the agent gives as its `..` form first, compare it by the IDs it covers, and write it as `..` (cyber-sdd#304 Q12 O32, F38), and this use case said "the same range as written" without the hyphen reading; it now carries it.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: a use case extension does not take its source from the criterion that derives from it; the text still names R535. Updated through the command: removed sdd.from R535.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the extension's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108.

## UC21.6

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F108: the statement holds others.

## UC21.8

An agent placed this (induced) as a failure path of UC21, on cyber-sdd#289 Q275 O475: removing an ID inside a cited range leaves the range, which resolves by its two ends. Approved by the Council 2026-12-19, Q275 O475. Q279 (c) moved the reason to this record: the range stays valid and now covers the IDs that remain. Q359 sets the range form: "use `..`. It's localization netural." The cite of the root project spec's R295 is keyed `project-spec` (cyber-sdd#304 Q21): "q21: `project-spec`."

## UC22.4

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the old ID does not exist.

## UC22.5

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID has another prefix, or names another spec.

## UC22.6

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID is the old one.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: a use case extension does not take its source from the criterion that derives from it; the text still names R535. Updated through the command: removed sdd.from R535.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the extension's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108.

## UC23.7

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a part the caller names names nothing.

## UC23.8

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a reference leaving the named part resolves against the whole set.

## UC25

An agent placed this (induced), as a subagent, from the goals G18 and G20, on cyber-sdd#289 F105 (the cold spec judge): moving a statement between specs, as a split into a child does, was neither a use case nor a non-goal, and G18 claims every change to a spec.

An agent revised this (induced), as a subagent: the Success adds the record paragraph for a rewritten reference (cyber-sdd#289 F122) and the verdict rows and realization keys that follow the statement (cyber-sdd#289 Q278 O484).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F162: a bare citation that would no longer resolve after the move, as one in the source when the destination is its sibling, is rewritten to `<destination feature>#<ID>`.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of project specs, extending the rule for the root spec and its children. O566 was not chosen. Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested project spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other project spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest project spec above the citing file. O568 was not chosen. An agent revised its Trigger and Success (induced), as a subagent: the statement moves to another project spec of the project's tree (R385), no longer of the same family; and a bare citation that would no longer resolve now names the destination by its path, `<destination path>#<ID>` (UC24.1), no longer `<destination feature>#<ID>`.

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F172 and cyber-sdd#289 Q313 O562: each reference the moved statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.7).

An agent revised its Trigger (induced), as a subagent, on cyber-sdd#289 Q334 O604: the project's tree of project specs is cited by R413, which defines it, since R385 no longer speaks of the tree.

Council 2026-12-19, cyber-sdd#289 Q340 O615, the Council's words: "ok with your recommendations". Read as: moving a statement into another spec gives it the destination's next ID (R303) and rewrites every citer, references, realization keys, `verdicts.md` rows, and test names, to the new ID, as an editor does; the source ID is retired in the source. O616 was not chosen. An agent revised this, as a subagent: the Success field no longer keeps the ID: the statement takes the destination's next ID (R303), its old ID is retired in the source, and every reference to it, a `sdd.from` or `sdd.serves` item, a realization key, a `verdicts.md` row, or a test name, names it by its new ID. On cyber-sdd#289 F210, the outdated example "as one in the source when the destination is the source's sibling" is gone: every bare citation of it in the source is rewritten, since a bare ID is local (UC24.11). The R282 cite is written parent#R282 (cyber-sdd#289 F205). The field's state is approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615.

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Trigger (induced), as a subagent: a statement also moves from one code spec to another (UC25.8). Council 2026-12-19, cyber-sdd#289 F214, on the same instruction: the root project spec has no folder under `.agents/spec/` for the path form of UC24.1 to name, so a bare citation of a statement moved to the root cannot be written `<destination path>#<new ID>`. An agent revised its Success, as a subagent: the bare citation names the root as UC25.11 says. The Success stays approved: the revision fills a case its path form could not name, and changes no case it could. An agent added UC25.8 to UC25.11 (induced) on cyber-sdd#289 F214, F219, and F221; see their entries.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised the Success, as a subagent: each rewritten citer names the moved statement in the form UC24.17 gives, by the destination's folder path or, in the destination, by the bare new ID.

Approved by the Council 2026-12-19, cyber-sdd#289 Q340 O615, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. An agent revised this, as a subagent: the Success names the destination by its folder path rooted with `/`. On cyber-sdd#289 F256, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." The Inputs name the statement and the destination as R493 says.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: a bare citation of the moved statement in the source is rewritten `<key>#<new ID>` through the key the source declares for the destination, an `imports:` entry added when it declares none, in place of the rooted folder path and the root case of UC25.11, removed; and the Success cites parent#R282. It stays approved.

An agent removed, as a subagent, UC24.1, which this statement cited (see Section: Spec integrity, cyber-sdd#289 Q396 O744); its text no longer names it.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Agent-settled (induced), cyber-sdd#304 F79: the section is an input of the move, so R540 reads it from the Inputs. Updated through the command: text; added sdd.from R540; added sdd.from cyber-sdd#304 F79.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC25.1

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q278 O484. An agent revised this (induced), as a subagent: a destination that does not exist can be created first through the command (UC26).

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

## UC25.2

An agent placed this (induced) as a failure path of UC25, on cyber-sdd#289 F105. Council 2026-12-19: Q334 O604, "yes", makes IDs unique within a spec file, reversing Q315 O565; Q340 O615, "ok with your recommendations", gives a moved statement the destination's next ID, so only a destination outside the source's project tree (R413) is refused. On F221 the refusal is for a project spec's statement, since a code spec's statement moves to another code spec (UC25.8) and a project-to-code move is refused (UC25.9). Approved by the Council 2026-12-19, Q340 O615. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## UC25.3

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105, and F109.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F105.

## UC25.4

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

cyber-sdd#335: a spec could not be split by command, since no command moved a use case. Updated through the command: text.

Updated through the command: text.

## R345

An agent placed this (induced) from UC18, UC20 to UC22, UC25, to check G18: each writer of A8 writes only through the command. Council 2026-12-19, cyber-sdd#289 Q302 O534, on F170, took the migration out of the writers bound to the command; approved under it. Later Council decisions about the migration (Q321 O578: "that's refers to migrating from the old format to the new format. leave it as is right now."; Q344) went with it: Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it.

## R348

An agent placed this (induced), as a subagent, from UC20.6, to check G18, on cyber-sdd#289 F108.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): the same item as R374 says.

On cyber-sdd#289 F250, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: already carried means an item naming the same statement or the same range as written, a group's members counting as items.

Judge round 28 finding cyber-sdd#304 F38, settled by the agent. An agent revised this, as a subagent: a hyphen range the agent gives is read as its `..` form first (R490), compared by the IDs it covers, and written as `..` (R472), so `R1-R5` added to a list that holds `R1..R5` is already carried and not an overlap refused by R492. R311 and R492 agree: R311 writes the item as R472 gives, and R492's overlap cases read the hyphen range by its covered IDs.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the criterion's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108.

## R349

An agent placed this (induced), as a subagent, from UC21.6, to check G18, G20, on cyber-sdd#289 F108.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R361 (a move, UC25.4) and R371 (a renumbering, UC22.7) into this one, as a subagent, and removed them. Every part was induced, so it stays (induced).

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108; removed sdd.decided-by cyber-sdd#289 F120; removed sdd.decided-by cyber-sdd#289 F105.

cyber-sdd#335: a spec could not be split by command, since no command moved a use case. Updated through the command: text.

Updated through the command: text.

## R351

An agent placed this (induced) from UC21.8, on cyber-sdd#289 Q275 O475; approved by the Council 2026-12-19, and Q285 O496 merged R372 in, covering removal and renumbering. Q354 O645 made duplicates fail: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Q371 O674 and Q365 O663: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". cyber-sdd#304 Q22 O39, "q22: yes", keeps the range gap rule, so a range spans a removed ID without covering or citing it (F19, against R490).

## R353

An agent placed this (induced), as a subagent, from UC22.5, to check G18, G20, on cyber-sdd#289 F108.

## R354

An agent placed this (induced), as a subagent, from UC22.6, to check G18, on cyber-sdd#289 F108.

Agent-settled (induced), cyber-sdd#304 F73 (unit 7i F1): the no-effect outcome is a refusal or a success as R535 says; the Council did not settle which. Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F81: the outcome is stated in the criterion's own text. Updated through the command: text; added sdd.from cyber-sdd#304 F81.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F108.

## R355

An agent placed this (induced), as a subagent, from UC23.7, to check G19, on cyber-sdd#289 F108.

## R356

An agent placed this (induced), as a subagent, from UC23.8, to check G19, on cyber-sdd#289 F108.

## R357

An agent placed this (induced) from UC25, to check G18, G20, on cyber-sdd#289 F105. A move goes to another project spec of the project's tree (R413). Council 2026-12-19, Q340 O615, the Council's words: "ok with your recommendations": the statement takes the destination's next ID (R303), every citer is rewritten to it, and the source ID is retired; O616 was not chosen. On F222 the agent split it into one criterion per behavior: R451 to R455 hold the citers, references, and record paragraphs, and R376 the realization keys, verdict rows, and test names. Approved by the Council 2026-12-19, Q340 O615. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## R359

An agent placed this (induced) from UC25.2, to check G18, on cyber-sdd#289 F105. Council 2026-12-19: Q334 O604, "yes", makes IDs unique within a spec file, reversing Q315 O565; Q340 O615, "ok with your recommendations", gives a moved statement the destination's next ID, so only a destination that is not a project spec of the source's project tree (R413) is refused. On F221 the refusal is for a project spec's statement; R458 and R459 cover code spec moves. Approved by the Council 2026-12-19, Q340 O615. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## N16

Placed (induced, assumed) from the spec-integrity research on cyber-sdd#289 Q272 O469. Council 2026-12-19, Q279 (a), did not accept the draft about suspect links; to Q280 the Council answered: "I don't understadnd. That's judgement. CLI does not judge. agent makes the judgement and makes the right cli call". So the command judges no content, and N11 and R343 are linked, not restated. Approved by the Council 2026-12-19, Q280. Council 2026-12-20, Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice.", so the research source is written as a URL.

## R362

An agent placed this (induced) from UC23.4 and the spec-integrity research, to check G19, G18, on cyber-sdd#289 Q272 O469. Council 2026-12-19, Q279 (b): accepted and set approved. Its sources in the repository's `.research/` leave the project, so they are written as URLs (R513, R517) on Q429 O811, 2026-12-20: "About R517 and Q433: for any relative path outside the project but within the repo, use URL is the right choice. But be aware that the URL may not be valid until the change is merged to the default branch." Evidence item E07 is named as `evidence.md#E07` (Q343 O622: "q343: yes.").

## R363

An agent placed this (induced) from UC23, to check G19, on cyber-sdd#289 Q272 O469. Council 2026-12-19, Q292 O512, on F144: the check reports each invalid reference with its file and line and, from the registry when known, what it resolved to before, and proposes no repair, because the repair is the agent's judgment (N16; Q280: the command does not judge). Approved by the Council 2026-12-19, Q292 O512.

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

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F126.

## UC21.9

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F123: a citer that already cites the successor would otherwise hold a duplicate item.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `G20, R282` to `G20, parent#R282`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The example keeps its meaning: G20 is removed with the parent's R282 as its successor.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): a list holds the successor when it holds any form that names it; the rewrite keeps the item the list already held, so the write changes as little as it can.

Council 2026-12-19, cyber-sdd#289 F230, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced): the item the list already held is rewritten as R470 says when it is a bare ID that took its qualifier from the dropped item, as `session#R42, R43` becoming `session#R43`; R367 and R470 otherwise disagree.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this (induced), as a subagent: the citing statement's record paragraph names the item dropped. On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the examples `G20, parent#R282` and `parent#R282` to `G20, #R282` and `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: the example of a list that keeps the successor is `session#{R42, R43}` becoming `session#R43`, a braced group keeping the successor once, in place of a rewrite through R470 of a bare ID that carried its qualifier. An agent also rewrote, as a subagent, its references to an item of the root project spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. An agent revised this, as a subagent: its braced-group example names the project spec `/session`.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples write the root item parent#R282 and session's items `session#{R42, R43}` through keys, no longer `/#R282` and `/session#{R42, R43}` (superseding cyber-sdd#289 Q389 O716).

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F123.

## UC22.7

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F120: it mirrors UC21.6 and UC25.4.

## UC22.8

An agent placed this (induced) as a failure path of UC22, on cyber-sdd#289 Q276 O479: renumbering an ID inside a cited range leaves the range, as for a removal (UC21.8). Approved by the Council 2026-12-19, Q276 O479. Q359 sets the range form, the Council's words: "use `..`. It's localization netural."

## UC23.9

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F125.

## UC23.10

An agent placed this (induced) as a failure path of UC23 (cyber-sdd#289 F123). Q286 O498 made duplicates invalid under G19. Q350 O637: "o637. they are the same." Q354 O645: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Q371 O674 and Q365 O663 made it (approved): "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". cyber-sdd#304 Q14 O36, "ok": items naming no statement duplicate only when written alike, because a URL-entry key is checked by form only and commands write every reference through a key, so a second form arises only from a hand edit. Judge findings F44 and F50: an undeclared ID in a range duplicates nothing (R374, R490). Root examples use the key `project-spec`: "q21: `project-spec`."

## UC23.11

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 Q278 O484: the check covers the references outside the spec files that the commands rewrite.

## UC26

An agent placed this (induced), as a subagent, from G18, G22 and the Council's decision cyber-sdd#289 Q278 O484: "Both in scope now", so no spec file is made by hand. The table row and the link to the parent's terms follow the split's added lines (V11).

Council 2026-12-19, cyber-sdd#289 Q282 O490, on cyber-sdd#289 F145: the command also creates code spec files (`*.spec.md`), since `code-controller` writes only through it (R345). An agent revised its Trigger, Inputs, and Success (induced), as a subagent: a code spec is created beside its code, naming the project specs it implements. Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): its Success says the change creates no invalid reference (R384), in place of "the graph is still valid".

An agent added UC26.5 (induced), as a subagent, on cyber-sdd#289 F165: creating a spec file writes more than one file, the parent's table and the registry among them, so R320's all-or-nothing rule covers it.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised its Inputs (induced), as a subagent: the parent spec a child belongs to can be any project spec of the project's tree (R413).

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent revised its Inputs and Success (induced), as a subagent: a code spec is created with the files it implements, each with its key, and its `implements:` declares a key and a path for each (UC24.13).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC26.11 (induced), as a subagent; see its entry.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (a project spec folder's `spec.md`, in the Trigger); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised the Success, as a subagent: a child is created with no entry for its parent, which is added only when something first cites it (UC24.29).

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: Inputs: each file a code spec implements comes with its key, or none for the command to derive (R498). It stays induced.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

Agent-settled (induced), cyber-sdd#304 F65 (unit 7e F2): the input with neither a name nor a parent. Updated through the command: text; added sdd.from cyber-sdd#304 F65.

Agent-settled (induced), cyber-sdd#304 F79: the no-name, no-parent case is for a project spec. Updated through the command: text; added sdd.from cyber-sdd#304 F79.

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

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## UC27.1

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 Q278 O484.

## UC27.2

An agent placed this (induced) as a failure path of UC27, on cyber-sdd#289 Q278 O484. Q288 O502, on F151: any other spec file, realization key, verdict row, or test name citing its IDs blocks removal, while records removed with the file go with it. Approved, Q288 O502. Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." So a file named by another's `implements:` or `imports:` is marked to be removed instead (UC27.9, UC27.10). Findings F274, F309, and cyber-sdd#304 F10 were settled by the agent; F10 adds edge-line items. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

## R364

An agent placed this (induced), as a subagent, from UC18.5, UC20.7, UC21.10, UC22.9, UC25.5, UC26.4, UC27.3, to check G18, on cyber-sdd#289 F124.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: the files a command may find changed include the registry, and it now covers sync (UC28.4).

UC28.4 was removed with UC28 (cyber-sdd#289 Q294 O536); UC29.3, which carries the same rule for the registry step every command takes first, replaces it in this statement's `sdd.from`.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent added UC30.5 to its sources, as a subagent: a move of a spec file or folder is refused the same way when another writer changed a file it writes.

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC32.6 to its `sdd.from`, as a subagent: the change of an `implements:` record is a command it covers. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33.6 to its `sdd.from`, as a subagent: the format command is a command it covers. Text and state unchanged.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F124.

## R365

An agent placed this (induced), as a subagent, from UC18, to check G18, G17, on cyber-sdd#289 F129: the next-ID rule for a code spec, as `E`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: creating an `E` ID in a code spec also writes the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference ``src/spec/ids.spec.md` E7` to ``../../../src/spec/ids.spec.md#E7``: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The path and ID written apart are written as one item relative to the citing file (R435).

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: the same rule for a code spec: a prefix that is itself an ID gives the next extension of it, as `src/spec/ids.spec.md` E6 says. It stays induced.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F129; removed sdd.decided-by cyber-sdd#289 F161.

Updated through the command: text.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): an extension of an E ID and a graph written as a table were unsaid.

Revised after the next review round (cyber-sdd#473, #451, #452): a state list was not covered.

## R366

An agent placed this (induced), as a subagent, from UC19.3, to check G17, G22, on cyber-sdd#289 F126.

On judge finding cyber-sdd#304 F11 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a wildcard where V5 allows it is shown as a placeholder, not as unresolved (R530). It stays induced.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F126.

## R367

An agent placed this (induced), as a subagent, from UC21.9, to check G20, G18, on cyber-sdd#289 F123.

Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `G20, R282` to `G20, parent#R282`; `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The example keeps its meaning.

Council 2026-12-19, cyber-sdd#289 Q350 O637 (cyber-sdd#289 F228), the Council's words: "o637. they are the same." An agent revised this (induced): the same item as R374 says; the list keeps the successor in the form it already held, so the write changes as little as it can.

Council 2026-12-19, cyber-sdd#289 F230, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as UC21.9: the kept form is rewritten as R470 says when dropping the other item would change what it names.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this (induced), as a subagent: the citing statement's record paragraph names the item dropped. On cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the examples `G20, parent#R282` and `parent#R282` to `G20, #R282` and `#R282`: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (`../spec.md#R282`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: the example of a list that keeps the successor is `session#{R42, R43}` becoming `session#R43`, a braced group keeping the successor once, in place of a rewrite through R470 of a bare ID that carried its qualifier. An agent also rewrote, as a subagent, its references to an item of the root project spec from `#<ID>` to `/#<ID>` (cyber-sdd#289 Q373 O679).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. An agent revised this, as a subagent: its braced-group example names `/session`.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples are written through keys, parent#R282 and `session#{R42, R43}`, no longer `/#R282` and `/session#{R42, R43}`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F123.

## R369

An agent placed this (induced), as a subagent, from UC21, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested project spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other project spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest project spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent: the realization key is written `<path>#R<n>`, as UC24.1 now names a project spec, no longer `<feature>#R<n>`.

Council 2026-12-19, cyber-sdd#289 Q352 O641: on a removal with a successor, the successor keeps its own `verdicts.md` row and realization key, the removed statement's are dropped, a test name lists the successor once, and the record paragraph names what was dropped. An agent revised this, as a subagent: the removed statement's own `verdicts.md` row and realization key are removed whether a successor is named or not, the successor keeping its own; a test name cites the successor once; and the successor's record entry gets a paragraph naming each row, key, and test-name item dropped. Which record entry carries that paragraph was not settled; an agent chose the successor's, since the removed statement's entry goes with it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q352 O641.

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a realization key is named by what it is, a criterion heading and an Untraced line, since its form no longer holds a path (R505). It stays approved.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: a removal with a successor also rewrites each item in the annotation of an edge line of any realization that cited the removed ID, outside the removed criterion's own section (R483), naming the successor once, and the successor's record entry names each annotation item dropped. It stays approved.

Agent-settled (induced), cyber-sdd#304 F88: cyber-sdd#304 F88 (cold judge on commit 063dfa19): the statement's own verdicts rows are those R536 says, which may be several; the text is otherwise as the Council approved it, and it is now induced because an agent changed it, so the Council may restore it. Updated through the command: state approved to induced; text; added sdd.from R536; added sdd.from cyber-sdd#304 F88.

## R370

An agent placed this (induced), as a subagent, from UC22, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

R325 was removed, merged into R320 (cyber-sdd#289 Q285 O496); its citation here now cites R320.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested project spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other project spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest project spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent, as R369.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an item in an edge's annotation of any realization that cites the old ID cites the new one.

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a realization key is named by what it is, a criterion heading and an Untraced line, since its form no longer holds a path (R505).

## R373

An agent placed this (induced), as a subagent, from UC23.9, to check G19, on cyber-sdd#289 F125.

## R374

An agent placed this (induced) from UC23.10, to check G19, on cyber-sdd#289 F123. Q286 O498 made duplicates invalid. Q350 O637: "o637. they are the same.", so this is the one place that defines sameness. Q354 O645: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Q371 O674 and Q365 O663: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". cyber-sdd#304 Q14 O36, "ok": other items duplicate only when written alike, since a URL-entry key is checked by form only and commands write through keys, so a second form arises only from a hand edit. Q22 O39, "q22: yes", keeps the range gap rule. Root examples use `project-spec` (Q21).

## R375

An agent placed this (induced), as a subagent, from UC23.11, to check G19, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this (induced), as a subagent, to agree with R450: "a `verdicts.md` row" reads "a row of a verdict record (a project spec's `verdicts.md` or a code spec's `<name>.verdicts.md`, resolved as R450 says)".

Updated through the command: text.

## R376

An agent placed this (induced) from UC25, to check G18, G20, G22, on cyber-sdd#289 Q278 O484. A move goes to another project spec of the project's tree (R413). Council 2026-12-19, Q340 O615, "ok with your recommendations": the statement takes the destination's next ID, so rows, keys, and test names follow the new ID. F222 left this clause to this criterion alone. Q346 O629: "o629: kinda approve. The thing is with what we are building, the agent should call the cli anyway. Keeping that prose there can be confusing to the user and the agent." So it states the command's outcome, not hand steps. Approved by the Council 2026-12-19, Q346 O629.

Updated through the command: text.

## R377

An agent placed this (induced), as a subagent, from UC26, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): "the check reports the graph valid" now reads "the change creates no invalid reference" (R384). Council 2026-12-19, cyber-sdd#289 Q282 O490 (cyber-sdd#289 F145): it covers code spec files too. An agent revised this (induced), as a subagent.

Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Read as: every `implements:` entry declares its key; `implements:` is a record from key to path, not a list. O609 was not chosen. An agent revised this (induced), as a subagent: a created code spec's `implements:` declares a key and a path for each file it implements (R446), no longer only names the project specs it implements.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (a project spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised this, as a subagent: the command adds no entry for a child's parent, which is added as R473 says when something first cites it (R509).

Updated through the command: text.

## R378

An agent placed this (induced), as a subagent, from UC26.1, to check G18, on cyber-sdd#289 Q278 O484.

## R379

An agent placed this (induced), as a subagent, from UC26.2, to check G18, on cyber-sdd#289 Q278 O484.

## R380

An agent placed this (induced), as a subagent, from UC26.3, to check G18, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the refusal also covers moving or renaming a project spec to a folder name that is that of a delivery or a layer (UC30.4).

Updated through the command: text.

## R381

An agent placed this (induced), as a subagent, from UC27, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q288 O502: removing a spec file also removes its changes.md, realization.md, and verdicts.md. This confirms the text; an agent added the decision to its sources.

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent revised this, as a subagent: no `implements:` or `imports:` entry names the removed file afterwards (R495).

On judge finding cyber-sdd#289 F309 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a `sources:` entry that names the file is handled as an `implements:` or `imports:` entry is (R494, R495).

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R383

An agent placed this (induced) from UC27.2, to check G18, G22, on cyber-sdd#289 Q278 O484. Q288 O502, on F151: any other spec file, realization key, verdict row, or test name citing its IDs blocks removal; records removed with the file go with it. Approved, Q288 O502. Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." So a file named by another's `implements:` or `imports:` is marked to be removed (R494, R495). Findings F274, F309, and cyber-sdd#304 F10 were settled by the agent. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

## N17

An agent placed this from cyber-sdd#289 Q283 O492, on F147: G22's later increments are outside this spec's criteria. Approved by the Council 2026-12-19, Q283 O492. The file links the commands keep current are carved out, on Q317 and F175, the Council's direction to keep them current; Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", dropped `implementedBy:`. Q404 O757 moved decisions to `sdd.decided-by`, so later decision IDs are those in prose. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

## N18

Council 2026-12-19, cyber-sdd#289 Q291: "The registry is a interim solution before AST is ready. I need to get this working so thas I can use SDD to build at proper AST for AIL. Then we can get rid of the registry". So an AIL syntax tree with references as first-class nodes is a later feature, built with SDD, that removes the registry; an agent placed it as a non-goal. Approved by the Council 2026-12-19, Q291.

## UC23.12

An agent placed this as a failure path of UC23, on cyber-sdd#289 Q293 O514: a hand edit's differences are reported with the registry's prior value and the agent decides the fix. Q294 O536: no sync command; a changing command records the files' state. Q299 O528: when every reference is valid, the outcome is valid. Q303 O539: a command refuses only when its write would create an invalid reference it did not find, and the registry takes the state of each statement whose references are all valid, so it never holds an invalid one, repairs go one at a time, and an unrelated write is not blocked. Approved by the Council 2026-12-19, Q303 O539.

## UC23.13

An agent placed this (induced), as a subagent, as a failure path of UC23, from cyber-sdd#289 Q290: a project has no registry until it is first created, so the check has no prior value to compare.

## R384

Council 2026-12-19, cyber-sdd#289 Q281 O488, on F138: a write is refused only for an invalid reference it creates or leaves among the references it touches; an invalid reference already present elsewhere does not block it. An agent placed this from UC18, UC20 to UC22, UC25, and UC26, to check G18 and G19, as the one home of that rule, cited by R320 and R377. Approved by the Council 2026-12-19, Q281 O488.

## R385

An agent placed this from UC24, to check G21 and G19. Approved by the Council 2026-12-19, cyber-sdd#289 Q289 O504: one scope, the project, so duplicates can be found, "so that is can properly detect duplicate references". Q334 O604, "yes", makes IDs unique within a spec file, not across the tree, reversing Q315 O565. Q396 O744: "shouldn't have fallback" and "The only other thing we should support is home folder, i.e. `~/<path>`.", so the project stays the scope with no path syntax. Q432 O816: "The syntax should support all format (unless it doesn't make sense for a specific case)." Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." Statement IDs are list identifiers (cyber-sdd#304 Q5 O18).

Updated through the command: text.

## R387

An agent placed this (induced), as a subagent, from UC23.11, to check G22 and G19, on cyber-sdd#289 F143: which tests the check scans, and that a test name's ID resolves against the code spec whose tests list the file.

An agent dropped the citation (parent R194), as a subagent, on the judge's X1: R194 is about which rules need no judgment, not the code spec's list of its tests, and no spec states that list's form, so no citation replaces it.

Council 2026-12-19, cyber-sdd#289 Q335, the Council's own option O608: "how about taking python, java, or rust approach? The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Read as: a bare ID is local (cyber-sdd#289 Q332 O603); a code spec's `implements:` declares a key for each file it implements, and `<key>#<ID>` names that file's item; `parent#` stays a built-in key; relative references (cyber-sdd#289 Q331) still work; moving an implemented file rewrites only its path in the `implements:` record, and `<key>#<ID>` references stay as they are. O606 and O607 were not chosen. An agent revised this (induced), as a subagent: an ID in a test name resolves as an item written in the code spec that lists the file: a bare ID to that spec's own item (R437, R339), and `<key>#<ID>` to the item of the file its `implements:` declares under that key (R445), no longer as a bare ID that may also name an `implements:` file's item.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a test name's `<key>#<ID>` resolves through either record of its code spec.

Agent-settled (induced), cyber-sdd#304 F60 (unit 7c F3): which IDs of a test name the check reads. Updated through the command: text; added sdd.from cyber-sdd#304 F60.

Agent-settled (induced), cyber-sdd#304 F82: a whole token is defined with an example, the `<key>#<ID>` alternative is said to be one token read through its key, and a range in a test name is said to be neither cited nor reported. Updated through the command: text; added sdd.from cyber-sdd#304 F82.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F143.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: a test named "uploads to S3" failed the check. The cost is that a bare ID of another spec whose key was left out, such as `R320`, is not reported. Updated through the command: text.

The closing check of cyber-sdd#304, the agent's decision on a review finding: ordinary words in test names, such as E404 or page#A1, failed the check, and a test file two code specs list was reported under one for the other's IDs. A bare ID now counts only where it opens the name or stands in brackets, and a keyed one only with a declared key. The cost is that a mistyped key passes, and so does a bare ID written after other words. Updated through the command: text.

The closing check of cyber-sdd#304, the agent's decision on a review finding: the narrow positions, given to lookups too, left mentions such as spec-controller E57: stale. The positions now decide only what the check reports; a command finds a known ID anywhere in a name, as before. Updated through the command: text.

## R388

An agent placed this from UC23.12, to check G23 and G19, on cyber-sdd#289 Q293 O514; approved by the Council 2026-12-19, Q293 O514.

## R391

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, UC26, and UC27, to check G23 and G18, from cyber-sdd#289 Q290: the registry holds the current graph and the retired IDs, so every command that changes the spec set keeps it current, and R306 can learn the retired IDs from it.

Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527: the registry is never written from a state with an invalid reference. An agent revised this (induced), as a subagent: the registry is written only from a result that holds no invalid reference (R395), in the same all-or-nothing change as the files (R320).

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this (induced), as a subagent: "it is written only from a result that holds no invalid reference (R395)" now reads that the registry holds the result for each statement whose references are all valid, a statement that still holds an invalid reference keeps its previous registry value or is absent when new (R395), and the registry never holds an invalid reference. It stays induced: it is derived from UC18 to UC27 and the decisions, as before.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the registry also holds the result of a move of a spec file or folder (UC30).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added UC32 to its `sdd.from`, as a subagent: the change of an `implements:` record changes references, which its text covers. Text and state unchanged.

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33 to its `sdd.from`, as a subagent: a format changes a reference, so the registry holds its result. Text and state unchanged.

## R392

An agent placed this (induced), as a subagent, from UC23.13, to check G23 and G19, from cyber-sdd#289 Q290.

## N19

An agent placed this non-goal on cyber-sdd#289 Q300 O530 (F160): content that is not a statement stays hand-edited and the check guards it. Approved by the Council 2026-12-19, Q300 O530. The Council approved narrowing it (cyber-sdd#371, Q346) so that the What section and the References may be written with write-section or by hand: "approve all, no paid evals now".

## N20

An agent placed this non-goal on cyber-sdd#289 Q300 O530 (F163): citers in other projects are neither repaired nor checked. Approved by the Council 2026-12-19, Q300 O530.

## UC18.6

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F164: an ID a statement holds now is refused, its holder named, and the next ID offered.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of project specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the ID is held by a statement of the project's tree of project specs (R385), no longer of the family.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F200: it also covers a code spec, where an ID a statement of that file holds now, as an `E` ID, is refused as one held in the project-spec tree is, and the next ID offered is R365's.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of project specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of project specs). An agent revised this (induced), as a subagent: the ID is refused when a statement of the spec file the agent names holds it, project or code, no longer when any statement of the project's tree of project specs holds it.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F164; removed sdd.decided-by cyber-sdd#289 F200.

## UC18.7

An agent placed this (assumed) as a failure path of UC18 (cyber-sdd#289 F164): refusing an unused ID that is not the next keeps R303's next-ID rule. Approved by the Council 2026-12-19, Q304 O540, which confirmed it as written. On F207 the scope follows Q334 O604, an ID unique within its spec file (R385). cyber-sdd#304 F41, settled by the agent, reads the next ID and cites R303, so the extension rule is stated once, there.

## UC18.8

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC20.8

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC23.14

An agent placed this on cyber-sdd#289 Q297 O523 (F153 to F155): duplicate detection has its own extension, pointer lines listing moved IDs are exempt, and a duplicate makes the outcome not valid; approved by the Council 2026-12-19, Q297 O523. Q334 O604, "yes", makes an ID unique within its spec file, reversing Q315 O565, so the same ID in two spec files is not a duplicate; approved 2026-12-19, Q334 O604. On F206 the cite of V2 was replaced with R444.

## UC23.15

An agent placed this (assumed) as a failure path of UC23 (cyber-sdd#289 F156): reporting an unreadable registry as not valid keeps a broken registry from passing verify. Approved by the Council 2026-12-19, Q304 O540, which confirmed it as written.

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

Council 2026-12-19, cyber-sdd#289 Q312 O557: approved R394 and UC29's Success name R405's exception: a statement removed by hand while still cited stays in the registry, marked, and its ID is not yet retired. O558 was not chosen. An agent revised its Success, as a subagent: the ID retirement names R405's exception, a statement that something still cites stays in the registry marked to be removed and its ID is not yet retired (UC29.4). It stays approved. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised its Trigger (induced), as a subagent: the commands that change the spec set include the move of a spec file or folder (UC30).

Council 2026-12-19, cyber-sdd#289 Q331 (the words are in the Section entry): the project is read as a whole and the registry is updated as the references are resolved. An agent revised its Inputs (induced), as a subagent: the spec set as a whole, with each reference as the command resolves it (R434).

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised its Trigger (induced), as a subagent: the commands that change the spec set include the change of an `implements:` record (UC32).

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent added UC33 to the Trigger's list (induced), as a subagent; the ranges in the list are written with `..` (cyber-sdd#289 Q359).

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" An agent revised the Trigger, as a subagent: the verifying command (UC34) writes nothing to the registry, as the read and the check do.

On judge finding cyber-sdd#304 F26 (round 26), settled by the agent. An agent revised this, as a subagent: the Trigger's claim that the read, the check, and the verifying command write nothing to the registry cites R434 instead of R366, which is about a read's unresolved item; R434 now says it. It stays induced.

## UC29.1

An agent placed this as a failure path of UC29. Council 2026-12-19, cyber-sdd#289 Q303 O539: a command refuses only when its write would create an invalid reference it did not find, and a statement holding an invalid reference keeps its previous registry value, or is absent when new, until repaired; approved by the Council 2026-12-19. The kept value lets the agent repair one reference at a time, and a break elsewhere blocks no unrelated write (reason moved here on F187).

## UC29.2

An agent placed this (assumed) as a failure path of UC29 (cyber-sdd#289 F156): refusing keeps the command from writing over an unreadable registry, and removing it lets the next command create it again (R396). Council 2026-12-19, Q304 O540, confirmed it, and Q303 O539 has the registry recreated from the valid statements. Approved by the Council 2026-12-19, Q304 O540 and Q303 O539.

## UC29.3

An agent placed this (induced), as a subagent, as a failure path of UC29, on cyber-sdd#289 F124: another writer changed the registry or a file between the command's read and its write. R364 is the shared criterion. It carries the rule of the removed UC28.4.

## UC29.4

An agent placed this (assumed) as a failure path of UC29, from Q303 O539. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q306 O545 makes the mark an annotation marker, `sdd.removing`, not a state. Q324 O583, "q324: ok.", and Q326 O587, "ok": only statements the files hold keep it, by text or kept registry value. cyber-sdd#304 F12 and Q23 O41, "q23: ok": a hand removal records no reason, since no command gave one.

## R394

An agent placed this from UC29, to check G23 and G18. Council 2026-12-19, cyber-sdd#289 Q294 O536 and Q298 O527: a command first writes the files' state into the registry and retires IDs the files no longer hold. Q303 O539 has it take each statement whose references are all valid, keeping others as R395 says. Q312 O557 names R405's exception: a statement removed by hand while still cited stays in the registry, marked, its ID not yet retired. All approved by the Council 2026-12-19.

## R395

An agent placed this from UC29.1, to check G23, G18, and G19. Council 2026-12-19, cyber-sdd#289 Q303 O539: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; a statement holding an invalid reference keeps its previous registry value, or is absent when new, until repaired, so the registry never holds an invalid reference and an unrelated write is not blocked. It resolved the conflict with R384, N14, R335, and UC23.4. Approved by the Council 2026-12-19, Q303 O539.

## R396

An agent placed this from UC29, to check G23 and G20. Council 2026-12-19, cyber-sdd#289 Q295 O520: a command run with no registry first creates it from the files, seeding retired IDs from the history (V3). Q303 O539 has it leave out each statement holding an invalid reference and take in the rest. Approved by the Council 2026-12-19, Q295 O520 and Q303 O539.

## R397

An agent placed this (assumed) from UC29.2, to check G23 and G18, on cyber-sdd#289 F156. Approved by the Council 2026-12-19, Q304 O540, which confirmed it as written.

## R398

An agent placed this from UC23.12, to check G23 and G19, on cyber-sdd#289 Q299 O528 (F158): when files and registry differ but every reference is valid, the outcome is valid, differences are listed, and verify passes. Approved by the Council 2026-12-19, Q299 O528.

## R399

An agent placed this from UC23.14, to check G19 and G21, on cyber-sdd#289 Q297 O523 (F153 to F155), with pointer lines exempt; approved by the Council 2026-12-19, Q297 O523. Q334 O604, "yes", makes an ID unique within its spec file, reversing Q315 O565, so the same ID in two spec files is not reported; approved 2026-12-19, Q334 O604. On F206 the cite of V2 was replaced with R444.

## R400

An agent placed this (assumed) from UC23.15, to check G23 and G19, on cyber-sdd#289 F156. Approved by the Council 2026-12-19, Q304 O540, which confirmed it as written.

## R402

An agent placed this (induced), as a subagent, from UC19, UC20, UC21, UC22, and UC25, to check G18 and G17, on cyber-sdd#289 F159: how the commands address a line that carries references but no ID, and where its record paragraph goes, as the controller's record entries put a use case's field bullets in one `## UC<n>` entry and a line with no ID in its section's entry.

Agent-settled (induced), cyber-sdd#304 F56 (unit 7b F1): the command-line form of the address of a field bullet and of an outcome sentence. Updated through the command: text; added sdd.from cyber-sdd#304 F56.

Agent-settled (induced), cyber-sdd#304 F57 (unit 7b F2): an outcome sentence’s record paragraph goes under the nearest heading above the sentence; "its section" did not say which heading. Updated through the command: text; added sdd.from cyber-sdd#304 F57.

Agent-settled (induced), cyber-sdd#304 F87: the address is stated as a property (it names the use case and the field), its form and shell quoting are left to `src/spec/statement-update.spec.md`, and the record placement of an outcome sentence is the record entry of the section it belongs to. Updated through the command: text; added sdd.from statement-update; added sdd.from cyber-sdd#304 F87; imports entry statement-update.

cyber-sdd#304 {Q37, O91}, judge round 38 F6: a use case's own address names no field, so it does not collide with a field bullet's address. Updated through the command: text; added sdd.decided-by cyber-sdd#304 Q37; added sdd.decided-by cyber-sdd#304 O91.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F159.

## R403

An agent placed this (induced), as a subagent, from UC18.6, to check G18, on cyber-sdd#289 F164.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of project specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the ID is held by a statement of the project's tree of project specs (R385), no longer of the family.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F200: it also covers a code spec, where an ID a statement of that file holds now, as an `E` ID, is refused as one held in the project-spec tree is, and the next ID offered is R365's.

Council 2026-12-19, cyber-sdd#289 Q334 O604: "yes". Read as: a statement ID is unique within its spec file, not across the project's tree of project specs, and each spec file may number its IDs from 1; the registry still knows every ID used and retired in every spec file of the project (R444), so a command tells whether an ID has been used in the file it names; existing IDs need no change. This reverses cyber-sdd#289 Q315 O565 (unique across the project's whole tree of project specs). An agent revised this (induced), as a subagent, as UC18.6: the ID is held by a statement of the spec file the agent names, no longer of the project's tree of project specs.

Judge round 29 finding cyber-sdd#304 F41, settled by the agent. An agent revised this, as a subagent: "the next ID of its prefix" now reads "the next ID" and cites R303 for it (R365 as well in R403 and UC18.6), so the rule that a prefix that is itself an ID gives its next extension is stated once, in R303. The state is unchanged.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F164; removed sdd.decided-by cyber-sdd#289 F200.

## R404

An agent placed this (assumed) from UC18.7, to check G18, on cyber-sdd#289 F164. Approved by the Council 2026-12-19, Q304 O540, which confirmed it as written. On F207 it follows Q334 O604, an ID unique within its spec file (R385). cyber-sdd#304 F41, settled by the agent, reads the next ID and cites R303, so the extension rule is stated once, there.

## R405

An agent placed this (assumed) from UC29.4, to check G23 and G18. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q306 O545 makes it an annotation marker, not a state. Q324 O583, "q324: ok.", and Q326 O587, "ok": only statements the files hold keep it, by text or kept registry value, and a statement gone cites nothing. cyber-sdd#304 F12 and Q23 O41, "q23: ok": after a hand removal no reason is recorded, since no command gave one.

## UC21.12

An agent placed this as a path of UC21. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q306 O545 makes it the marker `sdd.removing`, not a state; Q307 O547: mark and name every citer, then a second removal. cyber-sdd#304 F14 excludes own-section edge items. Q23 O41 (2026-12-20), "q23: ok": the reason is free text and empty is refused, which replaces a fixed word; F54 ("may not contain") also refuses `;` or `-->`.

## UC21.13

An agent placed this as a failure path of UC21. Council 2026-12-19, cyber-sdd#289 Q307 O547: a second removal removes the statement and retires its ID, and refuses while any citer remains; approved by the Council 2026-12-19. cyber-sdd#304 F40 deleted a stray source token from the prose.

## UC21.14

An agent placed this (assumed) as a path of UC21, from cyber-sdd#289 Q307 O547, because with no way to withdraw a mark a statement the agent decides to keep would stay marked and its spec could not be recorded ready (R411). Approved by the Council 2026-12-19, Q310 O553: a mark can be withdrawn when the agent directs it, and the statement keeps its ID, state, and citers.

## UC23.16

An agent placed this as a path of UC23. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q308 O549: the check warns, with citers or as ready for the second removal; the outcome stays valid and verify passes, but the spec cannot be recorded ready. Approved by the Council 2026-12-19, Q305 O544 and Q308 O549.

Updated through the command: text.

## R406

An agent placed this from UC21.12, to check G20 and G18. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q306 O545 makes it an annotation marker, not a state; Q307 O547 marks and names citers, never completing on its own, and leaves R321's refusal. cyber-sdd#304 F10 adds edge-line citers. Q23 O41, "q23: ok": the reason is free text, empty refused; F54 ("may not contain") also refuses `;` or `-->`.

## R407

An agent placed this from UC21.13, to check G18 and G20. Council 2026-12-19, cyber-sdd#289 Q307 O547: a second removal of a marked statement refuses while any citer remains; approved by the Council 2026-12-19.

## R408

An agent placed this (assumed) from UC21.14, to check G18, since cyber-sdd#289 Q307 O547 did not say whether a mark can be withdrawn. Approved by the Council 2026-12-19, Q310 O553: a mark can be withdrawn when the agent directs it, and the statement keeps its ID, state, and citers.

## R409

An agent placed this (assumed), as a subagent, from UC21 and UC21.12, to check G18 and G22, from cyber-sdd#289 Q307 O547: the read lists a statement's `verdicts.md` row and realization key among its citers (R307), and the decision holds back a removal with no successor while any citer remains; read literally, a statement's own records would hold back its own removal. The statement's own records go with it, as R369 already removes them when no successor is named. Held for the Council's confirmation as Q309.

Council 2026-12-19, cyber-sdd#289 Q309 O551: a statement's own `verdicts.md` row and realization key are not its citers; they never hold back its removal and go with it (R369). O552 was not chosen. Q309 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q309 O551.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the statement's own realization section (R483) is named, so the items in the annotations of its edge lines do not count as its citers, as its own `verdicts.md` row and realization key do not. It stays approved.

Agent-settled (induced), cyber-sdd#304 F88: the statement's own verdicts rows are those R536 says, which may be several; the text is otherwise as the Council approved it, and it is now induced because an agent changed it, so the Council may restore it. Updated through the command: state approved to induced; text; added sdd.from R536; added sdd.from cyber-sdd#304 F88.

## R410

An agent placed this from UC23.16, to check G19 and G23. Council 2026-12-19, cyber-sdd#289 Q305 O544: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." Q306 O545 makes it an annotation marker, not a state. Q308 O549: the check warns, with citers or as ready for the second removal, and verify passes. Approved by the Council 2026-12-19.

## R411

An agent placed this from UC23.16, to check G19, on cyber-sdd#289 Q308 O549: the spec cannot be recorded ready while a marked statement remains; approved by the Council 2026-12-19, Q308 O549. K14 is in `sdd.from` because the criterion names it. Its cite of the root project spec's K14 is keyed `project-spec` since cyber-sdd#304 Q21: "q21: `project-spec`."

Updated through the command: text.

## UC27.5

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this (induced), as a subagent, as a failure path of UC27, mirroring UC21.6 and R349, which refuse to remove a statement that holds others: once project specs nest (R413), removing a project spec's `README.md` whose folder holds nested project specs would leave them with no parent.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (a project spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Updated through the command: text.

## R418

An agent placed this (induced), as a subagent, from UC27.5, to check G18 and G22, on cyber-sdd#289 Q313 O562 and the pattern of R349.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (a project spec's `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Updated through the command: text.

## UC18.9

An agent placed this as a failure path of UC18 on cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. Approved by the Council 2026-12-19, Q311 O555.

## UC20.9

An agent placed this as a failure path of UC20 on cyber-sdd#289 Q311 O555: a command refuses a new reference to a statement marked `sdd.removing`, naming the mark. Approved by the Council 2026-12-19, Q311 O555.

## UC21.15

An agent placed this as a failure path of UC21 on cyber-sdd#289 Q311 O555: a command refuses a new reference to a marked statement, and naming a marked successor would add new references to it, since it becomes the target of every citer the removal rewrites. Approved by the Council 2026-12-19, Q311 O555.

## R412

An agent placed this from UC18.9, UC20.9, and UC21.15, to check G18 and G20, on cyber-sdd#289 Q311 O555: a command refuses a new reference to a marked statement, naming the mark. A reference that already cites it is the check's warning under R410, not a refusal. Approved by the Council 2026-12-19, Q311 O555.

## UC30

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: project specs may nest to any depth under the project, a project spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this use case, as a subagent: no use case covered moving or renaming a spec file or folder (UC25 moves a statement, UC26 creates a spec file, UC27 removes one). Its Trigger and Success place the Council's words; its Entry points and Inputs are induced, the Entry points as every other command's (R342). The Success states the rule once: each reference that names the moved spec by its path or folder name names the new path, and every other reference resolves to the statement it resolved to before, so a bare ID or a `parent#` item in the moved spec whose meaning would change is rewritten to name its statement by path.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562, for its Trigger and Success.

Council 2026-12-19, cyber-sdd#289 F210: the Success field's example "as a bare ID or a `parent#` item in the moved spec" is outdated, since a bare ID is local and a move of a spec file leaves it resolving (UC24.11). An agent replaced it, as a subagent, with "as a `parent#` item in a project spec moved under another parent", and named the relative reference's rewrite (UC30.11). Council 2026-12-19, cyber-sdd#289 F205, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent rewrote, as a subagent, the reference `R282` to `parent#R282`: a bare ID names an item of the citing file only (R437, cyber-sdd#289 Q332 O603), and an item of the parent is cited `parent#<ID>` (R386), where the space form `parent R295` is no way to write a reference (cyber-sdd#289 Q341 O617). The reference names the same item as before; text and state are otherwise unchanged. The field stays approved: the change is an example and a reference form.

Council 2026-12-19, cyber-sdd#289 F214, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." The root project spec has no folder under `.agents/spec/` for the path form of UC24.1 to name. An agent revised its Success, as a subagent: a reference that must name an item of the root is rewritten as UC30.13 says. It stays approved: the revision fills a case its path form could not name, and changes no case it could. An agent added UC30.13 (induced); see its entry.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. An agent revised the Success, as a subagent: a reference the move would leave not resolving is rewritten in the form UC24.17 gives; the example is a last folder name the new name makes shared, since a `parent#` item is invalid (UC24.5). Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (the records beside its `spec.md`); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562, Q353 O643.

Council 2026-12-19, cyber-sdd#289 Q373 O679, the Council's words: "O679 `/#R282` (Recommended)". An agent rewrote, as a subagent, each reference to an item of the root project spec in its text or annotation from `#<ID>` to `/#<ID>`, several items of the root in one list as one braced group (cyber-sdd#289 Q372 O682). The references name the same items as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q405 O753, the Council's words: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." An agent revised this, as a subagent: the Success names the references that name a moved file by its path, the path items and the `implements:` and `imports:` paths, and drops the folder name, which no reference holds now, and so a realization key's folder name; a reference the move breaks is a relative path or a path read from the citing file's folder or the skill root, no longer a shared last folder name or an item of the root project spec (UC30.13, removed); and it cites parent#R282. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F285, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: a path of a `sources:` record that names a moved file names its new path. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q449 O857, on judge finding cyber-sdd#289 F297, the Council's words: "ok", to the recommendation O857. An agent revised the Success, as a subagent: a move under another parent neither adds nor re-points an entry for the parent, an entry the moved spec holds keeping the same file (UC30.10).

On judge finding cyber-sdd#289 F304 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Success, as a subagent: only the paths of the records name the new path; a path item of a reference list, a test name, or a realization that names a moved file is rewritten through a key in the form UC24.17 gives, as every command write is (UC30.11).

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

cyber-sdd#342 Q40: `sources:` is no record any more (Q35 O52), so the line names `implements:` and `imports:` alone. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q40.

## UC30.1

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC27.1 is of UC27.

## UC30.2

An agent placed this as a failure path of UC30; the Council's direction for the use case is that the move is refused when the destination exists. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Approved by the Council 2026-12-19, Q313 O562.

## UC30.3

An agent placed this (induced), as a subagent, as a failure path of UC30, from R385 and R413: a project spec belongs in the project's tree, inside `.agents/spec/` or a project spec's folder; a folder cannot move inside itself; a code spec is a `*.spec.md` file; and the root project spec, which every other is nested in, has no place to move to.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on the third part of judge finding cyber-sdd#289 F297, which an agent settled: a project spec that would move under a project spec its `implements:` declares is refused, as UC24.29 refuses that entry to a child.

On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: "under" is read as the direct parent, the project spec whose folder directly holds the moved spec's folder.

Agent-settled (induced), cyber-sdd#304 F78: scoped as R417 is. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from UC30.14.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the wording of R417, corrected with it. Updated through the command: text.

Updated through the command: text.

## UC30.4

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC26.3 is of UC26 (V13).

Updated through the command: text.

## UC30.5

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F124, as for every command that writes.

## UC30.6

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F165, as for every command that writes more than one file.

## R413

An agent placed this from UC23, UC24, and UC26, to check G18, G19, and G21. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." So project specs nest to any depth and the tools handle the nested tree. Approved by the Council 2026-12-19, Q313 O562.

Updated through the command: text.

## R415

An agent placed this from UC30, to check G18, G20, and G22. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Approved by the Council 2026-12-19. On F222 it was split into one criterion per behavior (R460 to R464 hold the rest). Judge findings F7 and F4 make the folder's other files, such as non-Markdown files, move with it; R440 covers the paths that name them.

Updated through the command: text.

## R416

An agent placed this from UC30.2, to check G18. Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Approved by the Council 2026-12-19, Q313 O562.

## R417

An agent placed this (induced), as a subagent, from UC30.3, to check G18; see UC30.3.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC30.3 is, on the third part of judge finding cyber-sdd#289 F297: a project spec that would move under a project spec its `implements:` declares is refused, as R509 refuses that entry.

On judge finding cyber-sdd#289 F305 (round 21, on 2507fbf3), settled by the agent, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: "under" is read as the direct parent, the project spec whose folder directly holds the moved spec's folder.

Agent-settled (induced), cyber-sdd#304 F78: R417 refused naming the root project spec with no qualifier, which conflicted with R539; it is scoped to the root's folder, which does not move, and the in-place rename of its file is R539's. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from R539.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: read literally, it refused every new path, since a new path is not yet a project spec's folder. Updated through the command: text.

Updated through the command: text.

## UC24.10

An agent placed this as a path of UC24. Approved by the Council 2026-12-19, cyber-sdd#289 Q331: "We do support relative references, just like import statement do." Q343 O622, "q343: yes.", lets a path name a dossier item. Q396 O744: "shouldn't have fallback"; Q405 O753: "we should be compatible with the skill spec when possible." Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." Q444 O846: "q444: ok with o846." and Q451 O864: "q451 o864." let a key name a whole file. cyber-sdd#304 Q5 O18: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." So a non-spec file's item is a list identifier; a file not opted in resolves to none.

## UC24.11

An agent placed this (assumed) on cyber-sdd#289 Q319 and Q331. Council 2026-12-19, Q332 O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". So a bare ID is local (approved), and Q335 O608 gives other files keys. Q353 O643 (Q360): "they are still valid. What I mean is when adding reference, we write it consistently." Q372 O682: "Let's work on that syntax to eliminate any ambiguity." Q396 O744: "shouldn't have fallback", and Q405 O753: "we should be compatible with the skill spec when possible." So another spec's item is named by a key or read through a path.

## UC25.7

An agent placed this (induced) as a path of UC25 (cyber-sdd#289 F172, Q313 O562, Q331): the command line is an editor, so a moved statement's references that would no longer resolve are rewritten. Q396 O744, "shouldn't have fallback", rewrites a root item through a key like any other. Q432 O816, "q432: o816.", with F285, covers every reference list, `sdd.decided-by` among them; Q436 O827: "Q436: ok." F52 adds bare ranges. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words. Council 2026-12-24, cyber-sdd#345 Q24: "yes"; a rewrite naming the same statement gets no record paragraph.

## UC26.8

An agent placed this (induced), as a subagent, as a path of UC26, from R377 (a new child gets its row in the parent's table of children) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580 (see the Section entry): a parent that gains its first child gains a table of children.

## UC27.7

An agent placed this (induced), as a subagent, as a path of UC27, from R381 (a removed child leaves its parent's table of children) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580: a parent that loses its last child loses its table of children.

Updated through the command: text.

## UC29.6

An agent placed this (induced), as a subagent, as a path of UC29, on cyber-sdd#289 F180, from UC29.4 as cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587 decide it: statements removed by hand that cite each other, in a chain or a cycle, count as no one's citers, so both are retired in the same update; the citers that count are statements the files hold, by their text or the previous registry value they keep, which the update does not change, so one pass gives the same result in any order.

Judge finding cyber-sdd#304 F40, settled by the agent. An agent revised this, as a subagent: a stray inline source token, `cyber-sdd#304 Q23 O41`, written into the prose by a misplaced annotation edit, is deleted; the statement is otherwise as it was.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F180.

## UC30.9

An agent placed this (induced), as a subagent, as a path of UC30, from R415 (a moved spec leaves the old parent's table and gets a row in the new one's) and the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580: a move that leaves a parent with no child, or gives one its first, keeps each table of children current.

Updated through the command: text.

## UC30.10

An agent placed this (induced) as a path of UC30 on cyber-sdd#289 F175 and Q313 O562: the command line is an editor. Q335 O608 has keys and `<key>#<ID>` references stay as they are when a path is rewritten. Q363 O680 made it (approved): "relative path works, but it is probably better if we can use import syntax to key them." Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", drops `implementedBy:`. Q432 O816, "q432: o816.", with F285, covers each record alike. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

Updated through the command: text.

## UC30.11

An agent placed this as a path of UC30. Approved by the Council 2026-12-19, cyber-sdd#289 Q331: "We do support relative references, just like import statement do.", with Q313 O562: "if you move a file, the import statements in other files need to be updated." Q353 O643: "What I mean is when adding reference, we write it consistently.", so a rewrite takes the one write form. Council 2026-12-20: Q439 O835, "ok"; Q443 O844, "ok"; Q444 O846, "q444: ok with o846.", and Q451 O864, "q451 o864.". So the rewrite names the same item or file through a key, adding an entry (R473), and the path form is gone.

## R434

An agent placed this from UC29 and UC23, to check G23, G17, and G18. Approved by the Council 2026-12-19, cyber-sdd#289 Q331: "Look at the project as a whole and update the registry as you resolve the references." So resolving covers the whole project and brings the registry up to date, and the check reads without writing. On cyber-sdd#304 F27 the agent kept the outcome only, dropping the internal step, and added that the read and verifying command write nothing.

## R435

An agent placed this from UC24.10, to check G21 and G19. Approved by the Council 2026-12-19, cyber-sdd#289 Q331: "We do support relative references, just like import statement do." Q343 O622, "q343: yes.", lets a path name a dossier item. Q429 O811, 2026-12-20: "for any relative path outside the project but within the repo, use URL is the right choice.", so a path leaving the project does not resolve. cyber-sdd#304 Q5 O18: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." So a non-spec item is a list identifier, and a file not opted in resolves to none (F28).

## R436

An agent placed this from UC30.11 and UC25.7, to check G18, G20, and G21. Approved by the Council 2026-12-19, cyber-sdd#289 Q331; with Q313 O562, a move rewrites relative references that would no longer resolve. Q353 O643: "What I mean is when adding reference, we write it consistently." Q432 O816, "q432: o816.", covers every list. Council 2026-12-20: Q439 O835, "ok"; Q443 O844, "ok"; Q444 O846, "q444: ok with o846.", and Q451 O864, "q451 o864.", so the rewrite goes through a key. Council 2026-12-24, cyber-sdd#345 Q24: "yes"; a rewrite naming the same statement gets no record paragraph.

Updated through the command: text.

## R437

An agent placed this (assumed) from UC24.11, to check G21. Council 2026-12-19, cyber-sdd#289 Q332 O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used. We can review the reference ID to see how to make them unique, e.g. local `UC1`, and relative `../some-spec/readme.md#UC1`". So a bare ID is local (approved). Q335 O608 gives other files keys; Q353 O643: "What I mean is when adding reference, we write it consistently."; Q372 O682: "Let's work on that syntax to eliminate any ambiguity."; Q396 O744: "shouldn't have fallback"; Q405 O753: "we should be compatible with the skill spec when possible." So another spec's item is named by a key or read through a path.

## R438

An agent placed this (induced), as a subagent, from UC26.8, UC27.7, and UC30.9, to check G18 and G22: R377, R381, and R415 already have the commands write a child's row and its link to its parent's terms; the Council's direction on cyber-sdd#289 Q317, kept when it retracted O580 (see the Section entry), is that the commands keep them current, so a parent gains its table of children with its first child and loses it with its last, and a moved spec's parent link moves with it.

Council 2026-12-19, cyber-sdd#289 F222, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." R415 was split; the move of a project spec under another parent, which this cites for gaining and losing a table of children, is now R462. An agent replaced, as a subagent, each cite of R415 here with R462. Text otherwise and state unchanged.

Agent-settled (induced), cyber-sdd#304 F66 (unit 7e F6): the columns of the table of children, as the parent spec of the project has them. Updated through the command: text; added sdd.from cyber-sdd#304 F66.

Agent-settled (induced), cyber-sdd#304 F84: the column labels are no longer pinned; the criterion states what a child's row must let a reader find and names the parent's table of children as the home of its form. Updated through the command: text; added sdd.from project-spec; added sdd.from cyber-sdd#304 F84.

Updated through the command: text.

## R440

An agent placed this (induced) from UC30.10, to check G18 and G22, on cyber-sdd#289 F175 and Q313 O562: every structural change rewrites every reference that names what moved. Q335 O608 keeps keys and `<key>#<ID>` references. Q363 O680 made it (approved): "relative path works, but it is probably better if we can use import syntax to key them." Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", drops `implementedBy:`. Q432 O816: "q432: o816.". Judge findings F7 and F4 of rounds 35 and 36 cover any file a moved folder holds, folding R543 in. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

Updated through the command: text.

## R441

An agent placed this (induced), as a subagent, from UC29.6, to check G23 and G18, on cyber-sdd#289 F180, from R405 as cyber-sdd#289 Q324 O583 and cyber-sdd#289 Q326 O587 decide it: the citers that count are only statements the files hold, by their text or their kept value, and the update changes neither, so one pass gives a registry that does not depend on the order the statements are taken in.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F180.

## R442

An agent placed this (induced), as a subagent, on cyber-sdd#289 F186, from G18 (approved, cyber-sdd#289 Q282 O490), which names the creation and removal of a spec file among the changes that go through the command line, and from UC26, UC27, and UC30: the writers create, remove, move, and rename spec files only through the commands, as R345 requires for statements and references. R345 itself stays as it is (cyber-sdd#289 Q321 O578).

Updated through the command: text.

## R443

An agent placed this from R413 and R438, to check G18 and G19. Approved by the Council 2026-12-19, cyber-sdd#289 Q333 O599: "q333: o599. it is better for spec-controller.", so a spec that is both a parent and a child carries a child's parts and a parent's. It arose from Q317, which the Council retracted: "I think still it is ok to differentiate them, but their difference are minimal."

Updated through the command: text.

## R444

An agent placed this from UC29 and UC18, to check G23 and G18. Approved by the Council 2026-12-19, cyber-sdd#289 Q332 O603: "q332: what I mean is scope. That the system needs to know if a particuler ID has been used.", so the project is the scope the registry covers, knowing every ID used and retired in every spec file.

## UC24.12

An agent placed this as a path of UC24 from G21 and G18. Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608: "The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Q396 O744: "shouldn't have fallback", so the part before the `#` is a declared key, never a folder. Q372 O682: "Let's work on that syntax to eliminate any ambiguity." (braced groups). Q432 O816: "The syntax should support all format (unless it doesn't make sense for a specific case)." Q437 O833: "q437: `imports` can be any file.", so `implements:` names spec files only. Q442 O841: "ok", after a cold-reader check, keeps `implements:`. Q444 O846: "q444: ok with o846." and Q451 O864: "q451 o864." let a key alone name a file. Q454 O871: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok", so no key has a meaning of its own; cyber-sdd#304 Q21 names the root's key: "q21: `project-spec`." cyber-sdd#304 Q5 O18: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`, with these exact words approved.

Updated through the command: text.

## UC24.13

An agent placed this as a path of UC24 from G21 and G18. Approved by the Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Q388 O715: `imports:` is for cited files, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Q406 O755: "ok to leave out `.`.", and a key follows the Agent Skills name rule. Q432 O816: "The syntax should support all format (unless it doesn't make sense for a specific case)." Q437 O833: "q437: `imports` can be any file.", so `implements:` names spec files, since only a spec holds statements to carry out. Q442 O841: "ok", after a cold-reader check. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q39: one line under `metadata` per entry, `sources:` into `imports:`, a top-level record reported as the old form; approved (Q39: "yes").

## R445

An agent placed this from UC24.12, to check G21. Approved by the Council 2026-12-19, cyber-sdd#289 Q335 O608: "The implements declares an alias which the reference can use as the key. then those reference becomes `<key>#<id>`". Q396 O744: "shouldn't have fallback", so an undeclared key does not resolve. Q424 O803: "How about for now use URL so that we can point to the specific file?" (R514). Q437 O833: "q437: `imports` can be any file." Q454 O871: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok", so no key is special. cyber-sdd#304 Q5 O18: "q5: o18 is fine, except the file can be (should be?) opted in with the metadata in the frontmatter." Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

## R446

An agent placed this from UC24.13, to check G21 and G19. Approved by the Council 2026-12-19, cyber-sdd#289 Q336 O610: "q336: o610. The `implements` is a record, which requires key anyway." Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", so `imports:` holds files only cited. Q406 O755: "ok to leave out `.`."; keys follow the Agent Skills name rule. Q432 O816: "The syntax should support all format (unless it doesn't make sense for a specific case)." Q437 O833: "q437: `imports` can be any file.", so `implements:` names spec files, since only a spec holds statements to carry out. Q442 O841: "ok", after a cold-reader check. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q39: one line under `metadata` per entry, `sources:` into `imports:`, a top-level record reported as the old form; approved (Q39: "yes").

## UC24.16

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC24, from G21 and G22: nothing said what a bare ID in a verdict record's row names now that a bare ID is local to the citing file (UC24.11, cyber-sdd#289 Q332 O603); it names an item of the spec file the record is recorded beside, the root's `verdicts.md` and a code spec's `<name>.verdicts.md` alike.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (the `spec.md` in the same folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 F242, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a bare ID in the annotation of an edge line of a project spec's realization (/#R285) resolves as a verdict row's does, against the spec file it is recorded beside (R484).

Council 2026-12-19, cyber-sdd#289 Q402 O747, the Council's words: "q402 q403: ok.": a realization declares `implements: spec: ./spec.md`, and its bare IDs name that spec's items. An agent revised this, as a subagent: a bare ID in a realization, which it covered through "the project spec beside it", is now UC24.25's, read through the realization's `implements:`.

Updated through the command: text.

## R450

Council 2026-12-19, cyber-sdd#289 F217, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.16, to check G21 and G22: a bare ID in a verdict record's row resolves against the spec file the record is recorded beside, as a bare ID written there resolves (R437). R375 and G22 were checked against it: R375 now names both kinds of verdict record and cites this; G22's "`verdicts.md` rows" is left as it is.

Council 2026-12-19, the Council's words: "We should make one more rename, changing `<spec>/README.md` to `<spec>/spec.md`." An agent changed, as a subagent, the project spec's file name in the text from `README.md` to `spec.md` (the `spec.md` in the same folder); the meaning is unchanged. The files on disk keep their names until the built command moves them.

Council 2026-12-19, cyber-sdd#289 F243, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent added, as a subagent, that the row's `Inputs` cell holds no reference (R480).

Updated through the command: text.

## UC25.8

An agent placed this (induced) as a path of UC25 from G18 and G20, on cyber-sdd#289 F221: a code spec statement moves to another code spec as a project spec's does. Q353 O643: "What I mean is when adding reference, we write it consistently."; Q356 O650: a command adds a needed key and says so. Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", takes keys from either record. Q432 O816, "q432: o816.", with F285, and Q436 O827, "Q436: ok.", cover every list, `sdd.decided-by` among them. F267 adds edge annotations; cyber-sdd#304 F20 and F52 add the destination's own file and bare ranges. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC25.9

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC25, from G18 and G20: a move between a project spec and a code spec is refused, naming both.

Updated through the command: text.

## UC25.10

An agent placed this (induced) as a path of UC25 from G18, G20, and G21, on cyber-sdd#289 F219. Approved by the Council 2026-12-19, Q356 O650: a command that needs a key the citer lacks adds the entry and says so, reversing the earlier rule against adding one. Q388 O715, "for import statements (which the code spec's `implements` is), you typically don't have a reverse link", takes the key from `implements:` or `imports:`, adding a missing one to `imports:`. cyber-sdd#304 F20: the destination's own file takes the bare new ID, since a key for itself would be a self-import.

## UC25.12

Council 2026-12-19, cyber-sdd#289 F224, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a path of UC25, from G18, G20, and G21: UC24.2 carries a qualified ID's qualifier forward to the bare IDs after it in the same list, so a move that rewrites one item would silently change what the following bare IDs name; the move keeps each of them naming what it named before. G18, G20, and G21 already settle the outcome, so no Council question was raised.

Council 2026-12-19, cyber-sdd#289 Q353 O643, with cyber-sdd#289 Q355, Q357, Q360, and Q361. The Council's words: on Q355, "folder path from the project spec folder (`.agents/spec/a/b/` -> `a/b#UC1`)."; on Q360, "they are still valid. What I mean is when adding reference, we write it consistently." and "relative path are valid. short names need to be resolvable, parent is invalid."; on Q361, "parent can be a key name." Read as: a command writes a reference in one form only, `<folder path>#<ID>` for an item of another project spec, `<key>#<ID>` in a code spec, `#<ID>` for the root project spec, and a bare ID for the citing file's own; on read, a relative path stays valid, a short name is valid while it names one project spec, and the built-in `parent#<ID>` is invalid; `parent` can still be a key a code spec declares. Q360 corrects Q357's "mark is invalid, the agent should fix the reference": a valid read form is not reported. Council 2026-12-19, cyber-sdd#289 Q358, the Council's words: "good question. Maybe o655?" Read as O655: the root project spec is written `#<ID>`, with nothing before the `#`. Tentative: the words lean ("Maybe"), so the next judge round tests it. An agent revised the example (induced), as a subagent: R400 moved to the root becomes `#R<new>`, written as UC24.8 says, no longer `../README.md#R<new>`.

Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". An agent revised this, as a subagent: with no carry-forward, the path is a rewritten item that a braced group holds and that now names another file: it leaves the group, placed as R482 says, as `session#{R42, R43}` becoming `session#R43, steer#R7`; the earlier cases, a bare ID that took its qualifier from the rewritten item (UC24.2, removed), and a refusal when one could not be kept, no longer arise.

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. An agent revised this, as a subagent: its examples name `/session` and `/steer`.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: the example is written through keys, `session#{R42, R43}` becoming `session#R43, steer#R7`, no longer with rooted folder paths (superseding cyber-sdd#289 Q389 O716).

## UC26.11

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC26, from G18, G22, and G21: creating a code spec whose `implements:` declares a key that UC24.14 or UC24.15 refuses, or an entry with no key, is refused, naming it, and no file changes.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. An agent revised this, as a subagent: the key is refused when it breaks the key rule, in place of UC24.14's folder-name rule, removed; and a second entry for one file is refused too.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with UC24.15's limit removed, the clause "or that UC24.15 refuses" goes.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: an entry with no key is no longer refused: it is given a key (R498). The extension keeps the refusals of a key that breaks the key rule and of a second entry for one file. It stays induced.

## UC32

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from G18 and G21: changing a code spec's `implements:` record, adding, removing, or re-keying an entry, is a change to a spec that G18 claims and no use case covered. Re-keying rewrites each `<key>#<ID>` reference that used the old key; the agent also counts the test names of the test files the spec lists, which resolve against it (R387), so a re-key leaves none of them invalid.

Council 2026-12-19, cyber-sdd#289 Q348 O633, the Council's words: "q348: ok." A re-key keeps rewriting the test names of the test files the spec lists, so the Success is set approved; its text is unchanged, and cyber-sdd#289 Q348 O633 is added to its sources. O634 was not chosen.

Approved by the Council 2026-12-19, cyber-sdd#289 Q348 O633, for its Success.

Council 2026-12-19, cyber-sdd#289 Q353 O643 and Q358 O655, on the Council's words on Q360, "relative path are valid. short names need to be resolvable, parent is invalid." An agent rewrote, as a subagent, the reference `parent#R282` in the Success: the built-in `parent#<ID>` is invalid (R386), and an item of the root project spec is written `#<ID>` (R414). The reference names the same item as before; text and state are otherwise unchanged.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the use case covers a spec's key record, a project spec's `implementedBy:` as well as a code spec's `implements:`; its title, its Trigger, from (induced) to (approved) as it places that decision, its Inputs, and its Success name the spec file, and a new key is replaced in the test names only for a code spec.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the title, Trigger, Inputs, and Success name a spec file's `implements:` or `imports:`, a key unique across both, and the move of an entry between them (UC32.8); the citation of UC24.19, removed, is dropped, UC24.13 holding the rule. The Trigger and the Success stay approved.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423."; Council 2026-12-20, cyber-sdd#289 Q422 O792, the Council's words: "ok with q411 to q423." Read as O790: edits to `sources:` are covered by extending UC32, the Council approving the change to its approved Trigger; and as O792, on judge findings cyber-sdd#289 F271 and F279: moving an entry between `implements:` and `imports:` is named in the Trigger. An agent revised, as a subagent, the title and the Trigger to name `sources:` and the move, the Inputs to take a URL, and the Success to keep a key unique across all three records (UC24.26) and to re-key a `sources:` key in each `sdd.decided-by` item; UC32.10 is added. UC32.11 is added on judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break."

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised, as a subagent, the Inputs, which take an entry's reference as a path or a URL, and the Success: a new key replaces the old one in each item that cites through it, in any reference list, `sdd.decided-by` among them, whatever form the entry's reference takes, a URL among them. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: Inputs: the key of an entry to add is given or left for the command to derive (R498). It stays induced.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

cyber-sdd#342 Q40: `sources:` is no record any more (Q35 O52), so the line names `implements:` and `imports:` alone. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q40.

cyber-sdd#342 Q40: `sources:` is no record any more (Q35 O52), so the line names `implements:` and `imports:` alone. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q40.

## UC32.1

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: a key UC24.14 or UC24.15 refuses, or an entry with no key, is refused with the key named and no file changed.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." An agent revised this, as a subagent: a key is refused when it breaks the key rule, in place of UC24.14's folder-name rule, removed.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with UC24.15's limit removed, the clause "or that UC24.15 refuses" goes.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: an entry with no key is no longer refused: it is given a key (R498). The extension keeps the refusal of a key that breaks the key rule. It stays induced.

## UC32.2

An agent placed this (induced) as a failure path of UC32 from G18 and G21, on cyber-sdd#289 F220: removing an entry is refused while a reference uses its key. Approved by the Council 2026-12-19, Q348 O633: "q348: ok.", keeping test names of listed test files counted. Q432 O816, "q432: o816.", makes it one rule for all records and every reference list. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`, and a key is valid in every reference list; the Council approved these exact words.

## UC32.3

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: the code spec or the key the agent names does not exist, as UC20.5 for a statement.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the spec file named, a project spec or a code spec, does not exist.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the key is looked up in either record, and a move is among the changes.

Council 2026-12-20, cyber-sdd#289 Q421 O790, the Council's words: "ok with q411 to q423." An agent revised this (induced), as a subagent: with three records, the key to remove or re-key is looked up in any of them, and the key to move in `implements:` or `imports:`.

## UC32.4

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: a key the record already declares would name two files.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a key either record already declares is refused.

An agent revised this, as a subagent, from UC24.26 (the agent choice cyber-sdd#289 Q412 O769): the key is refused also when the file's `sources:` declares it.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## UC32.5

An agent placed this (induced) as a failure path of UC32 from G18 and G21, on cyber-sdd#289 F220: a bad entry would leave a reference that resolves to nothing. Q432 O816, "q432: o816.", holds the reference to what its record allows and lets a URL be added. Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." Q437 O833: "q437: `imports` can be any file.", so only `implements:` needs a spec file; resting on these, it was set approved. cyber-sdd#304 F24 adds the absolute path. Council 2026-12-23, cyber-sdd#342 Q35 O52 Q38: `sources:` goes into `imports:`; the Council approved these exact words.

## UC32.6

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: another writer changed a file between the read and the write, as UC30.5.

Moved out of sdd.decided-by: an agent's finding never reported to the Council (cyber-sdd#304 Q35 O86, Q36 O88); the record keeps it. Updated through the command: removed sdd.decided-by cyber-sdd#289 F124.

## UC32.7

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a failure path of UC32, from G18 and G21: the change cannot be completed for one file, as UC30.6.

## R451

An agent split this from R357 on cyber-sdd#289 F222, with no change of meaning; it keeps R357's state, approved by the Council 2026-12-19, Q340 O615. Q353 O643: "What I mean is when adding reference, we write it consistently." Q401 O745: a command writes another file's item as `<key>#<ID>`, adding an `imports:` entry when the citing file has no key for it, so a bare citer in the source, a bare ID being local (R437), is rewritten through the source's key for the destination, superseding the folder-path forms. Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R452

An agent split this from R357 on cyber-sdd#289 F222, with no change of meaning; it keeps R357's state, approved by the Council 2026-12-19, Q340 O615. Q353 O643: "What I mean is when adding reference, we write it consistently." Q401 O745: a command writes another file's item as `<key>#<ID>`, adding an `imports:` entry when the citing file has no key for it, and a bare ID for its own file, so a qualified citer is rewritten through the key it declares for the destination, in place of the folder path. Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R453

Split from R357 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222): the relative citers, rewritten as R436 says, from UC25, Q331 and Q340 O615. It keeps R357's state, approved (Council 2026-12-19, Q340 O615). Council 2026-12-19, Q349 O635, kept R453 (relative citers) and R456 (key citers) as separate criteria: "q349: ok."

Updated through the command: text.

## R454

Split from R357 (Council 2026-12-19, cyber-sdd#289 F222; UC25.7, F172, Q313 O562, Q340 O615), keeping its approval. A move rewrites carried references that would no longer resolve. A command writes one reference form (Q353 O643): "relative path are valid. short names need to be resolvable, parent is invalid."; no root path form remains (Q396 O744): "shouldn't have fallback". Every reference list is covered, `sdd.decided-by` included (Q432 O816): "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." Agent choice Q436 O827 was confirmed (Council 2026-12-20): "Q436: ok." An agent added bare ranges (cyber-sdd#304 F52), since a bare item is a statement ID or a range.

Updated through the command: text.

## R455

Split from R357 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC25, UC25.7, F122, F172, Q340 O615), then approved. The current rule, no record paragraph on such a move, was decided by the Council 2026-12-24, cyber-sdd#345 Q24, on the wording shown in that issue's decisions comment: "yes". A rewrite that leaves each item naming the same statement gets no record paragraph.

Updated through the command: text.

## R456

Placed (induced) from UC25.10 on cyber-sdd#289 F219 as the key half of the citer parts F222 named; Council 2026-12-19, Q349 O635, kept it apart from R453: "q349: ok." Council Q356 O650 has a command add a missing key entry and say so. Approved as it places Council Q363 O680: "relative path works, but it is probably better if we can use import syntax to key them." Council Q388 O715 put the key in `implements:` or `imports:`: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". On cyber-sdd#304 F20 an agent made a citer that is the destination's own file take the bare new ID, since a key for itself would be a self-import (UC24.17, R452). Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R458

Placed (induced) from UC25.8 on cyber-sdd#289 F221. Citers and carried items are written through a key (Council 2026-12-19, Q353 O643, Q356 O650). Q363 O680: "it is probably better if we can use import syntax to key them." Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Every reference list moves with it (Council 2026-12-20, Q432 O816): "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." Approved with Q436 O827: "Q436: ok." Agents added realization edge annotations (F267), the own-file bare ID (cyber-sdd#304 F20) and bare ranges (F52). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R459

Council 2026-12-19, cyber-sdd#289 F221, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC25.9, to check G18: a move between a project spec and a code spec is refused, naming both.

Updated through the command: text.

## R460

Split from R415 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC30, Q313 O562), keeping its approval. Council 2026-12-19, Q396 O744, left a reference naming a file by path only: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path?" On judge finding F304 an agent settled that such path items are rewritten through a key (R436), not to the new path; only record paths name the new path (R440, R461).

Updated through the command: text.

## R461

Split from R415 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC30, Q313 O562), keeping its approval. References name a file by path only (Q396 O744): "shouldn't have fallback". A realization's own `implements:` and `imports:` paths are rewritten (Q400 O741): "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." On F304 an agent settled that realization keys and verdict rows name a criterion by bare ID (R505, R450) and stay; on judge round 35 F7, paths to files a folder holds follow the move as R440 says.

Updated through the command: text.

## R462

Split from R415 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC30, Q313 O562), keeping its approval. Council 2026-12-20, Q449 O857 ("ok"), had the move neither add nor re-point a parent entry. An agent then settled F307, after Q454 O871, where the Council asked "do we really need that special treatment? What if the spec are 2 or 3 levels deep?" and said "ok": the parent's entry keeps its key, since the key derives from the name of the file it names (R498) and does not mislead after the move.

Updated through the command: text.

## R463

Split from R415 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC30, Q313 O562), approved, carrying the F210 example. Any other reference a move would break is rewritten in the R472 form (Q353 O643): "relative path are valid. short names need to be resolvable, parent is invalid." What can break is a relative path or one read from the citing file's folder or skill root (Q396 O744): "shouldn't have fallback"; and Q405 O753: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`."

Updated through the command: text.

## R464

Split from R415 with no change of meaning (Council 2026-12-19, cyber-sdd#289 F222; UC30, Q313 O562), then approved. The current rule, no record paragraph on such a move, was decided by the Council 2026-12-24, cyber-sdd#345 Q24, on the wording shown in that issue's decisions comment: "yes". A rewrite that leaves each item naming the same statement gets no record paragraph.

Updated through the command: text.

## R465

Placed (induced) from UC32 on cyber-sdd#289 F220; approved 2026-12-19, Q348 O633: "q348: ok." Key records are `implements:` and `imports:` (Q388 O715): "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". A new key replaces the old in every reference list, URL entries too (Council 2026-12-20, Q432 O816): "The syntax should support all format (unless it doesn't make sense for a specific case)." `sources:` went into `imports:` (Council 2026-12-23, cyber-sdd#342 Q35 O52, exact words approved, Q38). No record paragraph (Council 2026-12-24, cyber-sdd#345 Q24: "yes"), since each item names the same statement.

## R466

Placed (induced) from UC32.2 on cyber-sdd#289 F220; approved 2026-12-19, Q348 O633: "q348: ok." so removal keeps counting test names. It covers either key record (Q363 O680, Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link") and every reference list (Council 2026-12-20, Q432 O816): "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." `sources:` went into `imports:` (Council 2026-12-23, cyber-sdd#342 Q35 O52, exact words approved, Q38).

## R467

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC26.11 and UC32.1, to check G18 and G21: R446 says the commands write `implements:` only as a record with a key on every entry; this says what a command does when given an entry with no key.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the change it covers is to either key record.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: the record changed may be either.

Council 2026-12-19, cyber-sdd#289 Q406 O755, the Council's words: "ok to leave out `.`. I was thinking about `sdd.form`, but that's a field name, not a import key." Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry naming a file either record already declares is refused by the commands and reported by the check. An agent revised this, as a subagent: a key is refused when it breaks the key rule, in place of R447, removed, and a second entry for one file as R504 says.

Council 2026-12-20, cyber-sdd#289 Q414 O775, the Council's words: "ok with q411 to q423." An agent revised this, as a subagent: with R448's limit removed, the clause "or that R448 refuses" goes.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: a change to `sources:` is held to it too.

Council 2026-12-20, cyber-sdd#304 Q4 O9, the Council's words: "ok", to this option. An agent revised this, as a subagent: a command given an entry with no key derives one as R498 says, in place of refusing the entry; a key the agent gives that breaks the key rule (R446) is still refused, and a second entry for one file as R504 says. It stays induced.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R468

Council 2026-12-19, cyber-sdd#289 F220, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.4, to check G18 and G21.

Council 2026-12-19, cyber-sdd#289 Q363, the Council's own option O680: "relative path works, but it is probably better if we can use import syntax to key them. Because each feature would have a key field components or code that implements it. So it's worthwhile to keep such record at the top so that we can be more concise." An agent revised this, as a subagent: the record it covers is either key record.

Council 2026-12-19, cyber-sdd#289 Q388 O715, the Council's words: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". An agent revised this, as a subagent: a key either record of the file already declares is refused.

An agent revised this, as a subagent, from R503 (the agent choice cyber-sdd#289 Q412 O769): the key is refused also when the file's `sources:` declares it.

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." An agent revised this, as a subagent: an entry added to `sources:` is held to it too.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R469

Placed (induced) from UC32.5 on cyber-sdd#289 F220. Council 2026-12-20, Q419 O786 and Q424 O803: "relative path crossing project boundary is disallowed." and "How about for now use URL so that we can point to the specific file?" Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." Only `implements:` requires a spec file (Q437 O833): "q437: `imports` can be any file." and "q427: 833." (read as Q437); only a spec holds statements to carry out (cyber-sdd#304 F5 moved that rationale to the record). Approved on Q429 and Q437. `sources:` went into `imports:` (Council 2026-12-23, cyber-sdd#342 Q35 O52, Q38).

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

Placed from Council 2026-12-19, cyber-sdd#289 Q353 O643, to check G21 and G18: "What I mean is when adding reference, we write it consistently." and "they are still valid." Groups follow Q372 O682: "O682 grouped, import-style (Recommended)". Another file is written through a key (Q396 O744: "shouldn't have fallback"), a whole file as the key alone (Council 2026-12-20, Q439 O835 "ok", Q443 O844 "ok", Q448 O854 "ok"; Q444 O846: "q444: ok with o846."), so no path is written. `sdd.decided-by` included (Q432 O816). Agents added: a commit ID as given (F308), hyphen ranges as `..` (cyber-sdd#304 F47). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38). Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R472

Placed from UC24.17 to check G21 and G18, approved 2026-12-19, cyber-sdd#289 Q353 O643: "What I mean is when adding reference, we write it consistently." and "relative path are valid." Groups follow Q372 O682: "O682 grouped, import-style (Recommended)". Another file is written through a key, never a path (Q396 O744: "shouldn't have fallback"; Council 2026-12-20, Q439 O835 "ok", Q443 O844 "ok", Q448 O854 "ok"; Q444 O846: "q444: ok with o846."). Issue and Council sources are grouped (Q432 O816); a Council source may be undated (the user, 2026-12-20): "without a date is fine". Agents added commit IDs as given (F308) and `..` ranges (cyber-sdd#304 F38). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38). Updated through the command: text. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R473

Placed from UC24.17 and UC25.10 to check G21 and G18, approved 2026-12-19, cyber-sdd#289 Q356 O650: a command missing a key adds the entry and says so. The entry goes to `imports:`, never `implements:` (Q388 O715): "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Realizations take it too (Q400 O741): "So add the same `imports` field in the frontmatter." Widened to whole files and files outside the project (Council 2026-12-20, Q443 O844 "ok", Q448 O854 "ok"). Agents settled: a relative path for project files (F306), the source entry's URL on a move (cyber-sdd#304 F3), the R498 key (F14). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38).

## UC33

Council 2026-12-19, cyber-sdd#289 Q354 O645, the Council's words: "failure. `check` is using the parser, which is about validating the syntax. The linter/formatter should update the list to remove the duplicate. This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Read as: a duplicate in a reference list fails the check as a failure of its own kind, an ID a range of the list already covers among them; a format command drops each duplicate and merges an adjacent ID into its range (UC33), written `..` (cyber-sdd#289 Q359). An agent placed this use case, as a subagent; the Trigger and the Success place the Council's words, and the Entry points and Inputs are induced from the other commands.

Approved by the Council 2026-12-19, cyber-sdd#289 Q354 O645, for the Trigger and the Success.

Council 2026-12-19, cyber-sdd#289 Q371 O674 and cyber-sdd#289 Q365 O663, the Council's words: "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". Council 2026-12-19, cyber-sdd#289 Q372 O682, the Council's words: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". On cyber-sdd#289 F238, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised the Trigger and the Success, as a subagent: the format command drops duplicates keeping the first in list order, drops an ID a range covers and a range inside another, merges overlapping ranges (Q371 O674, Q365 O663) and an ID or range next to a range's end, gathers the items of one file into one braced group (Q372 O682), and its result is the same however often it runs (F238). UC33.4, on a bare ID after a dropped or merged item, is removed with no successor (Q372 O682).

Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only the IDs at the level of its ends. Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. On cyber-sdd#289 F249, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: of two items that name the same statement, cover the same IDs, or are written alike, the first is kept, and an ID a range covers is dropped wherever it sits, as `R3, G18, R1..R5` becomes `G18, R1..R5`, so the clauses no longer contradict each other (F249); a range covers its own spec file's IDs at the level of its ends (Q385 O706); a braced group's members count as items (F251); and the example names `/session`. The Success stays approved.

Council 2026-12-19, cyber-sdd#289 Q397 O734, the Council's words: "Invalid." Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the Success merges an ID next to a range only at an extension level of the same use case, so no range is formed whose ends differ (judge finding cyber-sdd#289 F264), and its gathering example is written through a key, `session#R42, G18, session#R43`. It stays approved.

On judge finding cyber-sdd#304 F18 (round 26), settled by the agent. An agent revised this, as a subagent: the Success names `sdd.decided-by` beside `sdd.from` and `sdd.serves`, as UC24.33 and R518 say all three lists follow one set of rules (cyber-sdd#289 Q432 O816); the Trigger already said "the reference lists". The Success adds that a `sdd.decided-by` list drops and gathers by source and label and merges no label into a range. It stays approved.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the Success bullet: a resolving hyphen range is rewritten as `..` before the drop and merge, and the record paragraph names each item rewritten; one that does not resolve is left as written.

Council 2026-12-20, cyber-sdd#304 Q15 O38, the Council's words: "Q15: o38." An agent revised this, as a subagent, so a range of either form that does not resolve, as `R5..R3` or `R5-R3`, is left as written and never merged (UC24.21, UC33.3). On judge finding cyber-sdd#304 F53 (round 33), settled by the agent: the Success gathers the items of one file, a spec file or not, under qualifiers written alike, as UC24.17 writes them, so items through a URL entry's key (UC24.31) are gathered by form; evidence UC24.17, R472.

Judge finding cyber-sdd#304 F18 (the round on 951cbcb0), settled by the agent. An agent revised this, as a subagent: a range covers IDs of one file that opts in (R532), as R476 says, not of its own spec file only. Its state is unchanged.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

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

Placed from UC33 to check G19 and G18, approved 2026-12-19, cyber-sdd#289 Q354 O645: "The linter/formatter should update the list to remove the duplicate." Overlapping ranges merge (Q371 O674, Q365 O663): "O674 overlap = duplicate (Recommended)" and "O663 merge now (Recommended)". A range covers only its ends' level (Q385 O706). Council 2026-12-20, cyber-sdd#304 Q12 O32 ("q12: o32") rewrites hyphen ranges to `..`, since "we choose `..` to avoid ambiguity."; Q15 O38 ("Q15: o38.") leaves unresolved ranges as written. Agents added: covered IDs drop even if naming nothing (F238), first duplicate kept (F249), `sdd.decided-by` and opted-in files (cyber-sdd#304 F18). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R475

Placed from UC33 to check G19 and G18, approved 2026-12-19, cyber-sdd#289 Q354 O645: "This includes range form `A1-A5, A3` -> `A1-A5`, `A1-A5, A6` -> `A1-A6`." Adjacent ranges merge too (Q371 O674, Q365 O663): "O663 merge now (Recommended)". Merging is same-level only (Q385 O706, F252), and extension IDs only within one use case (Q397 O734, the Council on F264): "Invalid." An unresolved range is never merged (Council 2026-12-20, cyber-sdd#304 Q15 O38: "Q15: o38."). An agent added that an ID merges only when it names a statement (F238) and that ranges cover opted-in files (cyber-sdd#304 F18).

## R476

Placed from UC33 and UC33.4 to check G18 and G21, approved as it places Council 2026-12-19, cyber-sdd#289 Q354 O645 and Q372 O682: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". It repeats until nothing changes (F238, cyber-sdd#304 Q12 O32, "q12: o32"). Items are gathered per file, spec or not, URL-entry keys included (cyber-sdd#304 F53, R472). No record paragraph (Council 2026-12-24, cyber-sdd#345 Q24: "yes"), since each rewritten item names the same statement.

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

Placed (approved) as an extension of UC24 from Council 2026-12-19, cyber-sdd#289 Q372 O682: "O682 grouped, import-style (Recommended)"; it replaces UC24.2. A range of another file is written inside braces (F241; confirmed Q387). Qualifiers are keys or paths (Q396 O744: "shouldn't have fallback"; Q404 O757; Q408 O760, Q409 O762: "q408: ok. q409: ok."; Q410 O765: "q410: o765."). Members may be list identifiers (cyber-sdd#304 F29) and their ranges resolve (Council 2026-12-20, Q16 P1: "q16: yes"). Comma spacing is free (cyber-sdd#304 F2): "Inside the brace should be `Id | IdCollection` which `IdCollection` supports list (`E60, E61`, `E60,E61`) and range (`E60..E65`)."

## UC25.13

Council 2026-12-19, cyber-sdd#289 F240, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC25: a moved statement that ends a cited range, or lies inside one, would leave the range citing what is no longer there, so the command refuses and names the range, as cyber-sdd#289 Q270 O464 has a removal and a renumbering refuse for a range's end (UC21.3, UC22.2).

## R480

Council 2026-12-19, cyber-sdd#289 F243, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, to check G22 after reading `src/verdicts/hash.spec.md`: a verdict row's `Inputs` cell lists `<path>@<hash>` hash inputs, and the row goes stale when one changes (that spec's E6, E8, E9; /#R196), so the cell is outside the graph, never rewritten, and stale rather than invalid.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites parent#R196, no longer `/#R196`.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R481

Placed (approved) from UC24.18, replacing R338, on Council 2026-12-19, cyber-sdd#289 Q372 O682: "Let's work on that syntax to eliminate any ambiguity." and "O682 grouped, import-style (Recommended)". A qualified range is written only in a group (F241; confirmed Q387). Qualifiers are keys or paths (Q396 O744: "shouldn't have fallback"; Q404 O757; Q408 O760, Q409 O762: "q408: ok. q409: ok."; Q410 O765: "q410: o765."). List-identifier ranges resolve (Council 2026-12-20, cyber-sdd#304 Q16 P1: "q16: yes"). Commas read with or without space (cyber-sdd#304 F2): "Inside the brace should be `Id | IdCollection` which `IdCollection` supports list (`E60, E61`, `E60,E61`) and range (`E60..E65`)."

## R482

Council 2026-12-19, cyber-sdd#289 F236, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.17 and cyber-sdd#289 Q372 O682: an added item joins the braced group of its file under its qualifier, or goes at the end of the list; an item a command rewrites keeps its place while it names an item of its group's file, and otherwise leaves the group; and where an item sits changes nothing it names (an agent's choice of where an added item goes).

Council 2026-12-19, cyber-sdd#289 Q389 O716: a project spec is named by its folder path rooted with `/`, as the root project spec is named `/#<ID>`. On cyber-sdd#289 F261, cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: an added item goes into the first such group in list order (F261), a group left with one range keeps its braces (F251), and its example names `/session`.

Council 2026-12-19, cyber-sdd#289 Q401 O745: a command writes a reference to another file's item as `<key>#<ID>`, several of one file as `<key>#{R3, R4}`, adding an `imports:` entry when the citing file has no key for that file, and a bare ID for its own file. An agent revised this, as a subagent: the group an item joins is the one under the key R472 gives, as `session#R42` becoming `session#{R42, R43}`, no longer a rooted folder path.

## R483

Council 2026-12-19, cyber-sdd#289 F242, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC21, UC22, and UC25: a realization key is the whole section, heading, edge lines, and their annotations (/#R285), so a removal drops it and a renumbering or a move rewrites each edge ID `R<old>-E<m>` to `R<new>-E<m>`, which agrees with `src/realization/select.spec.md` E12 and E14.

On cyber-sdd#289 F253, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a moved section's annotation items are rewritten to name the same items from the destination, as R454 does for a statement, and an annotation item elsewhere that cites the moved statement names its new ID.

Council 2026-12-19, cyber-sdd#289 Q400 O741, the Council's words: "realization.md is also agent instructions. So add the same `imports` field in the frontmatter." On judge finding cyber-sdd#289 F267, An agent revised this, as a subagent: an edge's item a move rewrites through a key the destination's realization lacks gets an `imports:` entry in that realization.

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: it cites the parent's items through the key `parent` that the file's `implements:` declares, as parent#R282, no longer `/#<ID>`. It keeps its state.

Council 2026-12-20, cyber-sdd#289 Q454 O871, which settles judge finding cyber-sdd#289 F303, the Council's words: "do we really need that special treatment? What if the spec are 2 or 3 levels deep?", then "ok". An agent re-keyed this, as a subagent: the root project spec's `imports:` entry takes the key R498 derives from the name of its folder, `.agents/spec/`, so each item through the old key `parent` became the same item through `spec`, as `parent#R282` became `spec#R282`.

On judge finding cyber-sdd#304 F10 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the term "realization key" meant the heading and the Untraced line in G22 and R370 but the whole section here. This statement now says "realization section" for the whole section (heading, edge lines, annotations), and keeps "realization key" for the heading and the Untraced line. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q11 O30, the Council's words: "q11: o30. and don't wait for migration, update them now. Check for reference, but likely none." An agent revised this, as a subagent, to the dotted edge ID: each edge line is `R<n>.<m>` and a renumbering or a move rewrites `R<old>.<m>` to `R<new>.<m>`, matching the rename of 0e4d565a; the hyphen is no part of an ID. No reference to the old form remains in this folder; the quoted Council words of the Q5 O18 entry keep `R5-E2`.

Council 2026-12-20, cyber-sdd#304 Q21, the Council's words: "q21: `project-spec`." An agent revised this, as a subagent: the root project spec's key is `project-spec`, so each `spec#…` item and example key `spec` here reads `project-spec`. The statement is the same and keeps its state.

## R484

Placed (induced) from UC24.16 on cyber-sdd#289 F242, approved as it now places Council decisions: Q402 O747 ("q402 q403: ok.") has a realization declare the project spec beside it, and Q400 O741 gives it `imports:`: "So add the same `imports` field in the frontmatter." It covers only that spec (Council 2026-12-20, Q430 O812): "q430: ok. does `realization.md` covers child spec?" No key name is fixed, since the key derives as every other (cyber-sdd#304 Q1 O3: "o3 o4 are fine."); by cyber-sdd#304 F8 it is R498's key when written, and any valid key reads.

Updated through the command: text.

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

Placed (approved) as an extension of UC24 from Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only its ends' level. Unequal ends do not resolve (Q397 O734, "Invalid."). Hyphen ranges read as `..` (Council 2026-12-20, cyber-sdd#304 Q12 O32, "q12: o32"): "we choose `..` to avoid ambiguity." A reversed range does not resolve (Q15 O38: "Q15: o38."); ranges work over any opted-in file (Q16 P1: "q16: yes"); undeclared numbers inside a range are no failure (Q22 O39: "q22: yes"). Agents settled cross-references and wording (cyber-sdd#304 F14, F15, F46).

## UC27.9

Placed (approved) as a path of UC27 on Council 2026-12-19, cyber-sdd#289 Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Removed-along records don't count (F274); any item through an entry's key holds removal back (F309). The reason is free text (Council 2026-12-20, cyber-sdd#304 Q23 O41: "q23: ok") under `metadata.sdd.removing` (Q24 O44: "q24: o44."); files without front matter get it (F100, F101). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38). Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged.

## UC27.10

Placed (approved) as a path of UC27, succeeding UC27.8, on Council 2026-12-19, cyber-sdd#289 Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." and Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Agents settled that records removed with the file don't hold removal back (F274) and that any item citing through an entry's key does (F309). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38).

## UC27.11

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (induced), as a subagent, as a path of UC27: the check's warning, the refusal of a new reference or entry, and the withdrawn mark follow a marked statement's (UC23.16, UC18.9, UC20.9, UC21.14), an agent's choice (cyber-sdd#289 Q395).

On judge finding cyber-sdd#289 F270, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a project spec marked to be removed is not recorded ready, as R411 says for one that holds a marked statement.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the check reads the mark from the file's `metadata.sdd.removing`. It stays induced.

Judge findings F103, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: the check reads `metadata.sdd.removing` as the only front-matter key besides `metadata.ail`. It stays induced.

Updated through the command: text.

## UC32.8

Placed (induced) as a path of UC32 from Council 2026-12-19, cyber-sdd#289 Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link"; an entry in use could not otherwise pass from `imports:` to `implements:`. Approved 2026-12-20, Q422 O792 ("ok with q411 to q423."), which confirms agent choice Q394 O728. A URL entry moves too (Q432 O816): the Council asked "f286: why move is refused?" and said "q432: o816."; the refusal had no reason. A child's entry for its parent stays out of `implements:` (UC24.29).

Updated through the command: text.

## R490

Placed (approved) from UC24.21 to check G21 and G19, on Council 2026-12-19, cyber-sdd#289 Q385 O706: a range covers only its ends' level. Unequal ends do not resolve (Q397 O734, "Invalid."). Hyphen ranges read as `..` (Council 2026-12-20, cyber-sdd#304 Q12 O32, "q12: o32"): "we choose `..` to avoid ambiguity." A reversed range does not resolve (Q15 O38: "Q15: o38."); ranges work over any opted-in file (Q16 P1: "q16: yes"); the gap rule is Council-approved (Q22 O39: "q22: yes"). Agents settled digits as written, dotted levels, and one gap rule for all ranges (cyber-sdd#304 F14, F15, F17).

## R491

On cyber-sdd#289 F251, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.18, UC23.10, UC33, and UC20.2, to check G19 and G21: `/session#{R42, R42}` is a duplicate, and formatting `/session#{R1..R5}, /session#R3` ends at `/session#{R1..R5}`, a group of one range keeping its braces since a qualified range is written only in braces (R481).

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." An agent revised this, as a subagent: the examples are written through the key `session`, no longer `/session`.

## R492

On cyber-sdd#289 F250, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC20.13, to check G18 and G19 (an agent's choice for an added ID a range covers, cyber-sdd#289 Q393).

## R493

Placed (induced) from UC20.14, UC21.16, UC22.10, and UC25.14 on cyber-sdd#289 F256, to check G18 and G21: no citing file declares a key on the command line, and an ambiguous bare ID is refused as for a read (R308). Approved as it places Council 2026-12-19, cyber-sdd#289 Q398 O737 (on F265): a path given there is a shell path relative to the working directory, the command accepts the absolute path the shell expands from `~/`, and a bare key means nothing.

## R494

Placed (approved) from UC27.9 to check G18 and G22, on Council 2026-12-19, cyber-sdd#289 Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." Removed-along records don't count (F274); any item through an entry's key holds removal back (F309). The reason is free text (Council 2026-12-20, cyber-sdd#304 Q23 O41: "q23: ok") under `metadata.sdd.removing` (Q24 O44: "q24: o44."); files without front matter get it (F100 to F102). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38). Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged.

## R495

Placed (approved) from UC27.10 to check G18 and G22, succeeding R488, on Council 2026-12-19, cyber-sdd#289 Q386 O708: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." and Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link". Agents settled that records removed with the file don't hold removal back (F274) and that any item through an entry's key does (F309). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38).

## R496

Council 2026-12-19, cyber-sdd#289 Q386 O708, the Council's words: "O708 yes. But we probably need the same `to-be-removed` approach so that the agent can make the necessary adjustments." An agent placed this (induced), as a subagent, from UC27.11, to check G18, G19, and G22; an agent's choice (cyber-sdd#289 Q395).

On judge finding cyber-sdd#289 F270, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a project spec marked to be removed is not recorded ready, as R411 says for one that holds a marked statement.

Council 2026-12-20, cyber-sdd#304 Q24 O44, the Council's words: "q24: o44." A spec file marked to be removed carries its mark in its front matter as `metadata.sdd.removing: <reason>`, next to `metadata.ail`, not as a top-level key (O43 not chosen); the reason follows the rules of a statement's mark (R406, cyber-sdd#304 Q23 O41): free text, refused when empty or holding `;` or `-->`, never read as a reference. An agent revised this, as a subagent: the check reads the mark from the file's `metadata.sdd.removing`. It stays induced.

Judge findings F103, on cyber-sdd#304 Q24 O44, settled by the agent. An agent revised this, as a subagent: the check reads `metadata.sdd.removing` as the only front-matter key besides `metadata.ail`. It stays induced.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the check also reads the records and `tests:` from front matter (R333, R507). Updated through the command: text.

Updated through the command: text.

## R497

Placed (induced) from UC32.8 to check G18 and G21 on Council 2026-12-19, cyber-sdd#289 Q388 O715: "for import statements (which the code spec's `implements` is), you typically don't have a reverse link"; an agent's choice (Q394). Approved 2026-12-20, Q422 O792 ("ok with q411 to q423."), which confirms agent choice Q394 O728. A URL entry moves too (Q432 O816): the Council asked "f286: why move is refused?" and said "q432: o816."; the refusal had no reason. A child's entry for its parent stays out of `implements:` (R509).

Updated through the command: text.

## UC18.10

An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." A command refuses a new reference to a statement of a file marked to be removed (UC27.11); creating a statement in such a file is refused the same way, so nothing new lands in a file on its way out.

## UC23.18

Placed (induced) on cyber-sdd#289 F269 so the check reports a hand-written entry a command would refuse. Relative paths leaving the project are refused (Council 2026-12-20, Q419 O786): "relative path crossing project boundary is disallowed." URLs serve instead (Q424 O803). Only `implements:` needs a spec file (Q437 O833): "q437: `imports` can be any file." and "q427: 833." (read as Q437); approved on Q429 and Q437. A keyless entry is reported, not refused (cyber-sdd#304 Q4 O9: "ok"). Entries sit under `metadata`, `sources:` in `imports:` (cyber-sdd#342 Q35 O52, Q39: "yes").

## UC24.22

Placed (approved) as a path of UC24 on Council 2026-12-19, cyber-sdd#289 Q405 O753: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." No fallback or root path (Q396 O744: "shouldn't have fallback"). A URL or commit ID is no path (Council 2026-12-20, Q417 O780: "ok with q411 to q423."). Agents settled that a leading `/` is excluded and the walk to a skill root stops at the project folder (F273, F281), and that forms read before a path are UC24.37's (F300, cyber-sdd#304 F6).

## UC24.23

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. Read as O744: no reference names a root or an absolute path, and a path may begin `~/`, read from the home folder. An agent placed this (approved), as a subagent, as a path of UC24; the absolute paths the shell hands the command line are R493's.

Updated through the command: text.

## UC24.24

Placed (approved) as a path of UC24 on Council 2026-12-19, cyber-sdd#289 Q404 O757 to Q410 O765 (Q408, Q409: "q408: ok. q409: ok."): decisions get their own field. File decisions are references (Council 2026-12-20, Q432 O816): "all of them are references, shouldn't they follow the name logic already?" URLs allowed (Q450 O861): "It should support URL by default?" Labels are any list identifier (cyber-sdd#304 Q5 O18): "the E or D are not fixed". An undated Council source is allowed (the user): "without a date is fine". `sources:` folded into `imports:`, `!<number>` for merge requests (cyber-sdd#342 Q38). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC24.25

Placed (approved) as a path of UC24 on Council 2026-12-19, cyber-sdd#289 Q402 O747 ("q402 q403: ok.") and Q400 O741: a realization declares its spec in `implements:` and has `imports:`: "So add the same `imports` field in the frontmatter." It covers only that spec (Council 2026-12-20, Q430 O812): "q430: ok. does `realization.md` covers child spec?" No key name is fixed (cyber-sdd#304 Q1 O3: "o3 o4 are fine."); per F8 it is R498's key when written, any valid key reads. The root's is `project-spec` (Q21: "q21: `project-spec`.").

Updated through the command: text.

## UC24.26

Placed (induced) from UC24.13 and UC24.24, extending Q399 O738 and Q406 O755 as a cold reader suggested, so the text before a `#` names one kind of thing in a file. Approved 2026-12-20, cyber-sdd#289 Q412 O769 ("ok with q411 to q423."), confirming the agent choice of a key unique across records. `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## UC24.27

Placed (induced) from UC24.17 and UC24.25: since a realization's bare IDs name the spec its `implements:` declares (cyber-sdd#289 Q402 O747), its key is the bare criterion ID. Approved 2026-12-20, Q413 O771, confirming that agent choice: "ok with q411 to q423." cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## UC25.15

An agent placed this (induced), as a subagent, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." A move whose destination is marked to be removed would land a statement, and the references rewritten to it, in a file on its way out; it is refused as a new reference to a marked file is (UC27.11).

## UC32.9

Placed (approved) as a path of UC32 on Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry for an already declared file is refused and reported. Cyber-sdd#304 F68 had widened it to `sources:`; F77 reverted that because the Council's approved text wins (UC24.13 and R507 count only `implements:` and `imports:`), so text and approved state are those of commit 063dfa19^.

## R498

Placed (induced) from UC24.17 and R473. Approved 2026-12-20 on Q411 ("ok with q411 to q423."): only the key's properties, not the transform. A project spec's key comes from its folder (Q454 O871: "ok"); R498 covers every record (cyber-sdd#304 Q4 O9: "ok"); the root's is `project-spec` (Q21: "q21: `project-spec`."). Collisions refuse, per the Council's CQ4 O65 correction: "the suffix rule is a guideline, not a rule. Agent can choose a name that make sense. The key is just preserve more context then a mechanical `-n`". `sources:` folded into `imports:` (cyber-sdd#342 Q39: "yes").

Updated through the command: text.

## R499

Placed (approved) from UC24.22 to check G21 and G19, on Council 2026-12-19, cyber-sdd#289 Q405 O753: "we should be compatible with the skill spec when possible. That means we do need to discover and relate to the skill root when the reference takes the form of `a/b`." A URL or commit ID is no path (Council 2026-12-20, Q417 O780: "ok with q411 to q423."). Agents excluded a leading `/`, bounded the walk at the project folder, read IDs, ranges and wildcards first (F300), and cite R531 for that read order (cyber-sdd#304 F12).

## R500

Council 2026-12-19, cyber-sdd#289 Q396 O744, the Council's words: "shouldn't have fallback" and "Should we eliminate the concept of spec root / absolute path? Absolution path works for file system, but has portability problem for plugins/skills. The only other thing we should support is home folder, i.e. `~/<path>`." Council 2026-12-19, cyber-sdd#289 Q398 O737: a path given on the command line is a shell path, relative to the working directory; the shell expands `~/`, so the command accepts the absolute paths the shell hands it although files never store them; a bare key means nothing on the command line. An agent placed this (approved), as a subagent, from UC24.23, to check G21 and G19. It takes the place of the `/#<ID>` form of R414 and the rooted folder path of R337, both removed.

Updated through the command: text.

## R501

Placed (approved) from UC24.24, on Council 2026-12-19, cyber-sdd#289 Q404 O757 to Q410 O765 (Q408, Q409: "q408: ok. q409: ok."). File decisions are references (Q432 O816): "shouldn't they follow the name logic already?" URLs allowed (Q450 O861). Labels are any list identifier (cyber-sdd#304 Q5 O18): "The key is they are not necessarily fixed". Undated Council source (the user): "without a date is fine". Only decisions, and unobjected agent-settled findings, are items (Q35 O86, Q36 O88). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38).

## R502

Placed (approved) from UC24.24 on Council 2026-12-19, cyber-sdd#289 Q404 O757: "We should work on it now to make sure the syntax is good for all cases"; `sdd.from` and `sdd.serves` hold only references that resolve, and decisions move out. Each list takes its purpose's items under otherwise the same rules (Council 2026-12-20, Q432 O816): "all of them are references, shouldn't they follow the name logic already?" Issues and merge requests without labels are allowed in `sdd.from` and `sdd.serves` (cyber-sdd#342 Q36 O54, exact words approved, Q38). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R503

Placed (induced) from UC24.26 to check G21 and G19. Approved 2026-12-20, cyber-sdd#289 Q412 O769, confirming the agent choice: "ok with q411 to q423." `sources:` folded into `imports:` (Council 2026-12-23, cyber-sdd#342 Q35 O52, exact words approved, Q38), so a key is unique across `implements:` and `imports:`.

## R504

Placed (approved) from UC24.13 and UC32.9 on Council 2026-12-19, cyber-sdd#289 Q399 O738: a second entry for an already declared file is refused by commands and reported by the check. Cyber-sdd#304 F68 had counted `sources:` too; F77 reverted that because the Council's approved text wins (UC24.13 and R507 count only `implements:` and `imports:`), restoring the approved text of commit 063dfa19^.

## R505

Placed (induced) from UC24.27 and R484 (cyber-sdd#289 Q402 O747) to check G21 and G22: a command writes the criterion's bare ID. Approved 2026-12-20, Q413 O771, confirming that agent choice: "ok with q411 to q423." cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## R506

An agent placed this (induced), as a subagent, from UC18.10 and UC25.15, on judge finding cyber-sdd#289 F268, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." to check G18 and G20.

## R507

Placed (induced) from UC23.18 on cyber-sdd#289 F269 so the check reports what commands refuse. Relative paths leaving the project are refused (Q419 O786): "relative path crossing project boundary is disallowed." Only `implements:` needs a spec file (Q437 O833): "q437: `imports` can be any file." and "q427: 833." (read as Q437); approved on Q429 and Q437. A keyless entry is reported, not refused (cyber-sdd#304 Q4 O9: "ok"). `sources:` folded into `imports:` and top-level records are reported (cyber-sdd#342 Q39: "yes").

## R508

Placed (induced) from UC24.24 and R501 to check G19 and G21 on Council 2026-12-19, cyber-sdd#289 Q404 O757: "We should work on it now to make sure the syntax is good for all cases". Approved 2026-12-20, Q415 O776 ("ok with q411 to q423."): the first increment checks the shape. A file reference that does not resolve is reported (Q432 O816, Q433 O821): "all of them are references, shouldn't they follow the name logic already?" `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## UC18.11

Placed (approved) as a path of UC18 on Council 2026-12-20, cyber-sdd#289 Q421 O790 ("ok with q411 to q423."), on finding F278: create and update may add `sdd.decided-by` items, refusing invalid ones. A file reference that does not resolve is invalid (Q432 O816, Q433 O821): "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## UC20.15

Placed (approved) as a path of UC20 on Council 2026-12-20, cyber-sdd#289 Q421 O790 ("ok with q411 to q423."), on finding F278: an invalid `sdd.decided-by` item is refused. `sources:` folded into `imports:` (Council 2026-12-23, cyber-sdd#342 Q35 O52, exact words approved, Q38).

## UC24.28

Placed (approved) as a path of UC24 on Council 2026-12-20, cyber-sdd#289 Q417 O780 ("ok with q411 to q423."): URLs and commit IDs are recognized by form before the path rule, since a URL holds `/`, `.`, and often `#`. The verifying command checks inline URLs (Q440 O836: "ok"), in any reference list (Q450 O861): "It should support URL by default?" Only a declared key outranks the commit form (Q452 O866: "ok"). Agents cite UC24.37's read order and R510's commit form, so digits-only abbreviations are refused (cyber-sdd#304 F6, F7). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC24.29

Placed (induced) as a path of UC24 from UC24.12 (Council 2026-12-20, cyber-sdd#289 Q418 O782: "ok with q411 to q423."). Approved on Q426 O804: "We know that child spec (i.e. nested project spec) doesn't implement anything." Q441 O840 ("ok") keeps this the one refused entry. A child needs no parent entry until it cites it (Q449 O857: "ok"). The key is R498's, at any depth (Q454 O871: "ok"), and only a direct parent blocks a move (F305).

Updated through the command: text.

## UC24.30

Placed (approved) as a path of UC24 on Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803: "relative path crossing project boundary is disallowed." and "How about for now use URL so that we can point to the specific file?" Covers every record (Q432 O816, Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice."). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38).

## UC24.31

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent placed this (induced), as a subagent, as a path of UC24, from UC24.30 and N20 (cyber-sdd#289 Q300 O530): another project's content is no concern of this one, so an item through a URL entry is checked by form and not resolved. It is the agent choices cyber-sdd#289 Q427 (O806, chosen) and Q428 (O808, chosen).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a URL entry of any record is checked by form and not reported for naming a file of the project itself; a command rewrites an item through it only for a change to the citing file's records or the item's place, never for what it resolves to; it adds such an entry with the key and the URL the agent gives (UC20.16), never deriving a URL; and the verifying command checks it (UC34).

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on judge finding cyber-sdd#289 F293: a command adds a URL entry only with the key and the URL the agent gives, or, for a move, with the URL the source's entry holds, under a key R498 derives (R473), and never derives a URL.

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent: an entry is added only with a URL the command is given or already holds, the URL of a URL item the agent gives among them, under a key R498 derives from the file's name, on a creation or an update as on a move; a key derived from a URL is no URL derived; and the key alone (UC24.34) is among the items checked through a URL entry by form.

## UC32.11

On judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC32, from UC24.25: a realization carries its own `implements:` and `imports:` (cyber-sdd#289 Q402 O747, Q400 O741), which UC32 did not cover; the entry for the project spec beside it is kept, since the realization's bare IDs resolve through it.

On judge finding cyber-sdd#304 F13 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: the reason "since the realization's bare IDs resolve through it" moves out of the statement into this record, as the spec holds rationale only as links, and R515 already states the refusal without it. The reason stands: the realization's bare IDs resolve through that `implements:` entry (R484). It stays induced.

Updated through the command: text.

## R509

Placed (induced) from UC24.29 to check G21 and G19, on finding F276 (Q418 O782). Approved 2026-12-20, cyber-sdd#289 Q426 O804: "sdd knows the different meaning of `implements` and `imports`. We know that child spec (i.e. nested project spec) doesn't implement anything." Q441 O840 ("ok") refuses no other `implements:` entry; a child needs no parent entry until it cites it (Q449 O857: "ok"); the key is R498's and only a direct parent blocks a move (Q454 O871: "ok", F305).

Updated through the command: text.

## R510

Placed (approved) from UC24.28 to check G21 and G19 (Council 2026-12-20, cyber-sdd#289 Q417 O780: "ok with q411 to q423."). The check fetches nothing; the verifying command checks URLs (Q440 O836: "ok"), recognized wherever a reference is read (Q450 O861): "It should support URL by default?" Only a declared key keeps an item from being read as a commit (Q452 O866: "ok"). Agents required a letter in a commit ID (F287) and cite R531 for the read order (cyber-sdd#304 F12). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R512

Placed (approved) from UC18.11 and UC20.15 to check G18 and G21, on Council 2026-12-20, cyber-sdd#289 Q421 O790 ("ok with q411 to q423."). `sdd.decided-by` items are added and removed as for every list (R518), and an unresolved file reference is refused (Q432 O816, F288, Q433 O821): "all of them are references, shouldn't they follow the name logic already?" `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## R513

Placed (approved) from UC24.30 to check G21 and G19, on Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803: "relative path crossing project boundary is disallowed." and "How about for now use URL so that we can point to the specific file?" Covers every record (Q432 O816, Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice."). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## R514

Council 2026-12-20, cyber-sdd#289 Q419 O786 and Q424 O803, the Council's words: "relative path crossing project boundary is disallowed. User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." and, on cyber-sdd#289 Q424, "How about for now use URL so that we can point to the specific file?" An agent placed this (induced), as a subagent, from UC24.31, R513, and N20, to check G21 and G19: the entry and each item through it are checked by their form, a URL with nothing fetched, and the items are not resolved. It is the agent choices cyber-sdd#289 Q427 (O806, chosen) and Q428 (O808, chosen).

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words: "`implements` and `sources` are just references used for specific purposes. The syntax should support all format (unless it doesn't make sense for a specific case)." and "q432: o816." Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding the agent choice O808, the Council's words: "o819. o818.", after "q428: investigate the claim why \"no command ever adds one on its own\"." Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." On judge finding cyber-sdd#289 F286, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent: a URL entry of any record is checked by form and not reported for naming a file of the project itself; a command rewrites an item through it only for a change to the citing file's records or the item's place, as a re-key or a move, never for what it resolves to; it adds such an entry with the key and the URL the agent gives (R519); and the verifying command checks it (R520).

Judge round 19, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, as UC24.31 is, on judge finding cyber-sdd#289 F293: or, for a move, the URL the source's entry holds, under a key R498 derives (R473).

Council 2026-12-20, cyber-sdd#289 Q448 O854, on judge finding cyber-sdd#289 F296, the Council's words: "ok", to the recommendation O854. Council 2026-12-20, cyber-sdd#289 Q444 O846, the Council's words: "q444: ok with o846. Just a different idea. What if we reference the key by prefixing with `$` or something?", and cyber-sdd#289 Q451 O864, on that idea, the Council's words: "q451 o864." An agent revised this, as a subagent, as UC24.31 is: an entry is added only with a URL the command is given or already holds, the URL of a URL item the agent gives among them, on a creation or an update as on a move, under a key R498 derives from the file's name, which resolves its conflict with R473; and the key alone (R528) is among the items checked through a URL entry by form.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Q36 and O54: `<key>!<number>` is a GitLab merge request, and an issue or merge request source stands in `sdd.from` and `sdd.serves` with no label. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q36; added sdd.decided-by cyber-sdd#342 O54.

## R515

On judge finding cyber-sdd#289 F275, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC32.11, UC24.25, and R484, to check G18, G19, and G21.

Updated through the command: text.

## UC20.16

Placed (approved) as a path of UC20 on Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding agent choice O808: "o819. o818." The agent gives key and URL and the command adds the entry; it never derives a URL, since the registry holds no other project's files (rationale moved here on cyber-sdd#304 F5). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## UC24.32

Placed (approved) as a path of UC24 on Council 2026-12-20, cyber-sdd#289 Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." The reason (Q419 O786; cyber-sdd#304 F5 moved it here) is that a project installed on its own lacks outside files: "User may installed `cyber-sdd` but not `aced`, and they can be installed with npm source, so those relative paths doesn't work." A home-folder path is exempt (Q434 O823): "`~/` cannot be represented as URL."

Updated through the command: text.

## UC24.33

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." On judge finding cyber-sdd#289 F288, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, as a path of UC24: that a `sdd.decided-by` item counts as one item for each label, its source the qualifier, is how the agent maps the decision items onto the rules of a reference list.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text.

## UC24.34

Placed (induced) from Council 2026-12-20, cyber-sdd#289 Q444 O846 and Q451 O864: "q444: ok with o846." and "q451 o864." A key alone names the whole file, told apart by the key rule with no sigil. Approved once Q452 O866 ("ok") made the commit-form clause the Council's (F301). Agents replaced the restated read order with citations of UC24.37 (cyber-sdd#304 F6, F16). cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC24.35

Placed (induced) on a case the Council left open in cyber-sdd#289 Q448 O854 and Q450 O861: a URL no key form can carry without deriving a URL is written as given. Approved 2026-12-20, Q453 O868, to the recommendation: "ok". cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## UC24.36

Placed (induced) as one general rule for a wildcard on cyber-sdd#289 F302. Council 2026-12-20, cyber-sdd#304 Q3 O7, settled it: "q3 o7." A wildcard such as `UC*` is a placeholder for the child spec a criterion is applied to, valid by its form where V5 allows it, with no graph edge and no member counting; it is not expanded. Approved on that answer. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## UC24.37

On judge findings cyber-sdd#304 F6 (round 22, on b3d0ca39), a level finding, and cyber-sdd#304 F2, settled by the agent. An agent placed this (induced), as a subagent: the general read order moves here from UC24.10, the extension for relative paths, to UC24's own level, where it holds for every item. Two steps change: a `sdd.decided-by` item is read first by the forms UC24.24 gives, an issue or pull request source or a Council date with its labels, and any other item there through a key the file's `sources:` declares (the Council's cyber-sdd#289 Q432 O816 and Q433 O821); and a wildcard is read by its form, as cyber-sdd#304 Q3 O7 has it. The order's other steps are UC24.10's as the Council's cyber-sdd#289 Q452 O866 left them. UC24.10, UC24.22, UC24.28, and UC24.34 cite it.

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent revised this, as a subagent: two disagreements fixed. (1) The path step counted a `~` anywhere, while UC24.22 and R499 count a `/` or a `.` and UC24.23 and R500 a leading `~/`; the step now reads "holds a `/` or a `.`, or begins `~/`", and the closing key step says a key's part before the `#` holds no `/`, `.`, or `~` (R445). (2) The key-alone step applies only in a `sdd.from` or `sdd.serves` list (UC24.34, R528), not in `sdd.decided-by`; the step now says so. It stays induced.

On judge finding cyber-sdd#304 F16 (round 24, on debac0cf), settled by the agent. An agent revised this, as a subagent: the key-alone step now says a key `implements:` or `imports:` declares is read as that key even when it has a commit ID's form, and a key that only `sources:` declares does not count, so the case has one home. It stays induced.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the read order's statement-ID-or-range step to include a hyphen range, `R1-R5`, beside the `.` of `UC24.24`.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Q36 and O54: `<key>!<number>` is a GitLab merge request, and an issue or merge request source stands in `sdd.from` and `sdd.serves` with no label. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q36; added sdd.decided-by cyber-sdd#342 O54.

## UC24.38

Placed as an extension for cases that said "the item of that ID" without defining what declares one (Council 2026-12-20, cyber-sdd#304 Q5 O18: "except the file can be (should be?) opted in with the metadata in the frontmatter."). The ID rules apply to every opted-in file (F51): "The ID rule applies to all Agent Instruction files." A file without front matter may use the comment line (Q16 P1: "q16: yes"), reversing Q13 O34. Agents now link R532 to R534 rather than restate them (F43).

## UC34

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819. An agent placed this use case, as a subagent, from G19 and G21: the Trigger and the Success carry the Council's option and are approved; the Entry points and the Inputs, as UC23's, are induced.

Council 2026-12-20, cyber-sdd#289 Q438 O831, the Council's words: "q438: yes." Read as O831, on the Council's caution under cyber-sdd#289 Q429 that a URL to a file of the repository may not be valid until the change is merged to the default branch: the verifying command reads a file of the citing file's own repository from the local checkout instead of fetching it, so the entry is checked before the merge and offline; the check stays form-only for every URL entry (cyber-sdd#289 Q427 O819, Q431). An agent revised the Success, as a subagent: an entry is fetched, or read from the local checkout as UC34.6 says. It stays approved.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. Read as UC24.28's entry says. An agent revised, as a subagent, the heading, now "Verify the URLs against their files"; the Trigger, now each URL of the spec set, an entry of a keyed record or an item written inline in a reference list; and the Success, which now verifies each inline URL item as UC34.7 says and tells the caller whether any entry or item is broken.

On judge finding cyber-sdd#304 F51 (round 33), settled by the agent. An agent revised this, as a subagent: the Success said a file "holds each ID cited through the entry's key" without saying what holds means for a file that is not a spec; it now says such a file holds an ID only as UC24.38, R533, and R534 say, as UC34.7 already says for an inline URL.

Agent-settled (induced), cyber-sdd#304 F75 (unit 7 command names): the built names of the entry points; `sdd` stays the eventual name (cyber-sdd#305). Updated through the command: text; added sdd.from cyber-sdd#304 F75.

cyber-sdd#342 Q40: `sources:` is no record any more (Q35 O52), so the line names `implements:` and `imports:` alone. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q40.

## UC34.1

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819: an unverified entry is a note and never a failure. An agent placed this (approved), as a subagent, as a path of UC34.

## UC34.2

Council 2026-12-20, cyber-sdd#289 Q431, the Council's words: "q431: no. we can introduce another command for these external checks, or detect failure during usage and report bug and fix." An agent placed this (induced), as a subagent, as a path of UC34: the check does not report such an entry (UC24.31), and the verifying command notes it.

Judge round 20, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent revised this, as a subagent, on judge finding cyber-sdd#289 F299: the note on a URL that names a file of the project itself covers an item written inline (UC34.7) as well as an entry, and says a path in a record entry can name it.

## UC34.3

Placed (induced) as a path of UC34, superseding agent choice O806 (Council 2026-12-20, cyber-sdd#289 Q427 O819: "o819. o818."). Approved on Q435 O825, for now: "q435: o825 for now. we can file an issue to improve that later." Q450 O861 covers URL sources: "It should support URL by default?" The Council decided 2026-12-24, cyber-sdd#303: "check fully, as warning if not accessible. Connectivity likely should not fail jobs."

## UC34.4

An agent placed this (induced), as a subagent, as a path of UC34.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent revised this, as a subagent: the case is now no entry and no reference list item that is a URL.

## UC34.5

An agent placed this (induced), as a subagent, as a path of UC34, as UC23.7 has the check do.

## UC34.6

Placed (approved) as a path of UC34 on Council 2026-12-20, cyber-sdd#289 Q438 O831 ("q438: yes."): a URL to the citing file's own repository may not resolve until merged, so it is read locally. It covers inline URLs (Q440 O836: "ok"). The working tree serves only default-branch URLs; other refs are read from git or fetched, else unverified (F294, Q447 O851: "ok"). cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## UC34.7

Placed (approved) from cyber-sdd#289 Q440 O836 (Council 2026-12-20: "ok"): an inline URL item is verified as an entry is, read locally as UC34.6 says, and a fragment that is an ID is checked. On cyber-sdd#304 F28 an agent pointed to UC24.38, so a non-spec file that does not opt in is reported broken. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## UC34.8

Placed (induced) on a case cyber-sdd#289 Q440 O836 leaves open: a fragment that is not an ID, as a heading anchor, is not checked, and the item is judged on whether its file is reached, with a note. Approved 2026-12-20, Q445 O847, to the recommendation: "ok". cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## UC34.9

Placed (induced) on cyber-sdd#289 F295: a URL `implements:` entry whose file holds no spec is reported broken, as UC32.5 refuses a non-spec path. Approved 2026-12-20, Q446 O849, to the recommendation: "ok". Cyber-sdd#304 F5 moved the rationale to the record: only a spec holds statements for an `implements:` entry's file to carry out. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## R517

Placed (approved) from UC24.32 and R513 to check G21 and G19, on Council 2026-12-20, cyber-sdd#289 Q429 O811: "for any relative path outside the project but within the repo, use URL is the right choice." A home-folder path is exempt (Q434 O823): "`~/` cannot be represented as URL." Cyber-sdd#304 F5 moved the rationale to the record: a project installed on its own, as from npm, lacks the files outside it (Q419 O786). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, Q38). On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R518

Council 2026-12-20, cyber-sdd#289 Q432 O816, the Council's words, on the `sdd.decided-by` items: "all of them are references, shouldn't they follow the name logic already?" and "q432: o816." On judge finding cyber-sdd#289 F288, on the Council's instruction of 2026-12-19, "go fix all the spec regardless of the `validate` implementation. You are dogfooding. It is expected to break." An agent placed this (induced), as a subagent, from UC24.33, R501, and R502, to check G21, G19, and G18.

Council 2026-12-20, cyber-sdd#304 Q14 O36, the Council's word "ok", after the examples `R5, R5`, `spec#R282, ../README.md#R282`, `research#D8, research#D8`, and `research#{D8, D9}, research#D8` as duplicates, and `evidence#E07, ../../.research/spec-integrity/evidence.md#E07` and an issue-URL `sources:` key plus an inline URL with the same label as no duplicate. An agent revised this, as a subagent: two items that name no statement are a duplicate only when written alike, the same key or path and the same label as written, bare or as a braced group's member; a statement stays a duplicate in any form. It follows cyber-sdd#289 Q286 O498 and Q350 O637. Why: a URL-entry key is checked by form only (UC24.31, N20), and since commands write every reference through a key (R472), a second form arises only from a hand edit.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text; added sdd.from R535; added sdd.from cyber-sdd#304 F73.

Agent-settled (induced), cyber-sdd#304 F73: the no-effect update is a refusal (R535). Updated through the command: text.

The Council 2026-12-20, the user's words: "without a date is fine". An agent revised this, as the spec controller: a `Council` source in `sdd.decided-by` may carry no date, followed by one label or a braced group, as `Council Q59` or `Council {Q59, F17, O55}`; `Council <date>` stays valid and is written when the date is known. Updated through the command: text.

## R519

Placed (approved) from UC20.16 and UC18 to check G18 and G21, on Council 2026-12-20, cyber-sdd#289 Q428 O818, superseding agent choice O808: "o819. o818." The agent gives key and URL; a command never derives a URL, since the registry holds no other project's files (rationale moved here on cyber-sdd#304 F5). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## R520

Placed (approved) from UC34 to check G19 and G21, on Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding agent choice O806: "o819. o818." Files of the citing repository are read locally (Q438 O831: "q438: yes."), since such a URL may not resolve before the merge. A non-spec file holds a cited ID only as R533 and R534 say (cyber-sdd#304 F51). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38).

## R521

Council 2026-12-20, cyber-sdd#289 Q427 O819, superseding the agent choice O806, the Council's words: "o819. o818.", after "should `check` do check the URL? I originally say no because it may not be reachable. But maybe it is ok to check and fallback or record it si not proven/validated?" Read as O819. An agent placed this (approved), as a subagent, from UC34.1 and R514, to check G19 and G21.

## R522

Placed (induced) from UC34.2, UC34.3, R514, and R501 to check G19 and G21 (Council 2026-12-20, cyber-sdd#289 Q431: "q431: no. we can introduce another command for these external checks"; Q427 O819). The Council decided 2026-12-24, cyber-sdd#303: "check fully, as warning if not accessible. Connectivity likely should not fail jobs." So threads and labels are looked up and an unreachable one is a warning; a review added that a host hiding what it refuses counts as missing.

## R523

An agent placed this (induced), as a subagent, from UC34.4 and UC34.5, to check G19.

Council 2026-12-20, cyber-sdd#289 Q440 O836, the Council's words: "ok", to the recommendation O836. An agent revised this, as a subagent, as UC34.4 is: no entry and no reference list item that is a URL.

## R524

Placed (approved) from UC34.6 to check G19 and G21, on Council 2026-12-20, cyber-sdd#289 Q438 O831: "q438: yes." A URL to the repository may not be valid until merged, so it is read locally before the merge and offline; the check stays form-only. It covers inline URLs (Q440 O836: "ok"). The working tree serves only default-branch URLs; other refs are read from git or fetched, else unverified (F294, Q447 O851: "ok"). cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## R525

Placed (approved) from cyber-sdd#289 Q440 O836 with UC34.7 (Council 2026-12-20: "ok"): an inline URL item is fetched or read locally and reported. On cyber-sdd#304 F28 an agent pointed to R533 and R534, so a non-spec file that does not opt in is reported broken. cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## R526

Placed (induced) with UC34.8 on a case cyber-sdd#289 Q440 O836 leaves open: a fragment that is not an ID is not checked, with a note. Approved 2026-12-20, Q445 O847, to the recommendation: "ok". cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## R527

Placed (induced) with UC34.9 on cyber-sdd#289 F295: a URL `implements:` entry whose file holds no spec is broken, as R469 refuses such a path. Approved 2026-12-20, Q446 O849, to the recommendation: "ok". cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

## R528

Placed (induced) with UC24.34 from Council 2026-12-20, cyber-sdd#289 Q444 O846 and Q451 O864: "q444: ok with o846." and "q451 o864." A key alone names the whole file and follows each rule for an item through a key, with no sigil. Approved once Q452 O866 ("ok") made its commit-form clause the Council's (F301). The read order is R531's, cited rather than restated (cyber-sdd#304 F12). cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R529

Placed (induced) with UC24.35 (Council 2026-12-20, cyber-sdd#289 Q448 O854: "ok"; Q450 O861: "It should support URL by default?"). Approved on Q453 O868 to the recommendation: "ok". It states the rule for a URL no key form can carry without deriving a URL, and leaves the cases to UC24.35.

## R530

Placed (induced) with UC24.36 on cyber-sdd#289 F302, then revised and approved on Council 2026-12-20, cyber-sdd#304 Q3 O7: "q3 o7." A wildcard is a placeholder for the child spec a criterion is applied to: no expansion, no graph edge, no member counting, so duplicate check, format, and update take it as one item. It is read by form before a key or path (F12, R531). cyber-sdd#388: the record shows only the Council's ok to a proposal, so the statement is accepted.

Updated through the command: text.

## R531

On judge finding cyber-sdd#304 F12 (round 23, on 3370d302), settled by the agent. An agent added this (induced), as a subagent, from UC24.37: no criterion cited the one read order, so R499, R510, R528, and R530 each restated their slice of it, and the order's steps disagreed with UC24.22, UC24.23, UC24.34, R445, R499, R500, and R528. R531 states the one order: in a `sdd.decided-by` list a decision source first; in every list a URL, then a statement ID, range, or wildcard, then in `sdd.from` and `sdd.serves` a key alone, then in `sdd.from` a commit ID, then a path (a `/` or a `.` in the part before the `#`, or a leading `~/`), then a key; R499, R510, R528, and R530 cite it. The path test matches R499 and R500, and the key test R445.

Council 2026-12-20, cyber-sdd#304 Q12 O32, the Council's words: "I also notice you use `R532-R534` to represent `R532..R534`. I do too and it is common. But we choose `..` to avoid ambiguity. Should we support that as an alternative syntax?" then "q12: o32". An agent revised this, as a subagent, the read order's statement-ID-or-range step to include a hyphen range, `R1-R5`, beside the `.` of `UC24.24`.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Q36 and O54: `<key>!<number>` is a GitLab merge request, and an issue or merge request source stands in `sdd.from` and `sdd.serves` with no label. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52; added sdd.decided-by cyber-sdd#342 Q36; added sdd.decided-by cyber-sdd#342 O54.

## R532

Placed from UC24.38 (Council 2026-12-20, cyber-sdd#304 Q5 O18). The rules hold for every agent instruction file (F51): "The ID rule applies to all Agent Instruction files." Every file may opt in by front matter or comment line (Q16 P1: "q16: yes"). Only a bold label declares (Q27, CQ4 O68; a repeated `### UC<n>` had double-declared). A hyphen range applies to `sdd.from` and `sdd.serves` only (F39). Declaring forms moved to R546 (round 35 F9). Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## R533

Placed from UC24.38 as items 4 to 9 of the list-identifiers research (Council 2026-12-20, cyber-sdd#304 Q5 O18). Never-reuse stays an authoring rule (Q10 O26): "The ID can occurs anywhere and in any format, such as html, typescript, python, etc. It is not feasible for the AIL to check those." Rules cover every opted-in file (F51): "The ID rule applies to all Agent Instruction files." The Council decided 2026-12-24, cyber-sdd#307: "decision graph should reference id, not declare id. same as other tables."

## R534

Placed from UC24.38 (Council 2026-12-20, cyber-sdd#304 Q5 O18): "except the file can be (should be?) opted in with the metadata in the frontmatter." Either opt-in way counts (Q16 P1: "q16: yes"), reversing Q13 O34. An agent limited the report-once rule for a spec file to one that holds a statement, the scope of project-spec#R284 (F13, F24). `sources:` folded into `imports:` (cyber-sdd#342 Q35 O52, exact words approved, Q38). Council 2026-12-28: the version of the instruction language changes from 1.0 to 0.1. The Council: "change every instance of 1.0 to 0.1. For the consumers, we can just do the same because I don't think anyone's using it except myself". State unchanged.

## R303.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

Build 9 unit 9d (2026-12-20): the edge gained the test `create.test.ts#E21`, the criterion of a section named by a use case ID that two headings carry (the use case's and its criteria group's): the group for a criterion, the use case for its extension (finding D1). Edge line written by hand.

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

The edge gained the test `show.test.ts#E13` (cyber-sdd#304, the closing check).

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

Build 9 unit 9e (2026-12-20): the edge gained the test `statement-update.test.ts#E29`, the criterion of a state changed with the text unchanged keeping the wrapped lines (finding D3). Edge line written by hand.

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

cyber-sdd#390: the command `validate` is renamed `check`.

## R328.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R329.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

cyber-sdd#390: the command `validate` is renamed `check`.

## R329.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/integrity.ts`, built in commit e569f7cc.

## R329.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R330.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

The edge gained the test `show.test.ts#E14` (cyber-sdd#304, the closing check).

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

The edge gained the test `project.test.ts#E28` (cyber-sdd#304, the closing check).

## R411.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/ready.ts`, built in commit 585723bd.

The edge gained the test `ready.test.ts#E12` (cyber-sdd#304, the closing check).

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

cyber-sdd#390: the command `validate` is renamed `check`.

## R413.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R413.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R415.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

The Architect of 2026-12-20, from the Council's answer cyber-sdd#304 Q28 O52 (R415 now carries a folder's files that are not Markdown): `spec-move.test.ts#E19`, which held R543.1 and asserted a refusal, is named here too, since it is the test that asserts the files move with the folder. Edge line written by hand.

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

cyber-sdd#390: the command `validate` is renamed `check`.

## R435.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R436.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-move.ts`, built in commit 26c1cafc.

## R436.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

Closing check of cyber-sdd#304: Added the test src/spec/spec-move.test.ts#E28 to the edge.

## R438.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R438.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R438.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R440.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

Judge round 36 F4: the test of the files that are not Markdown (spec-move.test.ts#E19), held by R543.1, moves here with R543's folding into R440. Updated through the command: text.

Build 9 unit 9b (2026-12-20): the edge gained the test `spec-move.test.ts#E26`, the criterion of a path that names a file the move carries that is no Markdown (UC30.15, R440, R461). Edge line written by hand.

## R441.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R441.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R443.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

Closing check of cyber-sdd#304: Added the test src/spec/spec-create.test.ts#E33 to the edge.

## R443.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

Closing check of cyber-sdd#304: Added the test src/spec/spec-move.test.ts#E31 to the edge.

## R444.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/project.ts`, built in commit e569f7cc.

Retargeted by the Architect (cyber-sdd#289 F96), as a subagent: the edge now goes into `src/spec/update.ts`, built in commit 77d25bf1, and its tests are `src/spec/update.test.ts#E1`, since `updatedRegistry` moved from `project.ts` into `update.ts` with the write step.

## R444.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/registry.ts`, built in commit eea919c0.

## R444.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/create.ts`, built in commit 4f703480.

## R445.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

cyber-sdd#390: the command `validate` is renamed `check`.

## R445.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R445.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/reference.ts`, built in commit f62370c7.

## R445.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

## R446.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

cyber-sdd#390: the command `validate` is renamed `check`.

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

Closing check of cyber-sdd#304: Added the test src/spec/spec-move.test.ts#E29 to the edge.

## R461.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-move.ts`, built in commit 9cfb049f.

The Architect of 2026-12-20, from the Council's answer cyber-sdd#304 Q28 O52 (R461 now rewrites each path that names a file the folder holds): `spec-move.test.ts#E19` is named here too; the Builder may split the paths of a project spec's non-Markdown file into a criterion of its own and cite it here. Edge line written by hand.

Build 9 unit 9b (2026-12-20): the edge gained the test `spec-move.test.ts#E26`, the criterion of a path that names a file the move carries that is no Markdown (UC30.15, R440, R461). Edge line written by hand.

Closing check of cyber-sdd#304: Added the test src/spec/spec-move.test.ts#E29 to the edge.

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

Closing check of cyber-sdd#304: Added the test src/spec/statement-move.test.ts#E23 to the edge.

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

Build 9 unit 9c (2026-12-20): the edge gained the test `spec-entry.test.ts#E26`, the criterion of two list entries that derive one key (refused, never numbered). Edge line written by hand.

The edge lost the test `spec-entry.test.ts#E26`, which does not exist; its criterion is decided by `E2` (cyber-sdd#304, the closing check).

## R498.5

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/refwrite.ts`, built in commit 4f703480.

## R498.6

Induced by the Architect of 2026-12-20, from the Council's answer Council 2026-12-20 CQ4 O65 (a key collision makes the command refuse and name the entries, never add a number): the edge into `src/spec/spec-move.ts`, which derives a key through `deriveKey` when a move adds an `imports:` entry. No test is named yet: the Builder adds the test that asserts the refusal when it revises `spec-move.spec.md`. Edge line written by hand.

The Architect of 2026-12-20: the decision this edge carries out is recorded in its annotation. Updated through the command: added sdd.decided-by Council 2026-12-20 CQ4; added sdd.decided-by Council 2026-12-20 O65.

Build 9 unit 9c (2026-12-20): the edge gained the test `spec-move.test.ts#E27`, the criterion of a key derived for an entry the move adds that equals a key the citing file holds (refused, never numbered). Edge line written by hand.

## R498.7

Build 9 unit 9x (2026-12-20): the edge into `src/spec/statement-remove.ts`, whose successor entry derives a key through `refwrite.ts`; a collision there refuses under `key-collision` like every other command (`statement-remove.test.ts#E21`). Edge line and entry written by hand.

Updated through the command: added sdd.decided-by Council 2026-12-20 CQ4; added sdd.decided-by Council 2026-12-20 O65.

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

cyber-sdd#390: the command `validate` is renamed `check`.

## R501.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement.ts`, built in commit 585723bd.

## R501.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

The edge gained the test `resolve.test.ts#E32` (cyber-sdd#304, the closing check).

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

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

cyber-sdd#390: the command `validate` is renamed `check`.

## R508.2

Induced by the Architect (cyber-sdd#304, the closing check): the edge into `src/spec/resolve.ts`, which refuses words after a decision source; the edge line is written by hand.

Edge line written by hand; registered through the command.

## R509.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/validate.ts`, built in commit e569f7cc.

cyber-sdd#390: the command `validate` is renamed `check`.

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

Updated through the command: text.

Judge round 36 F10: this edge keeps the opt-in test (`labels.test.ts#E1`) of R532; the declaring-position tests (E2 to E5) are R546.1's, so the two edges no longer repeat each other. Updated through the command: text.

## R532.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-create.ts`, built in commit 648083b3.

## R532.4

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-remove.ts`, built in commit f22131ad.

## R533.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

The edge gained the test `project.test.ts#E27` (cyber-sdd#304, the closing check).

## R533.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

## R533.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R534.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/resolve.ts`, built in commit f62370c7.

## R534.2

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/labels.ts`, built in commit f62370c7.

The edge gained the test `labels.test.ts#E10` (cyber-sdd#304, the closing check).

## R534.3

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/spec-urls.ts`, built in commit 49df6370.

## R535

Agent-settled finding (induced), cyber-sdd#304 F73 with unit 7b F6 (cyber-sdd#304 F59), unit 7d F1 (cyber-sdd#304 F63) and unit 7i F1: the extensions that say "says so and changes nothing" did not say whether the call fails or succeeds. One rule, drawn from what the Council settled (nothing): a request for a specific change that has no effect is refused, and a request to bring the set to a state succeeds when it holds it. No Council decision was reversed; the Council may revise it.

Agent-settled (induced), cyber-sdd#304 F80: 'has no effect' is defined in outcome terms (the files the command would write equal the files as they are); the cases R535 missed are named (the same text or state, the mark of an unmarked statement, an entry moved to its own record, a move to the same path); a mixed call refuses as a whole; a removal whose successor a citing list already holds (UC21.9, R367) is not a no-effect call. Updated through the command: text; added sdd.from UC20.17; added sdd.from UC21.9; added sdd.from UC21.14; added sdd.from UC21.18; added sdd.from UC25.19; added sdd.from UC30.16; added sdd.from UC32.4; added sdd.from UC32.8; added sdd.from UC32.13; added sdd.from R367; added sdd.from R497; added sdd.from R541; added sdd.from cyber-sdd#304 F80.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: a sentence began in lower case. Updated through the command: text.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): the same edge given to move it off a chart that does not take it has an effect.

Added with the rebase onto #494: removing a why that is not there is refused (R565), and the list of changes with no effect did not name it.

## R536

Agent-settled (induced), cyber-sdd#304 F61 (unit 7c F5): what a statement’s own verdicts row is; the text said "its own row" only.

Agent-settled (induced), cyber-sdd#304 F79: R536 cited only a bare use case; UC21.17 is the path of a statement with several rows, for a removal and as UC22 and UC25 say for a renumbering and a move. Updated through the command: added sdd.from UC21.17; added sdd.from cyber-sdd#304 F79.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: a code spec has a verdict record too (R450, R458). Updated through the command: text.

Updated through the command: text.

## R537

Agent-settled (induced), cyber-sdd#304 F65 (unit 7e F2): how the root project spec is created; the Inputs named a name and, for a child, a parent.

Agent-settled (induced), cyber-sdd#304 F85 and F79: the remaining cases of the call, built as a child of the root for a name with no parent, a refusal for a parent with no name, and the refusal of a second root (R413), are stated; the extensions UC26.12, UC26.13, and UC26.14 are cited. Updated through the command: text; added sdd.from UC26.12; added sdd.from UC26.13; added sdd.from UC26.14; added sdd.from R413; added sdd.from cyber-sdd#304 F79; added sdd.from cyber-sdd#304 F85.

Updated through the command: text.

## R538

Agent-settled (induced), cyber-sdd#304 F67 (unit 7f F1): from where an entry’s path is read; R493 reads the paths of the other arguments from the working directory.

Agent-settled (induced), cyber-sdd#304 F79: UC32.12 and UC26.15 are the paths R538 needs, for an entry added to a record and for the entries of a code spec the command creates. Updated through the command: added sdd.from UC32.12; added sdd.from UC26.15; added sdd.from cyber-sdd#304 F79.

cyber-sdd#342 Q35 and O52: the records are `implements:` and `imports:` only, one line under `metadata` for each entry, and `sources:` goes into `imports:`. Updated through the command: text; added sdd.decided-by cyber-sdd#342 Q35; added sdd.decided-by cyber-sdd#342 O52.

## R539

Agent-settled (induced), cyber-sdd#304 F69 (unit 7g F1): a rename of the project spec’s file in place; R417 refused the root only for a folder move.

Agent-settled (induced), cyber-sdd#304 F78: the named file is not already `spec.md`, and the in-place rename holds for the root as well; the Council decided (2026-12-19 and 2026-12-20) that the project-spec files stay `README.md` on disk until the move command renames them to `spec.md`. A file already `spec.md` given that path is a change with no effect. Updated through the command: text; added sdd.from cyber-sdd#304 F78; added sdd.from UC30.14; added sdd.from R535.

Updated through the command: text.

## R540

Agent-settled (induced), cyber-sdd#304 F71 (unit 7h F1): which section of the destination a moved statement goes under.

Agent-settled (induced), cyber-sdd#304 F79: UC25.17 and UC25.18 are the paths R540 settles, a section not named and a destination with none of the three. Updated through the command: added sdd.from UC25.17; added sdd.from UC25.18; added sdd.from cyber-sdd#304 F79.

cyber-sdd#335: a spec could not be split by command, since no command moved a use case. Updated through the command: text.

Updated through the command: text.

Follows a run of the eval h7-earlier-edit, where the command put one criterion of three plain ones under a new `### UC1` heading: agents took the heading for a mistake, took it out by hand, and broke the line under it.

## R541

Agent-settled (induced), cyber-sdd#304 F72 (unit 7h F2): a move to the statement’s own spec is a request with no effect (R535).

Agent-settled (induced), cyber-sdd#304 F80 and F79: R541 no longer restates R535's refusal; it cites R535 and says only what is its own, the spec file named. UC25.19 is its extension. Updated through the command: text; added sdd.from UC25.19; added sdd.from cyber-sdd#304 F79; added sdd.from cyber-sdd#304 F80.

## R542

Agent-settled (induced), cyber-sdd#304 F74 (unit 7k F2): how an answer of the host and the limits of the fetch decide broken or unverified.

Agent-settled (induced), cyber-sdd#304 F83: a timeout is retried once and then unverified, and any request still failing after its retry is unverified, which settles the two readings of the earlier text; other statuses are given (3xx followed and judged by the end status, other 4xx unverified); a 429 is the rate limit R521 names, so it is retried and, failing again, unverified with that cause. The pinned numbers (10 seconds, one retry, four files at once) are removed from this spec: it states the bounded wait, the bounded retries, and the bounded concurrency, and the values are left to `src/spec/spec-urls.spec.md`, which holds them. Updated through the command: text; added sdd.from spec-urls; added sdd.from cyber-sdd#304 F83; imports entry spec-urls.

Agent-settled (induced), cyber-sdd#304 F83: wording of the clause for a request that may pass made plain; no change of meaning. Updated through the command: text.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the criterion sets one retry itself. Updated through the command: text.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: verifying URLs writes nothing, so it serves the check and what a reference names (G19, G21), as UC34 does, not G18. Updated through the command: added sdd.serves G19; added sdd.serves G21; removed sdd.serves G18.

Follows the Council decision of 2026-12-24 on cyber-sdd#303, "check fully, as warning if not accessible. Connectivity likely should not fail jobs.": a host that hides what it refuses answers it as missing. Found by a review before the release. Updated through the command: text; added sdd.decided-by Council 2026-12-24.

## R535.1

Induced by the Architect, from how unit of spec-integrity split the code: the edge into `src/spec/statement-update.ts`, built in units 7b–7k.

Closing check of cyber-sdd#304: Added the test src/spec/statement-update.test.ts#E35 to the edge.

Updated through the command: text.

Updated through the command: text.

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

Closing check of cyber-sdd#304: Added the test src/spec/statement-move.test.ts#E24 to the edge.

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

## UC30.14

Agent-settled (induced), cyber-sdd#304 F78 and F79 (cold judge on commit 063dfa19): the in-place rename of a project spec's file to `spec.md` is its own path from the trigger, so R539 cites it; it holds for the root project spec as well, whose folder UC30.3 keeps from moving. The Council decided on 2026-12-19 and 2026-12-20 that the project-spec files stay `README.md` on disk until the move command renames them to `spec.md`.

Updated through the command: text.

## UC30.15

Placed as the path of UC30 for R543's refusal (induced, cyber-sdd#304 F79). Council 2026-12-20, cyber-sdd#304 Q28 O52, replaced the refusal: non-Markdown files in a project spec's folder, nested ones included, move with it, and each path naming one is rewritten (R415, R440). R543 was folded into those (judge round 36 F4).

Updated through the command: text.

## UC30.16

Agent-settled (induced), cyber-sdd#304 F80: a move or a rename to the same path is a change with no effect, which R535 now names.

## UC20.17

Agent-settled (induced), cyber-sdd#304 F80: an update to the same text or state is a change with no effect, which R535 now names.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): R535 cited this effect for the edge and no statement of the update said it.

## UC21.17

Agent-settled (induced), cyber-sdd#304 F79: R536's several rows are a path from the trigger of the removal (and of the renumbering UC22 and the move UC25, whose Success names the same rows); this extension is its home.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the wording of R536, corrected with it. Updated through the command: text.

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

Updated through the command: text.

## UC26.13

Agent-settled (induced), cyber-sdd#304 F85: a parent with no name was not covered; a child needs a name, so the command refuses.

Updated through the command: text.

## UC26.14

Agent-settled (induced), cyber-sdd#304 F85: a name with no parent was built as a child of the root and is now stated.

Updated through the command: text.

## UC26.15

Agent-settled (induced), cyber-sdd#304 F79: R538's reading of an entry's path also holds for the entries of a code spec the command creates; this extension is that path from the trigger.

## UC32.12

Agent-settled (induced), cyber-sdd#304 F79: R538's reading of a relative path is an alternate path from the trigger; this extension is its home.

## UC32.13

Agent-settled (induced), cyber-sdd#304 F80: moving an entry to the record it is already in (UC32.8, R497) is a change with no effect, which R535 now names.

## UC27.12

Placed as a refusal on Council 2026-12-20, cyber-sdd#304 Q26 O46: removing the root project spec is always refused, naming it, as a move of it is. It cites R547, which replaced R545 when Q30 was withdrawn.

## R546

Split out of R532 (judge round 35 F9) on cyber-sdd#304 Q27, Q29 O69 and Council 2026-12-20 CQ4 O68. Q27: "can we do the same treatment as list. Recognize the ID as `### **UC18**` and not `### UC18`. (and regardless of heading levels)"; CQ4: "o65. pick o68. That's the Id format we choose for list." So only a bold label declares, and a bare heading stays a citation. Table rows declare nothing, per the Council 2026-12-24, cyber-sdd#307: "decision graph should reference id, not declare id. same as other tables." Council 2026-12-26, cyber-sdd#412 Q95: "yes, move the state under the heading after the release", and, moving it before the release: "Actually, if we don't change that now, would STD still create use case in the original form? We should follow what AgentKit does." A use case's state stands on its own line under its heading; the wording changes only as far as that form needs.

## R546.1

Judge round 35 F9: R546 holds the declaring positions and forms split out of R532; the edge that reads the labels is R532.2's, repeated for it.

Judge round 36 F10: R546.1 keeps the declaring-position tests (`labels.test.ts#E2` to `#E5`: heading, table row, list item, paragraph, follower, fenced code), and the opt-in test E1 stays with R532.2, so the two edges no longer repeat each other. E2 also names the label's form and cannot be split, so it stays with the position it tests. The edge cites the code file by its path, as its sibling edges do, not through the key `labels` (the command writes the key form, so the path was set by hand). Updated through the command: text.

## R546.2

Induced by the Architect of 2026-12-20, from R546 (a bare label declares nothing, so the group heading `### UC18` under `## Criteria` declares no second item): the edge from the duplicate check (`integrity.ts`) into `labels.ts`, whose declared labels it counts. The test is `integrity.test.ts#E5`, which the Builder revises. Edge line written by hand.

The Architect of 2026-12-20: the decision this edge carries out is recorded in its annotation. Updated through the command: added sdd.decided-by Council 2026-12-20 CQ4; added sdd.decided-by Council 2026-12-20 O68.

## R546.3

Induced by the Architect of 2026-12-20, from R546 and root R199 (a use case heading is `### **UC<n>** (state) — title (actors)`, and the bare criteria group heading `### UC<n>` is a citation that V5 reads): the edge into `validate.ts`, whose V4 reads the bold heading and V5 the bare group heading. The test is `validate.test.ts#E4`, which the Builder revises, and the Builder adds the V5 test here. Edge line written by hand.

The Architect of 2026-12-20: the decision this edge carries out is recorded in its annotation. Updated through the command: added sdd.decided-by Council 2026-12-20 CQ4; added sdd.decided-by Council 2026-12-20 O68.

Build 9 unit 9f (2026-12-20): the edge gained `validate.test.ts#E24`, the criterion that V4 reads a use case heading with its bold ID and that a bare group heading under Criteria cites. Edge line written by hand.

cyber-sdd#390: the command `validate` is renamed `check`.

## R547.1
Build 9 unit 9m (2026-12-20): edge into `spec-remove.ts`, R547 (which replaced R545 under `### UC27`), refusal of the root project spec built in unit 9a; test `spec-remove.test.ts#E22`. Edge line written hand.

## R547

Council 2026-12-20, cyber-sdd#304 Q30 (withdrawn): R545 stood in the Use cases section by mistake, under UC27 beside its extension UC27.12, where no trace reads it. This statement replaces it in the Criteria section under `### UC27`, with the same text, sources, and decisions (cyber-sdd#304 Q26 O46); R545 is removed with this one as its successor, so each statement that cited R545 cites this one.

## R548

Created for cyber-sdd#304 Q37 O91 and Q34 O84: a code spec's use case is a statement, so its upward links are inside the reference graph. Build: the update command's --add-serves and --remove-serves take a use case's address <path>#UC<n>, today the address of a field bullet (R402).

cyber-sdd#304 {Q37, O91}, judge round 38 F6: the address of a code use case is `<path>#UC<n>`, because a bare `UC<n>` is ambiguous across code specs (R493); every statement update applies to a converted use case (`--add-from`, `--remove-from`, `--add-decided-by`, `--remove-decided-by`, `--add-serves`, `--remove-serves`, text, and state); and a heading with no annotation line yet gets one written under it. Updated through the command: text.

cyber-sdd#304 Q37 O91 build, F5: a use case takes its state from its field bullets (R305), so the update refuses a state and no longer lists it among what it applies. Updated through the command: text; added sdd.from project-spec#R305.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: R282 is a statement of the root project spec. Updated through the command: text.

## R549

Created for cyber-sdd#304 Q37 O91 and Q34 O84. Build: the label reader declares a code use case's heading, the check reads its annotation, and a leftover serves bullet or plain heading is refused once the code specs are migrated (project-spec#R306); validate's V4 and V5 apply to project specs and are not this criterion's.

cyber-sdd#304 {Q37, O91}, judge round 38 F2: the refusal holds unconditionally; the earlier text said the check does not refuse a plain heading or a `serves:` bullet until the migration runs, and named no signal. The migration is a command shipped in the same release (project-spec#R306), and this repo is migrated in the same build that adds the refusal. The clause that an item of `sdd.serves` that resolves to nothing fails the check only repeated R295 and R333, and is dropped. Updated through the command: text; added sdd.from project-spec#R306.

The closing check of cyber-sdd#304 (2026-12-24), a spec judge finding, fixed by the agent: the release order was a delivery plan (V8), and is done. Updated through the command: text.

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Updated through the command: text; removed sdd.from project-spec#R306; added sdd.decided-by Council 2026-12-24; added sdd.decided-by cyber-sdd#340.

Updated through the command: text.

Follows project-spec#R283 as reworded by Council 2026-12-26, cyber-sdd#419: no refusal names a migration.

## R548.1

Build, cyber-sdd#314: edge into `statement-update.ts`, R548 (a use case of a code spec is updated by `<path>#UC<n>`, a state is refused, a plain heading is refused, and a heading with no annotation line is given one); tests `statement-update.test.ts#E31`, `#E32`, and `#E33`. Edge line written by hand.

## R548.2

Build, cyber-sdd#314: edge into `show.ts`, R548 (a use case of a code spec is read as any statement); test `show.test.ts#E12`. Edge line written by hand.

## R548.3

Build, cyber-sdd#314: edge into `statement-remove.ts`, R548 (removing a statement that a use case's `sdd.serves` cites repairs or names that item); test `statement-remove.test.ts#E22`. Edge line written by hand.

## R548.4

Build, cyber-sdd#314: edge into `statement-renumber.ts`, R548 (renumbering a cited statement or a use case rewrites the `sdd.serves` item and the heading); test `statement-renumber.test.ts#E20`. Edge line written by hand.

## R548.5

Build, cyber-sdd#314: edge into `statement-move.ts`, R548 (moving a cited statement rewrites a use case's `sdd.serves` item through the key of its new spec); test `statement-move.test.ts#E20`. Edge line written by hand.

## R549.1

Build, cyber-sdd#314: edge into `integrity.ts`, R549 (the check refuses a plain use case heading and a `- **serves:**` bullet, finding kind `use-case-form`, read by `use-case-form.ts`); test `integrity.test.ts#E13`. Edge line written by hand.

## R450.1

Induced from `src/spec/project.ts`, the edge for the verdict rows the check reads (cyber-sdd#304, the closing check). Edge line written by hand.

## R484.1

Induced from `src/spec/project.ts` (cyber-sdd#304, the closing check). Edge line written by hand.

## R484.2

Induced from `src/spec/resolve.ts`, which reads a bare ID of a realization against its project spec (cyber-sdd#304, the closing check). Edge line written by hand.

## R515.2

Induced from `src/spec/project.ts`, the check of a realization's records, which had no test (cyber-sdd#304, the closing check). Edge line written by hand.

## R333.1

Induced by the Architect (cyber-sdd#304, the closing check): the edge into `src/spec/project.ts`, which reads the test names; the edge line is written by hand.

Registered through the command.

## R375.1

Induced by the Architect (cyber-sdd#304, the closing check): the edge into `src/spec/project.ts`, which reads the test names; the edge line is written by hand.

Registered through the command.

## R387.1

Induced by the Architect (cyber-sdd#304, the closing check): the edge into `src/spec/project.ts`, which reads the test names; the edge line is written by hand.

Registered through the command.

## R443.3

Closing check of cyber-sdd#304: Added the edge.

cyber-sdd#390: the command `validate` is renamed `check`.

## R535.6

Closing check of cyber-sdd#304: Added the edge.

## R536.4

Closing check of cyber-sdd#304: Added the edge.

## R362.1

Closing check of cyber-sdd#304: Added the edge.

## R480.1

Closing check of cyber-sdd#304: Added the edge.

## R480.2

Closing check of cyber-sdd#304: Added the edge.

## R480.3

Closing check of cyber-sdd#304: Added the edge.

## R339.1

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Council 2026-12-24, cyber-sdd#340: the resolver reads only the keyed forms, so the criterion is carried in full and has its graph. Updated through the command: text.

## R437.1

Council 2026-12-24, cyber-sdd#340: the one-time migration is removed from the package, and version 0.7.0 of cyber-sdd-2 still holds it. Council 2026-12-24, cyber-sdd#340: the resolver reads only the keyed forms, so the criterion is carried in full and has its graph. Updated through the command: text.

## UC35

Created through the command (induced), from G18, cyber-sdd#371.

## UC36

Created through the command (induced), from G18, cyber-sdd#371.

## UC35.1

Created through the command (induced), from G18, cyber-sdd#371. Replaced the line of UC35: "- Extensions (induced) none yet".

## UC35.2

Created through the command (induced), from G18, cyber-sdd#371.

## UC36.1

Created through the command (induced), from G18, cyber-sdd#371. Replaced the line of UC36: "- Extensions (induced) none yet".

Updated through the command: text.

## UC36.2

Created through the command (induced), from G18, cyber-sdd#371.

## R550

Created through the command (directed) from UC35, cyber-sdd#371; the Council confirmed on cyber-sdd#371 that it stays directed.

## R551

Created through the command (induced), from UC35, cyber-sdd#371.

cyber-sdd#390: the command `validate` is renamed `check`.

Updated through the command: text.

## R552

Created through the command (induced), from UC35, cyber-sdd#371.

## R553

Created through the command (directed) from UC36, cyber-sdd#371; the Council confirmed on cyber-sdd#371 that it stays directed.

Updated through the command: text.

## R554

Created through the command (induced), from UC36, cyber-sdd#371.

Updated through the command: text.

## R555

Created through the command (directed) from UC36, cyber-sdd#371; the Council confirmed on cyber-sdd#371 that it stays directed.

## R556

Created through the command (induced), from UC36, cyber-sdd#371.

## R550.1

Added for cyber-sdd#371 (R550): the graph's one edge, induced from `src/spec/prose.ts` and its tests.

## R551.1

Added for cyber-sdd#371 (R551): the graph's one edge, induced from `src/spec/prose.ts` and its tests.

## R552.1

Added for cyber-sdd#371 (R552): the graph's one edge, induced from `src/spec/prose.ts` and its tests.

## R553.1

Added for cyber-sdd#371 (R553): the graph's one edge, induced from `src/spec/spec-create.ts` and its tests.

## R554.1

Added for cyber-sdd#371 (R554): the graph's one edge, induced from `src/spec/spec-create.ts` and its tests.

## R555.1

Added for cyber-sdd#371 (R555): the graph's one edge, induced from `src/spec/section-move.ts` and its tests.

## R556.1

Added for cyber-sdd#371 (R556): the graph's one edge, induced from `src/spec/section-move.ts` and its tests.

## UC20.18

Source: the maintainer on https://github.com/cyberuni/cyber-sdd/issues/422, 2026-12-26, as the issue comment records it: a batch is all or nothing.

## UC20.19

Source: the maintainer on https://github.com/cyberuni/cyber-sdd/issues/422, 2026-12-26, as the issue comment records it: "Approved with it, as described to the maintainer: a batch is all or nothing, and only its final result is checked, so changes that are valid only together pass."

## R557

Source: the maintainer on https://github.com/cyberuni/cyber-sdd/issues/422, 2026-12-26, as the issue comment records it: "Approved with it, as described to the maintainer: a batch is all or nothing, and only its final result is checked, so changes that are valid only together pass."

## R558

Source: the maintainer on https://github.com/cyberuni/cyber-sdd/issues/422, 2026-12-26, as the issue comment records it: "Approved with it, as described to the maintainer: a batch is all or nothing, and only its final result is checked, so changes that are valid only together pass." The second clause follows from R535 and the refusals of one update, which read the statement and not the references of the whole set.

## R559

Source: cyber-sdd#422. A caller with many changes can fix the one that was refused only when the refusal names it.

Source: a scoped review of the new statements before their tests, cyber-sdd#422: the check of the result gives one message for the whole call, not one per change.

## R560

Source: cyber-sdd#422, option O5, measured on its prototype: 22 changes left the same tree as 22 calls.

## R561

Source: cyber-sdd#422: the prototype dropped the compact hint, which the command must still give (project-spec#R292).

## R557.1

Created through the command (derived), from R557, statement-update.

## R558.1

Created through the command (derived), from R558, statement-update.

## R559.1

Created through the command (derived), from R559, statement-update.

## R560.1

Created through the command (derived), from R560, statement-update.

## R561.1

Created through the command (derived), from R561, statement-update.

## R562

Source: cyber-sdd#422. Each call reads and checks the whole project, so 200 calls take hours where one call takes under two minutes.

## UC20.20

In two of three test runs of a hand edit, E7 of `src/workflows/lookup.spec.md` was made to follow an edit that broke what it rests on, and the report said that nothing settled was contradicted. The Council, 2026-12-27, on the proposal that has this change of the script: "agree with the rest".

A review found that a draft written before its code has no true answer to a question about the code alone.

## R563

What the command does for UC20.20. It stops at the first settled statement, since what is above that one is the Council's to keep in step with it: going on past it, one statement in ten of this repository reaches 14 or more. It shows three at a time, since a longer list is skipped and not read. The agent answers for the code: the command cannot know that the answer is true.

An independent review found the case.

A review found that a draft written before its code has no true answer to a question about the code alone.

## R563.1

Added with R563 for `rules.mjs update`.

## UC20.21

The two passages of project-spec R222 that the Council gave new words on 2026-12-27 stand after a table, where `update` could not reach them, and no statement is changed by hand (R345).

## R564

The two passages of project-spec R222 that the Council gave new words on 2026-12-27 stand after a table, where `update` could not reach them, and no statement is changed by hand (R345).

## R564.1

Created through the command (derived), from R564, statement-update.

## R565

src/spec/statement-update.ts, `removeWhy`, commit a2a04561. G18 asks for every update of a statement to go through the command line.

## R566

src/spec/statement-update.ts and src/spec/locate.ts, commit a2a04561. G18 asks for every change of a statement to go through the command line.
## R578

From the issue cyber-sdd#451: a line that is no Mermaid, with an escaped pipe or none, was written into the graph and no check reported it.

Reconcile of the direct edit: it now cites the extensions it answers, UC18.12 for create and UC20.22 for update, and the goal it serves. The words are unchanged.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): the literal arrow form refused edges that define the ID, as dotted and quoted ones, and an edge given for another statement was unsaid on a creation.

## R579

From the issue cyber-sdd#473: every edge went into the first chart of the file, and 18 edges of spec-controller.spec.md sat on a chart that declared none of their nodes. That a spec's only chart takes an edge declaring its own start node is assumed by the agent, so that the first edge of an empty chart can be written.

Reconcile of the direct edit: it now cites the extension it answers, UC18.13, and the goal it serves. The words are unchanged; a move is R569's.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): which chart takes an edge is now said once, in R571; the only chart's case moved to R572.

## R567

From the issue cyber-sdd#452: update changed the text of an E statement and left the label of its edge saying the opposite. Whether a label is still true takes judgment, so the command shows it and the agent decides.

Reconcile of the direct edit: the two other refusals of an edge, which statement-update.spec.md E60 and statement-update.ts hold and no statement here said, are added, derived from them, and it cites the extensions it answers, UC20.22 and UC20.23.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): where the replaced edge goes, the ask when no edge defines the ID, and the graph with no chart were unsaid.

Revised after the next review round (cyber-sdd#473, #451, #452): whether the replaced edge counts toward the start node was unsaid.

Reconciled from the code gate's finding F7 on statement-update.spec.md E60 (commit d39e7a83): a start node the replaced line declared stays declared.

Reworded after the Reconcile review: the clause sat where it took the 'else' that follows.

Updated through the command: text.

## R568

From the issues cyber-sdd#451 and cyber-sdd#473: a broken or misplaced edge passed check and check-spec. A graph written only as a table is not read, assumed by the agent.

Reconcile of the direct edit: it now cites the extension it answers, UC23.19, and the goal it serves. The words are unchanged.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): an edge with several start nodes, a label that only mentions an ID, and which check N19 means were unsaid.

## R578.1

The edge of the realization of R578, added when the commands and the check took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R578.2

The edge of the realization of R578, added when the commands and the check took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

Updated through the command: text.

## R579.1

The edge of the realization of R579, added when the commands and the check took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R567.1

The edge of the realization of R567, added when the commands and the check took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

Updated through the command: text.

## R568.1

The edge of the realization of R568, added when the commands and the check took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## UC18.12

The path R578 answers, added on the Reconcile of the direct edit for cyber-sdd#451; derived from it and from create.ts.

Revised after the next review round (cyber-sdd#473, #451, #452): labels that define the ID are still refused, so the form is R578's.

Updated through the command: text.

## UC18.13

The path R579 answers, added on the Reconcile of the direct edit for cyber-sdd#473; derived from it and from create.ts.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): it disagreed with R579 on a spec's only chart.

Updated through the command: text.

## UC20.22

The paths R578 and R567 answer, added on the Reconcile of the direct edit for cyber-sdd#452; derived from statement-update.spec.md E60.

Revised after the next review round (cyber-sdd#473, #451, #452): it refused an edge R567 writes in place.

Updated through the command: text.

## UC20.23

The path R567 answers, added on the Reconcile of the direct edit for cyber-sdd#452; derived from statement-update.spec.md E61.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): the ask when no edge defines the ID was unsaid.

## UC23.19

The path R568 answers, added on the Reconcile of the direct edit for cyber-sdd#451 and cyber-sdd#473; derived from it and from folder-check.ts.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after the next review round (cyber-sdd#473, #451, #452): it said the failures again, apart from R568, and differently.

## UC25.20

The path R569 answers, added on the Reconcile of the direct edit: the move behavior of statement-move.spec.md E25, which no statement of this spec said.

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): it refused or moved a statement no edge label defines differently from R569.

## R569

Derived from statement-move.spec.md E25 and statement-move.ts: R458 (approved) says the edge moves with the statement and not which chart takes it, and R579 covers create only (cyber-sdd#473).

From the cold review of the Reconcile of cyber-sdd#473, #451, #452: the statement now says the case it left out.

Revised after a review round on the edge statements (cyber-sdd#473, #451, #452): which chart takes an edge is now said once, in R571, and a shared line or a second defining edge is R575's.

Revised after the next review round (cyber-sdd#473, #451, #452): a statement named only by a table row was unsaid.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): which table takes the row was unsaid.

Revised after the fifth review round (cyber-sdd#473, #451, #452): not as many could read as fewer.

## R570

Options: refuse, or rewrite only the part of the line that is this ID's. Refuse, since replacing the whole line drops the other ID or edge, which the Reconcile review found in statement-update.ts, and a refusal loses nothing: N19 leaves the line to a hand edit. The code does not do this yet.

## UC20.24

The path R570 answers; assumed with it.

## R569.1

The edge of the realization of R569, added when the Reconcile of cyber-sdd#473, #451, #452 added the statement.

## R570.1

The edge of the realization of R570, added when the Reconcile of cyber-sdd#473, #451, #452 added the statement.

## R571

Derived from create.spec.md E35 to E37 and edge-graph.ts. Stated once after a review round found create, update, move, remove, renumber, and check each saying it apart.

Revised after the next review round (cyber-sdd#473, #451, #452): whether nodes joined with & make one edge was unsaid; the program counts more than two nodes as more than one.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): which table row names an ID was unsaid; a first cell refers to the item (R546) and a bare ID in prose is no reference a command covers (N17).

## R572

Options: refuse an edge whose start node no chart holds yet, or let the only chart take one that declares it. Taken, since otherwise no command writes the first edge of an empty chart; with one chart there is no other place the edge could mean. Moved here from R579.

## R573

Options: refuse every new `E` statement there, or create it without an edge. Created, since project-spec#R168 lets a table take the graph's place and R345 lets a controller add a statement only through the command. A graph with no chart was already not read by the check.

Revised after the next review round (cyber-sdd#473, #451, #452): a state list was not covered.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): a state list's item on a removal, renumbering, or move, and a spec with no decision graph, were unsaid.

Revised after the fifth review round (cyber-sdd#473, #451, #452): an accepted departure needs no edge (UC18.14).

## R574

Options: refuse the change, or write it and name the edge. Written, since a statement's edges move one at a time and a refusal would block moving or removing any edge another starts from; no reference is left broken and nothing is lost. The destination's node may share a short name with other words, so the chart is named.

Revised after the next review round (cyber-sdd#473, #451, #452): whether an edge already failing is named was unsaid.

Reconciled from the code gate's finding F7 on statement-move.spec.md E29 (commit d39e7a83). Options: refuse such a move, or write it and name the statement. Written and named, as the other broken edges are: nothing is lost and no reference breaks.

Reworded: a label that only mentions an ID names it without defining it, and only a defining label counts (R571).

## R575

Options: take the whole line, which takes another statement's edge out of the source; split the line; or refuse. Refused, matching R570, since a refusal loses nothing. The choice of the session running this change, not the Council's words.

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): several rows naming one ID, or a row beside an edge, would be dropped by a move.

Revised after the fifth review round (cyber-sdd#473, #451, #452): an edge label that only mentions an ID does not define it.

Reworded after the sixth review round (cyber-sdd#473): a single naming row could read as refused.

## R576

Options: drop the whole line, which loses the other edge; drop only the label, leaving an edge with no condition; or refuse. Refused, matching R570, since a refusal loses nothing.

Revised after the next review round (cyber-sdd#473, #451, #452): it cited the extension of another path.

## UC18.14

Revised after the next review round (cyber-sdd#473, #451, #452): a graph written as a state list, and a spec with no graph, were answered two ways.

## UC21.19

Added with R576 after the review rounds on the edge statements (cyber-sdd#473): the path of a removal whose defining line also holds another edge, assumed as R576 is.

## UC25.21

Revised after the review round on tables and state lists (cyber-sdd#473, #451, #452): rows were unsaid.

Revised after the fifth review round (cyber-sdd#473, #451, #452): an edge label that only mentions an ID does not define it.

Reworded after the sixth review round (cyber-sdd#473): a single naming row could read as refused.

## R571.1

The edge of the realization of R571, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R571.2

The edge of the realization of R571, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R571.3

The edge of the realization of R571, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R571.4

The edge of the realization of R571, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R572.1

The edge of the realization of R572, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R572.2

The edge of the realization of R572, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

Updated through the command: text.

## R573.1

The edge of the realization of R573, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R573.2

The edge of the realization of R573, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R573.3

The edge of the realization of R573, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R573.4

The edge of the realization of R573, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R574.1

The edge of the realization of R574, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R574.2

The edge of the realization of R574, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R574.3

The edge of the realization of R574, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R575.1

The edge of the realization of R575, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R576.1

The edge of the realization of R576, added when the move, remove, renumber, create, and update commands took the decision-graph rules (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R571.5

The edge of the realization of R571, added on the Oracle's finding that the graph was thin (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R571.6

The edge of the realization of R571, added on the Oracle's finding that the graph was thin (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R572.3

The edge of the realization of R572, added on the Oracle's finding that the graph was thin (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R573.5

The edge of the realization of R573, added on the Oracle's finding that the graph was thin (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

Updated through the command: text.

## R573.6

The edge of the realization of R573, added on the Oracle's finding that the graph was thin (cyber-sdd#473, cyber-sdd#451, cyber-sdd#452).

## R577

Derived from statement-move.ts and statement-move.test.ts (commit d39e7a83), after the code gate: a node is known by its name (R571), so an end node kept under a name the destination already uses would join two decisions unsaid.

Reworded after the Reconcile review: it could read as only one of the charts.
