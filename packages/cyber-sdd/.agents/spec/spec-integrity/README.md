<!-- ail 1.0 -->

# Spec integrity

(approved) The Council and every agent change the spec set only through a complete graph of its statements and references, so no change leaves a reference broken.
  <!-- ail sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q150, cyber-sdd#289 Q152 O378 -->

Terms K1 to K11, K13, and K27 are in the parent, [SDD](../README.md), and hold here. The connection terms of Truss (K27), connection, unsettle, evaluate, holds and strained, discharge, settle, confluence, and repair direction, hold here as the package's [glossary](../../../GLOSSARY.md) defines them. A cited statement not defined here, such as R282 or R295, is the parent's. This spec carries out R282 and R295 for the agents that write specs. It is the first feature to cover every change to a spec.

## What

The Council's specs cite each other: a statement names its sources and the statements it serves, and a reference can name a statement that was since removed, renumbered, or replaced. Today an agent edits these references by hand, and nothing stops a write from leaving one pointing at nothing, at itself, or at a removed statement. The check that finds it runs after the write, and on the design specs only, so a broken reference reaches the Council as a failure to chase.

This capability holds the spec set's references as a graph of Truss connections (G17) and gives a command line through which every change to a statement, a reference, or a spec file goes, so no write leaves the graph invalid (G18); a check command says whether it is valid (G19). A reference to a removed statement is repaired to cite the statement's successor, or its citer is repaired first (G20). A change unsettles the connections on what it changed, and the agent or a judge evaluates and settles each one through a command (UC31). The command line works as an editor: a structural change rewrites every reference that names what moved (UC25, UC26, UC30). The command carries out what its caller directs and decides nothing about a statement's content or who may change it (N11). Until an AIL syntax tree replaces it (N18), a registry for each project holds the graph's current state (G23, UC29). It is built here as an `sdd` feature for now (N12).

## Goals

- G17 (approved) The graph of the spec set is a connection graph (K27), complete for the reference kinds G22 covers in each of its increments: every statement and every spec file is a node, and every reference of those kinds whose two ends are nodes, and each spec's link to its parent's terms and each row of its table of children (R413), is a connection between two nodes, declared once and traversed from either end. A reference of those kinds with an end that is not a node, a test name, a `verdicts.md` row, a realization key, or a `sdd.from` item that names a decision, a research file, or `Council <date>`, is a reference the check verifies (G19) and not a connection of this graph: no change unsettles it here, and the spec's connection to its implementation is evaluated at the gate (parent K9). The graph holds the current state only, which of its connections are unsettled included, with no history and no lifecycle edge (N13).
  <!-- ail id: G17; sdd.from: Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471, G22, cyber-sdd#289 F136, cyber-sdd#289 Q322, K27, cyber-sdd#289 Q325 O585, cyber-sdd#289 F183; sdd.serves: A1, A8 -->
- G18 (approved) Every change to a spec, the creation, reading, update, and deletion of a statement or a reference, and the creation and removal of a spec file, design or functional, goes through a command line that keeps the graph valid, so no write leaves a spec in an invalid state.
  <!-- ail id: G18; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q150, cyber-sdd#289 Q282 O490; sdd.serves: A1, A8 -->
- G19 (approved) A check command says whether the graph is valid: no reference dangles, no statement cites itself, none cites a removed statement, and no reference list holds the same item twice; and it checks the functional specs (`*.spec.md`) as it does the design specs.
  <!-- ail id: G19; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q146 O364, cyber-sdd#289 Q150, cyber-sdd#289 Q286 O498; sdd.serves: A1, A8 -->
- G20 (induced) No reference is left citing a removed statement: each is repaired to cite the statement's successor, renumbered or replaced, or, when there is none, its citer is repaired before the removal completes.
  <!-- ail id: G20; sdd.from: cyber-sdd#289 Q145, cyber-sdd#289 Q151 O374, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471, cyber-sdd#289 Q307 O547, cyber-sdd#289 F188; sdd.serves: A1, A8 -->
- G21 (approved) A reference names what the author means: a feature's design spec can be named by the feature's name, a bare ID that follows a qualified ID in the same reference list names an item of the same spec as that qualified ID (in `session/README.md R42, R43`, R43 is session's R43), and a bare ID that matches more than one file (the citing file and any of its `implements:` files) is refused with a request for a qualifier, never picked silently.
  <!-- ail id: G21; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q152 O378, cyber-sdd#289 Q154 O381, cyber-sdd#289 Q154 O383; sdd.serves: A1, A8 -->
- G22 (approved) Every reference in the spec set is covered by the graph and none is invalid. The first increment covers the `sdd.from` and `sdd.serves` reference edges and the references outside the spec files that cite a statement's ID, which are the test names that cite criterion IDs, the `verdicts.md` rows, and the realization keys (`<feature>#R<n>` headings and Untraced lines); the other reference kinds (edge-legend cites, qualified IDs in prose, file links, decisions) follow.
  <!-- ail id: G22; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q278 O484; sdd.serves: A1, A8 -->
- G23 (approved) A registry for each project holds the graph's current state, its statements, its references, and the IDs retired from it, and no other history, until an AIL syntax tree replaces it (N18). The check judges the files as they are, and reports each place where they and the registry disagree.
  <!-- ail id: G23; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q155 O385, cyber-sdd#289 Q290, cyber-sdd#289 Q293 O514, Council 2026-12-19; sdd.serves: A1, A8 -->

## Non-goals

- N11 (approved) Deciding what a statement says, what state it holds, or who may change a settled statement. That is `spec-controller`'s, and the Council's; the command carries out what it is told.
  <!-- ail id: N11; sdd.from: cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19 -->
- N12 (approved) Moving the graph out of cyber-sdd now, to [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), its long-term home. It is built here for now to get it working.
  <!-- ail id: N12; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q153, cyber-sdd#289 Q274 O473, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N13 (approved) Keeping a history of removed or renumbered statements in the graph, or any lifecycle edge between them. The graph checks the current state only; the record entries of `changes.md` are outside the graph and keep naming a removed ID and what replaced it (R282, R317).
  <!-- ail id: N13; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- N14 (approved) An adopt command that takes in a hand edit that bypassed the command. The check reports the edit and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: N14; sdd.from: cyber-sdd#289 Q267 O458; sdd.serves: A1, A8 -->
- N15 (approved) Detecting an ID reused for a different statement. The check of V3 against git stays the guard against reusing an ID.
  <!-- ail id: N15; sdd.from: cyber-sdd#289 Q268 O460, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N16 (approved) Judging whether a citer still fits after the text of a cited statement changes, or any other judgment of a statement's content. The agent makes that judgment and then makes the right command call (N11, R343).
  <!-- ail id: N16; sdd.from: cyber-sdd#289 Q280, ../../.research/spec-integrity/conclusion.md, N11, R343; sdd.serves: A1, A8 -->
- N17 (approved) Covering G22's later increments in this spec's criteria. The reference kinds outside the first increment are the edge-legend cites, the qualified IDs in prose, the bare IDs in prose (such as the `(R342)` in a use case's Entry points), the file links other than those the commands keep current, and the decision IDs; no criterion here requires the commands or the check to cover them. The file links the commands keep current are a spec's link to its parent's terms, the rows of a table of children (R413, R428), and a functional spec's `implements:` and `tests:` paths (R429).
  <!-- ail id: N17; sdd.from: cyber-sdd#289 Q283 O492, cyber-sdd#289 F147, G22, cyber-sdd#289 Q317 O580, cyber-sdd#289 Q319 O579, cyber-sdd#289 F175; sdd.serves: A1, A8 -->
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
  - UC18.3 (induced) the agent asks for an ID that was used before and removed. The command refuses it, as V3 requires, and offers the next ID of its prefix (R303): it never offers or accepts an ID V3 would flag. V3 is the home of the rule.
    <!-- ail id: UC18.3; sdd.from: G18, G17, cyber-sdd#289 F130, cyber-sdd#289 Q290, cyber-sdd#289 F146, cyber-sdd#289 F157 -->
  - UC18.4 (induced) the spec file or the section the agent names does not exist. The command refuses, names what is missing, and changes no file.
    <!-- ail id: UC18.4; sdd.from: G18, G17, cyber-sdd#289 F108 -->
  - UC18.5 (induced) a file the change writes, the spec file or another, was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC18.5; sdd.from: G18, G17, cyber-sdd#289 F124 -->
  - UC18.6 (induced) the agent asks for an ID that a statement of the project's tree of design specs holds now (R385). The command refuses it, names the statement that holds it, offers the next ID of its prefix (R303), and changes no file.
    <!-- ail id: UC18.6; sdd.from: G18, G17, cyber-sdd#289 F164, cyber-sdd#289 Q315 O565 -->
  - UC18.7 (approved) the agent asks for an ID that no statement holds and none held, but that is not the next ID of its prefix. The command refuses it, offers the next ID (R303), and changes no file.
    <!-- ail id: UC18.7; sdd.from: G18, G17, cyber-sdd#289 F164, cyber-sdd#289 Q304 O540 -->
  - UC18.8 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC18.8; sdd.from: G18, G17, cyber-sdd#289 F165 -->
  - UC18.9 (approved) a reference the statement carries names a statement marked to be removed (UC21.12). The command refuses, names the cited statement and its mark, and changes no file.
    <!-- ail id: UC18.9; sdd.from: G18, G17, cyber-sdd#289 Q311 O555 -->

### UC19 (induced) — Read a statement and its references (A1, A8)
<!-- ail id: UC19; sdd.from: G17, G22; sdd.serves: G17, G22 -->

- Trigger (induced) the Council or an agent needs to know what a statement says and what it is connected to.
  <!-- ail sdd.from: G17, G22 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G17, G22, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, qualified by its spec when the ID alone is not enough.
  <!-- ail sdd.from: G17, G22 -->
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
- Inputs (induced) the statement's ID, or for a line that carries references but no ID, its address (R402); and the new text, the new state, or the reference to add or remove.
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 F159 -->
- Success (induced) the statement carries the change, its annotation and record entry agree with it, and every reference it carries that resolved before still resolves.
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 Q281 O488 -->
- Extensions:
  - UC20.1 (induced) the change adds a reference that does not resolve, or one that names the statement itself. The command refuses, names the reference, and changes no file.
    <!-- ail id: UC20.1; sdd.from: G18, G19 -->
  - UC20.2 (induced) the change removes a reference the statement does not carry. The command says so and changes nothing.
    <!-- ail id: UC20.2; sdd.from: G18, G19 -->
  - UC20.3 (induced) the change would break the statement form. The command refuses, says what is wrong, and changes no file.
    <!-- ail id: UC20.3; sdd.from: G18, G19 -->
  - UC20.4 (induced) the statement is cited elsewhere and the change keeps its ID. Its citers are untouched and stay valid.
    <!-- ail id: UC20.4; sdd.from: G18, G19 -->
  - UC20.5 (induced) the statement the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC20.5; sdd.from: G18, G19, cyber-sdd#289 F108 -->
  - UC20.6 (induced) the change adds a reference the statement already carries. The command says so and changes nothing.
    <!-- ail id: UC20.6; sdd.from: G18, G19, cyber-sdd#289 F108 -->
  - UC20.7 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC20.7; sdd.from: G18, G19, cyber-sdd#289 F124 -->
  - UC20.8 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC20.8; sdd.from: G18, G19, cyber-sdd#289 F165 -->
  - UC20.9 (approved) the change adds a reference to a statement marked to be removed (UC21.12). The command refuses, names the cited statement and its mark, and changes no file.
    <!-- ail id: UC20.9; sdd.from: G18, G19, cyber-sdd#289 Q311 O555 -->

### UC21 (induced) — Remove a statement and repair its citers (A8)
<!-- ail id: UC21; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent removes a statement that no longer holds, naming the statement that succeeds it, or none.
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, and its successor's ID (the one it was replaced by) or the word none.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement, its annotation, and its record entry are gone and its ID is retired; when a successor is named, each `sdd.from` and `sdd.serves` item that cited it now cites the successor, each citing statement's record entry names the removed ID and what replaced it (R282), and each test name, `verdicts.md` row, and realization key outside the spec files that cites it cites the successor too (R369); when none is named, the removal is made only once nothing cites it (UC21.12), and its own `verdicts.md` row and realization key go with it (R369); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 Q274 O473, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q307 O547 -->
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
  - UC21.8 (approved) a citation is a range of IDs and the removed ID lies inside it without being an end, such as R3 in `R1 to R5`. The range is left as it is: it resolves by its two ends (parent R295).
    <!-- ail id: UC21.8; sdd.from: G20, G18, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q279, cyber-sdd#289 Q284 O494 -->
  - UC21.9 (induced) the removal names a successor and a citing list already holds it, as `G20, R282` when G20 is removed with R282 as its successor. The rewrite leaves one item in that list, `R282`.
    <!-- ail id: UC21.9; sdd.from: G20, G18, cyber-sdd#289 F123 -->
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

### UC22 (induced) — Renumber a statement (A8)
<!-- ail id: UC22; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent moves a statement to a new ID, as the tidy of steer does (N5).
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the new ID.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement carries the new ID in its line, annotation, and record entry, and every citation of the old ID, in every spec, cites the new one, except a range that holds the old ID without it being an end, which is left as it is (UC22.8); each citing statement's record entry names the old ID and what replaced it (R282); and each test name, `verdicts.md` row, and realization key outside the spec files that cites the old ID cites the new one (R370).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484 -->
- Extensions:
  - UC22.1 (induced) the new ID is in use, or was used before and removed (V3). The command refuses and changes no file.
    <!-- ail id: UC22.1; sdd.from: G20, G18 -->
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
  - UC22.8 (approved) the ID lies inside a cited range without being an end, such as R3 renumbered to R60 in `R1 to R5`. The range is left as it is, as for a removal (UC21.8).
    <!-- ail id: UC22.8; sdd.from: G20, G18, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q284 O494 -->
  - UC22.9 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC22.9; sdd.from: G20, G18, cyber-sdd#289 F124 -->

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
  - UC23.5 (induced) a bare ID matches more than one file. It is reported as ambiguous with its candidates, as UC24 says, and not as valid.
    <!-- ail id: UC23.5; sdd.from: G19, G22, G23 -->
  - UC23.6 (induced) a reference kind the graph does not cover yet (G22's later increments). The check says which kinds it covered, so a pass is not read as covering more.
    <!-- ail id: UC23.6; sdd.from: G19, G22, G23 -->
  - UC23.7 (induced) a part the caller names names no spec file or folder. The check says so and does not report the set valid.
    <!-- ail id: UC23.7; sdd.from: G19, G22, G23, cyber-sdd#289 F108 -->
  - UC23.8 (induced) a reference in the named part cites a statement outside it. It is resolved against the whole spec set, as when no part is named.
    <!-- ail id: UC23.8; sdd.from: G19, G22, G23, cyber-sdd#289 F108 -->
  - UC23.9 (induced) a spec file's statement form or annotation is broken, so the check cannot read the file as statements. It reports the file and the line, and does not report the set valid.
    <!-- ail id: UC23.9; sdd.from: G19, G22, G23, cyber-sdd#289 F125 -->
  - UC23.10 (induced) one list holds the same item twice, as `R282, R282`. It is reported as an invalid reference with its file and line.
    <!-- ail id: UC23.10; sdd.from: G19, G22, G23, cyber-sdd#289 F123 -->
  - UC23.11 (induced) a realization key, a `verdicts.md` row, or a test name cites an ID that names no statement. It is reported with its file and line.
    <!-- ail id: UC23.11; sdd.from: G19, G22, G23, cyber-sdd#289 Q278 O484 -->
  - UC23.12 (approved) the files and the registry disagree, as after a hand edit. The check reports each difference with the value the registry held, and proposes no fix: the agent decides it, and the next command that changes the spec set records in the registry the files' state of each statement whose references are all valid (UC29). When every reference is valid, the check's outcome is valid all the same (R398).
    <!-- ail id: UC23.12; sdd.from: G19, G22, G23, cyber-sdd#289 Q293 O514, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q299 O528, cyber-sdd#289 Q303 O539 -->
  - UC23.13 (induced) the project has no registry yet. The check judges the files as they are, says that no registry exists, and reports no difference.
    <!-- ail id: UC23.13; sdd.from: G19, G22, G23, cyber-sdd#289 Q290 -->
  - UC23.14 (approved) an ID labels two items of the project's tree of design specs (R385, V2). The check reports each item with its file and line, and its outcome is not valid. A line that lists IDs moved elsewhere, as V9 treats one (`Q65, Q66 moved to the parent`), labels no item.
    <!-- ail id: UC23.14; sdd.from: G19, G22, G23, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565 -->
  - UC23.15 (approved) the registry cannot be read, as when it is corrupt. The check names the registry and its outcome is not valid; it still reports each invalid reference the files hold.
    <!-- ail id: UC23.15; sdd.from: G19, G22, G23, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540 -->
  - UC23.16 (approved) a statement is marked to be removed: in its spec file, by a removal that named no successor (UC21.12), or in the registry, after a hand removal (UC29.4). The check reports it as a warning with each citer that remains, or as ready for the second removal when none remains; the warning by itself leaves the check's outcome valid, so verify passes on it, and a design spec that holds such a statement is not recorded ready.
    <!-- ail id: UC23.16; sdd.from: G19, G22, G23, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q308 O549 -->
  - UC23.17 (induced) a connection is unsettled by a change to one of its ends (UC31). The check reports it with both its ends, for the agent or a judge to evaluate, and evaluates it no further; the unsettled connection by itself leaves the check's outcome valid, so verify passes on it.
    <!-- ail id: UC23.17; sdd.from: G19, G23, G17, cyber-sdd#289 Q322, cyber-sdd#289 Q280 -->

### UC24 (induced) — Name a reference the way the author means it (A8)
<!-- ail id: UC24; sdd.from: G21, G18; sdd.serves: G21, G18 -->

- Trigger (induced) an agent writes a reference by a design spec's path or folder name, or as a list in which a bare ID follows a qualified one, or as a bare ID.
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 Q316 O567 -->
- Entry points (induced) none of its own: the commands, the check, and the spec's validation resolve every reference the same way (R341).
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 F141 -->
- Inputs (induced) a reference item as written in a `sdd.from` or `sdd.serves` list, and the file that holds it.
  <!-- ail sdd.from: G21, G18 -->
- Success (induced) the item resolves to the statement its author means, or is refused as ambiguous with a request for a qualifier.
  <!-- ail sdd.from: G21, G18 -->
- Extensions:
  - UC24.1 (approved) the item is written `<path>#<ID>`, as `session#R42` or `spec-integrity/registry#R394`, the form realization keys use (parent R195, R254), where the part after the `#` is a statement ID (a prefix and a number) and the path is the design spec's folder under `.agents/spec/`, at any depth (`spec-integrity/registry` for `spec-integrity/registry/README.md`); the last folder name alone, as `registry#R394`, names the same design spec when no other design spec of the project has a folder of that name. It resolves to that ID in that design spec, and the `#` tells it from a bare ID and from a path.
    <!-- ail id: UC24.1; sdd.from: G21, G18, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567 -->
  - UC24.2 (induced) a bare ID follows an ID qualified by a spec or a feature in the same list, as in `session/README.md R42, R43`. It names an item of the same spec as the qualified one. A decision or issue qualifier, as in `cyber-sdd#289 Q280`, does not carry forward to a bare ID after it.
    <!-- ail id: UC24.2; sdd.from: G21, G18, cyber-sdd#289 F140, cyber-sdd#289 Q154 O381 -->
  - UC24.3 (induced) a bare ID matches the citing file and also a file it lists under `implements:`. It is refused with a request for a qualifier, never picked.
    <!-- ail id: UC24.3; sdd.from: G21, G18 -->
  - UC24.4 (approved) the part after the `#` is a statement ID, and the path before the `#` names no design spec of the project, or is a last folder name that more than one design spec of the project has. It is refused and the candidates are named.
    <!-- ail id: UC24.4; sdd.from: G21, G18, cyber-sdd#289 Q277 O480, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567 -->
  - UC24.5 (approved) the item is written `parent#<ID>` in a file of a design spec below the root. `parent` names the nearest design spec above the citing file's own design spec, the one whose folder holds that spec's folder, and it is not refused as a path that names no design spec.
    <!-- ail id: UC24.5; sdd.from: G21, G18, cyber-sdd#289 F139, cyber-sdd#289 Q316 O567 -->
  - UC24.6 (approved) the item names something outside the citing file's project. It is written qualified by where it lives, as `cyber-sdd#289 Q280`; an item with no such qualifier resolves only within the project.
    <!-- ail id: UC24.6; sdd.from: G21, G18, cyber-sdd#289 Q289 O504 -->
  - UC24.7 (induced) the part after the `#` is a number, as in `cyber-sdd#289`. The item is an issue or pull request reference, `<repository>#<number>`, checked by its form (parent R295), and it is not refused as a feature that matches no folder. A feature folder with the same name as the repository changes nothing: the form decides.
    <!-- ail id: UC24.7; sdd.from: G21, G18, cyber-sdd#289 F152 -->
  - UC24.8 (induced) the item is written `parent#<ID>` in a file that belongs to no design spec below the root: a file of the root design spec's folder, as the root realization's key `## parent#R6`, or a file outside `.agents/spec/`, as a functional spec's `**serves:** parent#R36`. `parent` names the project's root design spec.
    <!-- ail id: UC24.8; sdd.from: G21, G18, cyber-sdd#289 F139, R195, R286 -->
  - UC24.9 (approved) the item is a bare ID of a design spec other than the citing file's own: one above it, at any height up to the root, or one below it, at any depth. It resolves through the chain of connections between each design spec and its parent (R413), and since an ID labels one item of the project's tree (R385) the lookup names one statement; a bare ID of a design spec outside that chain, as a sibling's, does not resolve, and the item names it by its path (UC24.1).
    <!-- ail id: UC24.9; sdd.from: G21, G18, cyber-sdd#289 Q319 O579, cyber-sdd#289 Q315 O565 -->

### UC25 (induced) — Move a statement to another spec (A8)
<!-- ail id: UC25; sdd.from: G18, G20, cyber-sdd#289 F105; sdd.serves: G18, G20 -->

- Trigger (induced) an agent moves a statement from one design spec to another of the project's tree of design specs (R385), as a split of a spec into a child does.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the spec it moves to.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105 -->
- Success (induced) the statement, its annotation, and its record entry are in the destination spec and gone from the source; its ID is unchanged; every qualified reference that named the source spec for it now names the destination; each bare citation of it that would no longer resolve, as one in the source when the destination is the source's sibling, now names the destination by its path, `<destination path>#<ID>` (UC24.1); every other reference to it still resolves; each reference the statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.6); each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (R282); each `verdicts.md` row and realization key for it is with the destination and gone from the source (R376); and the change is made in every file it touches, or in none when it is refused before any file is written.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484, cyber-sdd#289 F162, cyber-sdd#289 Q316 O567, cyber-sdd#289 F172 -->
- Extensions:
  - UC25.1 (induced) the statement or the destination spec does not exist. The command says which and changes no file; a destination that does not exist can be created first through the command (UC26).
    <!-- ail id: UC25.1; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q278 O484 -->
  - UC25.2 (induced) the destination is not a design spec of the source's project tree (R385), or already holds that ID. The command refuses and changes no file.
    <!-- ail id: UC25.2; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565 -->
  - UC25.3 (induced) the move cannot be completed for one file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC25.3; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F109 -->
  - UC25.4 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC25.4; sdd.from: G18, G20, cyber-sdd#289 F105 -->
  - UC25.5 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC25.5; sdd.from: G18, G20, cyber-sdd#289 F124 -->
  - UC25.6 (induced) a reference the moved statement carries would no longer resolve from the destination to what it resolved to before, as a bare ID of a statement of the source when the destination is outside the source's chain of parents and children (R385), or a path relative to the source's folder. The command rewrites it to name the same statement by its path, `<path>#<ID>` (UC24.1), or the same file by its path from the destination, and the moved statement's record entry gets a paragraph naming the old reference and the new one.
    <!-- ail id: UC25.6; sdd.from: G18, G20, cyber-sdd#289 F172, cyber-sdd#289 Q313 O562 -->

### UC26 (induced) — Create a spec file (A8)
<!-- ail id: UC26; sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490; sdd.serves: G18, G22 -->

- Trigger (induced) an agent adds a design spec folder's `README.md`, a child file of a spec, as a split of a spec does, or a functional spec (`*.spec.md`) beside the code it specifies.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490, cyber-sdd#289 F145 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) for a design spec, the feature's name and, for a child, the parent spec it belongs to, any design spec of the project's tree (R413); for a functional spec, its path and the design specs it implements; and the file's title and, for a design spec, its outcome sentence.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q282 O490, cyber-sdd#289 Q313 O562 -->
- Success (induced) the file exists in its place with its title; a design spec with its outcome sentence and, for a child, its link to the parent's terms and its row in the parent's table of children; a functional spec naming the design specs it implements; and the change creates no invalid reference (R384).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q281 O488, cyber-sdd#289 Q282 O490 -->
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
  - UC26.6 (approved) the parent the agent names for a new child has no child yet. The command gives it a table of children holding the new child's row (R413).
    <!-- ail id: UC26.6; sdd.from: G18, G22, cyber-sdd#289 Q317 O580, cyber-sdd#289 F187 -->
  - UC26.7 (induced) the new design spec's folder name is the last folder name of another design spec of the project, so a reference that names that other design spec by its last folder name alone (UC24.1) would become ambiguous. The command rewrites each such reference to name that design spec by its full path, and each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one.
    <!-- ail id: UC26.7; sdd.from: G18, G22, cyber-sdd#289 F174, cyber-sdd#289 Q313 O562 -->

### UC27 (induced) — Remove a spec file (A8)
<!-- ail id: UC27; sdd.from: G18, G22, cyber-sdd#289 Q278 O484; sdd.serves: G18, G22 -->

- Trigger (induced) an agent removes a spec file that no longer holds, as the deletion of a feature does.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
- Success (induced) the file is gone, with the records beside it (its changes, realization, and verdict files) and, for a child, its row in the parent's table of children, and no reference cites a statement of it.
  <!-- ail sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502 -->
- Extensions:
  - UC27.1 (induced) the file does not exist. The command says so and changes no file.
    <!-- ail id: UC27.1; sdd.from: G18, G22, cyber-sdd#289 Q278 O484 -->
  - UC27.2 (approved) a statement in the file is cited from another file: another spec file, or a realization key, a `verdicts.md` row, or a test name outside the records removed with the file. Each such citation blocks the removal: the command refuses, names each such statement with its citers, and changes no file.
    <!-- ail id: UC27.2; sdd.from: G18, G22, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502 -->
  - UC27.3 (induced) a file the change writes, the parent's table or another, was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC27.3; sdd.from: G18, G22, cyber-sdd#289 F124 -->
  - UC27.4 (induced) the change cannot be completed for one file it writes or removes, the parent's table or the registry among them. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC27.4; sdd.from: G18, G22, cyber-sdd#289 F165 -->
  - UC27.5 (induced) the spec file is a design spec's `README.md` and its folder holds design specs nested below it (R413). The command refuses, names each nested design spec, and changes no file; the agent removes or moves each one first.
    <!-- ail id: UC27.5; sdd.from: G18, G22, UC21.6, cyber-sdd#289 Q313 O562 -->
  - UC27.6 (approved) the design spec removed is its parent's last child. The parent loses its table of children with the child's row (R413).
    <!-- ail id: UC27.6; sdd.from: G18, G22, cyber-sdd#289 Q317 O580, cyber-sdd#289 F187 -->

### UC29 (induced) — Bring the registry up to date before a command (A8)
<!-- ail id: UC29; sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527; sdd.serves: G23, G18 -->

- Trigger (induced) an agent runs a command that changes the spec set (UC18, UC20 to UC22, UC25 to UC27, UC30), or that settles a connection (UC31). The read (UC19) and the check (UC23) write nothing to the registry.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q299 O528, R366, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q322 -->
- Entry points (induced) none of its own: each command that changes the spec set takes this step before it carries out its change, through either entry point of R342.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536 -->
- Inputs (induced) the project's spec set as its files hold it when the command runs, and the project's registry, when it has one.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536 -->
- Success (approved) before the command carries out its change, the registry holds the files' state for each statement whose references are all valid: when the files and the registry differ, the command writes each such statement and its references into the registry and retires each ID the registry held that the files no longer hold, except one that something still cites, which the registry keeps marked to be removed and whose ID is not yet retired (UC29.4); a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired (UC29.1), so the registry never holds an invalid reference; when the project has no registry, it creates one from the files, leaving out each statement that holds an invalid reference, with every ID the spec set's history shows removed among its retired IDs (V3); when the registry already holds that state, it writes nothing to the registry. Then it carries out the change.
  <!-- ail sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q312 O557 -->
- Extensions:
  - UC29.1 (approved) a statement in the files holds an invalid reference, as after a hand edit. The command is not refused for it: it refuses only when its own write would create an invalid reference it did not find, or leave one among the references it touches (R384). The statement keeps its previous registry value, or is absent from the registry when it is new, until it is repaired, so the agent can repair it one reference at a time and a break elsewhere blocks no unrelated write.
    <!-- ail id: UC29.1; sdd.from: G23, G18, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 F156, cyber-sdd#289 Q303 O539 -->
  - UC29.2 (approved) the registry cannot be read, as when it is corrupt. The command refuses, names the registry, and changes no file; once the agent removes the registry, the next command creates it again from the files, leaving out each statement that holds an invalid reference (R396).
    <!-- ail id: UC29.2; sdd.from: G23, G18, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540, cyber-sdd#289 Q303 O539 -->
  - UC29.3 (induced) the registry or a file was changed by another writer between the command's read and its write. The command writes nothing and names the file that changed (R364).
    <!-- ail id: UC29.3; sdd.from: G23, G18, cyber-sdd#289 F124 -->
  - UC29.4 (approved) a statement the files no longer hold, as after a hand removal, is still cited by a statement the files hold. The registry keeps it, marked to be removed, and does not retire its ID while a statement the files hold cites it, by its text in the files or by the previous registry value it keeps while it holds an invalid reference (UC29.1); it cites nothing itself, so it keeps no other statement in the registry. Once no statement the files hold cites it either way, the next command retires it as UC29's Success says. So the registry never holds an invalid reference, and the check reports the marked statement with its citers (UC23.16).
    <!-- ail id: UC29.4; sdd.from: G23, G18, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587, cyber-sdd#289 F187 -->
  - UC29.5 (induced) statements gone from the files cite each other, as A cites B, or A and B cite each other, and both were removed by hand. Neither counts as a citer of the other (UC29.4), so both are retired in the same update; the citers that count, statements the files hold by their text or the previous registry value they keep, are not changed by the update, so the result does not depend on the order the statements are taken in (R427).
    <!-- ail id: UC29.5; sdd.from: G23, G18, cyber-sdd#289 F180, UC29.4, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587, cyber-sdd#289 F187 -->

### UC30 (induced) — Move or rename a spec file or folder (A8)
<!-- ail id: UC30; sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562; sdd.serves: G18, G20, G22 -->

- Trigger (approved) an agent moves or renames a design spec's folder, as nesting a design spec under another or giving it a new name does, or moves or renames a functional spec (`*.spec.md`).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file or the design spec's folder, and its new path.
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
- Success (approved) the functional spec, or the design spec's folder with the records beside its `README.md` and every design spec nested in it, is at the new path and gone from the old, and every statement in it keeps its ID; each reference that names it by its path or folder name, as a `<path>#<ID>` item, a path item of a `sdd.from` list, a realization key, a `verdicts.md` row, or a test name, names the new path; a design spec that moves under another parent leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms; every other reference resolves after the move to the statement it resolved to before, and one that would not, as a bare ID or a `parent#` item in the moved spec, is rewritten to name that statement by its path (UC24.1); each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (R282); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562 -->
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
  - UC30.7 (approved) the design spec moves away from a parent whose last child it was, or under a parent that had no child. The old parent loses its table of children, and the new parent gains one holding the moved spec's row (R413).
    <!-- ail id: UC30.7; sdd.from: G18, G20, G22, cyber-sdd#289 Q317 O580 -->
  - UC30.8 (induced) the spec moved is a functional spec, or a spec file that a functional spec's `implements:` names, as a design spec's `README.md` in a moved folder. A moved functional spec's own `implements:` and `tests:` paths are rewritten to name the same files from its new path, and each `implements:` path that named the moved file names its new path.
    <!-- ail id: UC30.8; sdd.from: G18, G20, G22, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562 -->

### UC31 (approved) — Settle the connections a change unsettled (A8)
<!-- ail id: UC31; sdd.from: G17, G18, G23, cyber-sdd#289 Q322, K27, cyber-sdd#289 Q325 O585; sdd.serves: G17, G18, G23 -->

- Trigger (approved) a change to a statement, its creation, update, renumbering, move, mark to be removed, or removal, or a reference rewritten, unsettled each connection on it, and the agent evaluates each one, or has a judge evaluate it, whether its relation holds.
  <!-- ail sdd.from: G17, G18, G23, cyber-sdd#289 Q322, K27, cyber-sdd#289 Q325 O585 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G17, G18, G23, cyber-sdd#289 Q265 O454 -->
- Inputs (approved) the unsettled connection, named by its two ends, and for one that is strained, the amendment to the end the agent chooses to repair.
  <!-- ail sdd.from: G17, G18, G23, cyber-sdd#289 Q322, cyber-sdd#289 Q325 O585 -->
- Success (approved) each connection the agent found holding is settled through the command; each one found strained is discharged by amending one of its ends through the commands, the end being the agent's choice (the repair direction), and is then settled; the command evaluates no connection (N16); and the state the graph settles into is the same whichever end of a connection changed first.
  <!-- ail sdd.from: G17, G18, G23, cyber-sdd#289 Q322, cyber-sdd#289 Q280, K27, cyber-sdd#289 Q325 O585 -->
- Extensions:
  - UC31.1 (induced) the connection the agent names is not unsettled, or its two ends are connected by no reference. The command says so and changes nothing.
    <!-- ail id: UC31.1; sdd.from: G17, G18, G23, cyber-sdd#289 Q322 -->
  - UC31.2 (induced) the amendment that discharges a strained connection changes a statement, so it unsettles each connection on that statement, the discharged one among them. Each is reported unsettled and settled in turn as this use case says.
    <!-- ail id: UC31.2; sdd.from: G17, G18, G23, cyber-sdd#289 Q322 -->
  - UC31.3 (induced) the reference that makes an unsettled connection is removed before the connection is settled, as when the agent repairs a citer of a statement marked to be removed (UC21.12). The connection is gone, and nothing reports it unsettled.
    <!-- ail id: UC31.3; sdd.from: G17, G18, G23, cyber-sdd#289 Q322, UC21.12 -->
  - UC31.4 (induced) the registry was changed by another writer between the command's read and its write. The command writes nothing and names the file that changed.
    <!-- ail id: UC31.4; sdd.from: G17, G18, G23, cyber-sdd#289 F124 -->
  - UC31.5 (induced) the agent evaluates an unsettled connection, finds it strained, and declines it, giving a reason, rather than amending either end. The command settles it with no amendment and records the reason (R432); a connection the agent has not evaluated stays unsettled (R419).
    <!-- ail id: UC31.5; sdd.from: G17, G18, G23, K27, cyber-sdd#289 Q322, cyber-sdd#289 Q325 O585, cyber-sdd#289 F185 -->

## Criteria

### UC18

- R303 (induced) when an agent creates a statement through the command in a design spec, the statement exists in its spec with the next ID of its prefix, one past the highest that prefix ever had in the project's tree of design specs (R385), and its line, its annotation, and its record entry are all written by that one command run or none of them is.
  <!-- ail id: R303; sdd.from: UC18, cyber-sdd#289 Q279, cyber-sdd#289 F129, cyber-sdd#289 Q315 O565; sdd.serves: G18, G17 -->
- R304 (induced) when the statement an agent creates carries a reference that is a path to no file or an item of no recognized kind, names the statement itself, or cites an ID that names no statement, the command refuses it as R384 says, names each such reference, and changes no file.
  <!-- ail id: R304; sdd.from: UC18.1, cyber-sdd#289 F168; sdd.serves: G18, G19 -->
- R305 (induced) when the line an agent gives breaks the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R305; sdd.from: UC18.2; sdd.serves: G18 -->
- R306 (induced) when an agent asks to create a statement under an ID that was used before and removed, the command refuses it and offers the next ID of its prefix (R303); the command never offers or accepts an ID that V3 would flag.
  <!-- ail id: R306; sdd.from: UC18.3, cyber-sdd#289 F130, cyber-sdd#289 Q290, cyber-sdd#289 F146, cyber-sdd#289 F157; sdd.serves: G18, G20 -->
- R403 (induced) when an agent asks to create a statement under an ID that a statement of the project's tree of design specs holds now (R385), the command refuses it, names the statement that holds it, offers the next ID of its prefix (R303), and changes no file.
  <!-- ail id: R403; sdd.from: UC18.6, cyber-sdd#289 F164, cyber-sdd#289 Q315 O565; sdd.serves: G18 -->
- R404 (approved) when an agent asks to create a statement under an ID that no statement holds or held but that is not the next ID of its prefix, the command refuses it, offers the next ID (R303), and changes no file.
  <!-- ail id: R404; sdd.from: UC18.7, cyber-sdd#289 F164, cyber-sdd#289 Q304 O540; sdd.serves: G18 -->

- R342 (approved) when an agent runs the command through the package's `sdd` command line or through the `spec-controller` skill's script, the same input gives the same result and the same change to the spec set.
  <!-- ail id: R342; sdd.from: UC18, UC23, cyber-sdd#289 Q265 O454; sdd.serves: G18, G19 -->

- R345 (approved) when `spec-controller` or `code-controller` changes a statement or a reference of a spec, creates, removes, moves, or renames a spec file or a design spec's folder, or settles a connection, it does so only through the commands, so none of their writes bypasses the graph's check; the migration converts files once, not through the command, and its output then passes the check.
  <!-- ail id: R345; sdd.from: UC18, UC20, UC21, UC22, UC25, cyber-sdd#289 F104, cyber-sdd#289 Q302 O534, cyber-sdd#289 F170, UC26, UC27, UC30, UC31, cyber-sdd#289 F186; sdd.serves: G18 -->
- R364 (induced) when a file a command is about to write, a spec file, the registry, or any other file the change rewrites, was changed by another writer after the command read it, the command writes no file and names the file that changed.
  <!-- ail id: R364; sdd.from: UC18.5, UC20.7, UC21.10, UC22.9, UC25.5, UC26.4, UC27.3, UC29.3, UC30.5, cyber-sdd#289 F124, UC31.4; sdd.serves: G18 -->
- R365 (induced) when an agent creates a statement through the command in a functional spec (`*.spec.md`), the statement gets the next number of its prefix, as `E`, one past the highest that prefix ever had in that file, and its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7) are all written by that one command run or none of them is.
  <!-- ail id: R365; sdd.from: UC18, cyber-sdd#289 F129, cyber-sdd#289 F161; sdd.serves: G18, G17 -->
- R384 (approved) when a command's write would create an invalid reference, or leave one among the references it touches (those it adds, rewrites, or drops, and those that cite a statement it removes, renumbers, or moves), the command refuses it; an invalid reference already present elsewhere in the spec set does not block the write, and the check goes on reporting it.
  <!-- ail id: R384; sdd.from: UC18, UC20, UC21, UC22, UC25, UC26, cyber-sdd#289 Q281 O488, cyber-sdd#289 F138; sdd.serves: G18, G19 -->
- R391 (induced) when a command changes a statement or a reference, or creates, removes, or moves a spec file or folder, the registry holds the result afterwards for each statement whose references are all valid, with each ID the change removed or renumbered away among its retired IDs; a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new (R395), so the registry never holds an invalid reference; and the registry is written in the same all-or-nothing change as the files (R320).
  <!-- ail id: R391; sdd.from: UC18, UC20, UC21, UC22, UC25, UC26, UC27, UC30, cyber-sdd#289 Q290, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q298 O527, cyber-sdd#289 Q303 O539; sdd.serves: G23, G18 -->
- R412 (approved) when a command would add a reference to a statement marked to be removed (R406, R405), on a statement it creates, by an update that adds a reference, or by naming it as a removal's successor, the command refuses, names the cited statement and its mark, and changes no file; a reference that already cites the statement does not block a command, and the check reports it as R410 says.
  <!-- ail id: R412; sdd.from: UC18.9, UC20.9, UC21.15, cyber-sdd#289 Q311 O555; sdd.serves: G18, G20 -->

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

- R310 (induced) when an agent updates a statement's text or state through the command, the statement's annotation and record entry agree with the change, and every reference it carries that resolved before still resolves.
  <!-- ail id: R310; sdd.from: UC20, cyber-sdd#289 Q281 O488; sdd.serves: G18, G19 -->
- R311 (induced) when an agent adds a reference to a statement, the reference is added if it resolves and is not the statement's own ID; otherwise the command refuses it as R384 says, names it, and changes no file.
  <!-- ail id: R311; sdd.from: UC20.1, cyber-sdd#289 F168; sdd.serves: G18, G19 -->
- R312 (induced) when an agent removes a reference the statement does not carry, the command says so and changes nothing.
  <!-- ail id: R312; sdd.from: UC20.2; sdd.serves: G18 -->
- R313 (induced) when an update would break the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R313; sdd.from: UC20.3; sdd.serves: G18 -->
- R314 (induced) when an update keeps a statement's ID, every statement that cites it is unchanged and still resolves.
  <!-- ail id: R314; sdd.from: UC20.4; sdd.serves: G18, G17 -->
- R348 (induced) when an agent adds a reference the statement already carries, the command says so and changes nothing.
  <!-- ail id: R348; sdd.from: UC20.6, cyber-sdd#289 F108; sdd.serves: G18 -->
- R402 (induced) a line that carries references but no ID, a use case's field bullet or a spec's outcome sentence, is addressed by the use case's ID and the field's label, or by the spec file for its outcome sentence; the commands update it and rewrite its references as they do a statement's, the read lists it among a statement's citers by that address (R307), and its record paragraph goes to the use case's record entry, or for an outcome sentence to the record entry of its section.
  <!-- ail id: R402; sdd.from: UC19, UC20, UC21, UC22, UC25, cyber-sdd#289 F159; sdd.serves: G18, G17 -->

- R343 (approved) when the caller directs a change to a statement, as in `delete id X`, the command carries it out as told when the graph stays valid, whatever the statement's state, and judges neither the state nor who may change it.
  <!-- ail id: R343; sdd.from: UC20, cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19; sdd.serves: G18 -->

### UC21

- R315 (induced) when an agent removes a statement and names its successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor instead, as R282 says.
  <!-- ail id: R315; sdd.from: UC21, cyber-sdd#289 F137; sdd.serves: G20, R282 -->
- R316 (induced) when an agent removes a statement and names no successor, and nothing cites it (R409), whether it is marked to be removed or not, the command removes it as R317 says and retires its ID, and no item citing it remains; the command drops no citing item itself (R406).
  <!-- ail id: R316; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 Q307 O547; sdd.serves: G20, R282 -->
- R317 (induced) when a statement is removed, its line, its annotation, its record entry, and for an `E` ID of a functional spec the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7) are gone, and each citing statement's record entry gets the paragraph R282 requires.
  <!-- ail id: R317; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 F161; sdd.serves: G20, G18, R282 -->
- R318 (induced) after a removal, the check of the graph reports no reference to the removed ID, in any design or functional spec, realization key, verdict row, or test name; a range that spans the ID without ending on it does not cite it (R351).
  <!-- ail id: R318; sdd.from: UC21.2; sdd.serves: G20, G19, G22 -->
- R319 (induced) when the successor named does not resolve, is the removed statement, or is itself removed, the command refuses and changes no file.
  <!-- ail id: R319; sdd.from: UC21.1; sdd.serves: G20, G18 -->
- R320 (induced) when a command that writes more than one file, the registry among them (a creation, an update, a removal, a renumbering, a move, or the creation, removal, or move of a spec file or folder), cannot be completed for any file it touches, or would create or leave an invalid reference among the references it touches (R384), the failure is found before any file is written, every file stays as it was, the registry holding at most the files' state recorded before the change (R394), and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R320; sdd.from: UC18.8, UC20.8, UC21.4, UC22.3, UC25.3, UC26.5, UC27.4, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109, cyber-sdd#289 F105, cyber-sdd#289 Q281 O488, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, cyber-sdd#289 Q296 O521, cyber-sdd#289 F165, UC30.6; sdd.serves: G18, G20 -->
- R321 (approved) when the ID a removal or a renumbering names is an end of a cited range, the command refuses, names the range, and changes no file; the caller then directs the rewrite through update.
  <!-- ail id: R321; sdd.from: UC21.3, UC22.2, cyber-sdd#289 Q270 O464, cyber-sdd#289 Q285 O496; sdd.serves: G20 -->
- R322 (induced) when a command names an item that does not exist, a statement to update, remove, renumber, or move, a spec file or section to create a statement in, a destination spec to move a statement to, a spec file to remove, or a spec file or folder to move, the command says which item does not exist and changes no file; a destination spec that does not exist can be created first through the command (R377).
  <!-- ail id: R322; sdd.from: UC18.4, UC20.5, UC21.5, UC22.4, UC25.1, UC27.1, cyber-sdd#289 F108, cyber-sdd#289 F105, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, UC30.1; sdd.serves: G18 -->
- R349 (induced) when the statement an agent asks to remove, renumber, or move holds others, a use case with its extensions or a heading over criteria, the command refuses, names what it holds, and changes no file.
  <!-- ail id: R349; sdd.from: UC21.6, UC22.7, UC25.4, cyber-sdd#289 F108, cyber-sdd#289 F120, cyber-sdd#289 F105, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150; sdd.serves: G18, G20 -->
- R351 (approved) when a removed or renumbered ID lies inside a cited range without being an end, the range is left as it is, and the check reports it valid and not a citation of that ID.
  <!-- ail id: R351; sdd.from: UC21.8, UC22.8, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q285 O496; sdd.serves: G20, G19 -->
- R367 (induced) when an agent removes a statement and names its successor, and a list that cited the removed ID already holds the successor, the list holds the successor once after the rewrite, as `G20, R282` becomes `R282` when G20 is removed with R282 as its successor.
  <!-- ail id: R367; sdd.from: UC21.9, cyber-sdd#289 F123; sdd.serves: G20, G18 -->
- R369 (induced) when an agent removes a statement, each test name, `verdicts.md` row, and realization key (a `<path>#R<n>` heading and an Untraced line) that cites its ID cites the successor instead, and a row and a key are removed when no successor is named, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R369; sdd.from: UC21, cyber-sdd#289 Q278 O484; sdd.serves: G18, G20, G22 -->
- R406 (approved) when an agent removes a statement and names no successor while something still cites it, the command does not remove it: it marks the statement to be removed with an annotation marker, leaves its state as it was, names every citer with its kind, file, and line, and changes no citer; it never completes the removal on its own, and a removal that R321 refuses is refused as R321 says.
  <!-- ail id: R406; sdd.from: UC21.12, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q271 O466; sdd.serves: G20, G18 -->
- R407 (approved) when an agent removes, naming no successor, a statement marked to be removed while a citer of it remains, the command refuses, names each remaining citer, and changes no file.
  <!-- ail id: R407; sdd.from: UC21.13, cyber-sdd#289 Q307 O547; sdd.serves: G18, G20 -->
- R408 (approved) when an agent directs the command to keep a statement marked to be removed, the command removes the mark, and the statement keeps its ID, its state, and its citers.
  <!-- ail id: R408; sdd.from: UC21.14, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q310 O553; sdd.serves: G18 -->
- R409 (approved) a statement's own `verdicts.md` row and realization key do not count as its citers for R406, R407, and R316: they never hold back its removal, and when it is removed with no successor they are removed with it (R369).
  <!-- ail id: R409; sdd.from: UC21, UC21.12, cyber-sdd#289 Q307 O547, cyber-sdd#289 Q309 O551; sdd.serves: G18, G22 -->

### UC22

- R323 (induced) when an agent renumbers a statement, it carries the new ID in its line, annotation, and record entry, and for an `E` ID of a functional spec in the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7); each `sdd.from` and `sdd.serves` item that cited the old ID, in every design and functional spec, cites the new ID, except a range that holds the old ID without it being an end (R351); each realization key, `verdicts.md` row, and test name that cited it cites the new ID as R370 says; and each citing statement's record entry gets the paragraph R282 requires for a statement replaced by another.
  <!-- ail id: R323; sdd.from: UC22, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 F142, cyber-sdd#289 F161; sdd.serves: G20, G18, R282 -->
- R324 (induced) when the new ID is in use, or was used before and removed, the command refuses and changes no file.
  <!-- ail id: R324; sdd.from: UC22.1; sdd.serves: G18, G20 -->
- R326 (induced) after a renumbering, the check of the graph reports no reference to the old ID, in any design or functional spec, realization key, verdict row, or test name; a range that holds the old ID without ending on it does not cite it, and the check reports it valid (R351).
  <!-- ail id: R326; sdd.from: UC22, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q278 O484; sdd.serves: G19, G20 -->
- R353 (induced) when the new ID of a renumbering has another prefix than the old one, or names a place in another spec, the command refuses and changes no file.
  <!-- ail id: R353; sdd.from: UC22.5, cyber-sdd#289 F108; sdd.serves: G18, G20 -->
- R354 (induced) when the new ID of a renumbering is the old ID, the command says so and changes nothing.
  <!-- ail id: R354; sdd.from: UC22.6, cyber-sdd#289 F108; sdd.serves: G18 -->
- R370 (induced) when an agent renumbers a statement, each test name, `verdicts.md` row, and realization key (a `<path>#R<n>` heading and an Untraced line) that cites the old ID cites the new ID, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R370; sdd.from: UC22, cyber-sdd#289 Q278 O484; sdd.serves: G18, G20, G22 -->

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
- R333 (induced) the check covers every `sdd.from` and `sdd.serves` item and every realization key, `verdicts.md` row, and test name that cites a statement's ID, and says which reference kinds it covered, so a pass is not read as covering more.
  <!-- ail id: R333; sdd.from: UC23.6, cyber-sdd#289 Q278 O484; sdd.serves: G22 -->
- R334 (induced) the check judges the spec files as they are when it runs: after a file is edited by hand, its result reflects the edit, whatever the registry holds.
  <!-- ail id: R334; sdd.from: UC23, cyber-sdd#289 Q290; sdd.serves: G23 -->
- R335 (approved) when a spec file was edited by hand without the command, and the edit left an invalid reference, the check reports it as it reports any other, and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: R335; sdd.from: UC23.4, cyber-sdd#289 Q267 O458; sdd.serves: G18, G19 -->
- R336 (induced) when a bare ID matches more than one file, the check reports it as ambiguous with its candidates, and does not count it valid.
  <!-- ail id: R336; sdd.from: UC23.5; sdd.serves: G19, G21 -->
- R355 (induced) when the part of the spec set the caller names names no spec file or folder, the check says so and does not report the set valid.
  <!-- ail id: R355; sdd.from: UC23.7, cyber-sdd#289 F108; sdd.serves: G19 -->
- R356 (induced) when the check runs on a part of the spec set, a reference in the part that cites a statement outside it is resolved against the whole spec set, as when no part is named.
  <!-- ail id: R356; sdd.from: UC23.8, cyber-sdd#289 F108; sdd.serves: G19 -->
- R362 (approved) the repository's verify script runs the check, so a hand edit that leaves an invalid reference fails verify.
  <!-- ail id: R362; sdd.from: UC23.4, ../../.research/spec-integrity/conclusion.md, ../../.research/spec-integrity/evidence.md E07, cyber-sdd#289 Q279; sdd.serves: G19, G18 -->
- R363 (approved) each invalid reference the check reports names its file and line and, when the registry knows it, what the reference resolved to before; the check proposes no repair (N16).
  <!-- ail id: R363; sdd.from: UC23, cyber-sdd#289 Q292 O512, cyber-sdd#289 Q280, cyber-sdd#289 F144, cyber-sdd#289 F167, cyber-sdd#289 F187; sdd.serves: G19 -->
- R373 (induced) when a spec file's statement form or annotation is broken so the check cannot read the file as statements, the check reports the file and the line and does not report the set valid.
  <!-- ail id: R373; sdd.from: UC23.9, cyber-sdd#289 F125; sdd.serves: G19 -->
- R374 (induced) when one reference list holds the same item twice, the check reports it as an invalid reference with its file and line.
  <!-- ail id: R374; sdd.from: UC23.10, cyber-sdd#289 F123, cyber-sdd#289 Q286 O498; sdd.serves: G19 -->
- R375 (induced) when a realization key, a `verdicts.md` row, or a test name cites an ID that names no statement, the check reports it with its file and line.
  <!-- ail id: R375; sdd.from: UC23.11, cyber-sdd#289 Q278 O484; sdd.serves: G19, G22 -->
- R387 (induced) the test names the check scans are those of the test files each functional spec of the project lists as its tests, and an ID in a test name resolves against the functional spec that lists the file, as a bare ID written in that spec resolves (R339); a test file that no functional spec lists is not scanned, and the check's list of covered kinds says so (R333).
  <!-- ail id: R387; sdd.from: UC23.11, cyber-sdd#289 F143; sdd.serves: G22, G19 -->
- R388 (approved) when the files and the registry disagree, as after a hand edit, the check reports each difference with its file and line and the value the registry held, and proposes no fix: the agent decides it (N16).
  <!-- ail id: R388; sdd.from: UC23.12, cyber-sdd#289 Q293 O514; sdd.serves: G23, G19 -->
- R392 (induced) when the project has no registry yet, the check judges the files as they are, says that no registry exists, and reports no difference.
  <!-- ail id: R392; sdd.from: UC23.13, cyber-sdd#289 Q290; sdd.serves: G23, G19 -->
- R398 (approved) when the files and the registry differ and every reference the check covers is valid, the check's outcome is valid, it lists each difference, and the repository's verify script passes.
  <!-- ail id: R398; sdd.from: UC23.12, cyber-sdd#289 Q299 O528, cyber-sdd#289 F158; sdd.serves: G23, G19 -->
- R399 (approved) when an ID labels two items of the project's tree of design specs (R385, V2, R303), the check reports each item with its file and line, and its outcome is not valid; a line that lists IDs moved elsewhere, as V9 treats one, labels no item.
  <!-- ail id: R399; sdd.from: UC23.14, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565; sdd.serves: G19, G21 -->
- R400 (approved) when the registry cannot be read, as when it is corrupt, the check names the registry, still reports each invalid reference the files hold, and its outcome is not valid.
  <!-- ail id: R400; sdd.from: UC23.15, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540; sdd.serves: G23, G19 -->
- R410 (approved) when a statement is marked to be removed, in its spec file (R406) or in the registry (R405), the check reports it as a warning with each citer that remains, with the citer's kind, file, and line, or as ready for the second removal when none remains; the warning by itself does not make the check's outcome not valid, and the repository's verify script passes on it.
  <!-- ail id: R410; sdd.from: UC23.16, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q308 O549; sdd.serves: G19, G23 -->
- R411 (approved) while a design spec holds a statement marked to be removed, in its file (R406) or in the registry (R405), its readiness (parent K14) is not recorded: the readiness check reports the spec not ready and names each such statement.
  <!-- ail id: R411; sdd.from: UC23.16, cyber-sdd#289 Q308 O549, K14; sdd.serves: G19 -->
- R420 (approved) when a connection is unsettled (R419), the check reports it with both its ends, each a statement or a spec file, with its kind, file, and line, for the agent or a judge to evaluate; the check does not evaluate it, the unsettled connection by itself does not make the check's outcome not valid, and the repository's verify script passes on it.
  <!-- ail id: R420; sdd.from: UC23.17, cyber-sdd#289 Q322, cyber-sdd#289 Q280, cyber-sdd#289 Q325 O585, cyber-sdd#289 F183; sdd.serves: G19, G23, G17 -->
- R421 (approved) while a design spec holds an end of an unsettled connection (R419), its readiness (parent K14) is not recorded: the readiness check reports the spec not ready and names each such connection with both its ends.
  <!-- ail id: R421; sdd.from: UC23.17, cyber-sdd#289 Q323 O581, K14; sdd.serves: G19 -->

### UC24

- R337 (approved) a reference item written `<path>#<ID>`, as `session#R42` or `spec-integrity/registry#R394`, where the part after the `#` is a statement ID (a prefix and a number) and the path is the design spec's folder under `.agents/spec/`, at any depth (`spec-integrity/registry` for `spec-integrity/registry/README.md`), resolves to that ID in that design spec; the last folder name alone, as `registry#R394`, names the same design spec when no other design spec of the project has a folder of that name; the form is the one realization keys use (parent R195, R254), and the `#` tells it from a bare ID and from a path.
  <!-- ail id: R337; sdd.from: UC24.1, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567; sdd.serves: G21 -->
- R338 (induced) a bare ID that follows, in the same reference list, an ID qualified by a spec (as `session/README.md R42`) or by a feature (as `session#R42`) names an item of the same spec as that qualified ID; a decision or issue qualifier, as in `cyber-sdd#289 Q280`, does not carry forward to a bare ID after it.
  <!-- ail id: R338; sdd.from: UC24.2, cyber-sdd#289 F140, cyber-sdd#289 Q154 O381; sdd.serves: G21 -->
- R339 (induced) a bare ID that matches the citing file and also a file it lists under `implements:` is refused with a request for a qualifier, and is never resolved to one of them.
  <!-- ail id: R339; sdd.from: UC24.3; sdd.serves: G21 -->
- R340 (approved) when the part after the `#` of a reference item is a statement ID, a path before the `#` that names no design spec of the project, or a last folder name that more than one design spec of the project has, is refused, and the candidates are named; `parent` is not refused (R386, R414).
  <!-- ail id: R340; sdd.from: UC24.4, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567, cyber-sdd#289 F187; sdd.serves: G21 -->
- R341 (induced) the commands, the check, and the spec's validation (V2 and parent R295) resolve a reference the same way: an item one of them accepts is one each of the others accepts, and one it refuses is one each of the others refuses.
  <!-- ail id: R341; sdd.from: UC24, cyber-sdd#289 F141, cyber-sdd#289 Q291; sdd.serves: G21, G18, G19 -->
- R385 (approved) references resolve within one project, the folder that holds the `.agents/spec/` folder (a package in this repository): a statement ID names one item within the project's tree of design specs, the root design spec and every design spec nested below it at any depth (R413, V2, R303); a bare statement ID in a file of a design spec resolves through the chain of connections between each design spec and its parent (R413), to an item of that design spec, of a design spec above it at any height up to the root, or of one below it at any depth, and the lookup names one statement; a bare ID of a design spec outside that chain, as a sibling's, does not resolve, and is written `<path>#<ID>` (R337); a `Q` or `O` label is checked by its form only, as parent R295 checks it; an item of another project is written qualified by where it lives (as `cyber-sdd#289 Q280`), and the commands and the check resolve an item with no such qualifier only within the citing file's project. The check of a duplicate ID is R399's.
  <!-- ail id: R385; sdd.from: UC24, UC24.6, cyber-sdd#289 Q289 O504, Council 2026-12-19, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565, UC24.9, cyber-sdd#289 Q319 O579, cyber-sdd#289 F187; sdd.serves: G21, G19, R295 -->
- R386 (approved) a reference item written `parent#<ID>` in a file of a design spec below the root resolves to that ID in the nearest design spec above the citing file's own design spec, the one whose folder holds that spec's folder: in a file of `spec-integrity/registry/`, `parent#R394` names R394 of `spec-integrity`; an ID of a design spec further up the chain needs no `parent#` (R385).
  <!-- ail id: R386; sdd.from: UC24.5, cyber-sdd#289 F139, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q319 O579, cyber-sdd#289 F187; sdd.serves: G21 -->
- R413 (approved) a project's design specs form one tree: the root design spec in `.agents/spec/` and every design spec nested below it, at any depth, each in a folder inside the folder of the design spec it is a child of; a design spec at any depth may have children of its own; a design spec's link to its parent's terms and its table of children are its connections (K27) to its parent and to its children; and the commands, the check, and the spec's validation know no kind of design spec: each rule about a design spec's parent applies to every design spec that has a parent, through its link to the parent's terms, and each rule about its children to every design spec that has children, through its table of children, so a design spec that has both is held to both.
  <!-- ail id: R413; sdd.from: UC23, UC24, UC26, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q317 O580, cyber-sdd#289 Q319 O579; sdd.serves: G18, G19, G21 -->
- R414 (induced) a reference item written `parent#<ID>` in a file that belongs to no design spec below the root, a file of the root design spec's folder or a file outside `.agents/spec/`, resolves to that ID in the project's root design spec: a realization key `## parent#R6` in the root's realization and a functional spec's `**serves:** parent#R36` both name an item of the root.
  <!-- ail id: R414; sdd.from: UC24.8, cyber-sdd#289 F139, R195, R286; sdd.serves: G21 -->
- R401 (induced) a reference item written `<name>#<number>`, where the part after the `#` is a number, as `cyber-sdd#289`, is an issue or pull request reference checked by its form (parent R295), not a feature reference, even when a feature folder has the same name as the repository; it is never refused as a feature that matches no folder.
  <!-- ail id: R401; sdd.from: UC24.7, cyber-sdd#289 F152; sdd.serves: G21 -->

### UC25

- R357 (induced) when an agent moves a statement to another design spec of its project's tree (R385), the statement, its annotation, and its record entry are in the destination and gone from the source, and its ID is unchanged; each `sdd.from` and `sdd.serves` item that qualified it by the source spec now qualifies it by the destination; each bare item that cites it and would no longer resolve, as one in the source when the destination is the source's sibling, now names the destination by its path, `<destination path>#<ID>` (R337); every other such item that cites it still resolves; each item the moved statement carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of a statement of the source outside the destination's chain of parents and children (R385) or a path relative to the source's folder, is rewritten to name the same statement by its path (R337) or the same file by its path from the destination, and the moved statement's record entry gets a paragraph naming the old item and the new one; its realization key and `verdicts.md` row move and its test names still cite it, as R376 says; and each citing statement whose item was rewritten gets a record paragraph naming the old item and the new one (R282).
  <!-- ail id: R357; sdd.from: UC25, cyber-sdd#289 F105, cyber-sdd#289 F122, cyber-sdd#289 F142, cyber-sdd#289 F162, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q316 O567, UC25.6, cyber-sdd#289 F172; sdd.serves: G18, G20 -->
- R359 (induced) when the destination is not a design spec of the source's project tree (R385), or already holds the ID, the command refuses and changes no file.
  <!-- ail id: R359; sdd.from: UC25.2, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565; sdd.serves: G18 -->
- R376 (induced) when an agent moves a statement to another design spec of its project's tree (R385), each `verdicts.md` row and realization key for it is in the destination spec's records and gone from the source's, and each test name that cites its ID still cites it, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R376; sdd.from: UC25, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q315 O565; sdd.serves: G18, G20, G22 -->

### UC26

- R377 (induced) when an agent creates a spec file through the command, a design spec's `README.md`, a child file of a spec, or a functional spec (`*.spec.md`), the file exists in its place with its title; a design spec with its outcome sentence and, for a child, its link to the parent's terms and its row in the parent's table of children; a functional spec naming the design specs it implements; and the change creates no invalid reference (R384).
  <!-- ail id: R377; sdd.from: UC26, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q281 O488, cyber-sdd#289 F138, cyber-sdd#289 Q282 O490, cyber-sdd#289 F145; sdd.serves: G18, G22 -->
- R378 (induced) when the spec file an agent asks to create, or its folder, already exists, the command refuses, names it, and changes no file.
  <!-- ail id: R378; sdd.from: UC26.1, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R379 (induced) when the parent spec an agent names for a new child does not exist, the command refuses, names it, and changes no file.
  <!-- ail id: R379; sdd.from: UC26.2, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R380 (induced) when an agent asks to create a child spec, or to move or rename a design spec, with a folder name that is that of a delivery or a layer (V13), the command refuses and changes no file.
  <!-- ail id: R380; sdd.from: UC26.3, UC30.4, cyber-sdd#289 Q278 O484; sdd.serves: G18 -->
- R426 (induced) when an agent creates a design spec through the command whose folder name is the last folder name of another design spec of the project, each reference that named that other design spec by its last folder name alone (R337) is rewritten to name it by its full path, each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (R282), and the change is all-or-nothing as R320 says.
  <!-- ail id: R426; sdd.from: UC26.7, cyber-sdd#289 F174, cyber-sdd#289 Q313 O562; sdd.serves: G18, G21 -->
- R428 (approved) when a command gives a design spec its first child, by creating the child (R377) or by moving a design spec under it (R415), the design spec gains a table of children holding that child's row; when a command takes its last child away, by removing the child (R381) or by moving it under another parent (R415), the design spec loses its table of children; a design spec's link to its parent's terms and its parent's table of children always name the parent it is in.
  <!-- ail id: R428; sdd.from: UC26.6, UC27.6, UC30.7, cyber-sdd#289 Q317 O580; sdd.serves: G18, G22 -->
- R431 (induced) a design spec's link to its parent's terms and each row of a table of children, the connections between spec files (G17, R413), are created, moved, and removed only by the commands that create, remove, and move spec files and folders (R377, R381, R415), which keep them naming the parent and the children each design spec has (R428); no command leaves one unsettled, and the check reports none unsettled (R420); the check verifies each as a reference, and reports a link or a row that names no spec file with its file and line, as R329 says.
  <!-- ail id: R431; sdd.from: UC26, UC27, UC30, UC23, R428, G17, cyber-sdd#289 F184; sdd.serves: G17, G18, G19 -->

### UC27

- R381 (induced) when an agent removes a spec file through the command, the file is gone with the records beside it (its changes, realization, and verdict files) and, for a child, its row in the parent's table of children, and no reference cites a statement of it.
  <!-- ail id: R381; sdd.from: UC27, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502; sdd.serves: G18, G22 -->
- R383 (approved) when a statement in the spec file an agent asks to remove is cited from another file, another spec file, or a realization key, a `verdicts.md` row, or a test name outside the records removed with the file, the command refuses, names each such statement with its citers, and changes no file.
  <!-- ail id: R383; sdd.from: UC27.2, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 F151; sdd.serves: G18, G22 -->
- R418 (induced) when the spec file an agent asks to remove is a design spec's `README.md` and its folder holds design specs nested below it (R413), the command refuses, names each nested design spec, and changes no file.
  <!-- ail id: R418; sdd.from: UC27.5, R349, cyber-sdd#289 Q313 O562; sdd.serves: G18, G22 -->

### UC29

- R394 (approved) when a command that changes the spec set runs and the files and the registry differ, the command first writes into the registry each statement of the files whose references are all valid, with its references, and retires each ID the registry held that the files no longer hold, except one that something still cites, which the registry keeps marked to be removed and whose ID is not yet retired (R405), then carries out its change; a statement that still holds an invalid reference is kept as R395 says.
  <!-- ail id: R394; sdd.from: UC29, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q298 O527, cyber-sdd#289 F157, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q312 O557; sdd.serves: G23, G18 -->
- R395 (approved) when a command that changes the spec set runs and a statement in the files holds an invalid reference, as after a hand edit, that statement keeps its previous registry value, or is absent from the registry when it is new, until it is repaired, so the registry never holds an invalid reference; the command is not refused for it, and refuses only as R384 says.
  <!-- ail id: R395; sdd.from: UC29.1, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q298 O527, cyber-sdd#289 F156, cyber-sdd#289 Q303 O539; sdd.serves: G23, G18, G19 -->
- R396 (approved) when a command that changes the spec set runs in a project with no registry, the command first creates the registry from the files, leaving out each statement that holds an invalid reference and taking in the rest, with every ID the spec set's history shows removed among its retired IDs (V3), then carries out its change.
  <!-- ail id: R396; sdd.from: UC29, cyber-sdd#289 Q295 O520, cyber-sdd#289 Q303 O539; sdd.serves: G23, G20 -->
- R397 (approved) when the registry cannot be read, as when it is corrupt, a command that changes the spec set refuses, names the registry, and changes no file.
  <!-- ail id: R397; sdd.from: UC29.2, cyber-sdd#289 F156, cyber-sdd#289 Q304 O540; sdd.serves: G23, G18 -->
- R405 (approved) when a command brings the registry up to date and a statement the registry holds is gone from the files while a statement the files hold still cites it, the registry keeps it, marked to be removed, and does not retire its ID as R394 retires the others; a statement the files hold cites what its text in the files cites and, while it keeps its previous registry value (R395), what that kept value cites; a statement gone from the files cites nothing, so it keeps no other statement in the registry; once no statement the files hold cites it, by its text or by its kept value, the next command that brings the registry up to date retires its ID; so the registry never holds an invalid reference.
  <!-- ail id: R405; sdd.from: UC29.4, cyber-sdd#289 Q303 O539, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587, cyber-sdd#289 F187; sdd.serves: G23, G18 -->
- R427 (induced) when a command brings the registry up to date (R394, R405), only a statement the files hold counts as a citer of a statement gone from the files, by its text in the files or by the previous registry value it keeps (R395, R405), neither of which the update changes: when A cites B, or A and B cite each other, and both were removed by hand, both are retired in that same update; so the registry the update leaves does not depend on the order in which the statements are taken.
  <!-- ail id: R427; sdd.from: UC29.5, cyber-sdd#289 F180, cyber-sdd#289 Q324 O583, cyber-sdd#289 Q326 O587; sdd.serves: G23, G18 -->

### UC30

- R415 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, it is at the new path, with the records beside it and every design spec nested in it, and gone from the old; every statement in it keeps its ID; each reference that names it by its path or folder name, a `<path>#<ID>` item, a path item of a `sdd.from` list, a realization key, a `verdicts.md` row, or a test name, names the new path; a design spec moved under another parent leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms; every other reference resolves to the statement it resolved to before, and one that would not, as a bare ID or a `parent#` item in the moved spec, is rewritten to name that statement by its path (R337); each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (R282); and the change is all-or-nothing as R320 says.
  <!-- ail id: R415; sdd.from: UC30, cyber-sdd#289 Q313 O562; sdd.serves: G18, G20, G22 -->
- R416 (approved) when the new path of a spec file or folder an agent moves or renames already exists, the command refuses, names it, and changes no file.
  <!-- ail id: R416; sdd.from: UC30.2, cyber-sdd#289 Q313 O562; sdd.serves: G18 -->
- R417 (induced) when the new path cannot hold what moves, for a design spec a folder that is neither the project's `.agents/spec/` nor a design spec's folder in it, or a folder inside the one being moved, for a functional spec a name that does not end in `.spec.md`, or when what the agent names is the project's root design spec, the command refuses, says which, and changes no file.
  <!-- ail id: R417; sdd.from: UC30.3, cyber-sdd#289 Q313 O562, R385; sdd.serves: G18 -->
- R429 (induced) when an agent moves or renames a functional spec through the command, its own `implements:` and `tests:` paths are rewritten to name the same files from its new path; and when a command moves or renames a spec file that a functional spec's `implements:` names, a design spec's `README.md` with its folder or a functional spec, each such `implements:` path names the new path; in the same all-or-nothing change as R320 says.
  <!-- ail id: R429; sdd.from: UC30.8, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562; sdd.serves: G18, G22 -->

### UC31

- R419 (approved) when a command creates, updates, renumbers, moves, marks to be removed, or removes a statement, or rewrites a reference, each connection on that statement (G17), each reference between it and another statement or a spec file, whether it cites the statement or the statement carries it, is unsettled, and so is each connection whose reference the command rewrote; a reference with an end that is not a statement or a spec file, as a test name, is not a connection and is not unsettled (G17); when a command brings the registry up to date (R394) and a statement's value there changes, as after a hand edit, each connection on it is unsettled the same way; the registry holds each unsettled connection, by its two ends, until the agent settles it or the reference that makes it is gone; and the command evaluates none of them (N16).
  <!-- ail id: R419; sdd.from: UC31, UC18, UC20, UC21, UC22, UC25, UC29, UC30, cyber-sdd#289 Q322, cyber-sdd#289 Q280, K27, cyber-sdd#289 Q325 O585, cyber-sdd#289 F183; sdd.serves: G17, G23, G18 -->
- R422 (approved) when the agent directs the command to settle an unsettled connection without declining it (R432), the command settles it, so the registry no longer holds it unsettled and the check no longer reports it, and changes no spec file; the command does not judge whether the connection's relation holds (N16, R343).
  <!-- ail id: R422; sdd.from: UC31, cyber-sdd#289 Q322, cyber-sdd#289 Q280, cyber-sdd#289 Q325 O585, UC31.5, cyber-sdd#289 F185; sdd.serves: G17, G23 -->
- R423 (approved) a strained connection is discharged by amending one of its ends through the commands, either end, as the agent chooses; the amendment unsettles each connection on the amended statement, the discharged one among them (R419), and the agent then settles each as R422 says.
  <!-- ail id: R423; sdd.from: UC31, UC31.2, cyber-sdd#289 Q322, K27, cyber-sdd#289 Q325 O585; sdd.serves: G17, G18 -->
- R424 (approved) a change to either end of a connection unsettles it the same way, and settling holds no record of which end changed, so the state the registry holds once every unsettled connection is settled does not depend on which end changed first.
  <!-- ail id: R424; sdd.from: UC31, cyber-sdd#289 Q322, K27, cyber-sdd#289 Q325 O585; sdd.serves: G17, G23 -->
- R425 (approved) when the agent directs the command to settle a connection that is not unsettled, or names two ends that no reference connects, the command says so and changes nothing.
  <!-- ail id: R425; sdd.from: UC31.1, cyber-sdd#289 Q322, cyber-sdd#289 Q325 O585; sdd.serves: G18 -->
- R430 (approved) when the reference that makes an unsettled connection is removed before the connection is settled, as when the agent repairs a citer of a statement marked to be removed (R406), the connection is gone: the registry no longer holds it and the check does not report it.
  <!-- ail id: R430; sdd.from: UC31.3, cyber-sdd#289 Q322, UC21.12, cyber-sdd#289 Q325 O585; sdd.serves: G17, G23 -->
- R432 (induced) when the agent directs the command to decline an unsettled connection, giving a reason, the command settles it with no amendment to either end, so the registry no longer holds it unsettled and the check no longer reports it, and records the reason as R433 says; the command judges neither the reason nor whether the connection's relation holds (N16, R343); a decline that gives no reason is refused and changes nothing.
  <!-- ail id: R432; sdd.from: UC31.5, K27, cyber-sdd#289 Q322, cyber-sdd#289 Q325 O585, cyber-sdd#289 F185; sdd.serves: G17, G23 -->
- R433 (assumed) the command records a decline's reason (R432) as a paragraph in the record entry of the statement at the end of the connection that the agent names, naming the connection's other end and the reason.
  <!-- ail id: R433; sdd.from: UC31.5, R432, cyber-sdd#289 F185; sdd.serves: G17 -->

## Open questions

- Q320: (kept open by the Council's choice, cyber-sdd#289 Q320 O575) C9 of the criteria: this spec holds several specs' worth of use cases and criteria. Its split into a reference-resolution child and an interim-registry child (cyber-sdd#289 Q301 O532) is made with the built commands as their first real use (cyber-sdd#289 Q314 O563), so the spec stays whole until then.