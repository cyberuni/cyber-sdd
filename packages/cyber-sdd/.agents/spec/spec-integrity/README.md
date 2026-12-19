<!-- ail 1.0 -->

# Spec integrity

(approved) The Council and every agent change the spec set only through a complete graph of its statements and references, so no change leaves a reference broken.
  <!-- ail sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q150, cyber-sdd#289 Q152 O378 -->

Terms K1 to K11 and K13 are in the parent, [SDD](../README.md), and hold here. A cited statement not defined here, such as R282 or R295, is the parent's. This spec carries out R282 and R295 for the agents that write specs. It is the first feature to cover every change to a spec.

## What

The Council's specs cite each other: a statement names its sources and the statements it serves, and a reference can name a statement that was since removed, renumbered, or replaced. Today an agent edits these references by hand, and nothing stops a write from leaving one pointing at nothing, at itself, or at a removed statement. The check that finds it runs after the write, and on the design specs only, so a broken reference reaches the Council as a failure to chase.

This capability holds the references of the spec set as a complete graph of its statements and the references between them, and a command line through which every creation, reading, update, and deletion of a statement or reference goes. A write that would leave the graph invalid is refused, and a command checks that the graph is valid. A reference to a removed statement is repaired to cite its successor, which the command knows when it makes the removal. The command is called with direction, as in `delete id X`: it carries out what it is told and keeps the graph valid, and the caller decides what changes and who may change it. The graph is rebuilt from the files on each run (G23) and holds no history (N13). It is built here as an `sdd` feature for now (N12).

## Goals

- G17 (induced) The graph of the spec set is complete: every statement is a node, and every reference between statements is an edge. The graph holds the current state only, with no history and no lifecycle edge (N13).
  <!-- ail id: G17; sdd.from: Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- G18 (approved) Every change to a spec, the creation, reading, update, and deletion of a statement or a reference, goes through a command line that keeps the graph valid, so no write leaves a spec in an invalid state.
  <!-- ail id: G18; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q150; sdd.serves: A1, A8 -->
- G19 (approved) A check command says whether the graph is valid: no reference dangles, no statement cites itself, and none cites a removed statement; and it checks the functional specs (`*.spec.md`) as it does the design specs.
  <!-- ail id: G19; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q146 O364, cyber-sdd#289 Q150; sdd.serves: A1, A8 -->
- G20 (induced) A reference to a removed statement is repaired: it cites the removed statement's successor, renumbered or replaced, and is dropped only when there is none. The command knows the successor when it makes the removal or renumbering and rewrites the citations then (R282), and the graph keeps no history of it (N13).
  <!-- ail id: G20; sdd.from: cyber-sdd#289 Q145, cyber-sdd#289 Q151 O374, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- G21 (approved) A reference names what the author means: a feature's design spec can be named by the feature's name, a bare ID that follows a qualified ID in the same reference list names an item of the same spec as that qualified ID (in `session/README.md R42, R43`, R43 is session's R43), and a bare ID that matches more than one file (the citing file and any of its `implements:` files) is refused with a request for a qualifier, never picked silently.
  <!-- ail id: G21; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q152 O378, cyber-sdd#289 Q154 O381, cyber-sdd#289 Q154 O383; sdd.serves: A1, A8 -->
- G22 (approved) Every reference in the spec set is covered by the graph and none is invalid. The first increment covers the `sdd.from` and `sdd.serves` reference edges; the other reference kinds (edge-legend cites, qualified IDs in prose, file links, realization edges, decisions) follow.
  <!-- ail id: G22; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155; sdd.serves: A1, A8 -->
- G23 (approved) The graph is rebuilt from the files on each run and never stored, so it cannot disagree with them.
  <!-- ail id: G23; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q155 O385; sdd.serves: A1, A8 -->

## Non-goals

- N11 (approved) Deciding what a statement says, what state it holds, or who may change a settled statement. That is `spec-controller`'s, and the Council's; the command carries out what it is told.
  <!-- ail id: N11; sdd.from: cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19 -->
- N12 (approved) Moving the graph out of cyber-sdd now, to [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), its long-term home, because what it guards is references between instructions. It is built here for now to get it working.
  <!-- ail id: N12; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q153, cyber-sdd#289 Q274 O473; sdd.serves: A1, A8 -->
- N13 (approved) Keeping a history of removed or renumbered statements in the graph, or any lifecycle edge between them. The graph checks the current state only; the record entries of `changes.md` are outside the graph and keep naming a removed ID and what replaced it (R282, R317).
  <!-- ail id: N13; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155, cyber-sdd#289 Q273 O471; sdd.serves: A1, A8 -->
- N14 (approved) An adopt command that takes in a hand edit that bypassed the command. The check reports the edit and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: N14; sdd.from: cyber-sdd#289 Q267 O458; sdd.serves: A1, A8 -->
- N15 (approved) Detecting an ID reused for a different statement. The graph sees the current state only, and the check of V3 against git stays the guard against reusing an ID.
  <!-- ail id: N15; sdd.from: cyber-sdd#289 Q268 O460; sdd.serves: A1, A8 -->
- N16 (assumed) Flagging a citer that may no longer fit after the text of a cited statement changes, the "suspect links" of Doorstop and OpenFastTrace. The graph holds no history (N13), so it cannot tell that a statement changed.
  <!-- ail id: N16; sdd.from: ../../.research/spec-integrity/conclusion.md, ../../.research/spec-integrity/evidence.md E02, ../../.research/spec-integrity/evidence.md E10, N13; sdd.serves: A1, A8 -->

## Actors

- A1 (directed) the Council, who owns the project's intent. The same A1 as in the parent, [SDD](../README.md).
  <!-- ail id: A1 -->
- A8 (induced) an agent that changes specs: `spec-controller`, `code-controller`, or the migration, which edits statements and their references.
  <!-- ail id: A8; sdd.from: Council 2026-12-19, cyber-sdd#289 Q150 -->

## Use cases

### UC18 (induced) — Create a statement (A8)
<!-- ail id: UC18; sdd.from: G18, G17; sdd.serves: G18, G17 -->

- Trigger (induced) an agent adds a statement, or a reference on a new statement, to a spec.
  <!-- ail sdd.from: G18, G17 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G17, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the spec file, the section, the statement's text and state, and the sources and upward links it carries.
  <!-- ail sdd.from: G18, G17 -->
- Success (induced) the statement exists in its spec with the next ID of its prefix (R303), its line, its annotation, and its record entry, and every reference it carries resolves.
  <!-- ail sdd.from: G18, G17 -->
- Extensions:
  - UC18.1 (induced) a reference the statement carries does not resolve (it is a path to no file or an item of no recognized kind, it names the statement itself, or it cites an ID that names no statement). The command refuses, names each such reference, and changes no file.
    <!-- ail id: UC18.1; sdd.from: G18, G17 -->
  - UC18.2 (induced) the line the agent gives breaks the statement form (no state, no source, or an annotation key the form does not allow). The command refuses, says what is wrong, and changes no file.
    <!-- ail id: UC18.2; sdd.from: G18, G17 -->
  - UC18.3 (induced) the agent asks for an ID that was used before and removed. The command refuses it, as V3 requires, and offers the next ID of its prefix (R303).
    <!-- ail id: UC18.3; sdd.from: G18, G17 -->
  - UC18.4 (induced) the spec file or the section the agent names does not exist. The command refuses, names what is missing, and changes no file.
    <!-- ail id: UC18.4; sdd.from: G18, G17, cyber-sdd#289 F108 -->

### UC19 (induced) — Read a statement and its references (A1, A8)
<!-- ail id: UC19; sdd.from: G17, G22; sdd.serves: G17, G22 -->

- Trigger (induced) the Council or an agent needs to know what a statement says and what it is connected to.
  <!-- ail sdd.from: G17, G22 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G17, G22, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, qualified by its spec when the ID alone is not enough.
  <!-- ail sdd.from: G17, G22 -->
- Success (induced) the statement's text and state, what it cites (each `sdd.from` and `sdd.serves` item and what it resolves to), and what cites it, with the file and line of each.
  <!-- ail sdd.from: G17, G22 -->
- Extensions:
  - UC19.1 (induced) the ID names no statement, or a bare ID names more than one. The command says so, lists the candidates when there are some, and changes no file.
    <!-- ail id: UC19.1; sdd.from: G17, G22 -->
  - UC19.2 (induced) nothing cites the statement. It is shown with an empty list of citers, and that is not an error.
    <!-- ail id: UC19.2; sdd.from: G17, G22 -->

### UC20 (induced) — Update a statement (A8)
<!-- ail id: UC20; sdd.from: G18, G19; sdd.serves: G18, G19 -->

- Trigger (induced) an agent changes a statement's text, its state, or one of its references.
  <!-- ail sdd.from: G18, G19 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G19, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, and the new text, the new state, or the reference to add or remove.
  <!-- ail sdd.from: G18, G19 -->
- Success (induced) the statement carries the change, its annotation and record entry agree with it, and every reference it carries still resolves.
  <!-- ail sdd.from: G18, G19 -->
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

### UC21 (induced) — Remove a statement and repair its citers (A8)
<!-- ail id: UC21; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent removes a statement that no longer holds, naming the statement that succeeds it, or none.
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID, and its successor's ID (the one it was replaced by) or the word none.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement, its annotation, and its record entry are gone; each `sdd.from` and `sdd.serves` item that cited it now cites the successor, or is dropped when there is none; each citing statement's record entry names the removed ID and what replaced it; and the change is made in every file it touches, or in none when it is refused before any file is written (R320).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 Q274 O473 -->
- Extensions:
  - UC21.1 (induced) the successor named does not resolve, or is the statement being removed, or is itself removed. The command refuses and changes no file.
    <!-- ail id: UC21.1; sdd.from: G20, G18 -->
  - UC21.2 (induced) citing statements are in other specs, in the parent, or in functional specs. They are rewritten as the ones in the same spec are.
    <!-- ail id: UC21.2; sdd.from: G20, G18 -->
  - UC21.3 (approved) a citation is a range of IDs and the removed ID is one of its ends. The command does not guess a new range: it refuses and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update.
    <!-- ail id: UC21.3; sdd.from: G20, G18, cyber-sdd#289 Q270 O464 -->
  - UC21.4 (approved) the change cannot be completed for one citing file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC21.4; sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109 -->
  - UC21.5 (induced) the statement the agent names does not exist. The command says so and changes no file.
    <!-- ail id: UC21.5; sdd.from: G20, G18 -->
  - UC21.6 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC21.6; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC21.7 (induced) the removal names no successor and a citing statement has the removed ID as its only `sdd.from` source, so dropping it would leave that statement with no source and break the form (UC18.2). The command refuses, names each such citing statement, and changes no file; the caller then directs a successor, or edits the citing statement first.
    <!-- ail id: UC21.7; sdd.from: G20, G18, cyber-sdd#289 F106 -->
  - UC21.8 (approved) a citation is a range of IDs and the removed ID lies inside it without being an end, such as R3 in `R1-R5`. The range is left as it is: it resolves by its two ends (parent R295), so it stays valid and now covers the IDs that remain.
    <!-- ail id: UC21.8; sdd.from: G20, G18, cyber-sdd#289 Q275 O475 -->

### UC22 (induced) — Renumber a statement (A8)
<!-- ail id: UC22; sdd.from: G20, G18; sdd.serves: G20, G18 -->

- Trigger (induced) an agent moves a statement to a new ID, as the tidy of steer does (N5).
  <!-- ail sdd.from: G20, G18 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G20, G18, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the new ID.
  <!-- ail sdd.from: G20, G18 -->
- Success (induced) the statement carries the new ID in its line, annotation, and record entry, and every citation of the old ID, in every spec, cites the new one.
  <!-- ail sdd.from: G20, G18 -->
- Extensions:
  - UC22.1 (induced) the new ID is in use, or was used before and removed (V3). The command refuses and changes no file.
    <!-- ail id: UC22.1; sdd.from: G20, G18 -->
  - UC22.2 (approved) the ID is an end of a cited range. The command refuses and names the range, as UC21.3 does, because the successor of an end is not the next ID; the caller then directs the rewrite through update.
    <!-- ail id: UC22.2; sdd.from: G20, G18, cyber-sdd#289 Q270 O464 -->
  - UC22.3 (approved) the change cannot be completed for one citing file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC22.3; sdd.from: G20, G18, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109 -->
  - UC22.4 (induced) the old ID does not exist. The command says so and changes no file.
    <!-- ail id: UC22.4; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC22.5 (induced) the new ID has another prefix than the old one, or names a place in another spec. The command refuses and changes no file.
    <!-- ail id: UC22.5; sdd.from: G20, G18, cyber-sdd#289 F108 -->
  - UC22.6 (induced) the new ID is the old ID. The command says so and changes nothing.
    <!-- ail id: UC22.6; sdd.from: G20, G18, cyber-sdd#289 F108 -->

### UC23 (induced) — Check that the graph is valid (A1, A8)
<!-- ail id: UC23; sdd.from: G19, G22, G23; sdd.serves: G19, G22, G23 -->

- Trigger (induced) the Council or an agent wants to know whether every reference of the spec set is valid, after a change or at any time.
  <!-- ail sdd.from: G19, G22, G23 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G19, G22, G23, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the spec set as its files hold it now, or a part of it, the spec files or folders the caller names.
  <!-- ail sdd.from: G19, G22, G23 -->
- Success (induced) the check reports valid, or reports each invalid reference with its file and line, and its outcome tells the caller which; it covers design specs and functional specs, and reads the files as they are, not a stored copy.
  <!-- ail sdd.from: G19, G22, G23 -->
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

### UC24 (induced) — Name a reference the way the author means it (A8)
<!-- ail id: UC24; sdd.from: G21, G18; sdd.serves: G21, G18 -->

- Trigger (induced) an agent writes a reference by a feature's name, or as a list in which a bare ID follows a qualified one, or as a bare ID.
  <!-- ail sdd.from: G21, G18 -->
- Entry points (induced) none of its own: the commands and the check resolve every reference the same way (R341).
  <!-- ail sdd.from: G21, G18 -->
- Inputs (induced) a reference item as written in a `sdd.from` or `sdd.serves` list, and the file that holds it.
  <!-- ail sdd.from: G21, G18 -->
- Success (induced) the item resolves to the statement its author means, or is refused as ambiguous with a request for a qualifier.
  <!-- ail sdd.from: G21, G18 -->
- Extensions:
  - UC24.1 (induced) the item is a feature's name, the name of its folder under `.agents/spec/` (`session` for `session/README.md`), followed by an ID, as `session R42`: a bare word that matches such a folder tells it from a bare ID. It resolves to that ID in that feature's design spec.
    <!-- ail id: UC24.1; sdd.from: G21, G18 -->
  - UC24.2 (induced) a bare ID follows a qualified one in the same list, as in `session/README.md R42, R43`. It names an item of the same spec as the qualified one.
    <!-- ail id: UC24.2; sdd.from: G21, G18 -->
  - UC24.3 (induced) a bare ID matches the citing file and also a file it lists under `implements:`. It is refused with a request for a qualifier, never picked.
    <!-- ail id: UC24.3; sdd.from: G21, G18 -->
  - UC24.4 (induced) a feature's name matches no feature folder, or more than one. It is refused and the candidates are named.
    <!-- ail id: UC24.4; sdd.from: G21, G18 -->

### UC25 (induced) — Move a statement to another spec (A8)
<!-- ail id: UC25; sdd.from: G18, G20, cyber-sdd#289 F105; sdd.serves: G18, G20 -->

- Trigger (induced) an agent moves a statement from one spec to another of the same family, as a split of a spec into a child does.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105 -->
- Entry points (induced) the package's `sdd` command line and the `spec-controller` skill's script, which give the same result for the same input (R342) (primary).
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 Q265 O454, cyber-sdd#289 Q274 O473 -->
- Inputs (induced) the statement's ID and the spec it moves to.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105 -->
- Success (induced) the statement, its annotation, and its record entry are in the destination spec and gone from the source; its ID is unchanged; every qualified reference that named the source spec for it now names the destination; every other reference to it still resolves; and the change is made in every file it touches, or in none when it is refused before any file is written.
  <!-- ail sdd.from: G18, G20, cyber-sdd#289 F105 -->
- Extensions:
  - UC25.1 (induced) the statement or the destination spec does not exist. The command says which and changes no file.
    <!-- ail id: UC25.1; sdd.from: G18, G20, cyber-sdd#289 F105 -->
  - UC25.2 (induced) the destination is not in the same family as the source (the parent and its children), or already holds that ID. The command refuses and changes no file.
    <!-- ail id: UC25.2; sdd.from: G18, G20, cyber-sdd#289 F105 -->
  - UC25.3 (induced) the move cannot be completed for one file, or would leave an invalid reference. A failure found before writing begins leaves every file as it was, and the command names the file. A failure during the writes is not undone: the command reports which files it wrote, and the check reports any invalid reference left.
    <!-- ail id: UC25.3; sdd.from: G18, G20, cyber-sdd#289 F105, cyber-sdd#289 F109 -->
  - UC25.4 (induced) the statement holds others: a use case with its extensions, or a heading over criteria. The command refuses, names what it holds, and changes no file.
    <!-- ail id: UC25.4; sdd.from: G18, G20, cyber-sdd#289 F105 -->

## Criteria

### UC18

- R303 (induced) when an agent creates a statement through the command, the statement exists in its spec with the next ID of its prefix, one past the highest that prefix ever had in the parent spec and its children (so a removed ID is not reused), with its line, its annotation, and its record entry, made in one change.
  <!-- ail id: R303; sdd.from: UC18; sdd.serves: G18, G17 -->
- R304 (induced) when the statement an agent creates carries a reference that is a path to no file or an item of no recognized kind, names the statement itself, or cites an ID that names no statement, the command refuses, names each such reference, and changes no file.
  <!-- ail id: R304; sdd.from: UC18.1; sdd.serves: G18, G19 -->
- R305 (induced) when the line an agent gives breaks the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R305; sdd.from: UC18.2; sdd.serves: G18 -->
- R306 (induced) when an agent asks to create a statement under an ID that was used before and removed, the command refuses it, offers the next ID of its prefix (R303), and no ID is reused.
  <!-- ail id: R306; sdd.from: UC18.3; sdd.serves: G18, G20 -->

- R342 (approved) when an agent runs the command through the package's `sdd` command line or through the `spec-controller` skill's script, the same input gives the same result and the same change to the spec set.
  <!-- ail id: R342; sdd.from: UC18, UC23, cyber-sdd#289 Q265 O454; sdd.serves: G18, G19 -->

- R345 (induced) when `spec-controller`, `code-controller`, or the migration changes a statement or a reference of a spec, it does so only through the command, so none of their writes bypasses the graph's check.
  <!-- ail id: R345; sdd.from: UC18, UC20, UC21, UC22, UC25, cyber-sdd#289 F104; sdd.serves: G18 -->
- R346 (induced) when the spec file or section an agent names for a new statement does not exist, the command refuses, names what is missing, and changes no file.
  <!-- ail id: R346; sdd.from: UC18.4, cyber-sdd#289 F108; sdd.serves: G18 -->

### UC19

- R307 (induced) when the Council or an agent reads a statement, it is shown with its text and state, each item it cites with what that item resolves to, and each statement that cites it with its file and line.
  <!-- ail id: R307; sdd.from: UC19; sdd.serves: G17, G22 -->
- R308 (induced) when the ID read names no statement, or a bare ID names more than one, the command says so, names the candidates when there are some, and changes no file.
  <!-- ail id: R308; sdd.from: UC19.1; sdd.serves: G17, G21 -->
- R309 (induced) when nothing cites the statement read, it is shown with no citers, and that is not reported as an error.
  <!-- ail id: R309; sdd.from: UC19.2; sdd.serves: G17 -->

### UC20

- R310 (induced) when an agent updates a statement's text or state through the command, the statement's annotation and record entry agree with the change, and every reference it carries still resolves.
  <!-- ail id: R310; sdd.from: UC20; sdd.serves: G18, G19 -->
- R311 (induced) when an agent adds a reference to a statement, the reference is added if it resolves and is not the statement's own ID; otherwise the command refuses, names it, and changes no file.
  <!-- ail id: R311; sdd.from: UC20.1; sdd.serves: G18, G19 -->
- R312 (induced) when an agent removes a reference the statement does not carry, the command says so and changes nothing.
  <!-- ail id: R312; sdd.from: UC20.2; sdd.serves: G18 -->
- R313 (induced) when an update would break the statement form, the command refuses, says what is wrong, and changes no file.
  <!-- ail id: R313; sdd.from: UC20.3; sdd.serves: G18 -->
- R314 (induced) when an update keeps a statement's ID, every statement that cites it is unchanged and still resolves.
  <!-- ail id: R314; sdd.from: UC20.4; sdd.serves: G18, G17 -->
- R347 (induced) when the statement an agent updates does not exist, the command says so and changes no file.
  <!-- ail id: R347; sdd.from: UC20.5, cyber-sdd#289 F108; sdd.serves: G18 -->
- R348 (induced) when an agent adds a reference the statement already carries, the command says so and changes nothing.
  <!-- ail id: R348; sdd.from: UC20.6, cyber-sdd#289 F108; sdd.serves: G18 -->

- R343 (approved) when the caller directs a change to a statement, as in `delete id X`, the command carries it out as told when the graph stays valid, whatever the statement's state, and judges neither the state nor who may change it.
  <!-- ail id: R343; sdd.from: UC20, cyber-sdd#289 Q269 O462, cyber-sdd#289 Q271 O466, Council 2026-12-19; sdd.serves: G18 -->

### UC21

- R315 (induced) when an agent removes a statement and names its successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor instead.
  <!-- ail id: R315; sdd.from: UC21; sdd.serves: G20, R282 -->
- R316 (induced) when an agent removes a statement and names no successor, and no citing statement is left with no `sdd.from` source (R350), each `sdd.from` and `sdd.serves` item that cited the removed ID is dropped, and no item citing it remains.
  <!-- ail id: R316; sdd.from: UC21; sdd.serves: G20, R282 -->
- R317 (induced) when a statement is removed, its line, its annotation, and its record entry are gone, and each citing statement's record entry names the removed ID and what replaced it, or that nothing did.
  <!-- ail id: R317; sdd.from: UC21; sdd.serves: G20, G18, R282 -->
- R318 (induced) after a removal, the check of the graph reports no reference to the removed ID, in any design or functional spec; a range that spans the ID without ending on it does not cite it (R351).
  <!-- ail id: R318; sdd.from: UC21.2; sdd.serves: G20, G19, G22 -->
- R319 (induced) when the successor named does not resolve, is the removed statement, or is itself removed, the command refuses and changes no file.
  <!-- ail id: R319; sdd.from: UC21.1; sdd.serves: G20, G18 -->
- R320 (approved) when a removal cannot be completed for any citing file, or would leave an invalid reference, the failure is found before any file is written, every file stays as it was, and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R320; sdd.from: UC21.4, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109; sdd.serves: G18, G20 -->
- R321 (approved) when the removed ID is an end of a cited range, the command refuses, names the range, and changes no file; the caller then directs the rewrite through update.
  <!-- ail id: R321; sdd.from: UC21.3, cyber-sdd#289 Q270 O464; sdd.serves: G20 -->
- R322 (induced) when the statement an agent asks to remove does not exist, the command says so and changes no file.
  <!-- ail id: R322; sdd.from: UC21.5; sdd.serves: G18 -->
- R349 (induced) when the statement an agent asks to remove holds others, a use case with its extensions or a heading over criteria, the command refuses, names what it holds, and changes no file.
  <!-- ail id: R349; sdd.from: UC21.6, cyber-sdd#289 F108; sdd.serves: G18, G20 -->
- R350 (induced) when an agent removes a statement and names no successor, and a citing statement has the removed ID as its only `sdd.from` source, the command refuses, names each such citing statement, and changes no file.
  <!-- ail id: R350; sdd.from: UC21.7, cyber-sdd#289 F106; sdd.serves: G18, G20 -->
- R351 (approved) when a removed ID lies inside a cited range without being an end, the range is left as it is, and the check reports it valid and not a citation of the removed ID.
  <!-- ail id: R351; sdd.from: UC21.8, cyber-sdd#289 Q275 O475; sdd.serves: G20, G19 -->

### UC22

- R323 (induced) when an agent renumbers a statement, it carries the new ID in its line, annotation, and record entry, and every citation of the old ID, in every spec, cites the new ID.
  <!-- ail id: R323; sdd.from: UC22; sdd.serves: G20, G18 -->
- R324 (induced) when the new ID is in use, or was used before and removed, the command refuses and changes no file.
  <!-- ail id: R324; sdd.from: UC22.1; sdd.serves: G18, G20 -->
- R325 (approved) when a renumbering cannot be completed for any citing file, or would leave an invalid reference, the failure is found before any file is written, every file stays as it was, and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R325; sdd.from: UC22.3, cyber-sdd#289 Q266 O455, cyber-sdd#289 F109; sdd.serves: G18, G20 -->
- R326 (induced) after a renumbering, the check of the graph reports no reference to the old ID, in any design or functional spec; a range that spans the ID without ending on it does not cite it.
  <!-- ail id: R326; sdd.from: UC22; sdd.serves: G19, G20 -->
- R344 (approved) when the renumbered ID is an end of a cited range, the command refuses, names the range, and changes no file; the caller then directs the rewrite through update.
  <!-- ail id: R344; sdd.from: UC22.2, cyber-sdd#289 Q270 O464; sdd.serves: G20 -->
- R352 (induced) when the old ID of a renumbering does not exist, the command says so and changes no file.
  <!-- ail id: R352; sdd.from: UC22.4, cyber-sdd#289 F108; sdd.serves: G18 -->
- R353 (induced) when the new ID of a renumbering has another prefix than the old one, or names a place in another spec, the command refuses and changes no file.
  <!-- ail id: R353; sdd.from: UC22.5, cyber-sdd#289 F108; sdd.serves: G18, G20 -->
- R354 (induced) when the new ID of a renumbering is the old ID, the command says so and changes nothing.
  <!-- ail id: R354; sdd.from: UC22.6, cyber-sdd#289 F108; sdd.serves: G18 -->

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
- R333 (induced) the check covers every `sdd.from` and `sdd.serves` item, and says which reference kinds it covered, so a pass is not read as covering more.
  <!-- ail id: R333; sdd.from: UC23.6; sdd.serves: G22 -->
- R334 (induced) the check reads the spec files as they are when it runs: after a file is edited by hand, its result reflects the edit, and no stored copy of the graph is read.
  <!-- ail id: R334; sdd.from: UC23; sdd.serves: G23 -->
- R335 (approved) when a spec file was edited by hand without the command, and the edit left an invalid reference, the check reports it as it reports any other, and the agent repairs it with the update, remove, or renumber command.
  <!-- ail id: R335; sdd.from: UC23.4, cyber-sdd#289 Q267 O458; sdd.serves: G18, G19 -->
- R336 (induced) when a bare ID matches more than one file, the check reports it as ambiguous with its candidates, and does not count it valid.
  <!-- ail id: R336; sdd.from: UC23.5; sdd.serves: G19, G21 -->
- R355 (induced) when the part of the spec set the caller names names no spec file or folder, the check says so and does not report the set valid.
  <!-- ail id: R355; sdd.from: UC23.7, cyber-sdd#289 F108; sdd.serves: G19 -->
- R356 (induced) when the check runs on a part of the spec set, a reference in the part that cites a statement outside it is resolved against the whole spec set, as when no part is named.
  <!-- ail id: R356; sdd.from: UC23.8, cyber-sdd#289 F108; sdd.serves: G19 -->
- R362 (induced) the repository's verify script runs the check, so a hand edit that leaves an invalid reference fails verify.
  <!-- ail id: R362; sdd.from: UC23.4, ../../.research/spec-integrity/conclusion.md, ../../.research/spec-integrity/evidence.md E07; sdd.serves: G19, G18 -->
- R363 (induced) each invalid reference the check reports names the command that repairs it.
  <!-- ail id: R363; sdd.from: UC23, ../../.research/spec-integrity/conclusion.md, ../../.research/spec-integrity/evidence.md E05; sdd.serves: G19 -->

### UC24

- R337 (induced) a reference item that is a feature's name, the name of its folder under `.agents/spec/` as `session` for `session/README.md`, followed by an ID, as `session R42`, resolves to that ID in that feature's design spec; a bare word that matches no such folder is not a feature's name.
  <!-- ail id: R337; sdd.from: UC24.1; sdd.serves: G21 -->
- R338 (induced) a bare ID that follows a qualified ID in the same reference list names an item of the same spec as the qualified ID.
  <!-- ail id: R338; sdd.from: UC24.2; sdd.serves: G21 -->
- R339 (induced) a bare ID that matches the citing file and also a file it lists under `implements:` is refused with a request for a qualifier, and is never resolved to one of them.
  <!-- ail id: R339; sdd.from: UC24.3; sdd.serves: G21 -->
- R340 (induced) a feature's name that matches no feature folder, or more than one, is refused, and the candidates are named.
  <!-- ail id: R340; sdd.from: UC24.4; sdd.serves: G21 -->
- R341 (induced) the commands and the check resolve a reference the same way: an item the check accepts is one a command accepts, and one it refuses is one a command refuses.
  <!-- ail id: R341; sdd.from: UC24; sdd.serves: G21, G18, G19 -->

### UC25

- R357 (induced) when an agent moves a statement to another spec of its family, the statement, its annotation, and its record entry are in the destination and gone from the source, its ID is unchanged, every qualified reference that named the source spec for it names the destination, and every other reference to it still resolves.
  <!-- ail id: R357; sdd.from: UC25, cyber-sdd#289 F105; sdd.serves: G18, G20 -->
- R358 (induced) when the statement to move or the destination spec does not exist, the command says which and changes no file.
  <!-- ail id: R358; sdd.from: UC25.1, cyber-sdd#289 F105; sdd.serves: G18 -->
- R359 (induced) when the destination is not in the source's family, or already holds the ID, the command refuses and changes no file.
  <!-- ail id: R359; sdd.from: UC25.2, cyber-sdd#289 F105; sdd.serves: G18 -->
- R360 (induced) when a move cannot be completed for any file, or would leave an invalid reference, the failure is found before any file is written, every file stays as it was, and the command names the file that stopped it; a failure during the writes themselves is not undone, and then the command reports which files it wrote and the check reports any invalid reference left.
  <!-- ail id: R360; sdd.from: UC25.3, cyber-sdd#289 F105, cyber-sdd#289 F109; sdd.serves: G18 -->
- R361 (induced) when the statement an agent asks to move holds others, the command refuses, names what it holds, and changes no file.
  <!-- ail id: R361; sdd.from: UC25.4, cyber-sdd#289 F105; sdd.serves: G18 -->

## Open questions

None open.
