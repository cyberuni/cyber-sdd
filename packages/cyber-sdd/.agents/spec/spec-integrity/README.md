<!-- ail 1.0 -->

# Spec integrity

(approved) The Council and every agent change the spec set only through a complete graph of its statements and references, so no change leaves a reference broken.
  <!-- ail sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q150, cyber-sdd#289 Q152 O378 -->

Terms /#{K1..K11, K13} are in the parent, [SDD](../README.md), and hold here. A bare ID names an item of this file; an item of the parent, the project's root design spec, is cited `/#<ID>`, as /#R282, and several of its items as one braced group, as /#{R282, R295}. This spec carries out /#{R282, R295} for the agents that write specs. It is the first feature to cover every change to a spec.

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
- G21 (approved) A reference names what the author means: a feature's design spec can be named by the feature's name; a qualifier covers the one ID written after it, or the braced group written after it and nothing beyond, as in `session#{R42, R43}`, where R42 and R43 are both session's; a bare ID outside a group names an item of the citing file only, wherever it sits in the list; a decision or issue item qualifies nothing; and a spec names an item of a spec file by the key its key record declares for that file, never by a bare ID: a functional spec through its `implements:`, as `ctl#E60`, and a design spec, for an item of a functional spec, through its `implementedBy:`.
  <!-- ail id: G21; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q152 O378, cyber-sdd#289 Q154 O381, cyber-sdd#289 Q154 O383, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q341 O617, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680; sdd.serves: A1, A8 -->
- G22 (approved) Every reference in the spec set is covered by the graph and none is invalid. The first increment covers the `sdd.from` and `sdd.serves` reference edges and the references outside the spec files that cite a statement's ID, which are the test names that cite criterion IDs, the verdict record rows (a design spec's `verdicts.md` and a functional spec's `<name>.verdicts.md`), and the realization keys (`<feature>#R<n>` headings and Untraced lines); the other reference kinds (edge-legend cites, qualified IDs in prose, file links, decisions) follow.
  <!-- ail id: G22; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q347 O632; sdd.serves: A1, A8 -->
- G23 (approved) A registry for each project holds the graph's current state, its statements, its references, and the IDs retired from it, and no other history, until an AIL syntax tree replaces it (N18). The check judges the files as they are, and reports each place where they and the registry disagree.
  <!-- ail id: G23; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q155 O385, cyber-sdd#289 Q290, cyber-sdd#289 Q293 O514, Council 2026-12-19; sdd.serves: A1, A8 -->

## Non-goals

- N11 (approved) Deciding what a statement says, what state it holds, or who may change a settled statement. That is `spec-controller`'s, and the Council's; the command carries out what it is told.
  <!-- ail id: N11; sdd.from: cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19 -->
- N12 (approved) Moving the graph out of cyber-sdd now, to [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), its long-term home. It is built here for now to get it working.
  <!-- ail id: N12; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q153, cyber-sdd#289 Q274 O473, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N13 (approved) Keeping a history of removed or renumbered statements in the graph, or any lifecycle edge between them. The graph checks the current state only; the record entries of `changes.md` are outside the graph and keep naming a removed ID and what replaced it (R317, /#R282).
  <!-- ail id: N13; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- N14 (approved) An adopt command that takes in a hand edit that bypassed the command. The check reports the edit and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: N14; sdd.from: cyber-sdd#289 Q267 O458; sdd.serves: A1, A8 -->
- N15 (approved) Detecting an ID reused for a different statement. The check of V3 against git stays the guard against reusing an ID.
  <!-- ail id: N15; sdd.from: cyber-sdd#289 Q268 O460, cyber-sdd#289 Q279; sdd.serves: A1, A8 -->
- N16 (approved) Judging whether a citer still fits after the text of a cited statement changes, or any other judgment of a statement's content. The agent makes that judgment and then makes the right command call (N11, R343).
  <!-- ail id: N16; sdd.from: cyber-sdd#289 Q280, ../../../../../.research/spec-integrity/conclusion.md, N11, R343; sdd.serves: A1, A8 -->
- N17 (approved) Covering G22's later increments in this spec's criteria. The reference kinds outside the first increment are the edge-legend cites, the qualified IDs in prose, the bare IDs in prose (such as the `(R342)` in a use case's Entry points), the file links other than those the commands keep current, and the decision IDs; no criterion here requires the commands or the check to cover them. The file links the commands keep current are a spec's link to its parent's terms, the rows of a table of children (R413, R438), a functional spec's `implements:` and `tests:` paths, and a design spec's `implementedBy:` paths (R440).
  <!-- ail id: N17; sdd.from: cyber-sdd#289 Q283 O492, cyber-sdd#289 F147, G22, cyber-sdd#289 Q317, cyber-sdd#289 F175, cyber-sdd#289 Q363 O680; sdd.serves: A1, A8 -->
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
- Success (induced) the statement carries the change, its annotation and record entry agree with it, every reference it carries that resolved before still resolves, to the statement it resolved to before, and a reference it adds goes into its list as R482 says.
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 Q281 O488 -->
- Extensions:
  - UC20.1 (induced) the change adds a reference that does not resolve, or one that names the statement itself. The command refuses, names the reference, and changes no file.
    <!-- ail id: UC20.1; sdd.from: G18, G19 -->
  - UC20.2 (induced) the change removes a reference the statement does not carry in any form that names the same item (UC23.10), the reference given read on its own. The command says so and changes nothing.
    <!-- ail id: UC20.2; sdd.from: G18, G19, cyber-sdd#289 F231 -->
  - UC20.3 (induced) the change would break the statement form. The command refuses, says what is wrong, and changes no file.
    <!-- ail id: UC20.3; sdd.from: G18, G19 -->
  - UC20.4 (induced) the statement is cited elsewhere and the change keeps its ID. Its citers are untouched and stay valid.
    <!-- ail id: UC20.4; sdd.from: G18, G19 -->
  - UC20.5 (induced) the statement the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC20.5; sdd.from: G18, G19, cyber-sdd#289 F108 -->
  - UC20.6 (induced) the change adds a reference the statement already carries, in the same form or another that names the same statement (UC23.10), as `../spec.md#R282` added to a child's statement that carries `/#R282`. The command says so and changes nothing.
    <!-- ail id: UC20.6; sdd.from: G18, G19, cyber-sdd#289 F108, cyber-sdd#289 Q350 O637 -->
  - UC20.7 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC20.7; sdd.from: G18, G19, cyber-sdd#289 F124 -->
  - UC20.8 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC20.8; sdd.from: G18, G19, cyber-sdd#289 F165 -->
  - UC20.9 (approved) the change adds a reference to a statement marked to be removed (UC21.12). The command refuses, names the cited statement and its mark, and changes no file.
    <!-- ail id: UC20.9; sdd.from: G18, G19, cyber-sdd#289 Q311 O555 -->
  - UC20.12 (induced) the change removes from a reference list an ID that a range of the list covers, as R3 from a list that holds `R1..R5`, whether or not the ID is also written on its own. The command does not guess a new range: it refuses, names the range, and changes no file; the caller then rewrites the range through update.
    <!-- ail id: UC20.12; sdd.from: G18, G19, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464 -->

### UC21 (induced) — Remove a statement and repair its citers (A8)
<!-- ail id: UC21; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent removes a statement that no longer holds, naming the statement that succeeds it, or none.
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, and its successor's ID (the one it was replaced by) or the word none.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement, its annotation, and its record entry are gone and its ID is retired; when a successor is named, each `sdd.from` and `sdd.serves` item that cited it now cites the successor, each citing statement's record entry names the removed ID and what replaced it (/#R282), each test name outside the spec files that cites it cites the successor, naming it once, and the removed statement's own `verdicts.md` row and realization key are dropped while the successor keeps its own (R369); when none is named, the removal is made only once nothing cites it (UC21.12), and its own `verdicts.md` row and realization key go with it (R369); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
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
  - UC21.8 (approved) a citation is a range of IDs and the removed ID lies inside it without being an end, such as R3 in `R1..R5`. The range is left as it is: it resolves by its two ends (/#R295).
    <!-- ail id: UC21.8; sdd.from: G20, G18, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q279, cyber-sdd#289 Q284 O494, cyber-sdd#289 Q359 -->
  - UC21.9 (induced) the removal names a successor and a citing list already holds it, in the same form or another that names the same statement (UC23.10), as `G20, /#R282` when G20 is removed with /#R282 as its successor. The rewrite leaves one item in that list, the one it already held: `/#R282`, and in a child of the root, `../spec.md#R282` from `G20, ../spec.md#R282`; when the two are members of one braced group (UC24.18), the group keeps the successor once, as `session#{R42, R43}` in another spec becomes `session#R43` when session's R42 is removed with session's R43 as its successor; and the citing statement's record paragraph names the item dropped.
    <!-- ail id: UC21.9; sdd.from: G20, G18, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F230, cyber-sdd#289 Q352 O641, Council 2026-12-19, cyber-sdd#289 Q372 O682 -->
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

- Trigger (induced) an agent moves a statement to a new ID, as the tidy of steer does (/#N5).
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the new ID.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement carries the new ID in its line, annotation, and record entry, and every citation of the old ID, in every spec, cites the new one, except a range that holds the old ID without it being an end, which is left as it is (UC22.8); each citing statement's record entry names the old ID and what replaced it (/#R282); and each test name, `verdicts.md` row, and realization key outside the spec files that cites the old ID cites the new one (R370).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484 -->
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
  - UC23.10 (approved) one list holds the same item twice: two items that name the same statement, whether written alike, as `/#R282, /#R282`, or in different forms, as `/#R282, ../spec.md#R282` in a child of the root; two items that cover a statement in common, wherever each sits in the list, as an ID a range covers, R3 in `R1..R5, R3` or in `R3, G18, R1..R5`, two ranges that overlap, as `R1..R5, R4..R8`, or a range inside another, as `R1..R5, R2..R4`; or any other item written alike, as `cyber-sdd#289 F108, cyber-sdd#289 F108`. It is reported as a duplicate, a failure of its own kind told apart from an invalid reference, with its file and line, and the check's outcome is not valid; the format command removes it (UC33). An ID or a range next to a range's end, as R6 in `R1..R5, R6`, covers no statement in common with it and is not a duplicate; the format command merges it (UC33).
    <!-- ail id: UC23.10; sdd.from: G19, G22, G23, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F229, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, Council 2026-12-19, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q366 O664 -->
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

### UC24 (induced) — Name a reference the way the author means it (A8)
<!-- ail id: UC24; sdd.from: G21, G18; sdd.serves: G21, G18 -->

- Trigger (induced) an agent writes a reference by a design spec's path or folder name, or relative to the citing file, or by a key its spec's key record declares (a functional spec's `implements:`, a design spec's `implementedBy:`), or as `/#<ID>` for the root design spec, or as a qualifier over a braced group, or as a bare ID; or a command writes one (UC24.17).
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q331, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q373 O679, cyber-sdd#289 Q363 O680 -->
- Entry points (induced) none of its own: the commands, the check, and the spec's validation resolve every reference the same way (R341).
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 F141 -->
- Inputs (induced) a reference item as written in a `sdd.from` or `sdd.serves` list, or in a row of a verdict record (UC24.16), and the file that holds it.
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 F217 -->
- Success (induced) the item resolves to the statement its author means, or is refused as ambiguous with a request for a qualifier; and a reference a command writes is in the one form UC24.17 gives.
  <!-- ail sdd.from: G21, G18, cyber-sdd#289 Q353 O643 -->
- Extensions:
  - UC24.1 (approved) the item is written `<path>#<ID>`, as `session#R42` or `spec-integrity/registry#R394`, the form realization keys use (/#{R195, R254}), where the part after the `#` is a statement ID (a prefix and a number) and the path is the design spec's folder under `.agents/spec/`, at any depth (`spec-integrity/registry` for `spec-integrity/registry/spec.md`); the last folder name alone, as `registry#R394`, names the same design spec when no other design spec of the project has a folder of that name. It resolves to that ID in that design spec, and the `#` tells it from a bare ID and from a path.
    <!-- ail id: UC24.1; sdd.from: G21, G18, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567, Council 2026-12-19 -->
  - UC24.3 (approved) a bare ID in a functional spec is also an ID of a file its `implements:` declares. It names the citing file's item, and is not refused as ambiguous; a bare ID never names an item of an `implements:` file, which is named `<key>#<ID>` (UC24.12), and one that names no item of the citing file does not resolve.
    <!-- ail id: UC24.3; sdd.from: G21, G18, cyber-sdd#289 Q335 O608 -->
  - UC24.4 (approved) the item is in the design spec path form of UC24.1, `<path>#<ID>` with a statement ID after the `#`, and the path names no design spec of the project, or is a last folder name that more than one design spec of the project has. It is refused and the candidates are named. An item whose part before the `#` is `/` (UC24.8), an item beginning `./` or `../` (UC24.10), and an item whose part before the `#` is a key the citing spec's key record declares (UC24.12, UC24.19) are not in that form, and are not refused this way; an item whose part before the `#` is `parent` is in that form unless it is such a key (UC24.5).
    <!-- ail id: UC24.4; sdd.from: G21, G18, cyber-sdd#289 Q277 O480, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q331, cyber-sdd#289 Q335 O608, cyber-sdd#289 F213, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q360, cyber-sdd#289 Q361, cyber-sdd#289 Q373 O679, cyber-sdd#289 Q363 O680 -->
  - UC24.5 (approved) the item is written `parent#<ID>`. `parent` has no built-in meaning: in a functional spec whose `implements:` declares the key `parent`, the item is a `<key>#<ID>` item (UC24.12, UC24.15), and anywhere else it is in the design spec path form of UC24.1, refused as UC24.4 says when no design spec of the project has a folder named `parent`. A command writes it only through such a declared key (UC24.17), and the agent rewrites a refused one in the form UC24.17 gives.
    <!-- ail id: UC24.5; sdd.from: G21, G18, cyber-sdd#289 F139, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q361 -->
  - UC24.6 (approved) the item names something outside the citing file's project. It is written qualified by where it lives, as `cyber-sdd#289 Q280`; an item with no such qualifier resolves only within the project.
    <!-- ail id: UC24.6; sdd.from: G21, G18, cyber-sdd#289 Q289 O504 -->
  - UC24.7 (induced) the part after the `#` is a number, as in `cyber-sdd#289`. The item is an issue or pull request reference, `<repository>#<number>`, checked by its form (/#R295), and it is not refused as a feature that matches no folder. A feature folder with the same name as the repository changes nothing: the form decides.
    <!-- ail id: UC24.7; sdd.from: G21, G18, cyber-sdd#289 F152 -->
  - UC24.8 (approved) the item is written `/#<ID>`, a `/` before the `#` and a statement ID after it, or `/#` over a braced group (UC24.18), in any file of the project: a design spec's file, as `/#R282` in `spec-integrity`, a file of the root design spec's folder, as the root realization's key `## /#R6`, or a file outside `.agents/spec/`. The `/` names the root of the project's tree of design specs, as an absolute import names a package's root; no design spec's folder can be named `/`, and a shell passes `/#R282` on as written where it reads an unquoted `#R282` as the start of a comment. It names that ID in the project's root design spec, and it is the form a command writes for an item of the root design spec outside a functional spec (UC24.17). An item written `#<ID>`, with nothing before the `#`, is no form a reference takes and does not resolve.
    <!-- ail id: UC24.8; sdd.from: G21, G18, cyber-sdd#289 F139, /#{R195, R286}, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q373 O679, cyber-sdd#289 F246 -->
  - UC24.10 (approved) the item is written relative to the citing file, beginning `./` or `../`, as `./child/spec.md#R5` or `../spec.md#R195`: a path to a spec file followed by `#` and a statement ID, a path to a file of a research dossier followed by `#` and the ID of an item of that file, as an evidence item `E07` in `evidence.md`, or a path to a file. It resolves from the citing file's folder, as an import statement's relative path does: to that ID in the spec file the path names, to that item of the dossier's file, or to the file. A path that names no file, or an ID that names no statement or item of that file, does not resolve.
    <!-- ail id: UC24.10; sdd.from: G21, G18, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q343 O622, Council 2026-12-19 -->
  - UC24.11 (approved) the item is a bare statement ID, or a bare range, outside any braced group (UC24.18). It is local wherever it sits in the list: it names an item of the citing spec file only, and never one of a file the citing spec's key record declares (UC24.3, UC24.19). An item of another spec is named by the design spec's folder path (UC24.1), by `/#<ID>` for the root design spec (UC24.8), by a key the citing spec's key record declares (UC24.12, UC24.19), or by a reference relative to the citing file, `<relative path>#<ID>` (UC24.10), as an import names another module, each over one ID or a braced group (UC24.18); a command writes it in the one form UC24.17 gives. A bare ID that names no item of the citing file does not resolve.
    <!-- ail id: UC24.11; sdd.from: G21, G18, cyber-sdd#289 Q319, cyber-sdd#289 Q331, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q373 O679 -->
  - UC24.12 (approved) the item is written `<key>#<ID>` in a functional spec, where `<key>` is a key its `implements:` declares and the part after the `#` is a statement ID. In a functional spec whose `implements:` declares `root: ../../.agents/spec/spec.md` and `ctl: ../../skills/spec-controller/spec-controller.spec.md`, `E5` names its own E5, `ctl#E60` names E60 of `spec-controller.spec.md`, and `root#R199` names R199 of the root design spec. A braced group after the key, as `ctl#{E60, E61}`, names items of that file (UC24.18); `parent` is a key only when the record declares it (UC24.15), and `/#<ID>` for the root design spec (UC24.8) and a reference relative to the citing file (UC24.10) still resolve. When the implemented file moves, only its path in the `implements:` record is rewritten, and each `<key>#<ID>` reference stays as it is (UC30.10).
    <!-- ail id: UC24.12; sdd.from: G21, G18, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q361, Council 2026-12-19, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q373 O679 -->
  - UC24.13 (approved) a functional spec's `implements:` is a list of paths, or one of its entries declares no key. `implements:` is a record from each key to the path of a file the spec implements or cites by key, every entry with its key; a list, or an entry with no key, is reported with its file and line.
    <!-- ail id: UC24.13; sdd.from: G21, G18, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q356 O650, cyber-sdd#289 F244 -->
  - UC24.14 (approved) a key a functional spec's `implements:` or a design spec's `implementedBy:` declares is the last folder name of a design spec of the project, as `session`, and its path names another spec. The key is refused, so `session#R5` never names two things in that file; a key whose path names that same design spec is accepted. A number after the `#` still makes the item an issue or pull request reference (UC24.7).
    <!-- ail id: UC24.14; sdd.from: G21, G18, cyber-sdd#289 Q337 O611, cyber-sdd#289 Q363 O680 -->
  - UC24.15 (approved) a key a functional spec's `implements:` or a design spec's `implementedBy:` declares is `parent`. It is an ordinary key (UC24.12), refused unless its path names the root design spec.
    <!-- ail id: UC24.15; sdd.from: G21, G18, cyber-sdd#289 Q335 O608, UC24.14, cyber-sdd#289 Q339 O613, cyber-sdd#289 Q361, cyber-sdd#289 Q363 O680 -->
  - UC24.16 (induced) the item is a bare ID in a row of a verdict record, a design spec's `verdicts.md`, as the root's, or a functional spec's `<name>.verdicts.md`, or in the annotation of an edge line of a design spec's realization (/#R285). It names an item of the spec file the record is recorded beside, the `spec.md` in the same folder or `<name>.spec.md`, as a bare ID written in that file does (UC24.11); one that names no item of that file does not resolve.
    <!-- ail id: UC24.16; sdd.from: G21, G22, cyber-sdd#289 F217, Council 2026-12-19, cyber-sdd#289 F242 -->
  - UC24.17 (approved) a command adds a reference or rewrites one, in a `sdd.from` or `sdd.serves` list, in a test name, or in a realization key or an Untraced line (UC18, UC20, UC21, UC22, UC25, UC26, UC30, UC32, UC33). It writes it in one form, by what it names: an item of the citing file as a bare ID, the citing file of a test name being the functional spec it resolves against, and of a verdict record row or a realization edge's annotation the spec file it is recorded beside; a realization key or an Untraced line as `<folder path>#R<n>`, the design spec's full folder path from the project's `.agents/spec/` folder, as `spec-integrity/registry#R5`, and as `/#R<n>` for the root design spec (UC24.8); in a design spec's file, an item of another design spec as `<folder path>#<ID>`, the full folder path, as `a/b#UC1` for `.agents/spec/a/b/`, an item of the root design spec as UC24.8 says, and an item of a functional spec as `<key>#<ID>` through its `implementedBy:` (UC24.19); in a functional spec, or a test name that resolves against one, an item of another spec file as `<key>#<ID>` through its `implements:` (UC24.12); the key record's entry added when it declares none (R473); an item of a file that is not a spec as a path relative to the citing file (UC24.10); and the items of one file under one qualifier as one braced group, one such item alone without braces (UC24.18). The other forms stay valid when read: the check reports no item for its form while it resolves.
    <!-- ail id: UC24.17; sdd.from: G21, G18, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q355, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q357, cyber-sdd#289 Q360, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q373 O679, cyber-sdd#289 Q363 O680, cyber-sdd#289 F235, cyber-sdd#289 F245 -->
  - UC24.18 (approved) the item is a qualifier followed by a braced group, `<qualifier>#{<member>, <member>}`, as `session#{R42, R43}`, `/#{R195, R286}`, `ctl#{E60, E61}`, or `session#{R1..R5, R9}`, where the qualifier is one UC24.1, UC24.8, UC24.10, UC24.12, or UC24.19 accepts and each member is a statement ID or a range of them. Each member names what it would name written alone after that qualifier. A qualifier covers the one ID after it, or the braced group after it, and nothing else in the list: a bare ID outside a group is local wherever it sits (UC24.11), and a decision or issue item, as `cyber-sdd#289 Q280`, qualifies nothing. A range of another file is written in a group, as `session#{R1..R5}`; an item with a qualifier before a range outside braces, as `session#R1..R5`, or on a range's end, as `/#K1../#K11`, is no form a reference takes and does not resolve, nor does an empty group or a group with a member that is not a statement ID or a range.
    <!-- ail id: UC24.18; sdd.from: G21, G18, cyber-sdd#289 Q372 O682, cyber-sdd#289 F237, cyber-sdd#289 F241 -->
  - UC24.19 (approved) the item is written `<key>#<ID>`, or with the key over a braced group (UC24.18), in a design spec's file, where `<key>` is a key the design spec's `implementedBy:` declares: a record, at the top of the design spec's file, from each key to the path of a functional spec of the project that the design spec cites by key, as one that implements it, every entry with its key. It names that ID in the functional spec the key's path names; a bare ID never names an item of an `implementedBy:` file (UC24.11), and a path relative to the citing file (UC24.10) still resolves. A record written as a list, an entry with no key, or an entry whose path names no functional spec of the project is reported with its file and line; the record need not agree with what that functional spec's `implements:` declares. When the functional spec moves, only its path in the record is rewritten, and each `<key>#<ID>` reference stays as it is (UC30.10).
    <!-- ail id: UC24.19; sdd.from: G21, G18, cyber-sdd#289 Q363 O680 -->

### UC25 (induced) — Move a statement to another spec (A8)
<!-- ail id: UC25; sdd.from: G18, G20, cyber-sdd#289 F105; sdd.serves: G18, G20 -->

- Trigger (induced) an agent moves a statement from one design spec to another of the project's tree of design specs (R413), as a split of a spec into a child does, or from one functional spec to another (UC25.8).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 F221 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the spec it moves to.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105 -->
- Success (approved) the statement, its annotation, and its record entry are in the destination spec and gone from the source; it takes the next ID of its prefix in the destination (R303), and its old ID is retired in the source; every reference to it, a `sdd.from` or `sdd.serves` item, a realization key, a `verdicts.md` row, or a test name, is rewritten to name it by its new ID in the destination, as an editor updates every use of a moved name: each bare citation of it in the source, since a bare ID is local (UC24.11), now names it by the destination's folder path, `<destination folder path>#<new ID>` (UC24.1), or as UC25.11 says when the destination is the root design spec, and each qualified reference that named the source spec for it now names it in the destination, each written in the form UC24.17 gives; each reference the moved statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.7); each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (/#R282); each `verdicts.md` row and realization key for it is with the destination and gone from the source (R376); and the change is made in every file it touches, or in none when it is refused before any file is written.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F122, cyber-sdd#289 Q278 O484, cyber-sdd#289 F162, cyber-sdd#289 Q316 O567, cyber-sdd#289 F172, cyber-sdd#289 Q340 O615, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643 -->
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
  - UC25.7 (induced) a reference the moved statement carries would no longer resolve from the destination to what it resolved to before, as a bare ID that names an item of the source (UC24.11) or a relative reference (UC24.10). The command rewrites it to name the same item in the form UC24.17 gives from the destination, an item of the root design spec as UC25.11 says, and the moved statement's record entry gets a paragraph naming the old reference and the new one.
    <!-- ail id: UC25.7; sdd.from: G18, G20, cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q331, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643 -->
  - UC25.8 (induced) the statement is a functional spec's, and the destination is another functional spec of the project. It moves as the Success says: its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R365), and its old ID is retired in the source; each reference to it, a `sdd.from` or `sdd.serves` item, a row of the source's verdict record, or a test name, names it by its new ID in the form UC24.17 gives: a bare citation in the source, since a bare ID is local (UC24.11), and a `<key>#<ID>` citation (UC25.10) become `<key>#<new ID>` through the key the citer's key record (a functional spec's `implements:`, a design spec's `implementedBy:`) declares for the destination, the entry added when it declares none (R473), and a relative one is rewritten as R436 says; its rows of the source's verdict record move to the destination's under its new ID; and each item it carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of the source or a `<key>#<ID>` item whose key the destination does not declare for the same file, is rewritten in the form UC24.17 gives from the destination, through a key the destination's `implements:` declares, added when it declares none (R473).
    <!-- ail id: UC25.8; sdd.from: G18, G20, cyber-sdd#289 F221, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680 -->
  - UC25.9 (induced) the move is between a design spec and a functional spec, either way, or moves a functional spec's statement to a destination that is not a functional spec of the project. The command refuses, names the source and the destination, and changes no file.
    <!-- ail id: UC25.9; sdd.from: G18, G20, cyber-sdd#289 F221 -->
  - UC25.10 (approved) a citer names the moved statement `<key>#<ID>` (UC24.12), in a spec file whose key record (a functional spec's `implements:`, a design spec's `implementedBy:`) declares that key for the source spec. It is rewritten `<key>#<new ID>` through the key that record declares for the destination; when it declares none, the command adds an entry for the destination to that record and says which entry it added (R473).
    <!-- ail id: UC25.10; sdd.from: G18, G20, G21, cyber-sdd#289 F219, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680 -->
  - UC25.11 (approved) a reference the move rewrites must name an item of the root design spec, which has no folder under `.agents/spec/` for UC24.1's path form to name: an item the moved statement carries, as `../spec.md#R282` carried from `spec-integrity` into its child `spec-integrity/registry`, or a citer of a statement moved to the root. It is written as UC24.8 says, as `/#R282`, never relative to the citing file and never `parent#<ID>`.
    <!-- ail id: UC25.11; sdd.from: G18, G20, G21, cyber-sdd#289 F214, cyber-sdd#289 Q345 O628, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q373 O679 -->
  - UC25.12 (induced) the move rewrites an item that a braced group holds (UC24.18) to name an item of another file, as session's R42 in `session#{R42, R43}` moved to `steer` as its R7. The rewritten item leaves the group and is written in the form UC24.17 gives, placed as R482 says, and the group keeps its other members, as `session#R43, steer#R7`; every other item names what it named before, and the citing statement's record paragraph names the rewrite.
    <!-- ail id: UC25.12; sdd.from: G18, G20, G21, cyber-sdd#289 F224, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q372 O682 -->
  - UC25.13 (induced) the statement moved is an end of a cited range, or lies inside one without being an end, as R5 or R3 in `R1..R5`. The command does not guess a new range: it refuses, names each such range, and changes no file; the caller then rewrites each such list through update, as for a removal (UC21.3).
    <!-- ail id: UC25.13; sdd.from: G18, G20, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464 -->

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
  - UC26.9 (induced) the new design spec's folder name is the last folder name of another design spec of the project, so a reference that names that other design spec by its last folder name alone (UC24.1) would become ambiguous. The command rewrites each such reference to name that design spec by its full path, and each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one.
    <!-- ail id: UC26.9; sdd.from: G18, G22, cyber-sdd#289 F174, cyber-sdd#289 Q313 O562 -->
  - UC26.10 (approved) the new design spec's folder name equals a key that a functional spec's `implements:` or a design spec's `implementedBy:` declares for another file, so that spec's `<key>#<ID>` would name two things (UC24.14). The command refuses, names the key and the spec that declares it, and changes no file; which of the two to rename is the agent's call.
    <!-- ail id: UC26.10; sdd.from: G18, G22, G21, UC24.14, cyber-sdd#289 Q342 O619, cyber-sdd#289 Q363 O680 -->
  - UC26.11 (induced) the functional spec the agent creates declares in its `implements:` a key that UC24.14 or UC24.15 refuses, or an entry with no key (UC24.13). The command refuses, names the key or the entry with no key, and changes no file.
    <!-- ail id: UC26.11; sdd.from: G18, G22, G21, cyber-sdd#289 F220 -->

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
  - UC27.5 (induced) the spec file is a design spec's `spec.md` and its folder holds design specs nested below it (R413). The command refuses, names each nested design spec, and changes no file; the agent removes or moves each one first.
    <!-- ail id: UC27.5; sdd.from: G18, G22, UC21.6, cyber-sdd#289 Q313 O562, Council 2026-12-19 -->
  - UC27.7 (induced) the design spec removed is its parent's last child. The parent loses its table of children with the child's row (R438).
    <!-- ail id: UC27.7; sdd.from: G18, G22, cyber-sdd#289 Q317, cyber-sdd#289 Q313 O562 -->
  - UC27.8 (approved) the spec file removed is a functional spec that a design spec's `implementedBy:` names, and no reference uses that entry's key, since a use blocks the removal (UC27.2). The entry is dropped from that record in the same change.
    <!-- ail id: UC27.8; sdd.from: G18, G22, cyber-sdd#289 Q363 O680 -->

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
- Success (approved) the functional spec, or the design spec's folder with the records beside its `spec.md` and every design spec nested in it, is at the new path and gone from the old, and every statement in it keeps its ID; each reference that names it by its path or folder name, as a `<path>#<ID>` item, a path item of a `sdd.from` list, a realization key, a `verdicts.md` row, or a test name, names the new path; a design spec that moves under another parent leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms; every other reference resolves after the move to the statement it resolved to before, and one that would not, as a last folder name the new name makes shared with another design spec, is rewritten to name that statement in the form UC24.17 gives, an item of the root design spec as UC30.13 says, and a relative reference as UC30.11 says; each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (/#R282); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G18, G20, G22, cyber-sdd#289 Q313 O562, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 Q353 O643, Council 2026-12-19 -->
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
  - UC30.10 (approved) the spec moved is a functional spec, or a spec file that a functional spec's `implements:` names, as a design spec's `spec.md` in a moved folder. A moved functional spec's own `implements:` and `tests:` paths are rewritten to name the same files from its new path, each `implements:` path that named the moved file names its new path, and each design spec's `implementedBy:` path that named a moved functional spec names its new path (R440); each key, and each `<key>#<ID>` reference (UC24.12, UC24.19), stays as it is.
    <!-- ail id: UC30.10; sdd.from: G18, G20, G22, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q335 O608, Council 2026-12-19, cyber-sdd#289 Q363 O680 -->
  - UC30.11 (approved) a relative reference (UC24.10) would no longer resolve after the move to the item it resolved to before: one the moved spec carries, or one elsewhere that names a moved file. It is rewritten to name the same item in the form UC24.17 gives from the citing file, a path relative to the citing file's folder only for an item of a file that is not a spec (R436).
    <!-- ail id: UC30.11; sdd.from: G18, G20, G22, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q363 O680 -->
  - UC30.12 (approved) the design spec's new last folder name equals a key that a functional spec's `implements:` or a design spec's `implementedBy:` declares for a file other than the moved design spec's `spec.md`, so that spec's `<key>#<ID>` would name two things (UC24.14). The command refuses, names the key and the spec that declares it, and changes no file; which of the two to rename is the agent's call.
    <!-- ail id: UC30.12; sdd.from: G18, G20, G22, G21, UC24.14, cyber-sdd#289 Q342 O619, Council 2026-12-19, cyber-sdd#289 Q363 O680 -->
  - UC30.13 (approved) a reference the move rewrites must name an item of the root design spec, which has no folder under `.agents/spec/` for UC24.1's path form to name, as `../spec.md#R282` in a design spec moved from directly under the root to under `spec-integrity`. It is written as UC24.8 says, as `/#R282`, never relative to the citing file and never `parent#<ID>`.
    <!-- ail id: UC30.13; sdd.from: G18, G20, G21, cyber-sdd#289 F214, cyber-sdd#289 Q345 O628, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q373 O679 -->

### UC32 (induced) — Change a spec's key record (A8)
<!-- ail id: UC32; sdd.from: G18, G21, cyber-sdd#289 F220; sdd.serves: G18, G21 -->

- Trigger (approved) an agent adds an entry to a spec's key record, a functional spec's `implements:` or a design spec's `implementedBy:`, removes one, or gives one a new key.
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q363 O680 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec file, and the key and path of the entry to add, the key of the entry to remove, or the key of the entry and its new key.
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220 -->
- Success (approved) the key record holds the change, every entry with its key (UC24.13, UC24.19); a new key replaces the old one in each `<key>#<ID>` reference that used it, in the spec file and, for a functional spec, in the test names of the test files it lists (R387), and each citing statement whose reference was rewritten has a record paragraph naming the old reference and the new one (/#R282); and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680 -->
- Extensions:
  - UC32.1 (induced) the change would declare a key that UC24.14 or UC24.15 refuses, or an entry with no key. The command refuses, names the key or the entry with no key, and changes no file.
    <!-- ail id: UC32.1; sdd.from: G18, G21, cyber-sdd#289 F220 -->
  - UC32.2 (approved) the agent removes an entry while a `<key>#<ID>` reference uses its key, in the spec file or, for a functional spec, in a test name of a test file it lists. The command refuses, names each such reference with its file and line, and changes no file; the agent rewrites each one first.
    <!-- ail id: UC32.2; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680 -->
  - UC32.3 (induced) the spec file the agent names does not exist, or the record declares no entry under the key to remove or to re-key. The command says which and changes no file.
    <!-- ail id: UC32.3; sdd.from: G18, G21, cyber-sdd#289 F220 -->
  - UC32.4 (induced) the key of the entry to add, or the new key, is one the record already declares. The command refuses, names the key, and changes no file.
    <!-- ail id: UC32.4; sdd.from: G18, G21, cyber-sdd#289 F220 -->
  - UC32.5 (induced) the path of the entry to add names no spec file of the project, or, for a design spec's `implementedBy:`, no functional spec of the project. The command refuses, names the path, and changes no file.
    <!-- ail id: UC32.5; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 Q363 O680 -->
  - UC32.6 (induced) a file the change writes was changed by another writer between the command's read and its write. The command writes no file and names the file that changed.
    <!-- ail id: UC32.6; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 F124 -->
  - UC32.7 (induced) the change cannot be completed for one file it writes, the registry among them, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC32.7; sdd.from: G18, G21, cyber-sdd#289 F220, cyber-sdd#289 F165 -->

### UC33 (induced) — Format a spec's reference lists (A8)
<!-- ail id: UC33; sdd.from: G19, G18, cyber-sdd#289 Q354 O645; sdd.serves: G19, G18 -->

- Trigger (approved) an agent formats the reference lists of the spec set, dropping their duplicates, merging their ranges, and grouping their items, as after the check reported a duplicate (UC23.10).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q372 O682 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q265 O454 -->
- Inputs (induced) the spec set, or a part of it, the spec files or folders the caller names.
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645 -->
- Success (approved) each `sdd.from` and `sdd.serves` list in what was named holds each item once: of two items that are the same item (UC23.10), the first in list order is kept; an ID a range of the list covers, and a range inside another, is dropped, as `A1..A5, A3` becomes `A1..A5`; ranges of one spec file that overlap are merged into one, as `A1..A5, A4..A8` becomes `A1..A8`; an ID or a range of the same spec file and prefix next to a range's first or last ID is merged into it, as `A1..A5, A6` becomes `A1..A6`; the items of one spec file under qualifiers written alike are gathered into one braced group, as `session#R42, G18, session#R43` becomes `session#{R42, R43}, G18` (UC24.18); formatting the result again changes nothing (R476); every other item resolves to what it resolved to before (R470); each statement whose list changed has a record paragraph naming each item dropped, merged, or gathered; and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G19, G18, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q350 O637, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 Q372 O682, cyber-sdd#289 F238 -->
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
- R311 (induced) when an agent adds a reference to a statement, the reference is added if it resolves, read as written on its own (a bare ID local, R437), and does not name the statement itself in any form (R374); it is written in the form R472 gives, naming the item the agent named, and goes into the list as R482 says, so where it sits changes neither what it names nor what any other item names (R481); and the statement's annotation and record entry agree with the change; otherwise the command refuses it as R384 says, names it, and changes no file.
  <!-- ail id: R311; sdd.from: UC20.1, cyber-sdd#289 F168, cyber-sdd#289 F227, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, UC20, cyber-sdd#289 Q372 O682, cyber-sdd#289 F236; sdd.serves: G18, G19, G21 -->
- R312 (induced) when an agent removes a reference the statement does not carry in any form that names the same item (R374), the reference given read on its own as R311 reads one to add, the command says so and changes nothing.
  <!-- ail id: R312; sdd.from: UC20.2, cyber-sdd#289 F231; sdd.serves: G18 -->
- R471 (induced) when an agent removes a reference a statement carries through the command, in whatever form the agent names it (R374), and R486 does not refuse it, the item the list holds is removed, from its braced group when a group holds it (R481), and the statement no longer carries it; its annotation and record entry agree with the change; and every other item of that reference list resolves as R470 says.
  <!-- ail id: R471; sdd.from: UC20, cyber-sdd#289 F226, cyber-sdd#289 F231, cyber-sdd#289 Q372 O682; sdd.serves: G18, G21 -->
- R486 (induced) when an agent removes from a reference list an ID that a range of the list covers, as R3 from a list that holds `R1..R5`, whether or not the ID is also written on its own, the command refuses, names the range, and changes no file; the caller then rewrites the range through update.
  <!-- ail id: R486; sdd.from: UC20.12, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464; sdd.serves: G18, G19 -->
- R313 (induced) when an update would break the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R313; sdd.from: UC20.3; sdd.serves: G18 -->
- R314 (induced) when an update keeps a statement's ID, every statement that cites it is unchanged and still resolves.
  <!-- ail id: R314; sdd.from: UC20.4; sdd.serves: G18, G17 -->
- R348 (induced) when an agent adds a reference the statement already carries, the same item as R374 says, the command says so and changes nothing.
  <!-- ail id: R348; sdd.from: UC20.6, cyber-sdd#289 F108, cyber-sdd#289 Q350 O637; sdd.serves: G18 -->
- R402 (induced) a line that carries references but no ID, a use case's field bullet or a spec's outcome sentence, is addressed by the use case's ID and the field's label, or by the spec file for its outcome sentence; the commands update it and rewrite its references as they do a statement's, the read lists it among a statement's citers by that address (R307), and its record paragraph goes to the use case's record entry, or for an outcome sentence to the record entry of its section.
  <!-- ail id: R402; sdd.from: UC19, UC20, UC21, UC22, UC25, cyber-sdd#289 F159; sdd.serves: G18, G17 -->

- R343 (approved) when the caller directs a change to a statement, as in `delete id X`, the command carries it out as told when the graph stays valid, whatever the statement's state, and judges neither the state nor who may change it.
  <!-- ail id: R343; sdd.from: UC20, cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19; sdd.serves: G18 -->

### UC21

- R315 (induced) when an agent removes a statement and names its successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor instead, as /#R282 says.
  <!-- ail id: R315; sdd.from: UC21, cyber-sdd#289 F137; sdd.serves: G20, /#R282 -->
- R316 (induced) when an agent removes a statement and names no successor, and nothing cites it (R409), whether it is marked to be removed or not, the command removes it as R317 says and retires its ID, and no item citing it remains; the command drops no citing item itself (R406).
  <!-- ail id: R316; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 Q307 O547; sdd.serves: G20, /#R282 -->
- R317 (induced) when a statement is removed, its line, its annotation, its record entry, and for an `E` ID of a functional spec the decision-graph edge label that defines it (`../../../src/spec/ids.spec.md#E7`) are gone, and each citing statement's record entry gets the paragraph /#R282 requires.
  <!-- ail id: R317; sdd.from: UC21, cyber-sdd#289 F137, cyber-sdd#289 F161; sdd.serves: G20, G18, /#R282 -->
- R318 (induced) after a removal, the check of the graph reports no reference to the removed ID, in any design or functional spec, realization key, verdict row, or test name; a range that spans the ID without ending on it does not cite it (R351).
  <!-- ail id: R318; sdd.from: UC21.2; sdd.serves: G20, G19, G22 -->
- R319 (induced) when the successor named does not resolve, is the removed statement, or is itself removed, the command refuses and changes no file.
  <!-- ail id: R319; sdd.from: UC21.1; sdd.serves: G20, G18 -->
- R320 (induced) when a command that writes more than one file, the registry among them (a creation, an update, a removal, a renumbering, a move, the creation, removal, or move of a spec file or folder, a change to a functional spec's `implements:` record, or a format of reference lists), cannot be completed for any file it touches, or would create or leave an invalid reference among the references it touches (R384), the failure is found before any file is written, every file stays as it was, the registry holding at most the files' state recorded before the change (R394), and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R320; sdd.from: UC18.8, UC20.8, UC21.4, UC22.3, UC25.3, UC26.5, UC27.4, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109, cyber-sdd#289 F105, cyber-sdd#289 Q281 O488, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, cyber-sdd#289 Q296 O521, cyber-sdd#289 F165, UC30.6, UC32.7, cyber-sdd#289 F220, UC33.7; sdd.serves: G18, G20 -->
- R321 (approved) when the ID a removal or a renumbering names is an end of a cited range, the command refuses, names the range, and changes no file; the caller then directs the rewrite through update.
  <!-- ail id: R321; sdd.from: UC21.3, UC22.2, cyber-sdd#289 Q270 O464, cyber-sdd#289 Q285 O496; sdd.serves: G20 -->
- R322 (induced) when a command names an item that does not exist, a statement to update, remove, renumber, or move, a spec file or section to create a statement in, a destination spec to move a statement to, a spec file to remove, a spec file or folder to move, a functional spec, or a key of its `implements:` record, to change (R465), or a spec file or folder to format (R474), the command says which item does not exist and changes no file; a destination spec that does not exist can be created first through the command (R377).
  <!-- ail id: R322; sdd.from: UC18.4, UC20.5, UC21.5, UC22.4, UC25.1, UC27.1, cyber-sdd#289 F108, cyber-sdd#289 F105, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150, UC30.1, UC32.3, cyber-sdd#289 F220, UC33.2; sdd.serves: G18 -->
- R349 (induced) when the statement an agent asks to remove, renumber, or move holds others, a use case with its extensions or a heading over criteria, the command refuses, names what it holds, and changes no file.
  <!-- ail id: R349; sdd.from: UC21.6, UC22.7, UC25.4, cyber-sdd#289 F108, cyber-sdd#289 F120, cyber-sdd#289 F105, cyber-sdd#289 Q285 O496, cyber-sdd#289 F150; sdd.serves: G18, G20 -->
- R351 (approved) when a removed or renumbered ID lies inside a cited range without being an end, the range is left as it is, and the check reports it valid and not a citation of that removed or renumbered ID; the range still covers each ID inside it, so the same ID written anywhere else in the list, or a range that overlaps it, is a duplicate (R374).
  <!-- ail id: R351; sdd.from: UC21.8, UC22.8, cyber-sdd#289 Q275 O475, cyber-sdd#289 Q276 O479, cyber-sdd#289 Q285 O496, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q371 O674; sdd.serves: G20, G19 -->
- R367 (induced) when an agent removes a statement and names its successor, and a list that cited the removed ID already holds the successor, the same item as R374 says, the list holds the successor once after the rewrite, in the form it already held, as `G20, /#R282` becomes `/#R282` when G20 is removed with /#R282 as its successor, and `G20, ../spec.md#R282` in a child of the root becomes `../spec.md#R282`; when the two are members of one braced group (R481), the group keeps the successor once, as `session#{R42, R43}` in another spec becomes `session#R43` when session's R42 is removed with session's R43 as its successor; and the citing statement's record paragraph names the item dropped.
  <!-- ail id: R367; sdd.from: UC21.9, cyber-sdd#289 F123, cyber-sdd#289 Q350 O637, cyber-sdd#289 F230, cyber-sdd#289 Q352 O641, Council 2026-12-19, cyber-sdd#289 Q372 O682; sdd.serves: G20, G18 -->
- R369 (approved) when an agent removes a statement, its own `verdicts.md` row and realization key (a `<path>#R<n>` heading and an Untraced line) are removed, whether a successor is named or not, and the successor keeps its own; when a successor is named, each test name that cites the removed ID cites the successor instead, naming it once when it already names the successor, and the successor's record entry gets a paragraph naming each row, key, and test-name item dropped; all in the same all-or-nothing change as the spec files (R320).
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

- R323 (induced) when an agent renumbers a statement, it carries the new ID in its line, annotation, and record entry, and for an `E` ID of a functional spec in the decision-graph edge label that defines it (`../../../src/spec/ids.spec.md#E7`); each `sdd.from` and `sdd.serves` item that cited the old ID, in every design and functional spec, cites the new ID, except a range that holds the old ID without it being an end (R351); each realization key, `verdicts.md` row, and test name that cited it cites the new ID as R370 says; and each citing statement's record entry gets the paragraph /#R282 requires for a statement replaced by another.
  <!-- ail id: R323; sdd.from: UC22, cyber-sdd#289 Q276 O479, cyber-sdd#289 F122, cyber-sdd#289 F142, cyber-sdd#289 F161; sdd.serves: G20, G18, /#R282 -->
- R324 (induced) when the new ID of a renumbering is in use in the statement's spec file, or was used there before and removed, the command refuses and changes no file.
  <!-- ail id: R324; sdd.from: UC22.1, cyber-sdd#289 Q334 O604, cyber-sdd#289 F207; sdd.serves: G18, G20 -->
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
- R374 (approved) when one reference list holds the same item twice, the check reports it as a duplicate with its file and line, a failure told apart from an invalid reference, and its outcome is not valid: two items that resolve to the same statement whatever form each is written in, as `/#R282, ../spec.md#R282` in a child of the root; two items that cover a statement in common, wherever each sits in the list, as an ID a range covers, R3 in `R1..R5, R3` or in `R3, G18, R1..R5`, two ranges that overlap, as `R1..R5, R4..R8`, or a range inside another, as `R1..R5, R2..R4`; or any other item written alike, as `cyber-sdd#289 F108, cyber-sdd#289 F108`. An ID or a range next to a range's end, as R6 in `R1..R5, R6`, covers no statement in common with it and is not reported.
  <!-- ail id: R374; sdd.from: UC23.10, cyber-sdd#289 F123, cyber-sdd#289 Q286 O498, cyber-sdd#289 Q350 O637, cyber-sdd#289 F229, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, Council 2026-12-19, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q366 O664; sdd.serves: G19 -->
- R375 (induced) when a realization key, a row of a verdict record (a design spec's `verdicts.md` or a functional spec's `<name>.verdicts.md`, resolved as R450 says), or a test name cites an ID that names no statement, the check reports it with its file and line.
  <!-- ail id: R375; sdd.from: UC23.11, cyber-sdd#289 Q278 O484, cyber-sdd#289 F217; sdd.serves: G19, G22 -->
- R480 (induced) the `Inputs` cell of a verdict record row, as `packages/cyber-sdd/.agents/spec/README.md#R284@20bfa1496ff6`, lists the row's hash inputs (`../../../src/verdicts/hash.spec.md`), not references: the graph holds none of its entries, the check does not resolve them, and no command rewrites them; when a statement an entry names is removed, renumbered, or moved, the row goes stale (/#R196), and the check does not report it invalid.
  <!-- ail id: R480; sdd.from: UC23, UC24.16, cyber-sdd#289 F243, ../../../src/verdicts/hash.spec.md; sdd.serves: G22, G19 -->
- R387 (induced) the test names the check scans are those of the test files each functional spec of the project lists as its tests, and an ID in a test name resolves against the functional spec that lists the file, as an item written in that spec resolves: a bare ID to that spec's own item (R437, R339), and `<key>#<ID>` to the item of the file its `implements:` declares under that key (R445); a test file that no functional spec lists is not scanned, and the check's list of covered kinds says so (R333).
  <!-- ail id: R387; sdd.from: UC23.11, cyber-sdd#289 F143, cyber-sdd#289 Q335 O608; sdd.serves: G22, G19 -->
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
- R411 (approved) while a design spec holds a statement marked to be removed, in its file (R406) or in the registry (R405), its readiness (/#K14) is not recorded: the readiness check reports the spec not ready and names each such statement.
  <!-- ail id: R411; sdd.from: UC23.16, cyber-sdd#289 Q308 O549, /#K14; sdd.serves: G19 -->

### UC24

- R337 (approved) a reference item written `<path>#<ID>`, as `session#R42` or `spec-integrity/registry#R394`, where the part after the `#` is a statement ID (a prefix and a number) and the path is the design spec's folder under `.agents/spec/`, at any depth (`spec-integrity/registry` for `spec-integrity/registry/spec.md`), resolves to that ID in that design spec; the last folder name alone, as `registry#R394`, names the same design spec when no other design spec of the project has a folder of that name; the form is the one realization keys use (/#{R195, R254}), and the `#` tells it from a bare ID and from a path.
  <!-- ail id: R337; sdd.from: UC24.1, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567; sdd.serves: G21 -->
- R339 (approved) a bare ID in a functional spec that is also an ID of a file its `implements:` declares resolves to the citing file's item and is not refused as ambiguous; a bare ID never resolves to an item of an `implements:` file, which is named `<key>#<ID>` (R445).
  <!-- ail id: R339; sdd.from: UC24.3, cyber-sdd#289 Q335 O608; sdd.serves: G21 -->
- R340 (approved) a reference item in the design spec path form of R337, `<path>#<ID>` with a statement ID after the `#`, whose path names no design spec of the project, or is a last folder name that more than one design spec of the project has, is refused, and the candidates are named; an item is not in that form, and is not refused this way, when the part before the `#` is `/` (R414), when it begins `./` or `../` (R435), or when the part before the `#` is a key the citing spec's key record declares (R445, R487); an item whose part before the `#` is `parent` is in that form unless it is such a key (R386).
  <!-- ail id: R340; sdd.from: UC24.4, cyber-sdd#289 Q277 O480, cyber-sdd#289 F139, cyber-sdd#289 F152, cyber-sdd#289 Q316 O567, cyber-sdd#289 F187, cyber-sdd#289 Q331, cyber-sdd#289 Q335 O608, cyber-sdd#289 F213, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q360, cyber-sdd#289 Q361, cyber-sdd#289 Q373 O679, cyber-sdd#289 Q363 O680; sdd.serves: G21 -->
- R341 (induced) the commands, the check, and the spec's validation (V2 and /#R295) resolve a reference the same way: an item one of them accepts is one each of the others accepts, and one it refuses is one each of the others refuses.
  <!-- ail id: R341; sdd.from: UC24, cyber-sdd#289 F141, cyber-sdd#289 Q291; sdd.serves: G21, G18, G19 -->
- R385 (approved) references resolve within one project, the folder that holds the `.agents/spec/` folder (a package in this repository): a statement ID is unique within its spec file, design or functional, and not across the project's tree of design specs, so two spec files may each hold the same ID and each file numbers its own (R303, R365, R444); a `Q` or `O` label is checked by its form only, as /#R295 checks it; an item of another project is written qualified by where it lives (as `cyber-sdd#289 Q280`), and the commands and the check resolve an item with no such qualifier only within the citing file's project. The check of a duplicate ID is R399's.
  <!-- ail id: R385; sdd.from: UC24, UC24.6, cyber-sdd#289 Q289 O504, Council 2026-12-19, cyber-sdd#289 Q297 O523, cyber-sdd#289 F153, cyber-sdd#289 F154, cyber-sdd#289 F155, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q334 O604, cyber-sdd#289 F206; sdd.serves: G21, G19 -->
- R386 (approved) a reference item written `parent#<ID>` has no built-in meaning: in a functional spec whose `implements:` declares the key `parent` it resolves as a `<key>#<ID>` item (R445, R448), and anywhere else it is an item of the design spec path form of R337, refused as R340 says when no design spec of the project has a folder named `parent`; a command writes it only through such a declared key (R472).
  <!-- ail id: R386; sdd.from: UC24.5, cyber-sdd#289 F139, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q361; sdd.serves: G21 -->
- R413 (approved) a project's design specs form one tree: the root design spec in `.agents/spec/` and every design spec nested below it, at any depth, each in a folder inside the folder of the design spec it is a child of; a design spec at any depth may have children of its own; and the commands, the check, and the spec's validation apply to a design spec at any depth what they apply to a child of the root, and to a design spec that has children what they apply to a parent.
  <!-- ail id: R413; sdd.from: UC23, UC24, UC26, cyber-sdd#289 Q313 O562; sdd.serves: G18, G19, G21 -->
- R414 (approved) a reference item written `/#<ID>`, a `/` before the `#` and a statement ID after it, or `/#` over a braced group (R481), in any file of the project, resolves to that ID in the project's root design spec, the `/` naming the root of the project's tree of design specs as an absolute import names a package's root: `/#R282` in a file of `spec-integrity`, a realization key `## /#R6` in the root's realization, and `/#R36` in a functional spec all name an item of the root; an item written `#<ID>`, with nothing before the `#`, is no form a reference takes and does not resolve; and a command that writes, in a design spec's file or a realization key, a reference to an item of the root design spec writes it in the `/#` form (R472).
  <!-- ail id: R414; sdd.from: UC24.8, cyber-sdd#289 F139, /#{R195, R286}, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q373 O679, cyber-sdd#289 F246, cyber-sdd#289 F233; sdd.serves: G21 -->
- R401 (induced) a reference item written `<name>#<number>`, where the part after the `#` is a number, as `cyber-sdd#289`, is an issue or pull request reference checked by its form (/#R295), not a feature reference, even when a feature folder has the same name as the repository; it is never refused as a feature that matches no folder.
  <!-- ail id: R401; sdd.from: UC24.7, cyber-sdd#289 F152; sdd.serves: G21 -->
- R435 (approved) a reference item written relative to the citing file, beginning `./` or `../`, as `./child/spec.md#R5` or `../spec.md#R195`, resolves from the citing file's folder, as an import statement's relative path does: a path to a spec file followed by `#` and a statement ID to that ID in the spec file the path names, a path to a file of a research dossier followed by `#` and the ID of an item of that file to that item, as `../../../../../.research/spec-integrity/evidence.md#E07` to the evidence item E07, and a path alone to the file it names; when the path names no file, or the ID names no statement or item of that file, the item does not resolve.
  <!-- ail id: R435; sdd.from: UC24.10, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q343 O622, Council 2026-12-19; sdd.serves: G21, G19 -->
- R437 (approved) a bare statement ID, or a bare range, outside any braced group (R481) resolves only to an item of the citing spec file, wherever it sits in the list, and never to one of a file the citing spec's key record declares (R339, R487); an item of another spec is named by the design spec's folder path (R337), by `/#<ID>` for the root design spec (R414), by a key the citing spec's key record declares (R445, R487), or by a reference relative to the citing file, `<relative path>#<ID>` (R435), each over one ID or a braced group (R481), and a command writes it in the form R472 gives; a bare ID that names no item of the citing file does not resolve.
  <!-- ail id: R437; sdd.from: UC24.11, cyber-sdd#289 Q319, cyber-sdd#289 Q331, cyber-sdd#289 Q332 O603, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q363 O680, cyber-sdd#289 Q373 O679; sdd.serves: G21 -->
- R445 (approved) a reference item written `<key>#<ID>` in a functional spec, where `<key>` is a key the spec's `implements:` declares and the part after the `#` is a statement ID, resolves to that ID in the file the key's path names: in a functional spec whose `implements:` declares `root: ../../.agents/spec/spec.md` and `ctl: ../../skills/spec-controller/spec-controller.spec.md`, `E5` names its own E5, `ctl#E60` names E60 of `spec-controller.spec.md`, and `root#R199` names R199 of the root design spec; an ID that file does not hold does not resolve; `/#<ID>` (R414) and a reference relative to the citing file (R435) resolve there as elsewhere, and `parent#<ID>` only through a key `parent` the record declares (R386, R448); and a command that moves or renames the implemented file rewrites only its path in the `implements:` record, leaving each `<key>#<ID>` reference as it is (R440).
  <!-- ail id: R445; sdd.from: UC24.12, cyber-sdd#289 Q335 O608, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q361, Council 2026-12-19, cyber-sdd#289 Q373 O679; sdd.serves: G21 -->
- R446 (approved) a functional spec's `implements:` is a record from each key to the path of a file the spec implements or cites by key, every entry with its key: the check reports an `implements:` written as a list, or an entry with no key, with its file and line, and its outcome is not valid; and the commands write `implements:` only as such a record (R377, R440).
  <!-- ail id: R446; sdd.from: UC24.13, cyber-sdd#289 Q336 O610, cyber-sdd#289 Q356 O650, cyber-sdd#289 F244, Council 2026-12-19; sdd.serves: G21, G19 -->
- R447 (approved) a key a functional spec's `implements:` or a design spec's `implementedBy:` declares that is the last folder name of a design spec of the project, while its path names another spec, is refused: the check reports it with its file and line and its outcome is not valid, and a command asked to write it, in a functional spec it creates (R377), in a change to a key record (R465), or in an entry it adds (R473), refuses, names the key, and changes no file, so `<name>#<ID>` names one spec in that file; a key whose path names that same design spec is accepted; and an item whose part after the `#` is a number is an issue or pull request reference whatever keys the spec declares (R401).
  <!-- ail id: R447; sdd.from: UC24.14, cyber-sdd#289 Q337 O611, UC26.11, UC32.1, cyber-sdd#289 F220, cyber-sdd#289 Q363 O680; sdd.serves: G21, G19 -->
- R448 (approved) a key `parent` that a functional spec's `implements:` or a design spec's `implementedBy:` declares is an ordinary key (R445), refused as R447 refuses a key unless its path names the project's root design spec: the check reports it with its file and line and its outcome is not valid, and a command asked to write it refuses, names the key, and changes no file.
  <!-- ail id: R448; sdd.from: UC24.15, cyber-sdd#289 Q335 O608, R447, cyber-sdd#289 Q339 O613, UC26.11, UC32.1, cyber-sdd#289 F220, cyber-sdd#289 Q361, cyber-sdd#289 Q363 O680; sdd.serves: G21 -->
- R450 (induced) a bare ID in a row of a verdict record resolves against the spec file the record is recorded beside, as a bare ID written in that file resolves (R437): in a design spec's `verdicts.md`, as the root's, to an item of the `spec.md` in the same folder, and in a functional spec's `<name>.verdicts.md` to an item of `<name>.spec.md`; an ID that file does not hold does not resolve, and the check reports it as R375 says. The row's `Inputs` cell holds no reference (R480).
  <!-- ail id: R450; sdd.from: UC24.16, cyber-sdd#289 F217, Council 2026-12-19; sdd.serves: G21, G22 -->
- R472 (approved) when a command adds or rewrites a reference item in a `sdd.from` or `sdd.serves` list, in a test name, or in a realization key or an Untraced line, it writes the item in one form, by what it names: an item of the citing file as a bare ID (R437), the citing file of a test name being the functional spec it resolves against (R387), and of a verdict record row or a realization edge's annotation the spec file it is recorded beside (R450, R484); a realization key or an Untraced line as `<folder path>#R<n>`, with the full folder path of the design spec it names from the project's `.agents/spec/` folder, as `spec-integrity/registry#R5`, and as `/#R<n>` for the root design spec (R414); in a design spec's file, an item of another design spec of the project as `<folder path>#<ID>`, the full folder path, as `spec-integrity/registry#R394` for the design spec in `.agents/spec/spec-integrity/registry/`, never its last folder name alone nor a path relative to the citing file, an item of the root design spec as R414 says, and an item of a functional spec as `<key>#<ID>` through the key its `implementedBy:` declares for that file (R487); in a functional spec, or in a test name that resolves against one (R387), an item of another spec file, the root design spec's among them, as `<key>#<ID>` through the key its `implements:` declares for that file (R445); the key record's entry added as R473 says when it declares none; an item of a file that is not a spec, as a research dossier's evidence item, as a path relative to the citing file (R435); and the items of one file under one qualifier as one braced group, one such item alone without braces (R481, R482). An item the command neither adds nor rewrites keeps the form it is written in, and the check reports no item for its form alone: an item in any form that resolves (R337, R414, R435, R445, R481, R487) is valid.
  <!-- ail id: R472; sdd.from: UC24.17, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q355, cyber-sdd#289 Q357, cyber-sdd#289 Q360, cyber-sdd#289 Q361, cyber-sdd#289 Q372 O682, cyber-sdd#289 Q373 O679, cyber-sdd#289 Q363 O680, cyber-sdd#289 F235, cyber-sdd#289 F245; sdd.serves: G21, G18 -->
- R473 (approved) when a command must write a `<key>#<ID>` item (R472), in a functional spec through its `implements:` or in a design spec's file through its `implementedBy:`, as a move does for a citer (R456, R458), and that key record declares no key for the file the item names, the command adds an entry for that file to the record, under a key the record does not already declare and that R447 and R448 accept, writes the item through that key, and says which entry it added; the change is all-or-nothing as R320 says.
  <!-- ail id: R473; sdd.from: UC24.17, UC25.10, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680; sdd.serves: G21, G18 -->
- R481 (approved) a reference item written as a qualifier followed by a braced group, `<qualifier>#{<member>, <member>}`, as `session#{R42, R43}`, `/#{R195, R286}`, or `ctl#{E60, E61}`, where the qualifier is one that R337, R414, R435, R445, or R487 accepts and each member is a statement ID or a range of them, as `session#{R1..R5, R9}`, resolves member by member, each member to what it would name written alone after that qualifier; a qualifier covers the one ID after it, or the braced group after it, and nothing else in the list; a bare ID outside a group is local wherever it sits (R437); a decision or issue item, as `cyber-sdd#289 Q280`, qualifies nothing; a range of another file is written in a group, as `session#{R1..R5}`, and an item with a qualifier before a range outside braces, as `session#R1..R5`, or on a range's end, as `/#K1../#K11`, is no form a reference takes and does not resolve; and an empty group, or one with a member that is not a statement ID or a range, does not resolve.
  <!-- ail id: R481; sdd.from: UC24.18, cyber-sdd#289 Q372 O682, cyber-sdd#289 F237, cyber-sdd#289 F241; sdd.serves: G21 -->
- R482 (induced) when a command writes an item into a reference list (R472), as an update that adds one (R311), a removal's successor (R315), or a move's rewrite (R451, R452, R454, R456, R458), the item a command rewrites keeps its place while it still names an item of the file its group's qualifier names; an item it adds, or one that no longer names an item of that file, goes into the braced group of the list that names its file under the qualifier R472 gives, at the group's end, a single item under that qualifier becoming a group of two, as `session#R42` becomes `session#{R42, R43}`, and otherwise at the end of the list; an item that leaves a group leaves the group's other members as they are, a group left with one member written without braces and one left with none dropped; and where an item sits never changes what it or any other item names (R481).
  <!-- ail id: R482; sdd.from: UC24.17, UC20, UC25.12, cyber-sdd#289 Q372 O682, cyber-sdd#289 F236; sdd.serves: G21, G18 -->
- R484 (induced) a bare ID in the annotation of a realization's edge line resolves against the design spec whose realization it is, the `spec.md` in the same folder, as a bare ID written in that file resolves (R437); an ID that file does not hold does not resolve, and the check reports it with its file and line.
  <!-- ail id: R484; sdd.from: UC24.16, cyber-sdd#289 F242, /#R285; sdd.serves: G21, G22 -->
- R487 (approved) a design spec's `implementedBy:` is a record, at the top of the design spec's file, from each key to the path of a functional spec of the project that the design spec cites by key, as one that implements it, every entry with its key; a reference item written `<key>#<ID>`, or with the key over a braced group (R481), in that design spec's file, where `<key>` is a key the record declares, resolves to that ID in the functional spec the key's path names, and an ID that file does not hold does not resolve; the check reports a record written as a list, an entry with no key, or an entry whose path names no functional spec of the project, with its file and line, and its outcome is not valid; the record need not agree with what that functional spec's `implements:` declares; and a command that moves or renames the functional spec rewrites only its path in the record, leaving each `<key>#<ID>` reference as it is (R440).
  <!-- ail id: R487; sdd.from: UC24.19, cyber-sdd#289 Q363 O680; sdd.serves: G21, G19 -->

### UC25

- R357 (approved) when an agent moves a statement to another design spec of its project's tree (R413), the statement, its annotation, and its record entry are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R303), and its old ID is retired in the source.
  <!-- ail id: R357; sdd.from: UC25, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R451 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each bare `sdd.from` and `sdd.serves` item that cites it in the source spec file, since a bare ID is local (R437), is rewritten to name it by its new ID with the destination's full folder path, `<destination folder path>#<new ID>` (R337, R472), or as R457 says when the destination is the root design spec.
  <!-- ail id: R451; sdd.from: UC25, R357, cyber-sdd#289 F162, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q340 O615, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q355; sdd.serves: G18, G20 -->
- R452 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each `sdd.from` and `sdd.serves` item, in any spec file, that cited it qualified by the source spec is rewritten to name it by its new ID in the destination, in the form R472 gives: by the destination's folder path, by its bare new ID in a file of the destination, or as R457 says when the destination is the root design spec.
  <!-- ail id: R452; sdd.from: UC25, R357, cyber-sdd#289 F142, cyber-sdd#289 Q316 O567, cyber-sdd#289 Q340 O615, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643; sdd.serves: G18, G20 -->
- R453 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each relative reference (R435) that cites it, in any spec file, is rewritten as R436 says, to name it by its new ID in the destination.
  <!-- ail id: R453; sdd.from: UC25, R357, cyber-sdd#289 Q331, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R456 (approved) when an agent moves a statement (R357, R458), each `<key>#<ID>` item that cites it (R445, R487), in a spec file whose key record (a functional spec's `implements:`, a design spec's `implementedBy:`) declares that key for the source spec or in a test name that resolves against such a functional spec (R387), is rewritten `<key>#<new ID>` through the key that record declares for the destination, the entry added as R473 says when it declares none.
  <!-- ail id: R456; sdd.from: UC25.10, cyber-sdd#289 F219, cyber-sdd#289 Q356 O650, cyber-sdd#289 Q363 O680; sdd.serves: G18, G20, G21 -->
- R454 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each item the moved statement carries that would no longer resolve from the destination to what it resolved to before, as a bare ID that names an item of the source (R437) or a relative reference (R435), is rewritten to name the same item in the form R472 gives from the destination, an item of the root design spec as R457 says.
  <!-- ail id: R454; sdd.from: UC25.7, R357, cyber-sdd#289 F172, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q331, cyber-sdd#289 Q340 O615, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643; sdd.serves: G18, G20 -->
- R455 (approved) when an agent moves a statement to another design spec of its project's tree (R413), each citing statement whose item was rewritten gets a record paragraph naming the old item and the new one (/#R282), and the moved statement's record entry gets a paragraph naming each item of its own that was rewritten, the old item and the new one.
  <!-- ail id: R455; sdd.from: UC25, UC25.7, R357, cyber-sdd#289 F122, cyber-sdd#289 F172, cyber-sdd#289 Q340 O615, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R457 (approved) when a command rewrites a reference to name an item of the project's root design spec (R451, R452, R454, R463), which has no folder under `.agents/spec/` for the path form of R337 to name, the reference is written in the form R472 gives, `/#<ID>` in a design spec's file (R414), never relative to the citing file and never `parent#<ID>`: `../spec.md#R282` carried by a statement moved from `spec-integrity` into its child `spec-integrity/registry` becomes `/#R282`, and a bare citation in `spec-integrity` of a statement moved to the root becomes `#<new ID>`.
  <!-- ail id: R457; sdd.from: UC25.11, UC30.13, cyber-sdd#289 F214, cyber-sdd#289 Q345 O628, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q358 O655, cyber-sdd#289 Q373 O679, cyber-sdd#289 F233; sdd.serves: G18, G20, G21 -->
- R470 (induced) when a command adds, rewrites, or drops an item of a reference list, as a removal with a successor does (R315, R367), a move of a statement (R436, R451..R458), or an update that adds or removes a reference (R311, R471), every other item of that list resolves after the change to the statement it resolved to before, and the change rewrites no other item to keep it so: an item's place in the list, and the items beside it, never change what it names (R481); a braced group keeps the members the change does not touch, as R482 says.
  <!-- ail id: R470; sdd.from: UC25.12, UC21, R367, R453, cyber-sdd#289 F224, cyber-sdd#289 F225, cyber-sdd#289 F226, UC20, cyber-sdd#289 Q372 O682; sdd.serves: G18, G20, G21 -->
- R359 (approved) when the destination of a move of a design spec's statement is not a design spec of the source's project tree (R413), the command refuses and changes no file.
  <!-- ail id: R359; sdd.from: UC25.2, cyber-sdd#289 F105, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 F221; sdd.serves: G18 -->
- R458 (induced) when an agent moves a statement of a functional spec to another functional spec of the project, its line, its annotation, its record entry, and for an `E` ID the decision-graph edge label that defines it are in the destination and gone from the source; it takes the next ID of its prefix in the destination (R365), and its old ID is retired in the source; each reference to it, a `sdd.from` or `sdd.serves` item, a row of the source's verdict record, or a test name, is rewritten to name it by its new ID in the form R472 gives: a bare item in the source, since a bare ID is local (R437), and a `<key>#<ID>` item (R456) as `<key>#<new ID>` through the key the citer's key record (a functional spec's `implements:`, a design spec's `implementedBy:`) declares for the destination, added as R473 says when it declares none, and a relative reference as R436 says; its rows of the source's verdict record are in the destination's under its new ID and gone from the source's; each item it carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of the source or a `<key>#<ID>` item whose key the destination does not declare for the same file, is rewritten in the form R472 gives from the destination, its key added as R473 says when the destination declares none; the record paragraphs are written as R455 says; and the change is all-or-nothing as R320 says.
  <!-- ail id: R458; sdd.from: UC25.8, cyber-sdd#289 F221, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q356 O650; sdd.serves: G18, G20 -->
- R459 (induced) when an agent moves a statement between a design spec and a functional spec, either way, or moves a functional spec's statement to a destination that is not a functional spec of the project, the command refuses, names the source and the destination, and changes no file.
  <!-- ail id: R459; sdd.from: UC25.9, cyber-sdd#289 F221; sdd.serves: G18 -->
- R376 (approved) when an agent moves a statement to another design spec of its project's tree (R413) through the command, the command moves each `verdicts.md` row and realization key for it into the destination spec's records under its new ID (R357), gone from the source's, and rewrites each test name that cited its old ID to cite its new ID in the destination, in the same all-or-nothing change as the spec files (R320).
  <!-- ail id: R376; sdd.from: UC25, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q315 O565, cyber-sdd#289 Q340 O615, cyber-sdd#289 Q346 O629; sdd.serves: G18, G20, G22 -->
- R485 (induced) when the statement an agent moves (R357, R458) is an end of a cited range, or lies inside one without being an end, as R5 or R3 in `R1..R5`, the command refuses, names each such range, and changes no file; the caller then rewrites each such list through update.
  <!-- ail id: R485; sdd.from: UC25.13, cyber-sdd#289 F240, cyber-sdd#289 Q270 O464; sdd.serves: G18, G20 -->
- R483 (induced) a realization key that a removal, a renumbering, or a move of a statement changes (R369, R370, R376) is the whole section of the realization for that criterion: its heading, each edge line `R<n>-E<m>` under it, and each such line's annotation (/#R285); a removal drops the whole section, and a renumbering or a move rewrites the heading and each edge ID `R<old>-E<m>` under it to `R<new>-E<m>`, a move placing the section in the destination's realization.
  <!-- ail id: R483; sdd.from: UC21, UC22, UC25, cyber-sdd#289 F242, /#R285; sdd.serves: G18, G20, G22 -->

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
- R439 (induced) when an agent creates a design spec through the command whose folder name is the last folder name of another design spec of the project, each reference that named that other design spec by its last folder name alone (R337) is rewritten to name it by its full path, each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (/#R282), and the change is all-or-nothing as R320 says.
  <!-- ail id: R439; sdd.from: UC26.9, cyber-sdd#289 F174, cyber-sdd#289 Q313 O562; sdd.serves: G18, G21 -->
- R443 (approved) a design spec that has both a parent and children carries the parts a child's `spec.md` carries, its title with its outcome, its link to its parent's terms, and its Use cases, Criteria, and Open questions, and the parts only a parent carries, its table of children and its References; the commands that create and move spec files (R377, R415) and the spec's validation hold it to both.
  <!-- ail id: R443; sdd.from: UC26, UC30, R413, R438, cyber-sdd#289 Q317, cyber-sdd#289 Q333 O599, Council 2026-12-19; sdd.serves: G18, G19 -->
- R449 (approved) when an agent creates, moves, or renames a design spec's folder through the command and its last folder name would equal a key that a functional spec's `implements:` or a design spec's `implementedBy:` declares for another file, the command refuses, names the key and the spec that declares it, and changes no file, so a key never comes to name two things as R447 forbids; it renames neither the folder nor the key, which is the agent's call.
  <!-- ail id: R449; sdd.from: UC26.10, UC30.12, cyber-sdd#289 Q342 O619, cyber-sdd#289 Q363 O680; sdd.serves: G21, G18 -->

### UC27

- R381 (induced) when an agent removes a spec file through the command, the file is gone with the records beside it (its changes, realization, and verdict files) and, for a child, its row in the parent's table of children, and no reference cites a statement of it.
  <!-- ail id: R381; sdd.from: UC27, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502; sdd.serves: G18, G22 -->
- R383 (approved) when a statement in the spec file an agent asks to remove is cited from another file, another spec file, or a realization key, a `verdicts.md` row, or a test name outside the records removed with the file, the command refuses, names each such statement with its citers, and changes no file.
  <!-- ail id: R383; sdd.from: UC27.2, cyber-sdd#289 Q278 O484, cyber-sdd#289 Q288 O502, cyber-sdd#289 F151; sdd.serves: G18, G22 -->
- R418 (induced) when the spec file an agent asks to remove is a design spec's `spec.md` and its folder holds design specs nested below it (R413), the command refuses, names each nested design spec, and changes no file.
  <!-- ail id: R418; sdd.from: UC27.5, R349, cyber-sdd#289 Q313 O562, Council 2026-12-19; sdd.serves: G18, G22 -->
- R488 (approved) when an agent removes through the command a functional spec that a design spec's `implementedBy:` names, and no reference uses that entry's key (a use blocks the removal as R383 says), the entry is dropped from that record in the same all-or-nothing change (R320).
  <!-- ail id: R488; sdd.from: UC27.8, cyber-sdd#289 Q363 O680; sdd.serves: G18, G22 -->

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
- R460 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each reference in a spec file that names it by its path or folder name, a `<path>#<ID>` item or a path item of a `sdd.from` list, names the new path.
  <!-- ail id: R460; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20, G22 -->
- R461 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each realization key, `verdicts.md` row, and test name that names it by its path or folder name names the new path.
  <!-- ail id: R461; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20, G22 -->
- R462 (approved) when an agent moves a design spec under another parent through the command, it leaves the old parent's table of children, gets a row in the new parent's, and links to the new parent's terms.
  <!-- ail id: R462; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G22 -->
- R463 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, every reference that R460 and R461 do not rewrite resolves after the move to the statement it resolved to before, and one that would not, as a last folder name the new name makes shared with another design spec (R337), is rewritten to name that statement in the form R472 gives, an item of the root design spec as R457 says, and a relative reference as R436 says.
  <!-- ail id: R463; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F210, cyber-sdd#289 F214, cyber-sdd#289 F222, cyber-sdd#289 Q353 O643; sdd.serves: G18, G20, G21 -->
- R464 (approved) when an agent moves or renames a spec file or a design spec's folder through the command, each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (/#R282).
  <!-- ail id: R464; sdd.from: UC30, R415, cyber-sdd#289 Q313 O562, cyber-sdd#289 F222; sdd.serves: G18, G20 -->
- R416 (approved) when the new path of a spec file or folder an agent moves or renames already exists, the command refuses, names it, and changes no file.
  <!-- ail id: R416; sdd.from: UC30.2, cyber-sdd#289 Q313 O562; sdd.serves: G18 -->
- R417 (induced) when the new path cannot hold what moves, for a design spec a folder that is neither the project's `.agents/spec/` nor a design spec's folder in it, or a folder inside the one being moved, for a functional spec a name that does not end in `.spec.md`, or when what the agent names is the project's root design spec, the command refuses, says which, and changes no file.
  <!-- ail id: R417; sdd.from: UC30.3, cyber-sdd#289 Q313 O562, R385; sdd.serves: G18 -->
- R436 (approved) when a command moves a statement (R357) or moves or renames a spec file or a design spec's folder (R415), each relative reference (R435) the move would leave not resolving to the item it resolved to before, one the moved statement or the moved file carries, or one elsewhere that names the moved statement's source spec for it or names a moved file, is rewritten to name that same item in the form R472 gives from the citing file, a path relative to the citing file's folder only for an item of a file that is not a spec; each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (/#R282); and the change is all-or-nothing as R320 says.
  <!-- ail id: R436; sdd.from: UC30.11, UC25.7, cyber-sdd#289 Q331, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q353 O643, cyber-sdd#289 Q360, cyber-sdd#289 Q363 O680; sdd.serves: G18, G20, G21 -->
- R440 (approved) when an agent moves or renames a functional spec through the command, its own `implements:` and `tests:` paths are rewritten to name the same files from its new path; when a command moves or renames a spec file that a functional spec's `implements:` names, a design spec's `spec.md` with its folder or a functional spec, each such `implements:` path names the new path; and when it moves or renames a functional spec that a design spec's `implementedBy:` names, each such `implementedBy:` path names the new path; each key, and each `<key>#<ID>` reference that uses it, stays as it is (R445, R487); in the same all-or-nothing change as R320 says.
  <!-- ail id: R440; sdd.from: UC30.10, cyber-sdd#289 F175, cyber-sdd#289 Q313 O562, cyber-sdd#289 Q335 O608, Council 2026-12-19, cyber-sdd#289 Q363 O680; sdd.serves: G18, G22 -->

### UC32

- R465 (approved) when an agent adds an entry to a spec's key record (a functional spec's `implements:`, a design spec's `implementedBy:`), removes one, or gives one a new key through the command, the record holds the change, every entry with its key (R446, R487); a new key replaces the old one in each `<key>#<ID>` reference that used it, in the spec file and, for a functional spec, in the test names of the test files it lists (R387); each citing statement whose reference was rewritten gets a record paragraph naming the old reference and the new one (/#R282); and the change is all-or-nothing as R320 says.
  <!-- ail id: R465; sdd.from: UC32, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680; sdd.serves: G18, G21 -->
- R466 (approved) when an agent removes an entry of a spec's key record (a functional spec's `implements:`, a design spec's `implementedBy:`) while a `<key>#<ID>` reference uses its key, in the spec file or, for a functional spec, in a test name of a test file it lists (R387), the command refuses, names each such reference with its file and line, and changes no file.
  <!-- ail id: R466; sdd.from: UC32.2, cyber-sdd#289 F220, cyber-sdd#289 Q348 O633, cyber-sdd#289 Q363 O680; sdd.serves: G18, G21 -->
- R467 (induced) when a command that creates a functional spec (R377) or changes a spec's key record (a functional spec's `implements:`, a design spec's `implementedBy:`) (R465) is given an entry with no key, the command refuses, names the entry, and changes no file; a key that R447 or R448 refuses is refused as they say.
  <!-- ail id: R467; sdd.from: UC26.11, UC32.1, R446, cyber-sdd#289 F220; sdd.serves: G18, G21 -->
- R468 (induced) when the key of an entry an agent adds to a spec's key record (a functional spec's `implements:`, a design spec's `implementedBy:`), or the new key it gives an entry, is one the record already declares, the command refuses, names the key, and changes no file.
  <!-- ail id: R468; sdd.from: UC32.4, cyber-sdd#289 F220; sdd.serves: G18, G21 -->
- R469 (induced) when the path of an entry an agent adds to a functional spec's `implements:` record names no spec file of the project, or the path of an entry it adds to a design spec's `implementedBy:` record names no functional spec of the project, the command refuses, names the path, and changes no file.
  <!-- ail id: R469; sdd.from: UC32.5, cyber-sdd#289 F220; sdd.serves: G18, G21 -->

### UC33

- R474 (approved) when an agent formats the reference lists of the spec set, or of the spec files or folders it names, through the command, each `sdd.from` and `sdd.serves` list there holds each item once afterwards: of two items that are the same item as R374 says, the first in list order is kept and the other dropped; an ID that a range of the list covers is dropped, whether or not it names a statement, as `R1..R5, R3` becomes `R1..R5`; a range inside another range of the list is dropped, as `R1..R5, R2..R4` becomes `R1..R5`; and two ranges of one spec file that overlap are merged into one, from the lower first ID to the higher last, as `R1..R5, R4..R8` becomes `R1..R8`.
  <!-- ail id: R474; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 F238; sdd.serves: G19, G18 -->
- R475 (approved) when an agent formats reference lists through the command (R474), an ID or a range of a list next to a range of that list, naming items of the same spec file with the same prefix and a first number one above the other's last, is merged with it into one range, as `R1..R5, R6` becomes `R1..R6` and `R1..R5, R6..R8` becomes `R1..R8`; an ID is merged only when it names a statement, so no range is extended to an end that does not resolve; an ID next to two ranges, one ending just below it and one starting just above it, joins the earlier of the two in the list, and the two ranges then merge; and the merged range takes the place of the first of the items merged.
  <!-- ail id: R475; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q359, cyber-sdd#289 Q371 O674, cyber-sdd#289 Q365 O663, cyber-sdd#289 Q366 O664, cyber-sdd#289 F238; sdd.serves: G19, G18 -->
- R476 (approved) when the command formats reference lists (R474, R475), the items of one spec file written under qualifiers written alike are gathered into one braced group, in the place of the first of them and in their list order, as `session#R42, G18, session#R43` becomes `session#{R42, R43}, G18`, and a group of one member is written without braces (R481); the command drops, merges, and gathers until nothing in a list can be dropped, merged, or gathered, so formatting a list it formatted changes nothing; every item it keeps resolves afterwards to the statement it resolved to before (R470); each statement whose list changed gets a record paragraph naming each item dropped, merged, or gathered; and the change is all-or-nothing as R320 says.
  <!-- ail id: R476; sdd.from: UC33, cyber-sdd#289 Q354 O645, cyber-sdd#289 Q372 O682, cyber-sdd#289 F238; sdd.serves: G18, G21 -->
- R477 (induced) when no reference list the command formats holds a duplicate (R374), an ID or a range next to a range of the same spec file (R475), or items to gather into one braced group (R476), the command says so and changes nothing.
  <!-- ail id: R477; sdd.from: UC33.1; sdd.serves: G18 -->
- R478 (induced) when a reference list the command formats holds an item that does not resolve, the command drops it only when another item of the list is written alike (R374) or a range of the list covers it (R474), never merges it into a range (R475), and the check goes on reporting the item it keeps.
  <!-- ail id: R478; sdd.from: UC33.3, cyber-sdd#289 F238; sdd.serves: G18, G19 -->
- R479 (induced) when a spec file the command would format cannot be read as statements, the command refuses, names the file and the line, and changes no file.
  <!-- ail id: R479; sdd.from: UC33.5; sdd.serves: G18 -->

## Open questions

- Q338: (kept open by the Council's choice, carrying cyber-sdd#289 Q320 O575) C9 of the criteria: this spec holds several specs' worth of use cases and criteria. Its split into a reference-resolution child and an interim-registry child (cyber-sdd#289 Q301 O532) is made with the built commands as their first real use (cyber-sdd#289 Q314 O563), so the spec stays whole until then.
