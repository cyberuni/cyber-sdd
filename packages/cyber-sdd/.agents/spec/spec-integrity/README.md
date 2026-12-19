<!-- ail 1.0 -->

# Spec integrity

(approved) The Council and every agent change the spec set only through a complete graph of its statements and references, so no change leaves a reference broken.
  <!-- ail sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q150, cyber-sdd#289 Q152 O378 -->

Terms K1 to K11 and K13 are in the parent, [SDD](../README.md), and hold here. A cited statement not defined here, such as R282 or R295, is the parent's. The first feature to cover every change to a spec, so it is the home of the reference rules R282 and R295 bring to the writers.

## What

The Council's specs cite each other: a statement names its sources and the statements it serves, and a reference can name a statement that was since removed, renumbered, or replaced. Today an agent edits these references by hand, and nothing stops a write from leaving one pointing at nothing, at itself, or at a removed statement. The check that finds it runs after the write, and on the design specs only, so a broken reference reaches the Council as a failure to chase.

This capability holds the references of the spec set as a complete graph of its statements and the references between them, and a command line through which every creation, reading, update, and deletion of a statement or reference goes. A write that would leave the graph invalid is refused, and a command checks that the graph is valid. A reference to a removed statement is repaired to cite its successor, which the command knows when it makes the removal. The graph is rebuilt from the files on each run, and holds no history. Its long-term home is [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), because what it guards is references between instructions; it is built here as an `sdd` feature for now to get it working, with statements modeled as the datums of [DNA](https://github.com/cyberuni/dna) (cyber-sdd#289 Q149 O370).

## Goals

- G17 (induced) The graph of the spec set is complete: every statement is a node, and every reference between statements is an edge. The graph holds the current state only: no history and no lifecycle edges.
  <!-- ail id: G17; sdd.from: Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q155; sdd.serves: A1, A8 -->
- G18 (approved) Every change to a spec, the creation, reading, update, and deletion of a statement or a reference, goes through a command line that keeps the graph valid, so no write leaves a spec in an invalid state.
  <!-- ail id: G18; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-18, Council 2026-12-19, cyber-sdd#289 Q150; sdd.serves: A1, A8 -->
- G19 (approved) A check command says whether the graph is valid: no reference dangles, no statement cites itself, and none cites a removed statement; and it checks the functional specs (`*.spec.md`) as it does the design specs.
  <!-- ail id: G19; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q146 O364, cyber-sdd#289 Q150; sdd.serves: A1, A8 -->
- G20 (induced) A reference to a removed statement is repaired: it cites the removed statement's successor, renumbered or replaced, and is dropped only when there is none. The command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.
  <!-- ail id: G20; sdd.from: cyber-sdd#289 Q145, cyber-sdd#289 Q151 O374, Council 2026-12-19, cyber-sdd#289 Q155; sdd.serves: A1, A8 -->
- G21 (approved) A reference names what the author means: a feature's design spec can be named by the feature's name, a bare ID that follows a qualified ID in the same reference list names an item of the same spec as that qualified ID (in `session/README.md R42, R43`, R43 is session's R43), and a bare ID that matches more than one file (the citing file and any of its `implements:` files) is refused with a request for a qualifier, never picked silently.
  <!-- ail id: G21; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q152 O378, cyber-sdd#289 Q154 O381, cyber-sdd#289 Q154 O383; sdd.serves: A1, A8 -->
- G22 (approved) Every reference in the spec set is covered by the graph and none is invalid. The first increment covers the `sdd.from` and `sdd.serves` reference edges; the other reference kinds (edge-legend cites, qualified IDs in prose, file links, realization edges, decisions) follow.
  <!-- ail id: G22; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155; sdd.serves: A1, A8 -->
- G23 (approved) The graph is rebuilt from the files on each run and never stored, so it cannot disagree with them.
  <!-- ail id: G23; sdd.from: cyber-sdd#289 Q153 O379, cyber-sdd#289 Q155 O385; sdd.serves: A1, A8 -->

## Non-goals

- N11 (assumed) Deciding what a statement says or what state it holds. That is `spec-controller`'s, and the Council's.
  <!-- ail id: N11 -->
- N12 (approved) Moving the graph out of cyber-sdd now, to cyber-agentkit, its long-term home. It is built here for now to get it working, with its statements modeled as DNA datums (cyber-sdd#289 Q149 O370).
  <!-- ail id: N12; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q149 O370, cyber-sdd#289 Q153; sdd.serves: A1, A8 -->
- N13 (approved) Keeping a history of removed or renumbered statements, or any lifecycle edge between them. The graph checks the current state only.
  <!-- ail id: N13; sdd.from: cyber-sdd#289 Q153 O379, Council 2026-12-19, cyber-sdd#289 Q155; sdd.serves: A1, A8 -->

## Actors

- A1 (directed) the Council, who owns the project's intent. The same A1 as in the parent, [SDD](../README.md).
  <!-- ail id: A1 -->
- A8 (induced) an agent that changes specs: `spec-controller`, `code-controller`, or the migration, which edits statements and their references.
  <!-- ail id: A8; sdd.from: Council 2026-12-19, cyber-sdd#289 Q150 -->

## Open questions

None open.
