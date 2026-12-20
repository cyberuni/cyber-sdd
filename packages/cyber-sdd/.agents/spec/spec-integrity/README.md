---
implements:
  parent: ../README.md
metadata:
  ail: "1.0"
---

# Spec integrity

(approved) The Council and every agent change the spec set only through a complete graph of its statements and references, so no change leaves a reference broken.
  <!-- ail sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q150, cyber-sdd#289 Q152 O378 -->

Terms parent#{K1..K11, K13} are in the parent, [SDD](../README.md), and hold here. A bare ID names an item of this file; an item of the parent, the project's root design spec, is cited through the key `parent`, which this file's `implements:` declares for it, as parent#R282, and several of its items as one braced group, as parent#{R282, R295}. This spec carries out parent#{R282, R295} for the agents that write specs. It is the first feature to cover every change to a spec.

## What

The Council's specs cite each other: a statement names its sources and the statements it serves, and a reference can name a statement that was since removed, renumbered, or replaced. Today an agent edits these references by hand, and nothing stops a write from leaving one pointing at nothing, at itself, or at a removed statement. The check that finds it runs after the write, and on the design specs only, so a broken reference reaches the Council as a failure to chase.

This capability reads a project's spec set as a whole and holds its statements and references as a complete graph (G17), resolving each reference as an import is resolved, relative references included (R385, R435), and recording what it resolved in a registry for the project (G23, R434). Every change to a statement, a reference, or a spec file goes through a command line that keeps the graph valid and rewrites each reference the change would break, as an editor updates imports, and writes each reference it adds or rewrites in one form (G18, UC25, UC26, UC30, R472); a check command says whether the graph is valid (G19), and a format command drops each duplicate a reference list holds and groups and merges its items (UC33); and no reference is left citing a removed statement (G20). The command carries out what its caller directs (N11). It is built here as an `sdd` feature for now (N12).

## Goals

- G17 (induced) The graph of the spec set is complete for the reference kinds G22 covers in each of its increments: every statement is a node, and every reference of those kinds is an edge. The graph holds the current state only, with no history and no lifecycle edge (N13).
  <!-- ail id: G17; sdd.from: Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471, G22, cyber-sdd#289 F136; sdd.serves: A1, A8 -->
- G18 (approved) Every change to a spec, the creation, reading, update, and deletion of a statement or a reference, and the creation and removal of a spec file, design or functional, goes through a command line that keeps the graph valid, so no write leaves a spec in an invalid state.
  <!-- ail id: G18; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q150, cyber-sdd#289 Q282 O490; sdd.serves: A1, A8 -->
- G19 (approved) A check command says whether the graph is valid: no reference dangles, no statement cites itself, none cites a removed statement, and no reference list holds the same item twice, two items that name the same statement in whatever form they are written, two items that cover a statement in common wherever they sit in the list, as an ID a range of the list covers, two ranges that overlap, or a range inside another, or any other item written alike; and it checks the functional specs (`*.spec.md`) as it does the design specs.
  <!-- ail id: G19; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q146 O364, cyber-sdd#289 Q150, cyber-sdd#289 Q286 O498, cyber-sdd#289 Q350 O637, cyber-sdd#289 F229, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q371 O674; sdd.serves: A1, A8 -->
- G20 (induced) No reference is left citing a removed statement: each is repaired to cite the statement's successor, renumbered or replaced, or, when there is none, its citer is repaired before the removal completes.
  <!-- ail id: G20; sdd.from: cyber-sdd#289 Q145, cyber-sdd#289 Q151 O374, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471, cyber-sdd#289 Q307 O547, cyber-sdd#289 F188; sdd.serves: A1, A8 -->
- G21 (approved) A reference names what the author means: a bare ID names an item of the citing file only, wherever it sits in the list; an item of another file is named through a key that one of the citing file's two keyed records declares for that file, `implements:` for the files it implements and `imports:` for the files it names only to cite their items, as `ctl#E60`, or read through a path, relative to the citing file, from the skill root inside a skill, or from the home folder; a qualifier covers the one ID written after it, or the braced group written after it and nothing beyond, as in `ctl#{E60, E61}`; no reference names the project's tree of design specs or an absolute path; and the decisions a statement rests on are written in a field of their own, never among its references.
  <!-- ail id: G21; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q152 O378, cyber-sdd#289 Q154 O381, cyber-sdd#289 Q154 O383, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q341 O617, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753, cyber-sdd#289 Q401 O745, cyber-sdd#289 Q404 O757, cyber-sdd#289 F262; sdd.serves: A1, A8 -->
- G22 (approved) Every reference in the spec set is covered by the graph and none is invalid. The first increment covers the `sdd.from` and `sdd.serves` reference edges and the references outside the spec files that cite a statement's ID, which are the test names that cite criterion IDs, the verdict record rows (a design spec's `verdicts.md` and a functional spec's `<name>.verdicts.md`), and the realization keys (the criterion headings and Untraced lines of a realization); the other reference kinds (edge-legend cites, qualified IDs in prose, file links, decision IDs in prose) follow.
  <!-- ail id: G22; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q347 O632, cyber-sdd#289 Q404 O757; sdd.serves: A1, A8 -->
- G23 (approved) A registry for each project holds the graph's current state, its statements, its references, and the IDs retired from it, and no other history, until an AIL syntax tree replaces it (N18). The check judges the files as they are, and reports each place where they and the registry disagree.
  <!-- ail id: G23; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q155 O385, cyber-sdd#289 Q290, cyber-sdd#289 Q293 O514, Council 2026-12-19; sdd.serves: A1, A8 -->

## Non-goals

- N11 (approved) Deciding what a statement says, what state it holds, or who may change a settled statement. That is `spec-controller`'s, and the Council's; the command carries out what it is told.
  <!-- ail id: N11; sdd.from: cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19 -->
- N12 (approved) Moving the graph out of cyber-sdd now, to [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), its long-term home. It is built here for now to get it working.
  <!-- ail id: N12; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q153, cyber-sdd#289 Q274 O473, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N13 (approved) Keeping a history of removed or renumbered statements in the graph, or any lifecycle edge between them. The graph checks the current state only; the record entries of `changes.md` are outside the graph and keep naming a removed ID and what replaced it (R317, parent#R282).
  <!-- ail id: N13; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- N14 (approved) An adopt command that takes in a hand edit that bypassed the command. The check reports the edit and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: N14; sdd.from: cyber-sdd#289 Q267 O458; sdd.serves: A1, A8 -->
- N15 (approved) Detecting an ID reused for a different statement. The check of V3 against git stays the guard against reusing an ID.
  <!-- ail id: N15; sdd.from: cyber-sdd#289 Q268 O460, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N16 (approved) Judging whether a citer still fits after the text of a cited statement changes, or any other judgment of a statement's content. The agent makes that judgment and then makes the right command call (N11, R343).
  <!-- ail id: N16; sdd.from: cyber-sdd#289 Q280, ../../../../../.research/spec-integrity/conclusion.md, N11, R343; sdd.serves: A1, A8 -->
- N17 (approved) Covering G22's later increments in this spec's criteria. The reference kinds outside the first increment are the edge-legend cites, the qualified IDs in prose, the bare IDs in prose (such as the `(R342)` in a use case's Entry points), the file links other than those the commands keep current, and the decision IDs in prose; no criterion here requires the commands or the check to cover them. The file links the commands keep current are a spec's link to its parent's terms, the rows of a table of children (R413, R438), a spec file's `implements:` and `imports:` paths, and a functional spec's `tests:` paths (R440).
  <!-- ail id: N17; sdd.from: cyber-sdd#289 Q283 O492, cyber-sdd#289 F147, G22, cyber-sdd#289 Q317, cyber-sdd#289 F175, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q404 O757; sdd.serves: A1, A8 -->
- N18 (approved) An AIL syntax tree in which references are first-class nodes. It is a later feature, built with SDD, and it removes the registry of G23.
  <!-- ail id: N18; sdd.from: cyber-sdd#289 Q291, Council 2026-12-19, G23; sdd.serves: A1, A8 -->
- N19 (approved) Writing content that is not a statement through the command. The What section, the References, the items under Open questions, the grouping headings, and the decision-graph edges other than the edge label that defines an `E` ID stay hand-edited, and the check guards them.
  <!-- ail id: N19; sdd.from: cyber-sdd#289 Q300 O530, cyber-sdd#289 F160; sdd.serves: A1, A8 -->
- N20 (approved) Repairing or checking the citers in other projects. A reference from another project to a statement of this one is neither rewritten by a command nor checked.
  <!-- ail id: N20; sdd.from: cyber-sdd#289 Q300 O530, cyber-sdd#289 F163; sdd.serves: A1, A8 -->

## Actors

- A1 (directed) the Council, who owns the project's intent. The same A1 as in the parent, [SDD](../README.md).
  <!-- ail id: A1 -->
- A8 (approved) an agent that changes specs: `spec-controller` or `code-controller`, which edits statements and their references.
  <!-- ail id: A8; sdd.from: Council 2026-12-19, cyber-sdd#289 Q150, cyber-sdd#289 Q302 O534, cyber-sdd#289 F170 -->

## Use cases

### UC18 (induced) — Create a statement (A8)
<!-- ail id: UC18; sdd.from: G18, G17; sdd.serves: G18, G17 -->

- Trigger (induced) an agent adds a statement, or a reference on a new statement, to a spec.
  <!-- ail sdd.from: G18, G17 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G17, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the spec file, the section, the statement's text and state, and the sources and upward links it carries.
  <!-- ail sdd.from: G18, G17 -->
- Success (induced) the statement exists in its spec with the next ID of its prefix (R303, R365), its line, its annotation, and its record entry, and every reference it carries resolves.
  <!-- ail sdd.from: G18, G17 -->
- Extensions:
  - UC18.1 (induced) a reference the statement carries does not resolve (it is a path to no file or an item of no recognized kind, it names the statement itself, or it cites an ID that names no statement). The command refuses, names each such reference, and changes no file.
    <!-- ail id: UC18.1; sdd.from: G18, G17 -->
  - UC18.2 (induced) the line the agent gives breaks the statement form (no state, no source, or an annotation key the form does not allow). The command refuses, says what is wrong, and changes no file.
    <!-- ail id: UC18.2; sdd.from: G18, G17 -->
  - UC18.3 (induced) the agent asks for an ID that was used before and removed in the spec file it names. The command refuses it, as V3 requires, and offers the next ID of its prefix (R303): it never offers or accepts an ID V3 would flag. V3 is the home of the rule.
    <!-- ail id: UC18.3; sdd.from: G18, G17, cyber-sdd#289 F130, cyber-sdd#289 Q290, cyber-sdd#289 F146, cyber-sdd#289 F157, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207 -->
  - UC18.4 (induced) the spec file or the section the agent names does not exist. The command refuses, names what is missing, and changes no file.
    <!-- ail id: UC18.4; sdd.from: G18, G17, cyber-sdd#289 F108 -->
  - UC18.5 (induced) a file the change writes, the spec file or another, was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC18.5; sdd.from: G18, G17, cyber-sdd#289 F124 -->
  - UC18.6 (induced) the agent asks for an ID that a statement of the spec file it names holds now, design or functional (R385), as an `E` ID a functional spec already holds. The command refuses it, names the statement that holds it, offers the next ID of its prefix (R303, R365), and changes no file.
    <!-- ail id: UC18.6; sdd.from: G18, G17, cyber-sdd#289 F164, cyber-sdd#289 Q315 O565, cyber-sdd#289 F200, cyber-sdd#289 Q334 O604 -->
  - UC18.7 (approved) the agent asks for an ID that no statement of the spec file it names holds or held, but that is not the next ID of its prefix. The command refuses it, offers the next ID (R303), and changes no file.
    <!-- ail id: UC18.7; sdd.from: G18, G17, cyber-sdd#289 F164, cyber-sdd#289 Q304 O540, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207 -->
  - UC18.8 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC18.8; sdd.from: G18, G17, cyber-sdd#289 F165 -->
  - UC18.9 (approved) a reference the statement carries names a statement marked to be removed (UC21.12). The command refuses, names the cited statement and its mark, and changes no file.
    <!-- ail id: UC18.9; sdd.from: G18, G17, cyber-sdd#289 Q311 O555 -->
  - UC18.10 (induced) the spec file the agent names is marked to be removed (UC27.9). The command refuses, names the file and its mark, and changes no file.
    <!-- ail id: UC18.10; sdd.from: G18, G17, UC27.11, cyber-sdd#289 F268 -->

### UC19 (induced) — Read a statement and its references (A1, A8)
<!-- ail id: UC19; sdd.from: G17, G22; sdd.serves: G17, G22 -->

- Trigger (induced) the Council or an agent needs to know what a statement says and what it is connected to.
  <!-- ail sdd.from: G17, G22 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G17, G22, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement, named as R493 says.
  <!-- ail sdd.from: G17, G22, cyber-sdd#289 Q398 O737 -->
- Success (induced) the statement's text and state, what it cites (each `sdd.from` and `sdd.serves` item and what it resolves to), and every citer of it the graph covers, with the kind, file, and line of each: statements, use case field bullets and outcome sentences, test names, `verdicts.md` rows, and realization keys (R307).
  <!-- ail sdd.from: G17, G22, cyber-sdd#289 F166, cyber-sdd#289 F159 -->
- Extensions:
  - UC19.1 (induced) the ID names no statement, or a bare ID names more than one. The command says so, lists the candidates when there are some, and changes no file.
    <!-- ail id: UC19.1; sdd.from: G17, G22 -->
  - UC19.2 (induced) nothing cites the statement. It is shown with an empty list of citers, and that is not an error.
    <!-- ail id: UC19.2; sdd.from: G17, G22 -->
  - UC19.3 (induced) an item the statement cites does not resolve. It is shown as unresolved with its cause, such as a path to no file or an ID that names no statement, and the read does not fail.
    <!-- ail id: UC19.3; sdd.from: G17, G22, cyber-sdd#289 F126 -->

### UC20 (induced) — Update a statement (A8)
<!-- ail id: UC20; sdd.from: G18, G19; sdd.serves: G18, G19 -->

- Trigger (induced) an agent changes a statement's text, its state, or one of its references.
  <!-- ail sdd.from: G18, G19 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement, named as R493 says, or for a line that carries references but no ID, its address (R402); and the new text, the new state, or the reference to add or remove.
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 F159, cyber-sdd#289 F256 -->
- Success (induced) the statement carries the change, its annotation and record entry agree with it, every reference it carries that resolved before still resolves, to the statement it resolved to before, and a reference it adds goes into its list as R482 says.
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 Q281 O488 -->
- Extensions:
  - UC20.1 (induced) the change adds a reference that does not resolve, or one that names the statement itself. The command refuses, names the reference, and changes no file.
    <!-- ail id: UC20.1; sdd.from: G18, G19 -->
  - UC20.2 (induced) the change removes a reference the statement does not carry: no item of its list, a member of a braced group among them (R491), names the same statement or the same range as written, and no range of the list covers what it names (UC20.12), the reference given read on its own. The command says so and changes nothing.
    <!-- ail id: UC20.2; sdd.from: G18, G19, cyber-sdd#289 F231, cyber-sdd#289 F250, cyber-sdd#289 F251 -->
  - UC20.3 (induced) the change would break the statement form. The command refuses, says what is wrong, and changes no file.
    <!-- ail id: UC20.3; sdd.from: G18, G19 -->
  - UC20.4 (induced) the statement is cited elsewhere and the change keeps its ID. Its citers are untouched and stay valid.
    <!-- ail id: UC20.4; sdd.from: G18, G19 -->
  - UC20.5 (induced) the statement the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC20.5; sdd.from: G18, G19, cyber-sdd#289 F108 -->
  - UC20.6 (induced) the change adds a reference the statement already carries, an item of its list naming the same statement, in the same form or another, or the same range as written, as `../spec.md#R282` added to a statement of a child of the root that carries `parent#R282`, its key `parent` naming `../spec.md`. The command says so and changes nothing.
    <!-- ail id: UC20.6; sdd.from: G18, G19, cyber-sdd#289 F108, cyber-sdd#289 Q350 O637, cyber-sdd#289 F250 -->
  - UC20.7 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC20.7; sdd.from: G18, G19, cyber-sdd#289 F124 -->
  - UC20.8 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC20.8; sdd.from: G18, G19, cyber-sdd#289 F165 -->
  - UC20.9 (approved) the change adds a reference to a statement marked to be removed (UC21.12). The command refuses, names the cited statement and its mark, and changes no file.
    <!-- ail id: UC20.9; sdd.from: G18, G19, cyber-sdd#289 Q311 O555 -->
  - UC20.12 (induced) the change removes from a reference list an ID or a range that a range of the list covers in whole or in part and that is not that range as written, as R3 or `R2..R3` from a list that holds `R1..R5`, even when the list also holds the ID on its own. The command does not guess a new range: it refuses, names the range, and changes no file; the caller then rewrites the range through update.
    <!-- ail id: UC20.12; sdd.from: G18, G19, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464, cyber-sdd#289 F250 -->
  - UC20.13 (induced) the change adds a reference that covers a statement in common with an item of the list without naming the same statement or the same range as written (UC20.6): a range that overlaps a range of the list, lies inside it, or holds it, a range that covers an ID the list holds, or an ID that a range of the list covers. The command refuses, names that item, and changes no file: adding `R4..R8` or R3 to a list that holds `R1..R5` names `R1..R5`, and adding `R1..R5` to one that holds R3 names R3.
    <!-- ail id: UC20.13; sdd.from: G18, G19, cyber-sdd#289 F250 -->
  - UC20.14 (induced) the agent names the statement by a bare ID that more than one statement of the project holds, or by a `<key>#<ID>` item, which names nothing on the command line (R493). The command refuses, names the candidates when there are some, and changes no file.
    <!-- ail id: UC20.14; sdd.from: G18, G21, cyber-sdd#289 F256 -->

### UC21 (induced) — Remove a statement and repair its citers (A8)
<!-- ail id: UC21; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent removes a statement that no longer holds, naming the statement that succeeds it, or none.
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement, and its successor (the one it was replaced by) or the word none, each statement named as R493 says.
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 F256 -->
- Success (induced) the statement, its annotation, and its record entry are gone and its ID is retired; when a successor is named, each `sdd.from` and `sdd.serves` item that cited it now cites the successor, each citing statement's record entry names the removed ID and what replaced it (parent#R282), each test name outside the spec files that cites it cites the successor, naming it once, and the removed statement's own `verdicts.md` row and realization key are dropped while the successor keeps its own (R369); when none is named, the removal is made only once nothing cites it (UC21.12), and its own `verdicts.md` row and realization key go with it (R369); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 Q274 O473, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q352 O641 -->
- Extensions:
  - UC21.1 (induced) the successor named does not resolve, or is the statement being removed, or is itself removed. The command refuses and changes no file.
    <!-- ail id: UC21.1; sdd.from: G20, G18 -->
  - UC21.2 (induced) citing statements are in other specs, in the parent, or in functional specs. They are rewritten as the ones in the same spec are.
    <!-- ail id: UC21.2; sdd.from: G20, G18 -->
  - UC21.3 (approved) a citation is a range of IDs and the removed ID is one of its ends. The command does not guess a new range: it refuses and names the range; the caller then directs the rewrite through update.
    <!-- ail id: UC21.3; sdd.from: G20, G18, cyber-sdd#289 Q270 O464, cyber-sdd#289 Q279 -->
  - UC21.4 (approved) the change cannot be completed for one citing file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC21.4; sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109 -->
  - UC21.5 (induced) the statement the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC21.5; sdd.from: G20, G18 -->
  - UC21.6 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC21.6; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC21.8 (approved) a citation is a range of IDs and the removed ID lies inside it without being an end, such as R3 in `R1..R5`. The range is left as it is: it resolves by its two ends (parent#R295).
    <!-- ail id: UC21.8; sdd.from: G20, G18, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q279, cyber-sdd#289 Q284 O494, cyber-sdd#289 Q359 -->
  - UC21.9 (induced) the removal names a successor and a citing list already holds it, in the same form or another that names the same statement (UC23.10), as `G20, parent#R282` when G20 is removed with parent#R282 as its successor. The rewrite leaves one item in that list, the one it already held: `parent#R282`, and from `G20, ../spec.md#R282` in a child of the root, `../spec.md#R282`; when the two are members of one braced group (UC24.18), the group keeps the successor once, as `session#{R42, R43}` in another spec, whose key `session` names session's spec file, becomes `session#R43` when session's R42 is removed with session's R43 as its successor; and the citing statement's record paragraph names the item dropped.
    <!-- ail id: UC21.9; sdd.from: G20, G18, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F230, cyber-sdd#289 Q352 O641, Council 2026-12-19, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q396 O744 -->
  - UC21.10 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC21.10; sdd.from: G20, G18, cyber-sdd#289 F124 -->
  - UC21.12 (approved) the removal names no successor and something still cites the statement. The command does not remove it: it marks the statement to be removed with the annotation marker `sdd.removing`, which is not a state, so the statement keeps its state; it names every citer and changes no citer. The agent repairs each citer, and a second removal completes it once nothing cites it; the command never completes a removal on its own.
    <!-- ail id: UC21.12; sdd.from: G20, G18, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q271 O466 -->
  - UC21.13 (approved) the agent removes, naming no successor, a statement marked to be removed while a citer of it remains. The command refuses, names each remaining citer, and changes no file; the statement stays marked.
    <!-- ail id: UC21.13; sdd.from: G20, G18, cyber-sdd#289 Q307 O547 -->
  - UC21.14 (approved) the agent decides to keep a statement marked to be removed. The command removes the mark when the agent directs it, and the statement keeps its ID, its state, and its citers.
    <!-- ail id: UC21.14; sdd.from: G20, G18, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q310 O553 -->
  - UC21.15 (approved) the successor named is marked to be removed. The command refuses, names the successor and its mark, and changes no file.
    <!-- ail id: UC21.15; sdd.from: G20, G18, cyber-sdd#289 Q311 O555 -->
  - UC21.16 (induced) the agent names the statement or its successor by a bare ID that more than one statement of the project holds, or by a `<key>#<ID>` item, which names nothing on the command line (R493). The command refuses, names the candidates when there are some, and changes no file.
    <!-- ail id: UC21.16; sdd.from: G20, G18, cyber-sdd#289 F256 -->

### UC22 (induced) — Renumber a statement (A8)
<!-- ail id: UC22; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent moves a statement to a new ID, as the tidy of steer does (parent#N5).
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement, named as R493 says, and the new ID.
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 F256 -->
- Success (induced) the statement carries the new ID in its line, annotation, and record entry, and every citation of the old ID, in every spec, cites the new one, except a range that holds the old ID without it being an end, which is left as it is (UC22.8); each citing statement's record entry names the old ID and what replaced it (parent#R282); and each test name, `verdicts.md` row, realization key, and item of a realization edge's annotation outside the spec files that cites the old ID cites the new one (R370).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484, cyber-sdd#289 F253 -->
- Extensions:
  - UC22.1 (induced) the new ID is in use in the statement's spec file, or was used there before and removed (V3). The command refuses and changes no file.
    <!-- ail id: UC22.1; sdd.from: G20, G18, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207 -->
  - UC22.2 (approved) the ID is an end of a cited range. The command refuses and names the range, as UC21.3 does; the caller then directs the rewrite through update.
    <!-- ail id: UC22.2; sdd.from: G20, G18, cyber-sdd#289 Q270 O464, cyber-sdd#289 Q279 -->
  - UC22.3 (approved) the change cannot be completed for one citing file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC22.3; sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109 -->
  - UC22.4 (induced) the old ID does not exist. The command says so and changes no file.
    <!-- ail id: UC22.4; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC22.5 (induced) the new ID has another prefix than the old one, or names a place in another spec. The command refuses and changes no file.
    <!-- ail id: UC22.5; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC22.6 (induced) the new ID is the old ID. The command says so and changes nothing.
    <!-- ail id: UC22.6; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC22.7 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC22.7; sdd.from: G20, G18, cyber-sdd#289 F120 -->
  - UC22.8 (approved) the ID lies inside a cited range without being an end, such as R3 renumbered to R60 in `R1..R5`. The range is left as it is, as for a removal (UC21.8).
    <!-- ail id: UC22.8; sdd.from: G20, G18, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q284 O494, cyber-sdd#289 Q359 -->
  - UC22.9 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC22.9; sdd.from: G20, G18, cyber-sdd#289 F124 -->
  - UC22.10 (induced) the agent names the statement by a bare ID that more than one statement of the project holds, or by a `<key>#<ID>` item, which names nothing on the command line (R493). The command refuses, names the candidates when there are some, and changes no file.
    <!-- ail id: UC22.10; sdd.from: G20, G18, cyber-sdd#289 F256 -->

### UC23 (induced) — Check that the graph is valid (A1, A8)
<!-- ail id: UC23; sdd.from: G19, G22, G23; sdd.serves: G19, G22, G23 -->

- Trigger (induced) the Council or an agent wants to know whether every reference of the spec set is valid, after a change or at any time.
  <!-- ail sdd.from: G19, G22, G23 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G19, G22, G23, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the spec set as its files hold it now, or a part of it, the spec files or folders the caller names.
  <!-- ail sdd.from: G19, G22, G23 -->
- Success (induced) the check reports valid, or reports each invalid reference with its file and line, and its outcome tells the caller which; it covers design specs and functional specs and the references outside the spec files of G22, and judges the files as they are when it runs, whatever the registry holds.
  <!-- ail sdd.from: G19, G22, G23, cyber-sdd#289 Q290 -->
- Extensions:
  - UC23.1 (induced) a reference is a path to no file, or an item of no recognized kind. It is reported with its file and line.
    <!-- ail id: UC23.1; sdd.from: G19, G22, G23 -->
  - UC23.2 (induced) a statement cites itself. It is reported with its file and line.
    <!-- ail id: UC23.2; sdd.from: G19, G22, G23 -->
  - UC23.3 (approved) a statement cites an ID that names no statement, such as one removed earlier: with no history, a removed ID is an absent one. It is reported with its file and line.
    <!-- ail id: UC23.3; sdd.from: G19, G22, G23, cyber-sdd#289 Q268 O460 -->
  - UC23.4 (approved) a file was edited by hand, without the command, and now holds an invalid reference. The check reports it as it does any other, so a bypass of the command is caught. The command has no adopt: the agent repairs the edit with the update, remove, or renumber command.
    <!-- ail id: UC23.4; sdd.from: G19, G22, G23, cyber-sdd#289 Q267 O458 -->
  - UC23.6 (induced) a reference kind the graph does not cover yet (G22's later increments). The check says which kinds it covered.
    <!-- ail id: UC23.6; sdd.from: G19, G22, G23, cyber-sdd#289 F187 -->
  - UC23.7 (induced) a part the caller names names no spec file or folder. The check says so and does not report the set valid.
    <!-- ail id: UC23.7; sdd.from: G19, G22, G23, cyber-sdd#289 F108 -->
  - UC23.8 (induced) a reference in the named part cites a statement outside it. It is resolved against the whole spec set, as when no part is named.
    <!-- ail id: UC23.8; sdd.from: G19, G22, G23, cyber-sdd#289 F108 -->
  - UC23.9 (induced) a spec file's statement form or annotation is broken, so the check cannot read the file as statements. It reports the file and the line, and does not report the set valid.
    <!-- ail id: UC23.9; sdd.from: G19, G22, G23, cyber-sdd#289 F125 -->
  - UC23.10 (approved) one list holds the same item twice: two items that name the same statement, whether written alike, as `parent#R282, parent#R282`, or in different forms, as `parent#R282, ../spec.md#R282` in a child of the root whose key `parent` names `../spec.md`; two items that cover a statement in common, wherever each sits in the list, as an ID a range covers, R3 in `R1..R5, R3` or in `R3, G18, R1..R5`, two ranges that overlap, as `R1..R5, R4..R8`, or a range inside another, as `R1..R5, R2..R4`; or any other item written alike, as `./hash.ts, ./hash.ts`. It is reported as a duplicate, a failure of its own kind told apart from an invalid reference, with its file and line, and the check's outcome is not valid; the format command removes it (UC33). An ID or a range next to a range's end, as R6 in `R1..R5, R6`, covers no statement in common with it and is not a duplicate; the format command merges it (UC33).
    <!-- ail id: UC23.10; sdd.from: G19, G22, G23, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F229, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, Council 2026-12-19, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q366 O664, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q404 O757 -->
  - UC23.11 (induced) a realization key, a `verdicts.md` row, or a test name cites an ID that names no statement. It is reported with its file and line.
    <!-- ail id: UC23.11; sdd.from: G19, G22, G23, cyber-sdd#289 Q278 O484 -->
  - UC23.12 (approved) the files and the registry disagree, as after a hand edit. The check reports each difference with the value the registry held, and proposes no fix: the agent decides it, and the next command that changes the spec set records in the registry the files' state of each statement whose references are all valid (UC29). When every reference is valid, the check's outcome is valid all the same (R398).
    <!-- ail id: UC23.12; sdd.from: G19, G22, G23, cyber-sdd#289 Q293 O514, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q299 O528, cyber-sdd#289 Q303 O539 -->
  - UC23.13 (induced) the project has no registry yet. The check judges the files as they are, says that no registry exists, and reports no difference.
    <!-- ail id: UC23.13; sdd.from: G19, G22, G23, cyber-sdd#289 Q290 -->
  - UC23.14 (approved) an ID labels two items of one spec file (R385, R444). The check reports each item with its file and line, and its outcome is not valid. The same ID in two spec files of the project is not a duplicate. A line that lists IDs moved elsewhere, as V9 treats one (`Q65, Q66 moved to the parent`), labels no item.
    <!-- ail id: UC23.14; sdd.from: G19, G22, G23, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q334 O604, cyber-sdd#289 F206 -->
  - UC23.15 (approved) the registry cannot be read, as when it is corrupt. The check names the registry and its outcome is not valid; it still reports each invalid reference the files hold.
    <!-- ail id: UC23.15; sdd.from: G19, G22, G23, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540 -->
  - UC23.16 (approved) a statement is marked to be removed: in its spec file, by a removal that named no successor (UC21.12), or in the registry, after a hand removal (UC29.4). The check reports it as a warning with each citer that remains, or as ready for the second removal when none remains; the warning by itself leaves the check's outcome valid, so verify passes on it, and a design spec that holds such a statement is not recorded ready.
    <!-- ail id: UC23.16; sdd.from: G19, G22, G23, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q308 O549 -->
  - UC23.18 (induced) an `implements:` or `imports:` entry, written by hand, names a path that is no spec file of the project. It is reported with its file and line, and the check's outcome is not valid.
    <!-- ail id: UC23.18; sdd.from: G19, G22, G21, UC32.5, cyber-sdd#289 Q391, cyber-sdd#289 F269 -->

### UC24 (induced) — Name a reference the way the author means it (A8)
<!-- ail id: UC24; sdd.from: G21, G18; sdd.serves: G21, G18 -->

- Trigger (induced) an agent writes a reference by a key the citing file's `implements:` or `imports:` declares, by a path relative to the citing file, by a path read from the skill root or the citing file's folder, or by a path from the home folder, over one ID, a braced group, or the whole file, or as a bare ID or a range; or writes the decisions a statement rests on in `sdd.decided-by` (UC24.24); or a command writes a reference (UC24.17).
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 Q331, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, cyber-sdd#289 Q385 O706, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753, cyber-sdd#289 Q404 O757 -->
- Entry points (induced) none of its own: the commands, the check, and the spec's validation resolve every reference the same way (R341).
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 F141 -->
- Inputs (induced) a reference item as written in a `sdd.from` or `sdd.serves` list, in a row of a verdict record (UC24.16), or in a realization (UC24.25), or an item of a `sdd.decided-by` list (UC24.24), and the file that holds it.
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 F217, cyber-sdd#289 Q402 O747, cyber-sdd#289 Q404 O757 -->
- Success (induced) the item resolves to what its author means, or does not resolve and the check reports it with its cause; and a reference a command writes is in the one form UC24.17 gives.
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q396 O744 -->
- Extensions:
  - UC24.3 (approved) a bare ID in a spec file is also an ID of a file its `implements:` or `imports:` declares. It names the citing file's item, and is not refused as ambiguous; a bare ID never names an item of a file either record declares, which is named `<key>#<ID>` (UC24.12), and one that names no item of the citing file does not resolve.
    <!-- ail id: UC24.3; sdd.from: G21, G18, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q388 O715 -->
  - UC24.10 (approved) the item begins `./` or `../`, as `./child/spec.md#R5` or `../spec.md#R195`: a path to a spec file followed by `#` and a statement ID or a braced group (UC24.18), a path to a file of a research dossier followed by `#` and the ID of an item of that file, as an evidence item `E07` in `evidence.md`, or a path to a file with no `#`, which cites the whole file, as `./hash.ts`. It resolves from the citing file's folder, as an import statement's relative path does: to that ID in the spec file the path names, to that item of the dossier's file, or to the file. A path that names no file, or an ID that names no statement or item of that file, does not resolve. A part before the `#` that holds a `/`, a `.`, or a `~` is a path, read as this extension, UC24.22, or UC24.23 says; one that holds none of them is a key (UC24.12).
    <!-- ail id: UC24.10; sdd.from: G21, G18, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q343 O622, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753 -->
  - UC24.11 (approved) the item is a bare statement ID, or a bare range, outside any braced group (UC24.18). It is local wherever it sits in the list: it names an item of the citing spec file only, and never one of a file the citing file's `implements:` or `imports:` declares (UC24.3). An item of another spec is named by a key the citing file's `implements:` or `imports:` declares (UC24.12), or read through a path (UC24.10, UC24.22, UC24.23), as an import names another module, each over one ID or a braced group (UC24.18); a command writes it in the one form UC24.17 gives. A bare ID that names no item of the citing file does not resolve.
    <!-- ail id: UC24.11; sdd.from: G21, G18, cyber-sdd#289 Q319, cyber-sdd#289 Q331, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753 -->
  - UC24.12 (approved) the item is written `<key>#<ID>` in a spec file, design or functional, or in a realization (UC24.25), where the part before the `#` holds no `/`, `.`, or `~` and the part after it is a statement ID. Such a part is always a key the file's `implements:` or `imports:` declares (UC24.13), never a folder: `implements:` names the files the spec implements, as a functional spec implements a design spec, and `imports:` the files it names only to cite their items; an `implements:` entry is also an import, and its key is cited as an `imports:` key is. In a functional spec whose `implements:` declares `root: ../../.agents/spec/spec.md` and whose `imports:` declares `ctl: ../../skills/spec-controller/spec-controller.spec.md`, `E5` names its own E5, `ctl#E60` names E60 of `spec-controller.spec.md`, and `root#R199` names R199 of the root design spec; in the design spec `.agents/spec/spec-integrity/spec.md`, whose `implements:` declares `parent: ../spec.md`, `parent#R282` names R282 of the root design spec, which is cited through a key as any file is, and in the same file, were its `imports:` to declare `resolve: ../../../src/spec/resolve.spec.md`, `resolve#E2` would name E2 of that functional spec. A braced group after the key, as `ctl#{E60, E61}`, names items of that file (UC24.18); `parent` is an ordinary key, with no meaning unless a record declares it (UC24.15); and an item whose key neither record of the file declares does not resolve. When the named file moves, only its path in the record is rewritten, and each `<key>#<ID>` reference stays as it is (UC30.10).
    <!-- ail id: UC24.12; sdd.from: G21, G18, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q361, Council 2026-12-19, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q402 O747 -->
  - UC24.13 (approved) a spec file's `implements:`, `imports:`, or `sources:` is a list of paths or URLs, one of its entries declares no key, a key breaks the key rule, one key is declared twice in the file, in one record or across `implements:` and `imports:`, or a second entry of `implements:` or `imports:` names a file either record already declares. Each is a record, at the top of the spec file, from each key to the path of a file, or for `sources:` to a repository's URL (UC24.24): `implements:` holds the files the spec implements, and `imports:` the files it names only to cite their items; every entry has its key, a key is unique across both records of one file, and a file is declared once across them. A key follows the rule of an Agent Skills name: one to 64 characters, each a lowercase letter, a digit, or `-`, neither beginning nor ending with `-` and holding no `--`, so it holds no `.`, `/`, or `~`. A list, an entry with no key, a key that breaks the rule, a key declared twice, and a second entry for a file are each reported with its file and line.
    <!-- ail id: UC24.13; sdd.from: G21, G18, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q356 O650, cyber-sdd#289 F244, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q406 O755, cyber-sdd#289 Q399 O738, cyber-sdd#289 F266, cyber-sdd#289 Q404 O757, https://agentskills.io/specification -->
  - UC24.15 (approved) a key a spec file's `implements:` or `imports:` declares is `parent`. It is an ordinary key (UC24.12), refused unless its path names the root design spec.
    <!-- ail id: UC24.15; sdd.from: G21, G18, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q339 O613, cyber-sdd#289 Q361, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
  - UC24.16 (induced) the item is a bare ID in a row of a verdict record, a design spec's `verdicts.md`, as the root's, or a functional spec's `<name>.verdicts.md`. It names an item of the spec file the record is recorded beside, the `spec.md` in the same folder or `<name>.spec.md`, as a bare ID written in that file does (UC24.11); one that names no item of that file does not resolve. A bare ID in a realization is UC24.25's.
    <!-- ail id: UC24.16; sdd.from: G21, G22, cyber-sdd#289 F217, Council 2026-12-19, cyber-sdd#289 F242, cyber-sdd#289 Q402 O747 -->
  - UC24.17 (approved) a command adds a reference or rewrites one, in a `sdd.from` or `sdd.serves` list, in a test name, in a realization key or an Untraced line, or in a realization edge's annotation (UC18, UC20, UC21, UC22, UC25, UC26, UC30, UC32, UC33). It writes it in one form, by what it names: an item of the citing file as a bare ID, the citing file of a test name being the functional spec it resolves against, of a verdict record row the spec file it is recorded beside, and of a realization the design spec its `implements:` declares (UC24.25); an item of another spec file, the root design spec's among them, as `<key>#<ID>` through the key the citing file's `implements:` or `imports:` declares for that file (UC24.12), adding an `imports:` entry for that file when neither record declares one (R473); an item of a file that is not a spec, or a whole file, as a path relative to the citing file (UC24.10); the items of one file under one qualifier as one braced group, as `ctl#{E60, E61}`, one such ID alone without braces and a range always in braces (UC24.18); and a realization key or an Untraced line as UC24.27 says. The other forms stay valid when read, a path followed by `#` among them (UC24.10, UC24.22, UC24.23): the check reports no item for its form while it resolves.
    <!-- ail id: UC24.17; sdd.from: G21, G18, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q357, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 F235, cyber-sdd#289 F245, cyber-sdd#289 Q388 O715, cyber-sdd#289 F253, Council 2026-12-19, cyber-sdd#289 Q401 O745, cyber-sdd#289 Q403 O749, cyber-sdd#289 Q402 O747 -->
  - UC24.18 (approved) the item is a qualifier followed by a braced group, `<qualifier>#{<member>, <member>}`, as `session#{R42, R43}`, `parent#{R195, R286}`, `ctl#{E60, E61}`, or `session#{R1..R5, R9}`, where the qualifier is a key (UC24.12) or a path (UC24.10, UC24.22, UC24.23) and each member is a statement ID or a range of them. Each member names what it would name written alone after that qualifier. A qualifier covers the one ID after it, or the braced group after it, and nothing else in the list: a bare ID outside a group is local wherever it sits (UC24.11). A range of another file is written in a group, as `session#{R1..R5}`; an item with a qualifier before a range outside braces, as `session#R1..R5`, or on a range's end, as `parent#K1..parent#K11`, is no form a reference takes and does not resolve, nor does an empty group or a group with a member that is not a statement ID or a range.
    <!-- ail id: UC24.18; sdd.from: G21, G18, cyber-sdd#289 Q372 O682, cyber-sdd#289 F237, cyber-sdd#289 F241, cyber-sdd#289 Q387, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q404 O757 -->
  - UC24.21 (approved) the item is a range, `<first>..<last>`, bare or a member of a braced group (UC24.18). It covers IDs of one spec file only, the citing file's for a bare range (UC24.11) and the qualifier's file for a member, from its first ID to its last, at the level of its two ends and no other: `UC20..UC22` covers UC20, UC21, and UC22, and no extension such as UC21.1; `UC21.1..UC21.5` covers UC21.1 to UC21.5, and not UC21; `R1..R5` covers R1 to R5. Two items are next to each other (UC33) only at the same level, as `R1..R5, R6` or `UC21.1..UC21.3, UC21.4`, and never across levels, as `UC20..UC22, UC23.1`. A range whose two ends differ in prefix, as `R1..G5`, in level, as `UC20..UC21.3`, or at an extension level in their use case, as `UC21.1..UC22.3`, does not resolve: the check reports it, and the format command never forms one (UC33).
    <!-- ail id: UC24.21; sdd.from: G21, G19, cyber-sdd#289 Q385 O706, cyber-sdd#289 F252, cyber-sdd#289 F249, Council 2026-12-19, cyber-sdd#289 Q397 O734, cyber-sdd#289 F264 -->
  - UC24.22 (approved) the item's part before the `#`, or the whole item when it holds no `#`, holds a `/` or a `.` and begins with none of `./`, `../`, and `~/`, as `references/x.md#R3`, `notes.md`, or `SKILL.md`. Inside a skill, whose root is the nearest folder holding a `SKILL.md`, the citing file's own folder or one above it, found by walking up from the citing file, the path resolves from the skill root, as the Agent Skills specification has a skill's files name each other; outside a skill, it resolves from the citing file's folder, as a Markdown link does. It names what a path of UC24.10 names, an item with a `#` and the whole file without, and a path that names no file does not resolve.
    <!-- ail id: UC24.22; sdd.from: G21, G18, Council 2026-12-19, cyber-sdd#289 Q405 O753, cyber-sdd#289 Q396 O744, https://agentskills.io/specification -->
  - UC24.23 (approved) the item begins `~/`, as `~/notes/plan.md#R2`. It resolves from the home folder of the user who runs the command or the check, as a path of UC24.10 resolves from the citing file's folder. An item that begins `/`, as `/#R282` or `/session#R42`, is an absolute path, which no file of the project stores: it is no form a reference takes and does not resolve, and no reference names the project's tree of design specs or its root.
    <!-- ail id: UC24.23; sdd.from: G21, G18, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q398 O737 -->
  - UC24.24 (approved) the item is in a statement's `sdd.decided-by` list, which holds the decisions the statement rests on, as `cyber-sdd#289 F54`, `cyber-sdd#289 {Q97, O245}`, `Council 2026-12-09 {Q227, O353}`, `agentkit#737`, or `Council 2026-12-08`. Each item is a source, optionally followed by one label or a braced group of labels, one label written without braces: a source is `<key>#<number>`, an issue or pull request of the repository whose URL the file's `sources:` declares for the key (UC24.13), or `Council <YYYY-MM-DD>`, the Council's words on that date; a label is `Q`, `O`, `J`, `P`, `F`, or `D` followed by a number, names a decision or a finding and never a statement, and follows a source. The item is valid by its shape and its source key alone: a label resolves to nothing in the repository, and nothing is fetched. A decision source or label in `sdd.from` or `sdd.serves`, which hold only references that resolve, is no item those lists take.
    <!-- ail id: UC24.24; sdd.from: G21, G19, Council 2026-12-19, cyber-sdd#289 Q404 O757, cyber-sdd#289 Q407, cyber-sdd#289 Q408 O760, cyber-sdd#289 Q409 O762, cyber-sdd#289 Q410 O765 -->
  - UC24.25 (approved) the item is in a design spec's realization: a heading or an Untraced line naming a criterion, or an item in the annotation of an edge line (parent#R285). The realization declares in its `implements:` the design spec beside it, as `spec: ./spec.md`, and a bare ID there names an item of that design spec; it carries its own `imports:`, and a `<key>#<ID>` item in an edge's annotation resolves through the realization's own `implements:` and `imports:` (UC24.12); one that names no item of the file its key names does not resolve.
    <!-- ail id: UC24.25; sdd.from: G21, G22, Council 2026-12-19, cyber-sdd#289 Q402 O747, cyber-sdd#289 Q400 O741, cyber-sdd#289 F267, parent#R285 -->
  - UC24.26 (induced) a key the file's `sources:` declares is also one its `implements:` or `imports:` declares, as `cyber-sdd` in both. The key is reported with its file and line as a key declared twice (UC24.13), so a key names one kind of thing in a file, whatever follows its `#`.
    <!-- ail id: UC24.26; sdd.from: G21, UC24.13, UC24.24, cyber-sdd#289 Q399 O738, cyber-sdd#289 Q406 O755 -->
  - UC24.27 (induced) a command writes a realization key or an Untraced line (UC24.17). It writes the criterion's bare ID, as the heading `## R5` and the line `- R5`, which names the item of the design spec the realization's `implements:` declares (UC24.25).
    <!-- ail id: UC24.27; sdd.from: G21, UC24.17, UC24.25, cyber-sdd#289 Q402 O747 -->

### UC25 (induced) — Move a statement to another spec (A8)
<!-- ail id: UC25; sdd.from: G18, G20, cyber-sdd#289 F105; sdd.serves: G18, G20 -->

- Trigger (induced) an agent moves a statement from one design spec to another of the project's tree of design specs (R413), as a split of a spec into a child does, or from one functional spec to another (UC25.8).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 F221 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement and the spec it moves to, each named as R493 says.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F256 -->
- Success (approved) the statement, its annotation, and its record entry are in the destination spec and gone from the source; it takes the next ID of its prefix in the destination (R303), and its old ID is retired in the source; every reference to it, a `sdd.from` or `sdd.serves` item, a realization key, a `verdicts.md` row, or a test name, is rewritten to name it by its new ID in the destination, as an editor updates every use of a moved name: each bare citation of it in the source, since a bare ID is local (UC24.11), now names it `<key>#<new ID>` through the key the source declares for the destination, and each qualified reference that named the source spec for it now names it in the destination, each written in the form UC24.17 gives, an `imports:` entry added where the citing file declares no key for the destination (R473); each reference the moved statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.7); each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (parent#R282); each `verdicts.md` row and realization key for it is with the destination and gone from the source (R376); and the change is made in every file it touches, or in none when it is refused before any file is written.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484, cyber-sdd#289 F162, cyber-sdd#289 F172, cyber-sdd#289 Q340 O615, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643, Council 2026-12-19, cyber-sdd#289 Q401 O745, cyber-sdd#289 Q396 O744 -->
- Extensions:
  - UC25.1 (induced) the statement or the destination spec does not exist. The command says which and changes no file; a destination that does not exist can be created first through the command (UC26).
    <!-- ail id: UC25.1; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q278 O484 -->
  - UC25.2 (approved) the statement is a design spec's and the destination is not a design spec of the source's project tree (R413). The command refuses and changes no file; a move between a design spec and a functional spec is refused as UC25.9 says.
    <!-- ail id: UC25.2; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 F221 -->
  - UC25.3 (induced) the move cannot be completed for one file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC25.3; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F109 -->
  - UC25.4 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC25.4; sdd.from: G18, G20, cyber-sdd#289 F105 -->
  - UC25.5 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC25.5; sdd.from: G18, G20, cyber-sdd#289 F124 -->
  - UC25.7 (induced) a reference the moved statement carries would no longer resolve from the destination to what it resolved to before, as a bare ID that names an item of the source (UC24.11), a relative reference (UC24.10), or a path read from the citing file's folder (UC24.22). The command rewrites it to name the same item in the form UC24.17 gives from the destination, and the moved statement's record entry gets a paragraph naming the old reference and the new one.
    <!-- ail id: UC25.7; sdd.from: G18, G20, cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q331, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753 -->
  - UC25.8 (induced) the statement is a functional spec's, and the destination is another functional spec of the project. It moves as the Success says: its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R365), and its old ID is retired in the source; each reference to it, a `sdd.from` or `sdd.serves` item, an item of a realization edge's annotation, a row of the source's verdict record, or a test name, names it by its new ID in the form UC24.17 gives: a bare citation in the source, since a bare ID is local (UC24.11), and a `<key>#<ID>` citation (UC25.10) become `<key>#<new ID>` through the key the citer's `implements:` or `imports:` declares for the destination, an `imports:` entry added when neither declares one (R473), and a relative one is rewritten as R436 says; its rows of the source's verdict record move to the destination's under its new ID; and each item it carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of the source or a `<key>#<ID>` item whose key the destination does not declare for the same file, is rewritten in the form UC24.17 gives from the destination, through a key the destination's `implements:` or `imports:` declares, an `imports:` entry added when neither declares one (R473).
    <!-- ail id: UC25.8; sdd.from: G18, G20, cyber-sdd#289 F221, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, cyber-sdd#289 F267 -->
  - UC25.9 (induced) the move is between a design spec and a functional spec, either way, or moves a functional spec's statement to a destination that is not a functional spec of the project. The command refuses, names the source and the destination, and changes no file.
    <!-- ail id: UC25.9; sdd.from: G18, G20, cyber-sdd#289 F221 -->
  - UC25.10 (approved) a citer names the moved statement `<key>#<ID>` (UC24.12), in a spec file whose `implements:` or `imports:` declares that key for the source spec. It is rewritten `<key>#<new ID>` through the key the file's `implements:` or `imports:` declares for the destination; when neither declares one, the command adds an `imports:` entry for the destination and says which entry it added (R473).
    <!-- ail id: UC25.10; sdd.from: G18, G20, G21, cyber-sdd#289 F219, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
  - UC25.12 (induced) the move rewrites an item that a braced group holds (UC24.18) to name an item of another file, as session's R42 in `session#{R42, R43}` moved to `steer` as its R7. The rewritten item leaves the group and is written in the form UC24.17 gives, placed as R482 says, and the group keeps its other members, as `session#R43, steer#R7`, an `imports:` entry `steer` added when the citing file declares no key for steer's spec file (R473); every other item names what it named before, and the citing statement's record paragraph names the rewrite.
    <!-- ail id: UC25.12; sdd.from: G18, G20, G21, cyber-sdd#289 F224, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q401 O745 -->
  - UC25.13 (induced) the statement moved is an end of a cited range, or lies inside one without being an end, as R5 or R3 in `R1..R5`. The command does not guess a new range: it refuses, names each such range, and changes no file; the caller then rewrites each such list through update, as for a removal (UC21.3).
    <!-- ail id: UC25.13; sdd.from: G18, G20, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464 -->
  - UC25.14 (induced) the agent names the statement by a bare ID that more than one statement of the project holds, or by a `<key>#<ID>` item, which names nothing on the command line, or names the destination in no form R493 gives. The command refuses, names the candidates when there are some, and changes no file.
    <!-- ail id: UC25.14; sdd.from: G18, G20, cyber-sdd#289 F256 -->
  - UC25.15 (induced) the destination spec is marked to be removed (UC27.9). The command refuses, names the destination and its mark, and changes no file.
    <!-- ail id: UC25.15; sdd.from: G18, G20, UC27.11, cyber-sdd#289 F268 -->

### UC26 (induced) — Create a spec file (A8)
<!-- ail id: UC26; sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490; sdd.serves: G18, G22 -->

- Trigger (induced) an agent adds a design spec folder's `spec.md`, a child file of a spec, as a split of a spec does, or a functional spec (`*.spec.md`) beside the code it specifies.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490, cyber-sdd#289 F145, Council 2026-12-19 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) for a design spec, the feature's name and, for a child, the parent spec it belongs to, any design spec of the project's tree (R413); for a functional spec, its path and the files it implements, each with its key (UC24.13); and the file's title and, for a design spec, its outcome sentence.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q336 O610 -->
- Success (induced) the file exists in its place with its title; a design spec with its outcome sentence and, for a child, its link to the parent's terms and its row in the parent's table of children; a functional spec whose `implements:` declares a key and a path for each file it implements (UC24.13); and the change creates no invalid reference (R384).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q281 O488, cyber-sdd#289 Q282 O490, cyber-sdd#289 Q336 O610 -->
- Extensions:
  - UC26.1 (induced) the file, or its folder, already exists. The command refuses, names it, and changes no file.
    <!-- ail id: UC26.1; sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
  - UC26.2 (induced) the parent spec the agent names for a child does not exist. The command refuses, names it, and changes no file.
    <!-- ail id: UC26.2; sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
  - UC26.3 (induced) the child's name is that of a delivery or a layer, such as `cli` or `lib` (V13). The command refuses and changes no file.
    <!-- ail id: UC26.3; sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
  - UC26.4 (induced) a file the change writes, the parent's table or another, was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC26.4; sdd.from: G18, G22, cyber-sdd#289 F124 -->
  - UC26.5 (induced) the change cannot be completed for one file it writes, the parent's table or the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC26.5; sdd.from: G18, G22, cyber-sdd#289 F165 -->
  - UC26.8 (induced) the parent the agent names for a new child has no child yet. The command gives it a table of children holding the new child's row (R438).
    <!-- ail id: UC26.8; sdd.from: G18, G22, cyber-sdd#289 Q317, cyber-sdd#289 Q313 O562 -->
  - UC26.11 (induced) the functional spec the agent creates declares in its `implements:` a key that breaks the key rule (UC24.13) or that UC24.15 refuses, an entry with no key, or a second entry for one file (UC24.13). The command refuses, names the key or the entry, and changes no file.
    <!-- ail id: UC26.11; sdd.from: G18, G22, G21, cyber-sdd#289 F220, cyber-sdd#289 Q406 O755, cyber-sdd#289 Q399 O738 -->

### UC27 (induced) — Remove a spec file (A8)
<!-- ail id: UC27; sdd.from: G18, G22, cyber-sdd#289 Q278 O484; sdd.serves: G18, G22 -->

- Trigger (induced) an agent removes a spec file that no longer holds, as the deletion of a feature does.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
- Success (induced) the file is gone, with the records beside it (its changes, realization, and verdict files) and, for a child, its row in the parent's table of children, no reference cites a statement of it, and no `implements:` or `imports:` entry names it (UC27.10).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 Q386 O708 -->
- Extensions:
  - UC27.1 (induced) the file does not exist. The command says so and changes no file.
    <!-- ail id: UC27.1; sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
  - UC27.2 (approved) a statement in the file is cited from another file: another spec file, or a realization key, a `verdicts.md` row, or a test name outside the records removed with the file. Each such citation blocks the removal: the command refuses, names each such statement with its citers, and changes no file, unless another file's `implements:` or `imports:` names the file, which UC27.9 and UC27.10 cover.
    <!-- ail id: UC27.2; sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 Q386 O708 -->
  - UC27.3 (induced) a file the change writes, the parent's table or another, was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC27.3; sdd.from: G18, G22, cyber-sdd#289 F124 -->
  - UC27.4 (induced) the change cannot be completed for one file it writes or removes, the parent's table or the registry among them. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC27.4; sdd.from: G18, G22, cyber-sdd#289 F165 -->
  - UC27.5 (induced) the spec file is a design spec's `spec.md` and its folder holds design specs nested below it (R413). The command refuses, names each nested design spec, and changes no file; the agent removes or moves each one first.
    <!-- ail id: UC27.5; sdd.from: G18, G22, UC21.6, cyber-sdd#289 Q313 O562, Council 2026-12-19 -->
  - UC27.7 (induced) the design spec removed is its parent's last child. The parent loses its table of children with the child's row (R438).
    <!-- ail id: UC27.7; sdd.from: G18, G22, cyber-sdd#289 Q317, cyber-sdd#289 Q313 O562 -->
  - UC27.9 (approved) another file's `implements:` or `imports:` names the spec file, and the file is not marked to be removed. The command does not remove it: it marks the file to be removed, as a statement is marked (UC21.12), names each entry that names the file and each citer of a statement of it, the `<key>#<ID>` references through such an entry among them, and changes no other file. The agent adjusts each entry and citer, and a second removal completes it (UC27.10); the command never completes a removal on its own.
    <!-- ail id: UC27.9; sdd.from: G18, G22, cyber-sdd#289 Q386 O708, Council 2026-12-19, cyber-sdd#289 Q307 O547, cyber-sdd#289 F254 -->
  - UC27.10 (approved) the agent removes a spec file marked to be removed (UC27.9). When no `<key>#<ID>` reference uses an entry that names it and no statement of it is cited from another file (UC27.2), the file is removed as the Success says and each `implements:` or `imports:` entry that names it is dropped from its record in the same change; otherwise the command refuses, names each such reference and citer, and changes no file, and the file stays marked.
    <!-- ail id: UC27.10; sdd.from: G18, G22, cyber-sdd#289 Q386 O708, Council 2026-12-19, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
  - UC27.11 (induced) a spec file is marked to be removed (UC27.9). The check reports it as a warning with each entry and citer that remains, or as ready for the second removal when none remains, as UC23.16 reports a marked statement, and the warning by itself leaves the check's outcome valid; a command refuses to add a reference to a statement of it, or an entry that names it, as UC18.9 and UC20.9 refuse for a marked statement; and the command removes the mark when the agent directs it, as UC21.14 does for a statement, the file keeping its statements, entries, and citers; and a design spec marked to be removed is not recorded ready, as a design spec that holds a marked statement is not (UC23.16).
    <!-- ail id: UC27.11; sdd.from: G18, G22, cyber-sdd#289 Q386 O708, UC23.16, UC21.14, UC18.9, cyber-sdd#289 F270 -->

### UC29 (induced) — Bring the registry up to date before a command (A8)
<!-- ail id: UC29; sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527; sdd.serves: G23, G18 -->

- Trigger (induced) an agent runs a command that changes the spec set (UC18, UC20..UC22, UC25..UC27, UC30, UC32, UC33). The read (UC19) and the check (UC23) write nothing to the registry.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q299 O528, R366, cyber-sdd#289 Q313 O562, cyber-sdd#289 F220, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359 -->
- Entry points (induced) none of its own: each command that changes the spec set takes this step before it carries out its change, through either entry point of R342.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536 -->
- Inputs (induced) the project's spec set as a whole, as its files hold it when the command runs, with each of its references as the command resolves it (R434), and the project's registry, when it has one.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q331 -->
- Success (approved) before the command carries out its change, the registry holds the files' state for each statement whose references are all valid: when the files and the registry differ, the command writes each such statement and its references into the registry and retires each ID the registry held that the files no longer hold, except one that something still cites, which the registry keeps marked to be removed and whose ID is not yet retired (UC29.4); a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired (UC29.1), so the registry never holds an invalid reference; when the project has no registry, it creates one from the files, leaving out each statement that holds an invalid reference, with every ID the spec set's history shows removed among its retired IDs (V3); when the registry already holds that state, it writes nothing to the registry. Then it carries out the change.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q312 O557 -->
- Extensions:
  - UC29.1 (approved) a statement in the files holds an invalid reference, as after a hand edit. The command is not refused for it: it refuses only when its own write would create an invalid reference it did not find, or leave one among the references it touches (R384). The statement keeps its previous registry value, or is absent from the registry when it is new, until it is repaired.
    <!-- ail id: UC29.1; sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 F156, cyber-sdd#289 Q303 O539, cyber-sdd#289 F187 -->
  - UC29.2 (approved) the registry cannot be read, as when it is corrupt. The command refuses, names the registry, and changes no file; once the agent removes the registry, the next command creates it again from the files, leaving out each statement that holds an invalid reference (R396).
    <!-- ail id: UC29.2; sdd.from: G23, G18, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540, cyber-sdd#289 Q303 O539 -->
  - UC29.3 (induced) the registry or a file was changed by another writer between the command's read and its write. The command writes nothing and names the file that changed (R364).
    <!-- ail id: UC29.3; sdd.from: G23, G18, cyber-sdd#289 F124 -->
  - UC29.4 (approved) a statement the files no longer hold, as after a hand removal, is still cited by a statement the files hold. The registry keeps it, marked to be removed, and does not retire its ID while a statement the files hold cites it, by its text in the files or by the previous registry value it keeps while it holds an invalid reference (UC29.1); the removed statement cites nothing itself, and keeps no other statement in the registry. Once no statement the files hold cites it either way, the next command retires it as UC29's Success says. So the registry never holds an invalid reference, and the check reports the marked statement with its citers (UC23.16).
    <!-- ail id: UC29.4; sdd.from: G23, G18, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587, cyber-sdd#289 F187 -->
  - UC29.6 (induced) statements gone from the files cite each other, as A cites B, or A and B cite each other, and both were removed by hand. Neither counts as a citer of the other (UC29.4), and both are retired in the same update; the citers that count, statements the files hold by their text or by the previous registry value they keep, do not change during the update, and the update's result does not depend on the order in which the statements are taken (R441).
    <!-- ail id: UC29.6; sdd.from: G23, G18, cyber-sdd#289 F180, UC29.4, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587 -->

### UC30 (induced) — Move or rename a spec file or folder (A8)
<!-- ail id: UC30; sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562; sdd.serves: G18, G20, G22 -->

- Trigger (approved) an agent moves or renames a design spec's folder, as nesting a design spec under another or giving it a new name does, or moves or renames a functional spec (`*.spec.md`).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file or the design spec's folder, and its new path.
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
- Success (approved) the functional spec, or the design spec's folder with the records beside its `spec.md` and every design spec nested in it, is at the new path and gone from the old, and every statement in it keeps its ID; each reference that names it by its path, as a `<path>#<ID>` item, a path item of a `sdd.from` list, or a path of an `implements:` or `imports:` record (UC30.10), names the new path; a design spec that moves under another parent leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms; every other reference resolves after the move to the statement it resolved to before, and one that would not, as a relative reference (UC30.11) or a path read from the citing file's folder or the skill root (UC24.22), is rewritten to name that statement in the form UC24.17 gives; each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (parent#R282); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753 -->
- Extensions:
  - UC30.1 (induced) the spec file or folder the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC30.1; sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
  - UC30.2 (approved) the new path already exists. The command refuses, names it, and changes no file.
    <!-- ail id: UC30.2; sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
  - UC30.3 (induced) the new path cannot hold what moves: for a design spec, a folder that is neither the project's `.agents/spec/` nor a design spec's folder in it, or a folder inside the one being moved; for a functional spec, a name that does not end in `.spec.md`; or what the agent names is the project's root design spec. The command refuses, says which, and changes no file.
    <!-- ail id: UC30.3; sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562, R385 -->
  - UC30.4 (induced) the design spec's new folder name is that of a delivery or a layer, such as `cli` or `lib` (V13). The command refuses and changes no file.
    <!-- ail id: UC30.4; sdd.from: G18, G20, G22, UC26.3 -->
  - UC30.5 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC30.5; sdd.from: G18, G20, G22, cyber-sdd#289 F124 -->
  - UC30.6 (induced) the change cannot be completed for one file it writes or moves, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC30.6; sdd.from: G18, G20, G22, cyber-sdd#289 F165 -->
  - UC30.9 (induced) the design spec moves away from a parent whose last child it was, or under a parent that had no child. The old parent loses its table of children, and the new parent gains one holding the moved spec's row (R438).
    <!-- ail id: UC30.9; sdd.from: G18, G20, G22, cyber-sdd#289 Q317, cyber-sdd#289 Q313 O562 -->
  - UC30.10 (approved) the spec moved carries an `implements:`, `imports:`, or `tests:` record, or another spec file's `implements:` or `imports:` names it, as a design spec's `spec.md` in a moved folder. The moved spec's own `implements:`, `imports:`, and `tests:` paths are rewritten to name the same files from its new path, and each `implements:` or `imports:` path in another spec file that named a moved file names its new path (R440); each key, and each `<key>#<ID>` reference (UC24.12), stays as it is.
    <!-- ail id: UC30.10; sdd.from: G18, G20, G22, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q335 O608, Council 2026-12-19, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
  - UC30.11 (approved) a relative reference (UC24.10) would no longer resolve after the move to the item it resolved to before: one the moved spec carries, or one elsewhere that names a moved file. It is rewritten to name the same item in the form UC24.17 gives from the citing file, a path relative to the citing file's folder only for an item of a file that is not a spec (R436).
    <!-- ail id: UC30.11; sdd.from: G18, G20, G22, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q363 O680 -->

### UC32 (induced) — Change a spec file's `implements:` or `imports:` record (A8)
<!-- ail id: UC32; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715; sdd.serves: G18, G21 -->

- Trigger (approved) an agent adds an entry to a spec file's `implements:` or `imports:`, removes one, or gives one a new key.
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file, and the record, key, and path of the entry to add, the key of the entry to remove or to move to the other record (UC32.8), or the key of the entry and its new key.
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715 -->
- Success (approved) the record holds the change, every entry with its key and each key unique across both records of the file (UC24.13); a new key replaces the old one in each `<key>#<ID>` reference that used it, in the spec file and, for a functional spec, in the test names of the test files it lists (R387), and each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (parent#R282); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
- Extensions:
  - UC32.1 (induced) the change would declare a key that breaks the key rule (UC24.13) or that UC24.15 refuses, or an entry with no key. The command refuses, names the key or the entry with no key, and changes no file.
    <!-- ail id: UC32.1; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q406 O755 -->
  - UC32.2 (approved) the agent removes an entry while a `<key>#<ID>` reference uses its key, in the spec file or, for a functional spec, in a test name of a test file it lists. The command refuses, names each such reference with its file and line, and changes no file; the agent rewrites each one first.
    <!-- ail id: UC32.2; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680 -->
  - UC32.3 (induced) the spec file the agent names does not exist, or neither of its records declares an entry under the key to remove, to re-key, or to move. The command says which and changes no file.
    <!-- ail id: UC32.3; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715 -->
  - UC32.4 (induced) the key of the entry to add, or the new key, is one the file's `implements:`, `imports:`, or `sources:` already declares (UC24.26). The command refuses, names the key, and changes no file.
    <!-- ail id: UC32.4; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715, UC24.26 -->
  - UC32.5 (induced) the path of the entry to add, to `implements:` or `imports:`, names no spec file of the project. The command refuses, names the path, and changes no file.
    <!-- ail id: UC32.5; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715 -->
  - UC32.6 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC32.6; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 F124 -->
  - UC32.7 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC32.7; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 F165 -->
  - UC32.8 (induced) the agent moves an entry from one record of a spec file to the other, as when a spec that imported a file comes to implement it. The entry is in the other record with its key and its path, and gone from the first; each `<key>#<ID>` reference that uses its key stays as it is and resolves as before; and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
    <!-- ail id: UC32.8; sdd.from: G18, G21, cyber-sdd#289 Q388 O715 -->
  - UC32.9 (approved) the path of the entry to add names a file that either record of the spec file already declares, under any key. The command refuses, names the entry that declares the file, and changes no file.
    <!-- ail id: UC32.9; sdd.from: G18, G21, Council 2026-12-19, cyber-sdd#289 Q399 O738, cyber-sdd#289 F266 -->

### UC33 (induced) — Format a spec's reference lists (A8)
<!-- ail id: UC33; sdd.from: G19, G18, cyber-sdd#289 Q354 O645; sdd.serves: G19, G18 -->

- Trigger (approved) an agent formats the reference lists of the spec set, dropping their duplicates, merging their ranges, and grouping their items, as after the check reported a duplicate (UC23.10).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q372 O682 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec set, or a part of it, the spec files or folders the caller names.
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645 -->
- Success (approved) each `sdd.from` and `sdd.serves` list in what was named holds each item once, each member of a braced group counting as an item (R491): of two IDs that name the same statement in whatever forms, two ranges that cover the same IDs, or two other items written alike, the first in list order is kept; an ID a range of the list covers is dropped wherever it sits and the range kept, as `A1..A5, A3` becomes `A1..A5` and `R3, G18, R1..R5` becomes `G18, R1..R5`, and a range inside another is dropped, a range covering IDs of its own spec file only, at the level of its ends (UC24.21); ranges of one spec file that overlap are merged into one, as `A1..A5, A4..A8` becomes `A1..A8`; an ID or a range of the same spec file, prefix, and level, and at an extension level of the same use case, next to a range's first or last ID is merged into it, so no range is formed whose ends differ (UC24.21), as `A1..A5, A6` becomes `A1..A6`; the items of one spec file under qualifiers written alike are gathered into one braced group, as `session#R42, G18, session#R43` becomes `session#{R42, R43}, G18` (UC24.18); formatting the result again changes nothing (R476); every other item resolves to what it resolved to before (R470); each statement whose list changed has a record paragraph naming each item dropped, merged, or gathered; and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q350 O637, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 Q372 O682, cyber-sdd#289 F238, cyber-sdd#289 Q385 O706, cyber-sdd#289 F249, cyber-sdd#289 F251, Council 2026-12-19, cyber-sdd#289 Q397 O734, cyber-sdd#289 F264, cyber-sdd#289 Q396 O744 -->
- Extensions:
  - UC33.1 (induced) no list in what was named holds a duplicate, an ID or a range next to a range's end, or items to gather into one braced group. The command says so and changes nothing.
    <!-- ail id: UC33.1; sdd.from: G19, G18 -->
  - UC33.2 (induced) a part the caller names names no spec file or folder. The command says so and changes no file.
    <!-- ail id: UC33.2; sdd.from: G19, G18 -->
  - UC33.3 (induced) a list holds an item that does not resolve. It is dropped only when another item of the list is written alike or a range of the list covers it, it is never merged into a range, and the check goes on reporting the item kept.
    <!-- ail id: UC33.3; sdd.from: G19, G18, cyber-sdd#289 F238 -->
  - UC33.5 (induced) a spec file in what was named cannot be read as statements (UC23.9). The command refuses, names the file and the line, and changes no file.
    <!-- ail id: UC33.5; sdd.from: G19, G18 -->
  - UC33.6 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC33.6; sdd.from: G19, G18 -->
  - UC33.7 (induced) the change cannot be completed for one file it writes, the registry among them. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC33.7; sdd.from: G19, G18 -->

## Criteria

### UC18

- R303 (induced) when an agent creates a statement through the command in a design spec, the statement exists in its spec with the next ID of its prefix, one past the highest number that prefix has in that spec file, counting the IDs that spec file holds, and the IDs the registry holds in use or retired for that file (R444), so each spec file numbers its own IDs from 1 (R385), and its line, its annotation, and its record entry are all written by that one command run or none of them is.
  <!-- ail id: R303; sdd.from: UC18, cyber-sdd#289 Q279, cyber-sdd#289 F129, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q334 O604, cyber-sdd#289 F208, cyber-sdd#289 F216; sdd.serves: G18, G17 -->
- R304 (induced) when the statement an agent creates carries a reference that is a path to no file or an item of no recognized kind, names the statement itself, or cites an ID that names no statement, the command refuses it as R384 says, names each such reference, and changes no file.
  <!-- ail id: R304; sdd.from: UC18.1, cyber-sdd#289 F168; sdd.serves: G18, G19 -->
- R305 (induced) when the line an agent gives breaks the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R305; sdd.from: UC18.2; sdd.serves: G18 -->
- R306 (induced) when an agent asks to create a statement under an ID that was used before and removed in the spec file it names, the command refuses it and offers the next ID of its prefix (R303); the command never offers or accepts an ID that V3 would flag.
  <!-- ail id: R306; sdd.from: UC18.3, cyber-sdd#289 F130, cyber-sdd#289 Q290, cyber-sdd#289 F146, cyber-sdd#289 F157, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207; sdd.serves: G18, G20 -->
- R403 (induced) when an agent asks to create a statement under an ID that a statement of the spec file it names holds now, design or functional (R385), as an `E` ID a functional spec already holds, the command refuses it, names the statement that holds it, offers the next ID of its prefix (R303, R365), and changes no file.
  <!-- ail id: R403; sdd.from: UC18.6, cyber-sdd#289 F164, cyber-sdd#289 Q315 O565, cyber-sdd#289 F200, cyber-sdd#289 Q334 O604; sdd.serves: G18 -->
- R404 (approved) when an agent asks to create a statement under an ID that no statement of the spec file it names holds or held, but that is not the next ID of its prefix, the command refuses it, offers the next ID (R303), and changes no file.
  <!-- ail id: R404; sdd.from: UC18.7, cyber-sdd#289 F164, cyber-sdd#289 Q304 O540, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207; sdd.serves: G18 -->

- R342 (approved) when an agent runs the command through the package's `sdd` command line or through the `spec-controller` skill's script, the same input gives the same result and the same change to the spec set.
  <!-- ail id: R342; sdd.from: UC18, UC23, cyber-sdd#289 Q265 O454; sdd.serves: G18, G19 -->

- R345 (approved) when `spec-controller` or `code-controller` changes a statement or a reference of a spec, it does so only through the command, so none of their writes bypasses the graph's check; the migration from the old spec format to the new (`../../../src/spec/migrate.spec.md#E1`) converts files once, not through the command, and its output then passes the check.
  <!-- ail id: R345; sdd.from: UC18, UC20, UC21, UC22, UC25, cyber-sdd#289 F104, cyber-sdd#289 Q302 O534, cyber-sdd#289 F170, ../../../src/spec/migrate.spec.md#E1, cyber-sdd#289 Q344; sdd.serves: G18 -->
- R442 (induced) when `spec-controller` or `code-controller` creates, removes, moves, or renames a spec file or a design spec's folder, it does so only through the commands (R377, R381, R415), as R345 requires of a change to a statement or a reference.
  <!-- ail id: R442; sdd.from: UC26, UC27, UC30, G18, R345, cyber-sdd#289 F186; sdd.serves: G18 -->
- R364 (induced) when a file a command is about to write, a spec file, the registry, or any other file the change rewrites, was changed by another writer after the command read it, the command writes no file and names the file that changed.
  <!-- ail id: R364; sdd.from: UC18.5, UC20.7, UC21.10, UC22.9, UC25.5, UC26.4, UC27.3, UC29.3, UC30.5, UC32.6, cyber-sdd#289 F124, cyber-sdd#289 F220, UC33.6; sdd.serves: G18 -->
- R365 (induced) when an agent creates a statement through the command in a functional spec (`*.spec.md`), the statement gets the next number of its prefix, as `E`, one past the highest that prefix ever had in that file, and its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it (`../../../src/spec/ids.spec.md#E7`) are all written by that one command run or none of them is.
  <!-- ail id: R365; sdd.from: UC18, cyber-sdd#289 F129, cyber-sdd#289 F161; sdd.serves: G18, G17 -->
- R384 (approved) when a command's write would create an invalid reference, or leave one among the references it touches (those it adds, rewrites, or drops, and those that cite a statement it removes, renumbers, or moves), the command refuses it; an invalid reference already present elsewhere in the spec set does not block the write, and the check goes on reporting it.
  <!-- ail id: R384; sdd.from: UC18, UC20, UC21, UC22, UC25, UC26, cyber-sdd#289 Q281 O488, cyber-sdd#289 F138; sdd.serves: G18, G19 -->
- R391 (induced) when a command changes a statement or a reference, or creates, removes, or moves a spec file or folder, the registry holds the result afterwards for each statement whose references are all valid, with each ID the change removed or renumbered away among its retired IDs; a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new (R395), so the registry never holds an invalid reference; and the registry is written in the same all-or-nothing change as the files (R320).
  <!-- ail id: R391; sdd.from: UC18, UC20, UC21, UC22, UC25, UC26, UC27, UC30, UC32, cyber-sdd#289 F220, cyber-sdd#289 Q290, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q298 O527, cyber-sdd#289 Q303 O539, UC33; sdd.serves: G23, G18 -->
- R412 (approved) when a command would add a reference to a statement marked to be removed (R406, R405), on a statement it creates, by an update that adds a reference, or by naming it as a removal's successor, the command refuses, names the cited statement and its mark, and changes no file; a reference that already cites the statement does not block a command, and the check reports it as R410 says.
  <!-- ail id: R412; sdd.from: UC18.9, UC20.9, UC21.15, cyber-sdd#289 Q311 O555; sdd.serves: G18, G20 -->
- R506 (induced) when an agent creates a statement in a spec file marked to be removed (R494), or moves a statement to a destination spec marked to be removed, the command refuses, names the file and its mark, and changes no file.
  <!-- ail id: R506; sdd.from: UC18.10, UC25.15, R496, cyber-sdd#289 F268; sdd.serves: G18, G20 -->

### UC19

- R307 (induced) when the Council or an agent reads a statement, it is shown with its text and state, each item it cites with what that item resolves to, and every citer of it the graph covers with the citer's kind, file, and line: each statement, use case field bullet, and outcome sentence that cites it (R402), and each test name, `verdicts.md` row, and realization key.
  <!-- ail id: R307; sdd.from: UC19, cyber-sdd#289 F166, cyber-sdd#289 F159; sdd.serves: G17, G22 -->
- R308 (induced) when the ID read names no statement, or a bare ID names more than one, the command says so, names the candidates when there are some, and changes no file.
  <!-- ail id: R308; sdd.from: UC19.1; sdd.serves: G17, G21 -->
- R309 (induced) when nothing cites the statement read, it is shown with no citers, and that is not reported as an error.
  <!-- ail id: R309; sdd.from: UC19.2; sdd.serves: G17 -->
- R366 (induced) when a statement the Council or an agent reads cites an item that does not resolve, the item is shown as unresolved with its cause, such as a path to no file or an ID that names no statement, and the read does not fail.
  <!-- ail id: R366; sdd.from: UC19.3, cyber-sdd#289 F126; sdd.serves: G17, G22 -->

### UC20

- R310 (induced) when an agent updates a statement's text or state through the command, the statement's annotation and record entry agree with the change, and every reference it carries that resolved before still resolves, to the statement it resolved to before.
  <!-- ail id: R310; sdd.from: UC20, cyber-sdd#289 Q281 O488; sdd.serves: G18, G19 -->
- R311 (induced) when an agent adds a reference to a statement, the reference is added if it resolves, read as written on its own (a bare ID local, R437), does not name the statement itself in any form (R374), and neither R348 nor R492 stops it; it is written in the form R472 gives, naming the item the agent named, and goes into the list as R482 says, so where it sits changes neither what it names nor what any other item names (R481); and the statement's annotation and record entry agree with the change; otherwise the command refuses it as R384 says, names it, and changes no file.
  <!-- ail id: R311; sdd.from: UC20.1, cyber-sdd#289 F168, cyber-sdd#289 F227, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, UC20, cyber-sdd#289 Q372 O682, cyber-sdd#289 F236, cyber-sdd#289 F250; sdd.serves: G18, G19, G21 -->
- R312 (induced) when an agent removes a reference the statement does not carry, no item of its list, a member of a braced group among them (R491), naming the same statement or the same range as written, and no range of the list covering what it names (R486), the reference given read on its own as R311 reads one to add, the command says so and changes nothing.
  <!-- ail id: R312; sdd.from: UC20.2, cyber-sdd#289 F231, cyber-sdd#289 F250, cyber-sdd#289 F251; sdd.serves: G18 -->
- R471 (induced) when an agent removes a reference a statement carries through the command, an item of its list naming the same statement, in whatever form the agent names it (R374), or the same range as written, and R486 does not refuse it, the item the list holds is removed, from its braced group when a group holds it (R481, R482), and the statement no longer carries it; its annotation and record entry agree with the change; and every other item of that reference list resolves as R470 says.
  <!-- ail id: R471; sdd.from: UC20, cyber-sdd#289 F226, cyber-sdd#289 F231, cyber-sdd#289 Q372 O682, cyber-sdd#289 F250; sdd.serves: G18, G21 -->
- R486 (induced) when an agent removes from a reference list an ID or a range that a range of the list covers in whole or in part and that is not that range as written, as R3 or `R2..R3` from a list that holds `R1..R5`, even when the list also holds the ID on its own, the command refuses, names the range, and changes no file; the caller then rewrites the range through update.
  <!-- ail id: R486; sdd.from: UC20.12, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464, cyber-sdd#289 F250; sdd.serves: G18, G19 -->
- R313 (induced) when an update would break the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R313; sdd.from: UC20.3; sdd.serves: G18 -->
- R314 (induced) when an update keeps a statement's ID, every statement that cites it is unchanged and still resolves.
  <!-- ail id: R314; sdd.from: UC20.4; sdd.serves: G18, G17 -->
- R348 (induced) when an agent adds a reference the statement already carries, an item of its list, a member of a braced group among them (R491), naming the same statement in whatever form each is written (R374), or the same range as written, the command says so and changes nothing.
  <!-- ail id: R348; sdd.from: UC20.6, cyber-sdd#289 F108, cyber-sdd#289 Q350 O637, cyber-sdd#289 F250, cyber-sdd#289 F251; sdd.serves: G18 -->
- R492 (induced) when an agent adds a reference that covers a statement in common with an item of the list without naming the same statement or the same range as written (R348), a range that overlaps a range of the list, lies inside it, or holds it, a range that covers an ID the list holds, or an ID that a range of the list covers, the command refuses, names that item, and changes no file: adding `R4..R8` or R3 to a list that holds `R1..R5` names `R1..R5`, and adding `R1..R5` to one that holds R3 names R3.
  <!-- ail id: R492; sdd.from: UC20.13, cyber-sdd#289 F250; sdd.serves: G18, G19 -->
- R493 (approved) when an agent names to the read, update, remove, renumber, or move command a statement, a removal's successor, or a move's destination, a path it gives is a shell path, relative to the working directory: a statement is named as `<path>#<ID>`, the path naming its spec file, or as a bare ID, and a destination spec by its path; the shell expands `~/`, so the command accepts the absolute path the shell hands it, although no file stores one (R500); a bare key means nothing on the command line, where no citing file declares it, so a `<key>#<ID>` item is refused; and a bare ID that names more than one statement of the project is refused, the candidates are named, and no file is changed, as R308 does for a read.
  <!-- ail id: R493; sdd.from: UC20.14, UC21.16, UC22.10, UC25.14, cyber-sdd#289 F256, R308, Council 2026-12-19, cyber-sdd#289 Q398 O737, cyber-sdd#289 F265; sdd.serves: G18, G21 -->
- R402 (induced) a line that carries references but no ID, a use case's field bullet or a spec's outcome sentence, is addressed by the use case's ID and the field's label, or by the spec file for its outcome sentence; the commands update it and rewrite its references as they do a statement's, the read lists it among a statement's citers by that address (R307), and its record paragraph goes to the use case's record entry, or for an outcome sentence to the record entry of its section.
  <!-- ail id: R402; sdd.from: UC19, UC20, UC21, UC22, UC25, cyber-sdd#289 F159; sdd.serves: G18, G17 -->

- R343 (approved) when the caller directs a change to a statement, as in `delete id X`, the command carries it out as told when the graph stays valid, whatever the statement's state, and judges neither the state nor who may change it.
  <!-- ail id: R343; sdd.from: UC20, cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19; sdd.serves: G18 -->

### UC21

- R315 (induced) when an agent removes a statement and names its successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor instead, as parent#R282 says.
  <!-- ail id: R315; sdd.from: UC21, cyber-sdd#289 F137; sdd.serves: G20, parent#R282 -->
- R316 (induced) when an agent removes a statement and names no successor, and nothing cites it (R409), whether it is marked to be removed or not, the command removes it as R317 says and retires its ID, and no item citing it remains; the command drops no citing item itself (R406).
  <!-- ail id: R316; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 Q307 O547; sdd.serves: G20, parent#R282 -->
- R317 (induced) when a statement is removed, its line, its annotation, its record entry, and for an `E` ID of a functional spec the decision-graph edge label that defines it (`../../../src/spec/ids.spec.md#E7`) are gone, and each citing statement's record entry gets the paragraph parent#R282 requires.
  <!-- ail id: R317; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 F161; sdd.serves: G20, G18, parent#R282 -->
- R318 (induced) after a removal, the check of the graph reports no reference to the removed ID, in any design or functional spec, realization key, verdict row, or test name; a range that spans the ID without ending on it does not cite it (R351).
  <!-- ail id: R318; sdd.from: UC21.2; sdd.serves: G20, G19, G22 -->
- R319 (induced) when the successor named does not resolve, is the removed statement, or is itself removed, the command refuses and changes no file.
  <!-- ail id: R319; sdd.from: UC21.1; sdd.serves: G20, G18 -->
- R320 (induced) when a command that writes more than one file, the registry among them (a creation, an update, a removal, a renumbering, a move, the creation, removal, or move of a spec file or folder, a change to a spec file's `implements:` or `imports:` record, or a format of reference lists), cannot be completed for any file it touches, or would create or leave an invalid reference among the references it touches (R384), the failure is found before any file is written, every file stays as it was, the registry holding at most the files' state recorded before the change (R394), and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R320; sdd.from: UC18.8, UC20.8, UC21.4, UC22.3, UC25.3, UC26.5, UC27.4, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109, cyber-sdd#289 F105, cyber-sdd#289 Q281 O488, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, cyber-sdd#289 Q296 O521, cyber-sdd#289 F165, UC30.6, UC32.7, cyber-sdd#289 F220, UC33.7, cyber-sdd#289 Q388 O715, cyber-sdd#289 F255; sdd.serves: G18, G20 -->
- R321 (approved) when the ID a removal or a renumbering names is an end of a cited range, the command refuses, names the range, and changes no file; the caller then directs the rewrite through update.
  <!-- ail id: R321; sdd.from: UC21.3, UC22.2, cyber-sdd#289 Q270 O464, cyber-sdd#289 Q285 O496; sdd.serves: G20 -->
- R322 (induced) when a command names an item that does not exist, a statement to update, remove, renumber, or move, a spec file or section to create a statement in, a destination spec to move a statement to, a spec file to remove, a spec file or folder to move, a spec file, or a key of the file's `implements:` or `imports:` record, to change (R465, R497), or a spec file or folder to format (R474), the command says which item does not exist and changes no file; a destination spec that does not exist can be created first through the command (R377).
  <!-- ail id: R322; sdd.from: UC18.4, UC20.5, UC21.5, UC22.4, UC25.1, UC27.1, cyber-sdd#289 F108, cyber-sdd#289 F105, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, UC30.1, UC32.3, cyber-sdd#289 F220, UC33.2, cyber-sdd#289 Q388 O715, cyber-sdd#289 F255; sdd.serves: G18 -->
- R349 (induced) when the statement an agent asks to remove, renumber, or move holds others, a use case with its extensions or a heading over criteria, the command refuses, names what it holds, and changes no file.
  <!-- ail id: R349; sdd.from: UC21.6, UC22.7, UC25.4, cyber-sdd#289 F108, cyber-sdd#289 F120, cyber-sdd#289 F105, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150; sdd.serves: G18, G20 -->
- R351 (approved) when a removed or renumbered ID lies inside a cited range without being an end, the range is left as it is, and the check reports it valid and not a citation of that removed or renumbered ID; the range still covers each ID inside it, so the same ID written anywhere else in the list, or a range that overlaps it, is a duplicate (R374).
  <!-- ail id: R351; sdd.from: UC21.8, UC22.8, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q285 O496, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q371 O674; sdd.serves: G20, G19 -->
- R367 (induced) when an agent removes a statement and names its successor, and a list that cited the removed ID already holds the successor, the same item as R374 says, the list holds the successor once after the rewrite, in the form it already held, as `G20, parent#R282` becomes `parent#R282` when G20 is removed with parent#R282 as its successor, and `G20, ../spec.md#R282` in a child of the root becomes `../spec.md#R282`; when the two are members of one braced group (R481), the group keeps the successor once, as `session#{R42, R43}` in another spec becomes `session#R43` when session's R42 is removed with session's R43 as its successor; and the citing statement's record paragraph names the item dropped.
  <!-- ail id: R367; sdd.from: UC21.9, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F230, cyber-sdd#289 Q352 O641, Council 2026-12-19, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q396 O744; sdd.serves: G20, G18 -->
- R369 (approved) when an agent removes a statement, its own `verdicts.md` row and realization key (its criterion heading and its Untraced line) are removed, whether a successor is named or not, and the successor keeps its own; when a successor is named, each test name that cites the removed ID cites the successor instead, naming it once when it already names the successor, and the successor's record entry gets a paragraph naming each row, key, and test-name item dropped; all in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R369; sdd.from: UC21, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q352 O641; sdd.serves: G18, G20, G22 -->
- R406 (approved) when an agent removes a statement and names no successor while something still cites it, the command does not remove it: it marks the statement to be removed with an annotation marker, leaves its state as it was, names every citer with its kind, file, and line, and changes no citer; it never completes the removal on its own, and a removal that R321 refuses is refused as R321 says.
  <!-- ail id: R406; sdd.from: UC21.12, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q271 O466; sdd.serves: G20, G18 -->
- R407 (approved) when an agent removes, naming no successor, a statement marked to be removed while a citer of it remains, the command refuses, names each remaining citer, and changes no file.
  <!-- ail id: R407; sdd.from: UC21.13, cyber-sdd#289 Q307 O547; sdd.serves: G18, G20 -->
- R408 (approved) when an agent directs the command to keep a statement marked to be removed, the command removes the mark, and the statement keeps its ID, its state, and its citers.
  <!-- ail id: R408; sdd.from: UC21.14, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q310 O553; sdd.serves: G18 -->
- R409 (approved) a statement's own `verdicts.md` row and realization key do not count as its citers for R406, R407, and R316: they never hold back its removal, and when it is removed with no successor they are removed with it (R369).
  <!-- ail id: R409; sdd.from: UC21, UC21.12, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q309 O551; sdd.serves: G18, G22 -->

### UC22

- R323 (induced) when an agent renumbers a statement, it carries the new ID in its line, annotation, and record entry, and for an `E` ID of a functional spec in the decision-graph edge label that defines it (`../../../src/spec/ids.spec.md#E7`); each `sdd.from` and `sdd.serves` item that cited the old ID, in every design and functional spec, cites the new ID, except a range that holds the old ID without it being an end (R351); each realization key, `verdicts.md` row, test name, and item of a realization edge's annotation that cited it cites the new ID as R370 says; and each citing statement's record entry gets the paragraph parent#R282 requires for a statement replaced by another.
  <!-- ail id: R323; sdd.from: UC22, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 F142, cyber-sdd#289 F161, cyber-sdd#289 F253; sdd.serves: G20, G18, parent#R282 -->
- R324 (induced) when the new ID of a renumbering is in use in the statement's spec file, or was used there before and removed, the command refuses and changes no file.
  <!-- ail id: R324; sdd.from: UC22.1, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207; sdd.serves: G18, G20 -->
- R326 (induced) after a renumbering, the check of the graph reports no reference to the old ID, in any design or functional spec, realization key, verdict row, or test name; a range that holds the old ID without ending on it does not cite it, and the check reports it valid (R351).
  <!-- ail id: R326; sdd.from: UC22, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q278 O484; sdd.serves: G19, G20 -->
- R353 (induced) when the new ID of a renumbering has another prefix than the old one, or names a place in another spec, the command refuses and changes no file.
  <!-- ail id: R353; sdd.from: UC22.5, cyber-sdd#289 F108; sdd.serves: G18, G20 -->
- R354 (induced) when the new ID of a renumbering is the old ID, the command says so and changes nothing.
  <!-- ail id: R354; sdd.from: UC22.6, cyber-sdd#289 F108; sdd.serves: G18 -->
- R370 (induced) when an agent renumbers a statement, each test name, `verdicts.md` row, realization key (a criterion heading and an Untraced line), and item in the annotation of an edge line of any realization (R484) that cites the old ID cites the new ID, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R370; sdd.from: UC22, cyber-sdd#289 Q278 O484, cyber-sdd#289 F253; sdd.serves: G18, G20, G22 -->

### UC23

- R327 (induced) when the graph holds no invalid reference, the check reports it valid, and its outcome tells the caller so.
  <!-- ail id: R327; sdd.from: UC23; sdd.serves: G19 -->
- R328 (induced) when the graph holds any invalid reference, the check reports each one with its file and line, and its outcome tells the caller it is not valid.
  <!-- ail id: R328; sdd.from: UC23; sdd.serves: G19 -->
- R329 (induced) the check reports a reference that is a path to no file, or an item of no recognized kind, with its file and line.
  <!-- ail id: R329; sdd.from: UC23.1; sdd.serves: G19 -->
- R330 (induced) the check reports a statement that cites itself, with its file and line.
  <!-- ail id: R330; sdd.from: UC23.2; sdd.serves: G19 -->
- R331 (approved) the check reports a citation of an ID that names no statement, whether it was removed or never present, with its file and line.
  <!-- ail id: R331; sdd.from: UC23.3, cyber-sdd#289 Q268 O460; sdd.serves: G19 -->
- R332 (induced) the check covers the design specs and the functional specs (`*.spec.md`) alike.
  <!-- ail id: R332; sdd.from: UC23; sdd.serves: G19, G22 -->
- R333 (induced) the check covers every `sdd.from` and `sdd.serves` item and every realization key, `verdicts.md` row, and test name that cites a statement's ID, and says which reference kinds it covered.
  <!-- ail id: R333; sdd.from: UC23.6, cyber-sdd#289 Q278 O484, cyber-sdd#289 F187; sdd.serves: G22 -->
- R334 (induced) the check judges the spec files as they are when it runs: after a file is edited by hand, its result reflects the edit, whatever the registry holds.
  <!-- ail id: R334; sdd.from: UC23, cyber-sdd#289 Q290; sdd.serves: G23 -->
- R335 (approved) when a spec file was edited by hand without the command, and the edit left an invalid reference, the check reports it as it reports any other, and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: R335; sdd.from: UC23.4, cyber-sdd#289 Q267 O458; sdd.serves: G18, G19 -->
- R355 (induced) when the part of the spec set the caller names names no spec file or folder, the check says so and does not report the set valid.
  <!-- ail id: R355; sdd.from: UC23.7, cyber-sdd#289 F108; sdd.serves: G19 -->
- R356 (induced) when the check runs on a part of the spec set, a reference in the part that cites a statement outside it is resolved against the whole spec set, as when no part is named.
  <!-- ail id: R356; sdd.from: UC23.8, cyber-sdd#289 F108; sdd.serves: G19 -->
- R362 (approved) the repository's verify script runs the check, so a hand edit that leaves an invalid reference fails verify.
  <!-- ail id: R362; sdd.from: UC23.4, ../../../../../.research/spec-integrity/conclusion.md, ../../../../../.research/spec-integrity/evidence.md#E07, cyber-sdd#289 Q279; sdd.serves: G19, G18 -->
- R363 (approved) each invalid reference the check reports names its file and line and, when the registry knows it, what the reference resolved to before; the check proposes no repair (N16).
  <!-- ail id: R363; sdd.from: UC23, cyber-sdd#289 Q292 O512, cyber-sdd#289 Q280, cyber-sdd#289 F144, cyber-sdd#289 F167, cyber-sdd#289 F187; sdd.serves: G19 -->
- R373 (induced) when a spec file's statement form or annotation is broken so the check cannot read the file as statements, the check reports the file and the line and does not report the set valid.
  <!-- ail id: R373; sdd.from: UC23.9, cyber-sdd#289 F125; sdd.serves: G19 -->
- R374 (approved) when one reference list holds the same item twice, the check reports it as a duplicate with its file and line, a failure told apart from an invalid reference, and its outcome is not valid: two items that resolve to the same statement whatever form each is written in, as `parent#R282, ../spec.md#R282` in a child of the root whose key `parent` names `../spec.md`; two items that cover a statement in common, wherever each sits in the list, as an ID a range covers, R3 in `R1..R5, R3` or in `R3, G18, R1..R5`, two ranges that overlap, as `R1..R5, R4..R8`, or a range inside another, as `R1..R5, R2..R4`; or any other item written alike, as `./hash.ts, ./hash.ts`. An ID or a range next to a range's end, as R6 in `R1..R5, R6`, covers no statement in common with it and is not reported.
  <!-- ail id: R374; sdd.from: UC23.10, cyber-sdd#289 F123, cyber-sdd#289 Q286 O498, cyber-sdd#289 Q350 O637, cyber-sdd#289 F229, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, Council 2026-12-19, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q366 O664, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q404 O757; sdd.serves: G19 -->
- R375 (induced) when a realization key, a row of a verdict record (a design spec's `verdicts.md` or a functional spec's `<name>.verdicts.md`, resolved as R450 says), or a test name cites an ID that names no statement, the check reports it with its file and line.
  <!-- ail id: R375; sdd.from: UC23.11, cyber-sdd#289 Q278 O484, cyber-sdd#289 F217; sdd.serves: G19, G22 -->
- R480 (induced) the `Inputs` cell of a verdict record row, as `packages/cyber-sdd/.agents/spec/README.md#R284@20bfa1496ff6`, lists the row's hash inputs (`../../../src/verdicts/hash.spec.md`), not references: the graph holds none of its entries, the check does not resolve them, and no command rewrites them; when a statement an entry names is removed, renumbered, or moved, the row goes stale (parent#R196), and the check does not report it invalid.
  <!-- ail id: R480; sdd.from: UC23, UC24.16, cyber-sdd#289 F243, ../../../src/verdicts/hash.spec.md; sdd.serves: G22, G19 -->
- R387 (induced) the test names the check scans are those of the test files each functional spec of the project lists as its tests, and an ID in a test name resolves against the functional spec that lists the file, as an item written in that spec resolves: a bare ID to that spec's own item (R437, R339), and `<key>#<ID>` to the item of the file its `implements:` or `imports:` declares under that key (R445); a test file that no functional spec lists is not scanned, and the check's list of covered kinds says so (R333).
  <!-- ail id: R387; sdd.from: UC23.11, cyber-sdd#289 F143, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q388 O715; sdd.serves: G22, G19 -->
- R388 (approved) when the files and the registry disagree, as after a hand edit, the check reports each difference with its file and line and the value the registry held, and proposes no fix: the agent decides it (N16).
  <!-- ail id: R388; sdd.from: UC23.12, cyber-sdd#289 Q293 O514; sdd.serves: G23, G19 -->
- R392 (induced) when the project has no registry yet, the check judges the files as they are, says that no registry exists, and reports no difference.
  <!-- ail id: R392; sdd.from: UC23.13, cyber-sdd#289 Q290; sdd.serves: G23, G19 -->
- R398 (approved) when the files and the registry differ and every reference the check covers is valid, the check's outcome is valid, it lists each difference, and the repository's verify script passes.
  <!-- ail id: R398; sdd.from: UC23.12, cyber-sdd#289 Q299 O528, cyber-sdd#289 F158; sdd.serves: G23, G19 -->
- R399 (approved) when an ID labels two items of one spec file (R385, R303, R444), the check reports each item with its file and line, and its outcome is not valid; the same ID in two spec files of the project is not reported; a line that lists IDs moved elsewhere, as V9 treats one, labels no item.
  <!-- ail id: R399; sdd.from: UC23.14, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q334 O604, cyber-sdd#289 F206; sdd.serves: G19, G21 -->
- R400 (approved) when the registry cannot be read, as when it is corrupt, the check names the registry, still reports each invalid reference the files hold, and its outcome is not valid.
  <!-- ail id: R400; sdd.from: UC23.15, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540; sdd.serves: G23, G19 -->
- R410 (approved) when a statement is marked to be removed, in its spec file (R406) or in the registry (R405), the check reports it as a warning with each citer that remains, with the citer's kind, file, and line, or as ready for the second removal when none remains; the warning by itself does not make the check's outcome not valid, and the repository's verify script passes on it.
  <!-- ail id: R410; sdd.from: UC23.16, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q308 O549; sdd.serves: G19, G23 -->
- R411 (approved) while a design spec holds a statement marked to be removed, in its file (R406) or in the registry (R405), its readiness (parent#K14) is not recorded: the readiness check reports the spec not ready and names each such statement.
  <!-- ail id: R411; sdd.from: UC23.16, cyber-sdd#289 Q308 O549, parent#K14; sdd.serves: G19 -->
- R507 (induced) the check reports an `implements:` or `imports:` entry, written by hand, whose path names no spec file of the project, with its file and line, and its outcome is not valid, as a command refuses to add one (R469).
  <!-- ail id: R507; sdd.from: UC23.18, R469, cyber-sdd#289 Q391, cyber-sdd#289 F269; sdd.serves: G19, G21 -->
- R508 (induced) the check reports each `sdd.decided-by` item that is not valid as R501 says, by its shape or by a source key the file's `sources:` does not declare, with its file and line, and its outcome is not valid.
  <!-- ail id: R508; sdd.from: UC24.24, R501, Council 2026-12-19, cyber-sdd#289 Q404 O757; sdd.serves: G19, G21 -->

### UC24

- R339 (approved) a bare ID in a spec file that is also an ID of a file its `implements:` or `imports:` declares resolves to the citing file's item and is not refused as ambiguous; a bare ID never resolves to an item of a file either record declares, which is named `<key>#<ID>` (R445).
  <!-- ail id: R339; sdd.from: UC24.3, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q388 O715; sdd.serves: G21 -->
- R341 (induced) the commands, the check, and the spec's validation (V2 and parent#R295) resolve a reference the same way: an item one of them accepts is one each of the others accepts, and one it refuses is one each of the others refuses.
  <!-- ail id: R341; sdd.from: UC24, cyber-sdd#289 F141, cyber-sdd#289 Q291; sdd.serves: G21, G18, G19 -->
- R385 (approved) the project, the folder that holds the `.agents/spec/` folder (a package in this repository), is the scope the registry covers and the scope of ID uniqueness, and no reference names it: a statement ID is unique within its spec file, design or functional, and not across the project's tree of design specs, so two spec files may each hold the same ID and each file numbers its own (R303, R365, R444); a reference reaches another file only through a key or a path read as R435, R445, R499, and R500 say, with no path rooted at the project or at its tree of design specs (R500); a decision label is checked by its shape only, in `sdd.decided-by` (R501); and the commands and the check keep current only the references the project's files hold (N20). The check of a duplicate ID is R399's.
  <!-- ail id: R385; sdd.from: UC24, cyber-sdd#289 Q289 O504, Council 2026-12-19, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q334 O604, cyber-sdd#289 F206, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q404 O757; sdd.serves: G21, G19 -->
- R413 (approved) a project's design specs form one tree: the root design spec in `.agents/spec/` and every design spec nested below it, at any depth, each in a folder inside the folder of the design spec it is a child of; a design spec at any depth may have children of its own; and the commands, the check, and the spec's validation apply to a design spec at any depth what they apply to a child of the root, and to a design spec that has children what they apply to a parent.
  <!-- ail id: R413; sdd.from: UC23, UC24, UC26, cyber-sdd#289 Q313 O562; sdd.serves: G18, G19, G21 -->
- R435 (approved) a reference item written relative to the citing file, beginning `./` or `../`, as `./child/spec.md#R5` or `../spec.md#R195`, resolves from the citing file's folder, as an import statement's relative path does: a path to a spec file followed by `#` and a statement ID to that ID in the spec file the path names, a path to a file of a research dossier followed by `#` and the ID of an item of that file to that item, as `../../../../../.research/spec-integrity/evidence.md#E07` to the evidence item E07, and a path alone to the file it names; when the path names no file, or the ID names no statement or item of that file, the item does not resolve.
  <!-- ail id: R435; sdd.from: UC24.10, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q343 O622, Council 2026-12-19; sdd.serves: G21, G19 -->
- R437 (approved) a bare statement ID, or a bare range, outside any braced group (R481) resolves only to an item of the citing spec file, wherever it sits in the list, and never to one of a file the citing file's `implements:` or `imports:` declares (R339); an item of another spec is named by a key the citing file's `implements:` or `imports:` declares (R445), or read through a path (R435, R499, R500), each over one ID or a braced group (R481), and a command writes it in the form R472 gives; a bare ID that names no item of the citing file does not resolve.
  <!-- ail id: R437; sdd.from: UC24.11, cyber-sdd#289 Q319, cyber-sdd#289 Q331, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753; sdd.serves: G21 -->
- R445 (approved) a reference item written `<key>#<ID>` in a spec file, design or functional, or in a realization (R484), where the part before the `#` holds no `/`, `.`, or `~` and the part after it is a statement ID, resolves to that ID in the file the key's path names, the key being one the file's `implements:` or `imports:` declares (R446) and never a folder; an `implements:` entry is also an import, and its key is cited as an `imports:` key is: in a functional spec whose `implements:` declares `root: ../../.agents/spec/spec.md` and whose `imports:` declares `ctl: ../../skills/spec-controller/spec-controller.spec.md`, `E5` names its own E5, `ctl#E60` names E60 of `spec-controller.spec.md`, and `root#R199` names R199 of the root design spec, which is cited through a key as any file is; an ID that file does not hold does not resolve, and neither does an item whose key neither record of the citing file declares, `parent` among them (R448); a reference read through a path (R435, R499, R500) resolves there as elsewhere; and a command that moves or renames the named file rewrites only its path in the record, leaving each `<key>#<ID>` reference as it is (R440).
  <!-- ail id: R445; sdd.from: UC24.12, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q361, Council 2026-12-19, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q402 O747; sdd.serves: G21 -->
- R446 (approved) a spec file, design or functional, may carry three keyed records at the top of its file: `implements:`, from each key to the path of a file the spec implements, `imports:`, from each key to the path of a file the spec names only to cite its items, and `sources:`, from each key to a repository's URL (R501); every entry has its key, a key follows the rule of an Agent Skills name, one to 64 characters, each a lowercase letter, a digit, or `-`, neither beginning nor ending with `-` and holding no `--`, and a key is unique across `implements:` and `imports:` of one file: the check reports a record written as a list, an entry with no key, a key that breaks the rule, or a key declared twice in one file, in one record or across both, with its file and line, and its outcome is not valid; and the commands write each record only as such a record (R377, R440, R465).
  <!-- ail id: R446; sdd.from: UC24.13, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q356 O650, cyber-sdd#289 F244, Council 2026-12-19, cyber-sdd#289 Q388 O715, cyber-sdd#289 Q406 O755, cyber-sdd#289 Q404 O757, https://agentskills.io/specification; sdd.serves: G21, G19 -->
- R448 (approved) a key `parent` that a spec file's `implements:` or `imports:` declares is an ordinary key (R445), refused unless its path names the project's root design spec: the check reports it with its file and line and its outcome is not valid, and a command asked to write it refuses, names the key, and changes no file.
  <!-- ail id: R448; sdd.from: UC24.15, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q339 O613, UC26.11, UC32.1, cyber-sdd#289 F220, cyber-sdd#289 Q361, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G21 -->
- R450 (induced) a bare ID in a row of a verdict record resolves against the spec file the record is recorded beside, as a bare ID written in that file resolves (R437): in a design spec's `verdicts.md`, as the root's, to an item of the `spec.md` in the same folder, and in a functional spec's `<name>.verdicts.md` to an item of `<name>.spec.md`; an ID that file does not hold does not resolve, and the check reports it as R375 says. The row's `Inputs` cell holds no reference (R480).
  <!-- ail id: R450; sdd.from: UC24.16, cyber-sdd#289 F217, Council 2026-12-19; sdd.serves: G21, G22 -->
- R472 (approved) when a command adds or rewrites a reference item in a `sdd.from` or `sdd.serves` list, in a test name, or in a realization edge's annotation, it writes the item in one form, by what it names: an item of the citing file as a bare ID (R437), the citing file of a test name being the functional spec it resolves against (R387), of a verdict record row the spec file it is recorded beside (R450), and of a realization the design spec its `implements:` declares (R484); an item of another spec file, the root design spec's among them, as `<key>#<ID>` through the key the citing file's `implements:` or `imports:` declares for that file (R445), an `imports:` entry added as R473 says when neither record declares one, and never as a path; an item of a file that is not a spec, as a research dossier's evidence item, or a whole file, as a path relative to the citing file (R435); and the items of one file under one key as one braced group, as `ctl#{E60, E61}`, one such ID alone without braces and a range always in braces (R481, R482). A realization key or an Untraced line is written as R505 says. An item the command neither adds nor rewrites keeps the form it is written in, and the check reports no item for its form alone: an item in any form that resolves (R435, R445, R481, R499, R500) is valid, a path followed by `#` among them.
  <!-- ail id: R472; sdd.from: UC24.17, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q357, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 F235, cyber-sdd#289 F245, cyber-sdd#289 Q388 O715, cyber-sdd#289 F253, Council 2026-12-19, cyber-sdd#289 Q401 O745, cyber-sdd#289 Q403 O749, cyber-sdd#289 Q402 O747; sdd.serves: G21, G18 -->
- R473 (approved) when a command must write a `<key>#<ID>` item (R472) in a spec file, in a realization (R484), or in a test name that resolves against a functional spec, the citing file of a test name being that functional spec (R387), as an update that adds a reference (R311), a removal's successor (R315), or a move's rewrite of a citer (R451, R452, R456, R458, R483) does, and neither the citing file's `implements:` nor its `imports:` declares a key for the file the item names, the command adds an entry for that file to the citing file's `imports:`, never to its `implements:`, under a key no record of the file declares, that follows the key rule (R446) and that R448 accepts, writes the item through that key, and says which entry it added; a file the citing file already declares in either record is named through that key; the change is all-or-nothing as R320 says.
  <!-- ail id: R473; sdd.from: UC24.17, UC25.10, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715, Council 2026-12-19, cyber-sdd#289 Q401 O745, cyber-sdd#289 Q400 O741, cyber-sdd#289 F267; sdd.serves: G21, G18 -->
- R481 (approved) a reference item written as a qualifier followed by a braced group, `<qualifier>#{<member>, <member>}`, as `session#{R42, R43}`, `parent#{R195, R286}`, or `ctl#{E60, E61}`, where the qualifier is a key (R445) or a path (R435, R499, R500) and each member is a statement ID or a range of them, as `session#{R1..R5, R9}`, resolves member by member, each member to what it would name written alone after that qualifier; a qualifier covers the one ID after it, or the braced group after it, and nothing else in the list; a bare ID outside a group is local wherever it sits (R437); a range of another file is written in a group, as `session#{R1..R5}`, and an item with a qualifier before a range outside braces, as `session#R1..R5`, or on a range's end, as `parent#K1..parent#K11`, is no form a reference takes and does not resolve; and an empty group, or one with a member that is not a statement ID or a range, does not resolve.
  <!-- ail id: R481; sdd.from: UC24.18, cyber-sdd#289 Q372 O682, cyber-sdd#289 F237, cyber-sdd#289 F241, cyber-sdd#289 Q387, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q404 O757; sdd.serves: G21 -->
- R482 (induced) when a command writes an item into a reference list (R472), as an update that adds one (R311), a removal's successor (R315), or a move's rewrite (R451, R452, R454, R456, R458), the item a command rewrites keeps its place while it still names an item of the file its group's qualifier names; an item it adds, or one that no longer names an item of that file, goes into the first braced group in list order that names its file under the key R472 gives, at the group's end, a single item under that key becoming a group of two, as `session#R42` becomes `session#{R42, R43}`, and otherwise at the end of the list; an item that leaves a group leaves the group's other members as they are, a group left with one member written without braces unless that member is a range (R481), and one left with none dropped; and where an item sits never changes what it or any other item names (R481).
  <!-- ail id: R482; sdd.from: UC24.17, UC20, UC25.12, cyber-sdd#289 Q372 O682, cyber-sdd#289 F236, cyber-sdd#289 F261, cyber-sdd#289 F251, cyber-sdd#289 Q401 O745; sdd.serves: G21, G18 -->
- R484 (approved) a design spec's realization declares in its `implements:` the design spec beside it, as `spec: ./spec.md`, and a bare ID in the realization, in a criterion's heading, in an Untraced line, or in the annotation of an edge line, resolves against that design spec, as a bare ID written in that file resolves (R437); the realization carries its own `imports:`, and a `<key>#<ID>` item in an edge's annotation resolves through the realization's own `implements:` and `imports:` (R445); an ID the named file does not hold does not resolve, and the check reports it with its file and line.
  <!-- ail id: R484; sdd.from: UC24.25, cyber-sdd#289 F242, parent#R285, Council 2026-12-19, cyber-sdd#289 Q402 O747, cyber-sdd#289 Q400 O741, cyber-sdd#289 F267; sdd.serves: G21, G22 -->
- R490 (approved) a range, `<first>..<last>`, bare or a member of a braced group (R481), covers IDs of one spec file only, the citing file's for a bare range (R437) and the qualifier's file for a member, from its first ID to its last, at the level of its two ends and no other: `UC20..UC22` covers UC20, UC21, and UC22 and no extension such as UC21.1, `UC21.1..UC21.5` covers UC21.1 to UC21.5 and not UC21, and `R1..R5` covers R1 to R5; the duplicate check (R374) and the format command (R474, R475) judge what a range covers, and whether two items are next to each other, by that rule, so `R1..R5, R6` and `UC21.1..UC21.3, UC21.4` are next to each other and `UC20..UC22, UC23.1` are not; and a range whose two ends differ in prefix, as `R1..G5`, in level, as `UC20..UC21.3`, or at an extension level in their use case, as `UC21.1..UC22.3`, does not resolve: the check reports it, and the format command never forms one (R475).
  <!-- ail id: R490; sdd.from: UC24.21, cyber-sdd#289 Q385 O706, cyber-sdd#289 F252, cyber-sdd#289 F249, Council 2026-12-19, cyber-sdd#289 Q397 O734, cyber-sdd#289 F264; sdd.serves: G21, G19 -->
- R491 (induced) each member of a braced group (R481) counts as an item of its reference list for the duplicate check (R374), the format command (R474, R475, R476), and an update's adding or removing of a reference (R312, R348, R471, R486, R492): `session#{R42, R42}` fails the check as a duplicate, and formatting `session#{R1..R5}, session#R3` ends at `session#{R1..R5}`; a member the format command drops or merges inside a group leaves the group's other members as R482 says, a group left with one member written without braces unless that member is a range, and one left with none dropped.
  <!-- ail id: R491; sdd.from: UC24.18, UC23.10, UC33, UC20.2, cyber-sdd#289 F251, cyber-sdd#289 Q396 O744; sdd.serves: G19, G21 -->
- R499 (approved) a reference item whose part before the `#`, or the whole item when it holds no `#`, holds a `/` or a `.` and begins with none of `./`, `../`, and `~/`, as `references/x.md#R3`, `notes.md`, or `SKILL.md`, resolves, inside a skill, from the skill root, the nearest folder holding a `SKILL.md`, the citing file's own folder or one above it, as the Agent Skills specification has a skill's files name each other by paths from the skill root, and outside a skill, from the citing file's folder; it names what a relative path names (R435), the item after the `#` or the whole file, and a path that names no file does not resolve.
  <!-- ail id: R499; sdd.from: UC24.22, Council 2026-12-19, cyber-sdd#289 Q405 O753, https://agentskills.io/specification; sdd.serves: G21, G19 -->
- R500 (approved) a reference item beginning `~/`, as `~/notes/plan.md#R2`, resolves from the home folder of the user who runs the command or the check, as a relative path resolves from the citing file's folder (R435); an item beginning `/`, as `/#R282` or `/session#R42`, is an absolute path, which no file of the project stores and no command writes: it is no form a reference takes and does not resolve, so no reference names the project's tree of design specs or its root, and the root design spec is cited through a key as any file is (R445).
  <!-- ail id: R500; sdd.from: UC24.23, Council 2026-12-19, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q398 O737; sdd.serves: G21, G19 -->
- R501 (approved) a statement's `sdd.decided-by` list holds the decisions it rests on, each item a source optionally followed by one label, or a braced group of labels, as `cyber-sdd#289 F54`, `cyber-sdd#289 {Q97, O245}`, `Council 2026-12-09 {Q227, O353}`, `agentkit#737`, or `Council 2026-12-08`: a source is `<key>#<number>`, an issue or pull request of the repository whose URL the file's `sources:` declares for the key (R446), or `Council <YYYY-MM-DD>`; a label is `Q`, `O`, `J`, `P`, `F`, or `D` followed by a number, one label is written without braces, and every label follows a source; an item is valid by its shape and its source key alone, a label naming a decision or a finding and never a statement, and nothing is fetched.
  <!-- ail id: R501; sdd.from: UC24.24, Council 2026-12-19, cyber-sdd#289 Q404 O757, cyber-sdd#289 Q407, cyber-sdd#289 Q408 O760, cyber-sdd#289 Q409 O762, cyber-sdd#289 Q410 O765; sdd.serves: G21, G19 -->
- R502 (approved) `sdd.from` and `sdd.serves` hold only references that resolve: an item that is a decision source or label, as `Council 2026-12-19`, `cyber-sdd#289`, `cyber-sdd#289 Q280`, or a bare `Q280`, is no item those lists take, does not resolve there, and the check reports it with its file and line, as R329 does an item of no recognized kind; its place is `sdd.decided-by` (R501).
  <!-- ail id: R502; sdd.from: UC24.24, R329, Council 2026-12-19, cyber-sdd#289 Q404 O757; sdd.serves: G21, G19 -->
- R503 (induced) a key a spec file's `sources:` declares is unique across its `implements:` and `imports:` too: the check reports one that either of those records also declares as a key declared twice (R446), and a command that adds or re-keys an entry refuses such a key (R468).
  <!-- ail id: R503; sdd.from: UC24.26, R446, R501, cyber-sdd#289 Q399 O738, cyber-sdd#289 Q406 O755; sdd.serves: G21, G19 -->
- R504 (approved) a second entry of a spec file's `implements:` or `imports:` that names a file either record already declares, under any key, is refused: the check reports it with its file and line and its outcome is not valid, and a command asked to add it, in a functional spec it creates (R377) or in a change to a record (R465), refuses, names the entry that already declares the file, and changes no file.
  <!-- ail id: R504; sdd.from: UC24.13, UC32.9, Council 2026-12-19, cyber-sdd#289 Q399 O738, cyber-sdd#289 F266; sdd.serves: G21, G19, G18 -->
- R505 (induced) when a command writes a realization key or an Untraced line (R369, R370, R376, R483), it writes the criterion's bare ID, as the heading `## R5` and the line `- R5`, naming the item of the design spec the realization's `implements:` declares (R484).
  <!-- ail id: R505; sdd.from: UC24.27, R484, cyber-sdd#289 Q402 O747; sdd.serves: G21, G22 -->
- R498 (induced) when a command adds an `imports:` entry (R473), the key it gives the entry is derived from the name of the file the entry names, so a reader can tell which file it names: the folder name for a design spec's `spec.md` and otherwise the file name without its extensions, in lowercase, each run of other characters turned into one `-`, cut to the key rule (R446), and followed by `-2`, `-3`, and so on, the first that no record of the citing file declares, when a record already declares it.
  <!-- ail id: R498; sdd.from: UC24.17, R473, R446, cyber-sdd#289 Q401 O745; sdd.serves: G21, G18 -->

### UC25

- R357 (approved) when an agent moves a statement to another design spec of its project's tree (R413), the statement, its annotation, and its record entry are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R303), and its old ID is retired in the source.
  <!-- ail id: R357; sdd.from: UC25, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R451 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each bare `sdd.from` and `sdd.serves` item that cites it in the source spec file, since a bare ID is local (R437), is rewritten to name it by its new ID through the key the source spec file declares for the destination, `<key>#<new ID>` (R445, R472), an `imports:` entry added as R473 says when neither record declares one.
  <!-- ail id: R451; sdd.from: UC25, R357, cyber-sdd#289 F162, cyber-sdd#289 Q340 O615, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643, Council 2026-12-19, cyber-sdd#289 Q401 O745; sdd.serves: G18, G20 -->
- R452 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each `sdd.from` and `sdd.serves` item, in any spec file, that cited it qualified by the source spec is rewritten to name it by its new ID in the destination, in the form R472 gives: through the key the citing file declares for the destination, an `imports:` entry added as R473 says when neither record declares one, or by its bare new ID in the destination's own file.
  <!-- ail id: R452; sdd.from: UC25, R357, cyber-sdd#289 F142, cyber-sdd#289 Q340 O615, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643, Council 2026-12-19, cyber-sdd#289 Q401 O745; sdd.serves: G18, G20 -->
- R453 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each relative reference (R435) that cites it, in any spec file, is rewritten as R436 says, to name it by its new ID in the destination.
  <!-- ail id: R453; sdd.from: UC25, R357, cyber-sdd#289 Q331, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R456 (approved) when an agent moves a statement (R357, R458), each `<key>#<ID>` item that cites it (R445), in a spec file whose `implements:` or `imports:` declares that key for the source spec or in a test name that resolves against such a functional spec (R387), is rewritten `<key>#<new ID>` through the key the file's `implements:` or `imports:` declares for the destination, an `imports:` entry added as R473 says when neither declares one.
  <!-- ail id: R456; sdd.from: UC25.10, cyber-sdd#289 F219, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G18, G20, G21 -->
- R454 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each item the moved statement carries that would no longer resolve from the destination to what it resolved to before, as a bare ID that names an item of the source (R437), a relative reference (R435), or a path read from the citing file's folder (R499), is rewritten to name the same item in the form R472 gives from the destination.
  <!-- ail id: R454; sdd.from: UC25.7, R357, cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q331, cyber-sdd#289 Q340 O615, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753; sdd.serves: G18, G20 -->
- R455 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each citing statement whose item was rewritten gets a record paragraph naming the old item and the new one (parent#R282), and the moved statement's record entry gets a paragraph naming each item of its own that was rewritten, the old item and the new one.
  <!-- ail id: R455; sdd.from: UC25, UC25.7, R357, cyber-sdd#289 F122, cyber-sdd#289 F172, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R470 (induced) when a command adds, rewrites, or drops an item of a reference list, as a removal with a successor does (R315, R367), a move of a statement (R436, R451..R458), or an update that adds or removes a reference (R311, R471), every other item of that list resolves after the change to the statement it resolved to before, and the change rewrites no other item to keep it so: an item's place in the list, and the items beside it, never change what it names (R481); a braced group keeps the members the change does not touch, as R482 says.
  <!-- ail id: R470; sdd.from: UC25.12, UC21, R367, R453, cyber-sdd#289 F224, cyber-sdd#289 F225, cyber-sdd#289 F226, UC20, cyber-sdd#289 Q372 O682; sdd.serves: G18, G20, G21 -->
- R359 (approved) when the destination of a move of a design spec's statement is not a design spec of the source's project tree (R413), the command refuses and changes no file.
  <!-- ail id: R359; sdd.from: UC25.2, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 F221; sdd.serves: G18 -->
- R458 (induced) when an agent moves a statement of a functional spec to another functional spec of the project, its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R365), and its old ID is retired in the source; each reference to it, a `sdd.from` or `sdd.serves` item, an item of a realization edge's annotation, a row of the source's verdict record, or a test name, is rewritten to name it by its new ID in the form R472 gives: a bare item in the source, since a bare ID is local (R437), and a `<key>#<ID>` item (R456) as `<key>#<new ID>` through the key the citer's `implements:` or `imports:` declares for the destination, an `imports:` entry added as R473 says when neither declares one, and a relative reference as R436 says; its rows of the source's verdict record are in the destination's under its new ID and gone from the source's; each item it carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of the source or a `<key>#<ID>` item whose key the destination does not declare for the same file, is rewritten in the form R472 gives from the destination, an `imports:` entry added as R473 says when the destination's records declare none; the record paragraphs are written as R455 says; and the change is all-or-nothing as R320 says.
  <!-- ail id: R458; sdd.from: UC25.8, cyber-sdd#289 F221, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q388 O715, cyber-sdd#289 F267; sdd.serves: G18, G20 -->
- R459 (induced) when an agent moves a statement between a design spec and a functional spec, either way, or moves a functional spec's statement to a destination that is not a functional spec of the project, the command refuses, names the source and the destination, and changes no file.
  <!-- ail id: R459; sdd.from: UC25.9, cyber-sdd#289 F221; sdd.serves: G18 -->
- R376 (approved) when an agent moves a statement to another design spec of its project's tree (R413) through the command, the command moves each `verdicts.md` row and realization key for it into the destination spec's records under its new ID (R357), gone from the source's, and rewrites each test name that cited its old ID to cite its new ID in the destination, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R376; sdd.from: UC25, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 Q346 O629; sdd.serves: G18, G20, G22 -->
- R485 (induced) when the statement an agent moves (R357, R458) is an end of a cited range, or lies inside one without being an end, as R5 or R3 in `R1..R5`, the command refuses, names each such range, and changes no file; the caller then rewrites each such list through update.
  <!-- ail id: R485; sdd.from: UC25.13, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464; sdd.serves: G18, G20 -->
- R483 (induced) a realization key that a removal, a renumbering, or a move of a statement changes (R369, R370, R376) is the whole section of the realization for that criterion: its heading, each edge line `R<n>-E<m>` under it, and each such line's annotation (parent#R285); a removal drops the whole section, and a renumbering or a move rewrites the heading and each edge ID `R<old>-E<m>` under it to `R<new>-E<m>`, a move placing the section in the destination's realization and rewriting each item of its edges' annotations that would no longer resolve from the destination to what it resolved to before to name the same item in the form R472 gives, as R454 does for a statement's items, an `imports:` entry added to that realization as R473 says when it declares no key for the item's file; and each item in an edge's annotation of any realization that cites the moved statement names it by its new ID in the form R472 gives.
  <!-- ail id: R483; sdd.from: UC21, UC22, UC25, cyber-sdd#289 F242, parent#R285, cyber-sdd#289 F253, cyber-sdd#289 Q400 O741, cyber-sdd#289 F267; sdd.serves: G18, G20, G22 -->

### UC26

- R377 (induced) when an agent creates a spec file through the command, a design spec's `spec.md`, a child file of a spec, or a functional spec (`*.spec.md`), the file exists in its place with its title; a design spec with its outcome sentence and, for a child, its link to the parent's terms and its row in the parent's table of children; a functional spec whose `implements:` declares a key and a path for each file it implements (R446); and the change creates no invalid reference (R384).
  <!-- ail id: R377; sdd.from: UC26, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q281 O488, cyber-sdd#289 F138, cyber-sdd#289 Q282 O490, cyber-sdd#289 F145, cyber-sdd#289 Q336 O610, Council 2026-12-19; sdd.serves: G18, G22 -->
- R378 (induced) when the spec file an agent asks to create, or its folder, already exists, the command refuses, names it, and changes no file.
  <!-- ail id: R378; sdd.from: UC26.1, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R379 (induced) when the parent spec an agent names for a new child does not exist, the command refuses, names it, and changes no file.
  <!-- ail id: R379; sdd.from: UC26.2, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R380 (induced) when an agent asks to create a child spec, or to move or rename a design spec, with a folder name that is that of a delivery or a layer (V13), the command refuses and changes no file.
  <!-- ail id: R380; sdd.from: UC26.3, UC30.4, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R438 (induced) when a command gives a design spec its first child, by creating the child (R377) or by moving a design spec under it (R462), the design spec gains a table of children holding that child's row; when a command takes its last child away, by removing the child (R381) or by moving it under another parent (R462), the design spec loses its table of children; and after each such command, each design spec's link to its parent's terms, and its row in a table of children, name the design spec whose folder holds its folder.
  <!-- ail id: R438; sdd.from: UC26.8, UC27.7, UC30.9, R377, R381, R462, cyber-sdd#289 Q317, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G22 -->
- R443 (approved) a design spec that has both a parent and children carries the parts a child's `spec.md` carries, its title with its outcome, its link to its parent's terms, and its Use cases, Criteria, and Open questions, and the parts only a parent carries, its table of children and its References; the commands that create and move spec files (R377, R415) and the spec's validation hold it to both.
  <!-- ail id: R443; sdd.from: UC26, UC30, R413, R438, cyber-sdd#289 Q317, cyber-sdd#289 Q333 O599, Council 2026-12-19; sdd.serves: G18, G19 -->

### UC27

- R381 (induced) when an agent removes a spec file through the command, the file is gone with the records beside it (its changes, realization, and verdict files) and, for a child, its row in the parent's table of children, no reference cites a statement of it, and no `implements:` or `imports:` entry names it (R495).
  <!-- ail id: R381; sdd.from: UC27, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 Q386 O708; sdd.serves: G18, G22 -->
- R383 (approved) when a statement in the spec file an agent asks to remove is cited from another file, another spec file, or a realization key, a `verdicts.md` row, or a test name outside the records removed with the file, the command refuses, names each such statement with its citers, and changes no file, unless another file's `implements:` or `imports:` names the file, which R494 and R495 cover.
  <!-- ail id: R383; sdd.from: UC27.2, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 F151, cyber-sdd#289 Q386 O708; sdd.serves: G18, G22 -->
- R418 (induced) when the spec file an agent asks to remove is a design spec's `spec.md` and its folder holds design specs nested below it (R413), the command refuses, names each nested design spec, and changes no file.
  <!-- ail id: R418; sdd.from: UC27.5, R349, cyber-sdd#289 Q313 O562, Council 2026-12-19; sdd.serves: G18, G22 -->
- R494 (approved) when an agent removes through the command a spec file that another file's `implements:` or `imports:` names, and the file is not marked to be removed, the command does not remove it: it marks the file to be removed, as R406 marks a statement, names each entry that names the file and each citer of a statement of it with the citer's kind, file, and line, the `<key>#<ID>` references through such an entry among them, and changes no other file; it never completes the removal on its own.
  <!-- ail id: R494; sdd.from: UC27.9, cyber-sdd#289 Q386 O708, Council 2026-12-19, cyber-sdd#289 Q307 O547, cyber-sdd#289 F254; sdd.serves: G18, G22 -->
- R495 (approved) when an agent removes through the command a spec file marked to be removed (R494), and no `<key>#<ID>` reference uses an entry that names it and no statement of it is cited from another file (R383), the file is removed as R381 says and each `implements:` or `imports:` entry that names it is dropped from its record, in the same all-or-nothing change (R320); while such a reference or citer remains, the command refuses, names each with its file and line, changes no file, and the file stays marked.
  <!-- ail id: R495; sdd.from: UC27.10, cyber-sdd#289 Q386 O708, Council 2026-12-19, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G18, G22 -->
- R496 (induced) while a spec file is marked to be removed (R494), the check reports it as a warning with each entry and citer that remains, or as ready for the second removal when none remains, as R410 reports a marked statement, and the warning by itself does not make the check's outcome not valid; a command asked to add a reference to a statement of it, or an entry that names it, refuses, names the file and its mark, and changes no file, as R412 refuses for a marked statement; and when the agent directs the command to keep the file, the command removes the mark, as R408 does, and the file keeps its statements, entries, and citers; and a design spec marked to be removed is not recorded ready: the readiness check reports it not ready and names its mark, as R411 says for a design spec that holds a marked statement.
  <!-- ail id: R496; sdd.from: UC27.11, cyber-sdd#289 Q386 O708, R410, R412, R408, R411, cyber-sdd#289 F270; sdd.serves: G18, G19, G22 -->

### UC29

- R394 (approved) when a command that changes the spec set runs and the files and the registry differ, the command first writes into the registry each statement of the files whose references are all valid, with its references, and retires each ID the registry held that the files no longer hold, except one that something still cites, which the registry keeps marked to be removed and whose ID is not yet retired (R405), then carries out its change; a statement that still holds an invalid reference is kept as R395 says.
  <!-- ail id: R394; sdd.from: UC29, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q298 O527, cyber-sdd#289 F157, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q312 O557; sdd.serves: G23, G18 -->
- R395 (approved) when a command that changes the spec set runs and a statement in the files holds an invalid reference, as after a hand edit, that statement keeps its previous registry value, or is absent from the registry when it is new, until it is repaired, so the registry never holds an invalid reference; the command is not refused for it, and refuses only as R384 says.
  <!-- ail id: R395; sdd.from: UC29.1, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 F156, cyber-sdd#289 Q303 O539; sdd.serves: G23, G18, G19 -->
- R396 (approved) when a command that changes the spec set runs in a project with no registry, the command first creates the registry from the files, leaving out each statement that holds an invalid reference and taking in the rest, with every ID the spec set's history shows removed among its retired IDs (V3), then carries out its change.
  <!-- ail id: R396; sdd.from: UC29, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q303 O539; sdd.serves: G23, G20 -->
- R397 (approved) when the registry cannot be read, as when it is corrupt, a command that changes the spec set refuses, names the registry, and changes no file.
  <!-- ail id: R397; sdd.from: UC29.2, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540; sdd.serves: G23, G18 -->
- R405 (approved) when a command brings the registry up to date and a statement the registry holds is gone from the files while a statement the files hold still cites it, the registry keeps it, marked to be removed, and does not retire its ID as R394 retires the others; a statement the files hold cites what its text in the files cites and, while it keeps its previous registry value (R395), what that kept value cites; a statement gone from the files cites nothing, and keeps no other statement in the registry; once no statement the files hold cites it, by its text or by its kept value, the next command that brings the registry up to date retires its ID; so the registry never holds an invalid reference.
  <!-- ail id: R405; sdd.from: UC29.4, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587, cyber-sdd#289 F187; sdd.serves: G23, G18 -->
- R434 (approved) a command that changes the spec set reads the project's spec set as a whole, and resolves the project's references and brings the registry up to date (R394, R395, R405) in one pass: the registry records each statement and reference as that pass resolved it; the check also reads the project as a whole, resolving each reference against the whole project even when the caller names a part (R356), and writes nothing to the registry.
  <!-- ail id: R434; sdd.from: UC29, UC23, cyber-sdd#289 Q331; sdd.serves: G23, G17, G18 -->
- R441 (induced) when a command brings the registry up to date (R394, R405), only a statement the files hold counts as a citer of a statement gone from the files, by its text in the files or by the previous registry value it keeps (R395, R405), neither of which the update changes: when A cites B, or A and B cite each other, and both were removed by hand, both are retired in that same update, and the registry the update leaves does not depend on the order in which the statements are taken.
  <!-- ail id: R441; sdd.from: UC29.6, cyber-sdd#289 F180, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587; sdd.serves: G23, G18 -->
- R444 (approved) the project is the scope the registry covers: it holds every ID in use and every ID retired in every spec file of the project, design and functional, so a command that is asked for an ID tells from it whether that ID has been used in the spec file it names (R303, R306, R365, R403).
  <!-- ail id: R444; sdd.from: UC29, UC18, G23, cyber-sdd#289 Q332 O603; sdd.serves: G23, G18 -->

### UC30

- R415 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, it is at the new path, with the records beside it and every design spec nested in it, and gone from the old; every statement in it keeps its ID; and the change is all-or-nothing as R320 says.
  <!-- ail id: R415; sdd.from: UC30, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20, G22 -->
- R460 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each reference in a spec file that names it by its path, a `<path>#<ID>` item or a path item of a `sdd.from` list, names the new path.
  <!-- ail id: R460; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20, G22 -->
- R461 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each realization key, `verdicts.md` row, and test name that names it by its path, and each path of a realization's `implements:` or `imports:` that names it, names the new path.
  <!-- ail id: R461; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q400 O741; sdd.serves: G18, G20, G22 -->
- R462 (approved) when an agent moves a design spec under another parent through the command, it leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms.
  <!-- ail id: R462; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G22 -->
- R463 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, every reference that R460 and R461 do not rewrite resolves after the move to the statement it resolved to before, and one that would not, as a path read from the citing file's folder or the skill root (R499), is rewritten to name that statement in the form R472 gives, and a relative reference as R436 says.
  <!-- ail id: R463; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q396 O744, cyber-sdd#289 Q405 O753; sdd.serves: G18, G20, G21 -->
- R464 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (parent#R282).
  <!-- ail id: R464; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R416 (approved) when the new path of a spec file or folder an agent moves or renames already exists, the command refuses, names it, and changes no file.
  <!-- ail id: R416; sdd.from: UC30.2, cyber-sdd#289 Q313 O562; sdd.serves: G18 -->
- R417 (induced) when the new path cannot hold what moves, for a design spec a folder that is neither the project's `.agents/spec/` nor a design spec's folder in it, or a folder inside the one being moved, for a functional spec a name that does not end in `.spec.md`, or when what the agent names is the project's root design spec, the command refuses, says which, and changes no file.
  <!-- ail id: R417; sdd.from: UC30.3, cyber-sdd#289 Q313 O562, R385; sdd.serves: G18 -->
- R436 (approved) when a command moves a statement (R357) or moves or renames a spec file or a design spec's folder (R415), each relative reference (R435) the move would leave not resolving to the item it resolved to before, one the moved statement or the moved file carries, or one elsewhere that names the moved statement's source spec for it or names a moved file, is rewritten to name that same item in the form R472 gives from the citing file, a path relative to the citing file's folder only for an item of a file that is not a spec; each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (parent#R282); and the change is all-or-nothing as R320 says.
  <!-- ail id: R436; sdd.from: UC30.11, UC25.7, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q363 O680; sdd.serves: G18, G20, G21 -->
- R440 (approved) when an agent moves or renames a spec file through the command, its own `implements:`, `imports:`, and `tests:` paths are rewritten to name the same files from its new path; and when a command moves or renames a spec file that another spec file's `implements:` or `imports:` names, a design spec's `spec.md` with its folder or a functional spec, each such path names the new path; each key, and each `<key>#<ID>` reference that uses it, stays as it is (R445); in the same all-or-nothing change as R320 says.
  <!-- ail id: R440; sdd.from: UC30.10, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q335 O608, Council 2026-12-19, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G18, G22 -->

### UC32

- R465 (approved) when an agent adds an entry to a spec file's `implements:` or `imports:`, removes one, or gives one a new key through the command, the record holds the change, every entry with its key and each key unique across both records of the file (R446); a new key replaces the old one in each `<key>#<ID>` reference that used it, in the spec file and, for a functional spec, in the test names of the test files it lists (R387); each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (parent#R282); and the change is all-or-nothing as R320 says.
  <!-- ail id: R465; sdd.from: UC32, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G18, G21 -->
- R466 (approved) when an agent removes an entry of a spec file's `implements:` or `imports:` while a `<key>#<ID>` reference uses its key, in the spec file or, for a functional spec, in a test name of a test file it lists (R387), the command refuses, names each such reference with its file and line, and changes no file.
  <!-- ail id: R466; sdd.from: UC32.2, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q388 O715; sdd.serves: G18, G21 -->
- R467 (induced) when a command that creates a functional spec (R377) or changes a spec file's `implements:` or `imports:` (R465) is given an entry with no key, the command refuses, names the entry, and changes no file; a key that breaks the key rule (R446), or that R448 refuses, is refused as they say, and a second entry for one file as R504 says.
  <!-- ail id: R467; sdd.from: UC26.11, UC32.1, R446, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715, cyber-sdd#289 Q406 O755, cyber-sdd#289 Q399 O738; sdd.serves: G18, G21 -->
- R468 (induced) when the key of an entry an agent adds to a spec file's `implements:` or `imports:`, or the new key it gives an entry, is one the file's `implements:`, `imports:`, or `sources:` already declares (R503), the command refuses, names the key, and changes no file.
  <!-- ail id: R468; sdd.from: UC32.4, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715, R503; sdd.serves: G18, G21 -->
- R469 (induced) when the path of an entry an agent adds to a spec file's `implements:` or `imports:` names no spec file of the project, the command refuses, names the path, and changes no file.
  <!-- ail id: R469; sdd.from: UC32.5, cyber-sdd#289 F220, cyber-sdd#289 Q388 O715; sdd.serves: G18, G21 -->
- R497 (induced) when an agent moves an entry of a spec file's `implements:` or `imports:` to the other record through the command, the entry is in the other record with its key and its path, and gone from the first; each `<key>#<ID>` reference that uses its key stays as it is and resolves as before; when neither record declares an entry under the key, the command says so and changes no file (R322); and the change is all-or-nothing as R320 says.
  <!-- ail id: R497; sdd.from: UC32.8, cyber-sdd#289 Q388 O715; sdd.serves: G18, G21 -->

### UC33

- R474 (approved) when an agent formats the reference lists of the spec set, or of the spec files or folders it names, through the command, each `sdd.from` and `sdd.serves` list there holds each item once afterwards: of two IDs that name the same statement, in whatever forms (R374), of two ranges that cover the same IDs, and of two other items written alike, the first in list order is kept and the other dropped; an ID that a range of the list covers is dropped wherever it sits in the list, before or after the range, whether or not it names a statement, and the range is kept, as `R1..R5, R3` becomes `R1..R5` and `R3, G18, R1..R5` becomes `G18, R1..R5`; a range inside another range of the list, and not equal to it, is dropped, as `R1..R5, R2..R4` becomes `R1..R5`; two ranges of one spec file that overlap are merged into one, from the lower first ID to the higher last, as `R1..R5, R4..R8` becomes `R1..R8`; and a range covers only IDs of its own spec file, at the level of its two ends (R490).
  <!-- ail id: R474; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 F238, cyber-sdd#289 F249, cyber-sdd#289 Q385 O706; sdd.serves: G19, G18 -->
- R475 (approved) when an agent formats reference lists through the command (R474), an ID or a range of a list next to a range of that list, naming items of the same spec file with the same prefix, at the same level (R490), and at an extension level of the same use case, and a first number one above the other's last, is merged with it into one range, as `R1..R5, R6` becomes `R1..R6` and `R1..R5, R6..R8` becomes `R1..R8`; an ID is merged only when it names a statement, so no range is extended to an end that does not resolve; an ID next to two ranges, one ending just below it and one starting just above it, joins the earlier of the two in the list, and the two ranges then merge; and the merged range takes the place of the first of the items merged.
  <!-- ail id: R475; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 Q366 O664, cyber-sdd#289 F238, cyber-sdd#289 Q385 O706, cyber-sdd#289 F252, Council 2026-12-19, cyber-sdd#289 Q397 O734, cyber-sdd#289 F264; sdd.serves: G19, G18 -->
- R476 (approved) when the command formats reference lists (R474, R475), the items of one spec file written under qualifiers written alike are gathered into one braced group, in the place of the first of them and in their list order, as `session#R42, G18, session#R43` becomes `session#{R42, R43}, G18`, and a group of one member is written without braces unless that member is a range (R481); each member of a group counts as an item (R491); the command drops, merges, and gathers until nothing in a list can be dropped, merged, or gathered, so formatting a list it formatted changes nothing; every item it keeps resolves afterwards to the statement it resolved to before (R470); each statement whose list changed gets a record paragraph naming each item dropped, merged, or gathered; and the change is all-or-nothing as R320 says.
  <!-- ail id: R476; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q372 O682, cyber-sdd#289 F238, cyber-sdd#289 F251, cyber-sdd#289 Q396 O744; sdd.serves: G18, G21 -->
- R477 (induced) when no reference list the command formats holds a duplicate (R374), an ID or a range next to a range of the same spec file (R475), or items to gather into one braced group (R476), the command says so and changes nothing.
  <!-- ail id: R477; sdd.from: UC33.1; sdd.serves: G18 -->
- R478 (induced) when a reference list the command formats holds an item that does not resolve, the command drops it only when another item of the list is written alike (R374) or a range of the list covers it (R474), never merges it into a range (R475), and the check goes on reporting the item it keeps.
  <!-- ail id: R478; sdd.from: UC33.3, cyber-sdd#289 F238; sdd.serves: G18, G19 -->
- R479 (induced) when a spec file the command would format cannot be read as statements, the command refuses, names the file and the line, and changes no file.
  <!-- ail id: R479; sdd.from: UC33.5; sdd.serves: G18 -->

## Open questions

- Q338: (kept open by the Council's choice, carrying cyber-sdd#289 Q320 O575) C9 of the criteria: this spec holds several specs' worth of use cases and criteria. Its split into a reference-resolution child and an interim-registry child (cyber-sdd#289 Q301 O532) is made with the built commands as their first real use (cyber-sdd#289 Q314 O563), so the spec stays whole until then.
