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

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent revised the What section, as a subagent: it says the graph is a Truss connection graph, that a change unsettles each connection on the changed statement, that the check reports each unsettled connection for the agent or a judge to evaluate, that the agent settles or discharges it through a command (UC31), and that the settled state does not depend on which end changed first. The link to the parent's terms now names K27 and cites the package's glossary for the connection terms, rather than restating them.

Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. An agent revised the What section, as a subagent: references resolve within one project, a bare ID through the chain of each spec's connections to its parent and its children (R385).

An agent revised the What section, as a subagent, on cyber-sdd#289 F174 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. A structural change also rewrites every reference it would leave naming something else or nothing, as a short folder name that a new folder of the same name makes ambiguous (R426); the What said a creation rewrites references while UC26 and R377 did not.

Council 2026-12-19, cyber-sdd#289 Q320 O575, on cyber-sdd#289 F179: C9 holds the spec several specs' worth, and its split stays deferred to the built commands' first use (cyber-sdd#289 Q314 O563), now recorded under Open questions as Q320, kept open by the Council's choice, so the judge does not count it. O576 was not chosen.

An agent added Q323 under Open questions, as a subagent: whether an unsettled connection keeps a design spec from being recorded ready, which R421 assumes. An agent added Q324 under Open questions, as a subagent, on cyber-sdd#289 F180: statements gone from the files that cite only each other are never retired under R405, and retiring them would change R405.

Council 2026-12-19, cyber-sdd#289 Q323 O581 and cyber-sdd#289 Q324 O583: an agent removed Q323 and Q324 from Open questions, as a subagent, since both are answered (see R421, R405, and UC29.4). An agent added Q326 under Open questions, as a subagent: narrowing R405 to the statements the files hold leaves open whether the previous registry value a statement keeps under R395 counts as citing a statement removed by hand.

Council 2026-12-19, cyber-sdd#289 Q326 O587: an agent removed Q326 from Open questions, as a subagent, since it is answered (see R405 and UC29.4). Q320 stays, kept open by the Council's choice.

An agent revised the What section, as a subagent, on cyber-sdd#289 F188 (C7, one home): it keeps the problem and the outcome, and links the goals, use cases, and criteria that hold each rule instead of restating them. Each rule it dropped has its home: the connection graph and the connections between spec files in G17, R413, and R431; every change through the command line, and the refusal of a write that would leave an invalid reference, in G18 and R384; the check in G19; the successor repair and the mark to be removed in G20, R315, UC21.12, R406, and R407; unsettling, evaluating, settling, discharge, and confluence in UC31 and R419 to R424; the command called with direction in N11 and R343; resolution within one project and through the chain of parent connections in R385; nesting in R413; the editor's rewrites in UC25, UC26, UC30, R415, and R426; the registry, its retired IDs, and no history in G23, N13, UC29, R394, R395, and R405. No rule changed.

## G17

Council 2026-12-19, an agent placed this (induced) on "the graph needs to be complete".

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Removed the lifecycle edges; the graph checks the current state only.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): the graph holds the current state, and the sentence now links N13, the one home of "no history" (cyber-sdd#289 F113).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F136: the graph is complete for the reference kinds G22 covers in each of its increments, not for every kind at once.

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent revised this (induced), as a subagent: the graph is a connection graph (K27); every statement and every spec file is a node; every reference of the kinds G22 covers, and each spec's link to its parent's terms and each row of its table of children (cyber-sdd#289 Q319 O579), is a connection, declared once and traversed from either end, where it said an edge; and the current state it holds includes which connections are unsettled.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

An agent revised this, as a subagent, on cyber-sdd#289 F183 (C5: say which references are connections), as an induced clarification under cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." A Truss connection relates two specifications (K27), so a connection of this graph is a reference whose two ends are nodes, statements or spec files. A test name, a `verdicts.md` row, a realization key, and a `sdd.from` item that names a decision, a research file, or `Council <date>` each have an end that is not a node: the check verifies them as references (R333, R375), but no change unsettles them here, and the spec's connection to its implementation is the one the gate evaluates (parent K9). The text now says so. It stays approved: the approved text already made each connection one "between two nodes" under the Truss frame the Council approved (cyber-sdd#289 Q325 O585), and the clarification adds no rule beyond it. The reading this rules out, a test name as a connection whose other end is the functional spec that lists its test file, would have the agent settle at the spec gate what the implementation gate evaluates.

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

## G20

An agent placed this (induced) on the Council's decisions cyber-sdd#289 Q145 and cyber-sdd#289 Q151 O374: cite the removed ID's successor, drop only when there is none.

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that." Added that the command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): it no longer says "no history is stored" but that the graph keeps none (N13), and it cites R282 as the home of the successor rule (cyber-sdd#289 F113).

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: the clause "and is dropped only when there is none" is gone; when there is no successor and anything still cites the statement, the command marks it to be removed and the agent repairs each citer before a second removal completes it (UC21.12). It cites the decision in its `sdd.from`.

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). The connection between this goal and parent R282 is declared once, by the `sdd.serves: G20` of R282's annotation (and R315, R316, R317, and R323 of this spec serve R282). The change to this goal by cyber-sdd#289 Q307 O547 (commit c274707c) unsettled that connection; judge round 5 evaluated it as cyber-sdd#289 F171 and found it strained, since R282 still said a removal drops the item when there is no successor and that no statement is kept as retired. It was discharged on R282's end by cyber-sdd#289 Q318 O571, which amends R282 to the mark-then-repair rule, and this goal is unchanged.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F188 (C7, one home): it is cut to its goal. The rules it restated have their homes: the successor rewrite at a removal or a renumbering in parent R282, R315, and R323; no history in N13; the mark to be removed and the second removal in UC21.12, R406, and R407. The change to this goal unsettled its connection to parent R282, declared by R282's `sdd.serves: G20`; the agent evaluated it as holding, since R282 states the same repair, and R282 is unchanged.

## G21

An agent placed this (induced) on cyber-sdd#289 Q152 O378: the three resolver fixes in one feature. Source of the three defects: the code Ask of src/spec/resolve.ts.

cyber-sdd#289 Q154 O381 and O383 (the Council chose both recommendations). Replaced the old text, which stated the defects: a bare ID after a qualified one names the same spec as the qualified one; a bare ID matching more than one file is refused and asks for a qualifier.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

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

## UC18

An agent placed this (induced), as a subagent, from the approved goals G18, G17 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: the Success states the ID by outcome (the next ID of its prefix, as R303 says).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129: the Success cites R365 for the next ID in a functional spec as well.

An agent added UC18.6 and UC18.7, as a subagent, on cyber-sdd#289 F164 (an ID in use, and an unused ID that is not the next), and UC18.8 on cyber-sdd#289 F165 (a creation writes more than one file, the registry among them, so R320's all-or-nothing rule covers it).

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

## UC19

An agent placed this (induced), as a subagent, from the approved goals G17, G22 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers with its kind, file, and line, the use case field bullets and outcome sentences among them (R307, R402).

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

## UC20.1

An agent placed this (induced), as a subagent, as a failure path of UC20.

## UC20.2

An agent placed this (induced), as a subagent, as a failure path of UC20.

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

## UC22.1

An agent placed this (induced), as a subagent, as a failure path of UC22.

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

## UC23.5

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.6

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC24

An agent placed this (induced), as a subagent, from the approved goals G21, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the resolver is not an entry point, so its Entry points name no module; the commands and the check resolve every reference the same way (R341). An agent revised its Entry points (induced).

An agent revised its Entry points (induced), as a subagent, on cyber-sdd#289 F141: the spec's validation resolves every reference as the commands and the check do (R341).

An agent added UC24.7 (induced), as a subagent, on cyber-sdd#289 F152: an item whose part after the `#` is a number is an issue or pull request reference, told apart by its form.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised its Trigger (induced), as a subagent: an agent writes a reference by a design spec's path or folder name, no longer by a feature's name.

## UC24.1

An agent placed this (induced), as a subagent, as a failure path of UC24.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: it defines a feature's name (its folder under `.agents/spec/`) and how the item is told apart (a bare word followed by an ID, matching a folder).

Council 2026-12-19, cyber-sdd#289 Q277 O480: a feature-qualified ID is written `<feature>#<ID>`, as `session#R42`, the form realization keys already use (parent R286). An agent revised this (induced), as a subagent: it replaces the form `session R42`, and states the outcome (it resolves to that feature's design spec; the `#` tells it from a bare ID and from a path). G21 is unchanged.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F139: it cited parent R286, which is about `sdd.serves` and does not define realization keys; it now cites parent R195 (the citation ID keys a criterion's realization) and R254 (the realization's sections and untraced list).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F152: the item is a feature reference only when the part after the `#` is a statement ID; a number there makes it an issue or pull request reference (UC24.7).

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved): the item is written `<path>#<ID>`, the path being the design spec's folder under `.agents/spec/` at any depth, and the last folder name alone names the same design spec when no other design spec of the project has a folder of that name; it no longer says `<feature>#<ID>` with the feature a folder directly under `.agents/spec/`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

## UC24.2

An agent placed this (induced), as a subagent, as a failure path of UC24.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F140: only a spec or feature qualifier carries forward to a following bare ID; a decision or issue qualifier, as in `cyber-sdd#289 Q280`, does not. This keeps cyber-sdd#289 Q154 O381, which spoke of a spec qualifier.

## UC24.3

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.4

An agent placed this (induced), as a subagent, as a failure path of UC24.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: a name matches a feature folder or does not.

Council 2026-12-19, cyber-sdd#289 Q277 O480. An agent revised this (induced), as a subagent: the feature is the part before the `#`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F152: the refusal applies only when the part after the `#` is a statement ID, so `cyber-sdd#289` is not refused as a feature with no folder.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved): the path before the `#` names no design spec of the project, or is a last folder name that more than one design spec of the project has, in place of a feature that matches no feature folder or more than one.

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

## R303

An agent placed this (induced), as a subagent, from UC18, to check G18, G17.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: "the next free ID of the spec's family" now says the intended reading, the next number of the ID's prefix after the highest it ever had in the parent spec and its children, with a removed ID not reused (V2, V3), as `rules.mjs next-id` allocates (src/spec/ids.ts).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F129 and Q279 (c): it says it covers a design spec (R365 covers a functional spec), replaces "made in one change" with the outcome that one command run writes all three or none, and drops "(so a removed ID is not reused)". That reason is kept here: counting the highest ID ever had means a removed ID is not reused.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the next ID is one past the highest its prefix ever had in the project's tree of design specs (R385), no longer in the parent spec and its children.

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

## R307

An agent placed this (induced), as a subagent, from UC19, to check G17, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F166 and cyber-sdd#289 F159: the read lists every citer the graph covers, statements, use case field bullets, outcome sentences, test names, `verdicts.md` rows, and realization keys, each with its kind, file, and line.

## R308

An agent placed this (induced), as a subagent, from UC19.1, to check G17, G21.

## R309

An agent placed this (induced), as a subagent, from UC19.2, to check G17.

## R310

An agent placed this (induced), as a subagent, from UC20, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): every reference the statement carries that resolved before still resolves, so an invalid reference it already carried does not block the update (R384).

## R311

An agent placed this (induced), as a subagent, from UC20.1, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F168: the refusal is R384's, which it now links.

## R312

An agent placed this (induced), as a subagent, from UC20.2, to check G18.

## R313

An agent placed this (induced), as a subagent, from UC20.3, to check G18.

## R314

An agent placed this (induced), as a subagent, from UC20.4, to check G18, G17.

## R315

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282, the home of the successor rule.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself.

## R316

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F106 and F113: a removal that would leave a citing statement with no source is refused (R350), and it serves R282.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself.

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent revised this (induced), as a subagent: a removal with no successor no longer drops the citing items; the command removes the statement only when nothing cites it (R409), marked or not, and retires its ID, and it drops no citing item itself (R406). R350, which this cited for the sole-source refusal, is removed under the same decision.

## R317

An agent placed this (induced), as a subagent, from UC21, to check G20, G18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282. The Council's cyber-sdd#289 Q273 O471 keeps this paragraph in the record entries, outside the graph.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F137: it keeps the command's own outcome and links R282 for the rule itself. R317 no longer restates the paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a removed `E` ID of a functional spec also loses the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7). The finding named R315; R317 is the criterion that says what a removal takes away, so the change went here. N17 still keeps the edge-legend cites out.

## R318

An agent placed this (induced), as a subagent, from UC21.2, to check G20, G19, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q275 O475: it says that a range spanning the removed ID without ending on it does not cite it (R351).

An agent revised this (induced), as a subagent: the check also reports no reference in a realization key, verdict row, or test name (cyber-sdd#289 Q278 O484).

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

## R323

An agent placed this (induced), as a subagent, from UC22, to check G20, G18.

Council 2026-12-19, cyber-sdd#289 Q276 O479. An agent revised this (induced), as a subagent: the exception for a range that holds the old ID without it being an end, and, on cyber-sdd#289 F122, the record paragraph R282 requires.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F142: it names the reference kinds a renumbering rewrites, each `sdd.from` and `sdd.serves` item, and the realization keys, `verdicts.md` rows, and test names of R370, in place of "every citation"; a reference in prose is outside the first increment (N17).

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: a renumbered `E` ID of a functional spec is also rewritten in the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

## R324

An agent placed this (induced), as a subagent, from UC22.1, to check G18, G20.

## R326

An agent placed this (induced), as a subagent, from UC22, to check G19, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F119: it uses R318's scope, any design or functional spec, and says a range does not cite the old ID.

Council 2026-12-19, cyber-sdd#289 Q276 O479 and Q278 O484. An agent revised this (induced), as a subagent: it now says the range is reported valid (R372) and covers realization keys, verdict rows, and test names.

R372 was removed, merged into R351 (cyber-sdd#289 Q285 O496); its citation here now cites R351.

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

## R334

An agent placed this (induced), as a subagent, from UC23, to check G23.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: it no longer says that no stored copy of the graph is read, since a registry is now stored (G23); the check still judges the files as they are, whatever the registry holds.

## R335

An agent placed this (induced), as a subagent, from UC23.4, to check G18, G19.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, which this statement places.

## R336

An agent placed this (induced), as a subagent, from UC23.5, to check G19, G21.

## R337

An agent placed this (induced), as a subagent, from UC24.1, to check G21.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: it defines a feature's name and how the item is told apart.

Council 2026-12-19, cyber-sdd#289 Q277 O480. An agent revised this (induced), as a subagent: the form is `<feature>#<ID>` and cites parent R286.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F139: it cited parent R286, which does not define realization keys; it now cites parent R195 and R254.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F152: the item is a feature reference only when the part after the `#` is a statement ID (R401 holds the issue form).

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved), as UC24.1: `<path>#<ID>` at any depth, and the last folder name alone when no other design spec of the project has it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

## R338

An agent placed this (induced), as a subagent, from UC24.2, to check G21.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F140: only a spec or feature qualifier carries forward to a following bare ID; a decision or issue qualifier does not. This keeps cyber-sdd#289 Q154 O381.

## R339

An agent placed this (induced), as a subagent, from UC24.3, to check G21.

## R340

An agent placed this (induced), as a subagent, from UC24.4, to check G21.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: a feature folder in place of a spec.

Council 2026-12-19, cyber-sdd#289 Q277 O480. An agent revised this (induced), as a subagent: the feature is the part before the `#`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F139: `parent` is not refused as a feature that matches no folder; it names the parent design spec (R386).

An agent revised this (induced), as a subagent, on cyber-sdd#289 F152: the refusal applies only when the part after the `#` is a statement ID.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved), as UC24.4: a path that names no design spec, or a last folder name more than one design spec has, is refused with the candidates named; `parent` names a design spec (R386, R414).

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: `parent` is not refused because it names a design spec, the nearest one above (R386), or the root (R414). Every rule is kept; the state is unchanged.

## R341

An agent placed this (induced), as a subagent, from UC24, to check G21, G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F141 and the Council's reading of cyber-sdd#289 Q291 (for now, the commands, the check, and the spec's validation resolve through one shared resolver): the spec's validation resolves a reference exactly as the commands and the check do. The shared resolver is a mechanism, in realization.md; parent R295 and `src/spec/resolve.spec.md` are not changed here.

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

## UC21.6

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F108: the statement holds others.

## UC21.8

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 Q275 O475: removing an ID inside a cited range leaves the range, which resolves by its two ends (parent R295) and now covers the IDs that remain.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q279 (c): the reasons move out of approved statements into their record entries; the meaning stays. An agent revised this (induced), as a subagent, from (approved): removed "so it stays valid and now covers the IDs that remain". That reason is kept here: the range stays valid and now covers the IDs that remain. The session restores its state.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q279.

Council 2026-12-19, cyber-sdd#289 Q284 O494: a range is written `R1 to R5`, not `R1-R5`. An agent revised its example, as a subagent; the meaning is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q279, Q284 O494.

## UC22.4

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the old ID does not exist.

## UC22.5

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID has another prefix, or names another spec.

## UC22.6

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F108: the new ID is the old one.

## UC23.7

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a part the caller names names nothing.

## UC23.8

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F108: a reference leaving the named part resolves against the whole set.

## UC25

An agent placed this (induced), as a subagent, from the goals G18 and G20, on cyber-sdd#289 F105 (the cold spec judge): moving a statement between specs, as a split into a child does, was neither a use case nor a non-goal, and G18 claims every change to a spec.

An agent revised this (induced), as a subagent: the Success adds the record paragraph for a rewritten reference (cyber-sdd#289 F122) and the verdict rows and realization keys that follow the statement (cyber-sdd#289 Q278 O484).

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F162: a bare citation that would no longer resolve after the move, as one in the source when the destination is its sibling, is rewritten to `<destination feature>#<ID>`.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised its Trigger and Success (induced), as a subagent: the statement moves to another design spec of the project's tree (R385), no longer of the same family; and a bare citation that would no longer resolve now names the destination by its path, `<destination path>#<ID>` (UC24.1), no longer `<destination feature>#<ID>`.

An agent revised its Success (induced), as a subagent, on cyber-sdd#289 F172 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. Its Success now says each reference the moved statement carries resolves from the destination to what it resolved to before, rewritten when it would not (UC25.6).

## UC25.1

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q278 O484. An agent revised this (induced), as a subagent: a destination that does not exist can be created first through the command (UC26).

## UC25.2

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the move is refused when the destination is not a design spec of the source's project tree (R385), no longer when it is not in the same family.

## UC25.3

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105, and F109.

## UC25.4

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

## R345

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, to check G18, on cyber-sdd#289 F104: each writer of A8 makes its changes only through the command, which serves G18. Wiring the writers is the build's work; the criterion states the outcome.

Council 2026-12-19, cyber-sdd#289 Q302 O534, on cyber-sdd#289 F170: the migration converts files once, and its output must then pass the check. An agent revised this, as a subagent: the migration is out of the writers bound to the command, and its output passes the check.

Approved by the Council 2026-12-19, cyber-sdd#289 Q302 O534.

Council 2026-12-19, cyber-sdd#289 Q321, on cyber-sdd#289 F178: "that's refers to migrating from the old format to the new format. leave it as is right now." O578 was chosen: this stays as it is, "the migration" being the one-time migration from the old spec format to the new. O577 was not chosen.

An agent extended this, as a subagent, on cyber-sdd#289 F186: it now also names creating, removing, moving, and renaming a spec file or a design spec's folder (UC26, UC27, UC30) and settling a connection (UC31), and says the commands. This follows from G18 (approved, cyber-sdd#289 Q282 O490), which already names the creation and removal of a spec file: the connection between this criterion and G18, declared by its `sdd.serves: G18`, was strained, since this criterion named only statements and references; it is discharged on this end. It stays approved.

## R348

An agent placed this (induced), as a subagent, from UC20.6, to check G18, on cyber-sdd#289 F108.

## R349

An agent placed this (induced), as a subagent, from UC21.6, to check G18, G20, on cyber-sdd#289 F108.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R361 (a move, UC25.4) and R371 (a renumbering, UC22.7) into this one, as a subagent, and removed them. Every part was induced, so it stays (induced).

## R351

An agent placed this (induced), as a subagent, from UC21.8, to check G20, G19, on cyber-sdd#289 Q275 O475.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

Council 2026-12-19, cyber-sdd#289 Q285 O496, on cyber-sdd#289 F150: an agent merged R372 (a renumbered ID inside a cited range, UC22.8) into this one, as a subagent, and removed it; it now covers a removed or a renumbered ID. Both parts were approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q275 O475, Q276 O479, Q285 O496.

## R353

An agent placed this (induced), as a subagent, from UC22.5, to check G18, G20, on cyber-sdd#289 F108.

## R354

An agent placed this (induced), as a subagent, from UC22.6, to check G18, on cyber-sdd#289 F108.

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

An agent revised this (induced), as a subagent, on cyber-sdd#289 F172 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. Now each item the moved statement carries that would no longer resolve from the destination to what it resolved to before, as a bare ID of a statement of the source outside the destination's chain of parents and children or a relative path, is rewritten to name the same statement by its path or the same file from the destination, with a paragraph in the moved statement's record entry, as R415 words it for a moved spec. It cites UC25.6.

## R359

An agent placed this (induced), as a subagent, from UC25.2, to check G18, on cyber-sdd#289 F105.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent, as UC25.2.

## N16

An agent placed this (induced, assumed), as a subagent, from the dossier `.research/spec-integrity/conclusion.md` risk 1, on cyber-sdd#289 Q272 O469: flagging suspect citers is not handled, since the graph holds no history (N13).

Council 2026-12-19, cyber-sdd#289 Q279 (a) did not accept N16 as drafted (suspect links out of scope). Q280 asked what the spec should say about them, and the Council answered: "I don't understadnd. That's judgement. CLI does not judge. agent makes the judgement and makes the right cli call". An agent revised this (induced), as a subagent, from (assumed): the non-goal is now that the command does not judge whether a citer still fits after a cited statement's text changes, or any other judgment of content; the agent judges and makes the right command call. It links N11 and R343 and does not restate them. The earlier second sentence (the graph holds no history, so it cannot tell that a statement changed) is dropped.

Approved by the Council 2026-12-19, cyber-sdd#289 Q280.

## R362

An agent placed this (induced), as a subagent, from UC23.4 and the dossier `.research/spec-integrity/conclusion.md` risk 2, to check G19, G18, on cyber-sdd#289 Q272 O469.

Council 2026-12-19, cyber-sdd#289 Q279 (b): accepted; the Council sets it approved. An agent left its text as it is.

Approved by the Council 2026-12-19, cyber-sdd#289 Q279.

An agent added cyber-sdd#289 Q279 to its sources, as a subagent, on cyber-sdd#289 F148: the decision that set it approved. Its text and state are unchanged.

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

## UC21.9

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F123: a citer that already cites the successor would otherwise hold a duplicate item.

## UC22.7

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 F120: it mirrors UC21.6 and UC25.4.

## UC22.8

An agent placed this (induced), as a subagent, as a failure path of UC22, on cyber-sdd#289 Q276 O479: renumbering R3 to R60 when a citation reads `R1-R5` leaves the range.

Approved by the Council 2026-12-19, cyber-sdd#289 Q276 O479.

Council 2026-12-19, cyber-sdd#289 Q284 O494: a range is written `R1 to R5`, not `R1-R5`. An agent revised its example, as a subagent; the meaning is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q276 O479, Q284 O494.

## UC23.9

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F125.

## UC23.10

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 F123: the check reports a duplicate item in one list as an invalid reference. G19 is unchanged; it names dangling, self, and removed citations, and this adds a fourth kind of invalid reference.

Council 2026-12-19, cyber-sdd#289 Q286 O498: G19 now names a duplicate item as invalid, so this extension carries out G19 rather than adding to it. An agent left its text as it is.

## UC23.11

An agent placed this (induced), as a subagent, as a failure path of UC23, on cyber-sdd#289 Q278 O484: the check covers the references outside the spec files that the commands rewrite.

## UC26

An agent placed this (induced), as a subagent, from G18, G22 and the Council's decision cyber-sdd#289 Q278 O484: "Both in scope now", so no spec file is made by hand. The table row and the link to the parent's terms follow the split's added lines (V11).

Council 2026-12-19, cyber-sdd#289 Q282 O490, on cyber-sdd#289 F145: the command also creates functional spec files (`*.spec.md`), since `code-controller` writes only through it (R345). An agent revised its Trigger, Inputs, and Success (induced), as a subagent: a functional spec is created beside its code, naming the design specs it implements. Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): its Success says the change creates no invalid reference (R384), in place of "the graph is still valid".

An agent added UC26.5 (induced), as a subagent, on cyber-sdd#289 F165: creating a spec file writes more than one file, the parent's table and the registry among them, so R320's all-or-nothing rule covers it.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised its Inputs (induced), as a subagent: the parent spec a child belongs to can be any design spec of the project's tree (R413).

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

## UC27.1

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 Q278 O484.

## UC27.2

An agent placed this (induced), as a subagent, as a failure path of UC27, on cyber-sdd#289 Q278 O484: the Council said removal is refused while any statement in the file is cited. An agent read "cited" as cited from another file, since the file's own citations go with it; the Council to confirm.

Council 2026-12-19, cyber-sdd#289 Q288 O502, on cyber-sdd#289 F151: "cited from another file" means any other spec file, realization key, `verdicts.md` row, or test name citing its IDs, and each blocks the removal. An agent revised this, as a subagent: it names those citers and excludes the records removed with the file, which go with it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q288 O502.

## R364

An agent placed this (induced), as a subagent, from UC18.5, UC20.7, UC21.10, UC22.9, UC25.5, UC26.4, UC27.3, to check G18, on cyber-sdd#289 F124.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q290: the files a command may find changed include the registry, and it now covers sync (UC28.4).

UC28.4 was removed with UC28 (cyber-sdd#289 Q294 O536); UC29.3, which carries the same rule for the registry step every command takes first, replaces it in this statement's `sdd.from`.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent added UC30.5 to its sources, as a subagent: a move of a spec file or folder is refused the same way when another writer changed a file it writes.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q322: it cites UC31.4, since settling a connection writes the registry.

## R365

An agent placed this (induced), as a subagent, from UC18, to check G18, G17, on cyber-sdd#289 F129: the next-ID rule for a functional spec, as `E`.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F161: creating an `E` ID in a functional spec also writes the decision-graph edge label that defines it (`src/spec/ids.spec.md` E7).

## R366

An agent placed this (induced), as a subagent, from UC19.3, to check G17, G22, on cyber-sdd#289 F126.

## R367

An agent placed this (induced), as a subagent, from UC21.9, to check G20, G18, on cyber-sdd#289 F123.

## R369

An agent placed this (induced), as a subagent, from UC21, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent: the realization key is written `<path>#R<n>`, as UC24.1 now names a design spec, no longer `<feature>#R<n>`.

## R370

An agent placed this (induced), as a subagent, from UC22, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

R325 was removed, merged into R320 (cyber-sdd#289 Q285 O496); its citation here now cites R320.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this (induced), as a subagent, as R369.

## R373

An agent placed this (induced), as a subagent, from UC23.9, to check G19, on cyber-sdd#289 F125.

## R374

An agent placed this (induced), as a subagent, from UC23.10, to check G19, on cyber-sdd#289 F123.

Council 2026-12-19, cyber-sdd#289 Q286 O498: G19 now names a duplicate item as invalid. An agent added the decision to its sources; its text is unchanged.

## R375

An agent placed this (induced), as a subagent, from UC23.11, to check G19, G22, on cyber-sdd#289 Q278 O484.

## R376

An agent placed this (induced), as a subagent, from UC25, to check G18, G20, G22, on cyber-sdd#289 Q278 O484.

R360 was removed, merged into R320 (cyber-sdd#289 Q285 O496); its citation here now cites R320.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: another design spec of its project's tree (R385), no longer of its family.

## R377

An agent placed this (induced), as a subagent, from UC26, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q281 O488 (cyber-sdd#289 F138): "the check reports the graph valid" now reads "the change creates no invalid reference" (R384). Council 2026-12-19, cyber-sdd#289 Q282 O490 (cyber-sdd#289 F145): it covers functional spec files too. An agent revised this (induced), as a subagent.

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

## R383

An agent placed this (induced), as a subagent, from UC27.2, to check G18, G22, on cyber-sdd#289 Q278 O484.

Council 2026-12-19, cyber-sdd#289 Q288 O502, on cyber-sdd#289 F151: "cited from another file" means any other spec file, realization key, `verdicts.md` row, or test name citing its IDs, and each blocks the removal; the records removed with the file go with it. An agent revised this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q288 O502.

## N17

Council 2026-12-19, cyber-sdd#289 Q283 O492, on cyber-sdd#289 F147: G22's later increments are outside this spec's criteria. An agent placed this, as a subagent, listing every remaining reference kind: edge-legend cites, qualified IDs in prose, bare IDs in prose, file links, and decision IDs.

Approved by the Council 2026-12-19, cyber-sdd#289 Q283 O492.

Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. An agent revised this, as a subagent, also on cyber-sdd#289 F175 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. The file links outside the first increment are now those other than the ones the commands keep current: a spec's link to its parent's terms, the rows of a table of children (R413, R428), and a functional spec's `implements:` and `tests:` paths (R429). It stays (approved), its carve-out placing the Council's options O579 and O580.

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580 and cyber-sdd#289 Q319 O579.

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

## UC24.5

An agent placed this (induced), as a subagent, as a failure path of UC24, on cyber-sdd#289 F139: `parent#R6` is how the parent's realization keys its sections and how a functional spec's `**serves:**` bullet names a parent criterion (parent R286), so the resolver must resolve `parent` and not refuse it as a feature with no folder.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved): in a file of a design spec below the root, `parent` names the nearest design spec above the citing file's own design spec, the one whose folder holds that spec's folder, no longer the parent design spec of the citing file's project. Its examples, the root realization's `## parent#R6` and a functional spec's `**serves:** parent#R36`, moved to UC24.8, which keeps them naming the root.

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

## UC24.6

Council 2026-12-19, cyber-sdd#289 Q289 O504. The Council's words: "When working, the command should know about the whole scope to get the correct relative reference. I'm thinking the it should be either scoped by the subject of the spec (skill, plugin, projectm, repository, etc.), so that is can properly detect duplicate references. We may simplify it by reducing the number of scope we manage (e.g. either project or repo). We may use some reference registry (json file should be sufficient) to track the references. When a hand edit occurs, it almost always lead to broken reference. And how to fix is a judgement call. Another way is relying on the AST of AIL, making reference first class.". Read: references resolve within one scope, the project, the folder holding `.agents/spec/` (a package in this repository); a reference outside the project is written qualified, as `cyber-sdd#289`. An agent placed this, as a subagent, as a failure path of UC24.

Approved by the Council 2026-12-19, cyber-sdd#289 Q289 O504.

## R384

Council 2026-12-19, cyber-sdd#289 Q281 O488, on cyber-sdd#289 F138: a write is refused only for an invalid reference it creates or leaves among the references it touches; an invalid reference already present elsewhere does not block it. An agent placed this, as a subagent, from UC18, UC20, UC21, UC22, UC25, and UC26, to check G18 and G19, as the one home of that rule; R320 and R377 cite it.

Approved by the Council 2026-12-19, cyber-sdd#289 Q281 O488.

## R385

Council 2026-12-19, cyber-sdd#289 Q289 O504: references resolve within one scope, the project; statement IDs are unique per spec file, Q and O labels unique per project, and a reference outside the project is written qualified. The Council's words name duplicate detection as the reason ("so that is can properly detect duplicate references"). An agent placed this, as a subagent, from UC24 and UC24.6, to check G21 and G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q289 O504.

Council 2026-12-19, cyber-sdd#289 Q297 O523, on cyber-sdd#289 F153, F154, and F155: statement IDs are unique across the family, the parent and its children, as V2 and R303 say, not per spec file; a bare `Q` or `O` label is checked by its form only, as parent R295 does; and duplicate detection moves out to its own criterion, R399. An agent revised this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q297 O523.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this, as a subagent: a statement ID names one item within the project's tree of design specs, the root design spec and every design spec nested below it at any depth (R413), no longer within its family, the parent spec and its children. It stays approved.

Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. An agent revised this, as a subagent: a bare statement ID in a file of a design spec resolves through the chain of connections between each design spec and its parent, to an item of that design spec, of one above it at any height up to the root, or of one below it at any depth; a bare ID of a design spec outside that chain, as a sibling's, does not resolve and is written `<path>#<ID>`. It cites UC24.9. It stays (approved).

Approved by the Council 2026-12-19, cyber-sdd#289 Q319 O579.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: the lookup of a bare ID names one statement because a statement ID names one item of the project's tree, as this criterion's first clause says. Every rule is kept; the state is unchanged. An agent also added `R295` to its `sdd.serves`, on cyber-sdd#289 F181, annotation only: this spec carries out parent R295, but no `sdd.from` or `sdd.serves` item declared the connection between this criterion and R295; it is declared now, a missing connection found outside the run. Parent R295 was amended on its end to resolve a bare ID through the chain of parent connections, as this criterion does (cyber-sdd#289 Q322, as cyber-sdd#289 Q318 O571).

## R386

An agent placed this (induced), as a subagent, from UC24.5, to check G21, on cyber-sdd#289 F139.

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen. An agent revised this, as a subagent, from (induced) to (approved), as UC24.5: in a file of a design spec below the root, `parent#<ID>` resolves in the nearest design spec above the citing file's own design spec. Its examples and their sources (R195, R286) moved to R414.

Approved by the Council 2026-12-19, cyber-sdd#289 Q316 O567.

Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. An agent revised this, as a subagent: an ID of a design spec further up the chain needs no `parent#`, since a bare ID resolves to it (R385). It stays (approved).

Approved by the Council 2026-12-19, cyber-sdd#289 Q319 O579.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: an ID of a design spec further up the chain needs no `parent#` because a bare ID resolves to it (R385). Every rule is kept; the state is unchanged.

## R387

An agent placed this (induced), as a subagent, from UC23.11, to check G22 and G19, on cyber-sdd#289 F143: which tests the check scans, and that a test name's ID resolves against the functional spec whose tests list the file.

An agent dropped the citation (parent R194), as a subagent, on the judge's X1: R194 is about which rules need no judgment, not the functional spec's list of its tests, and no spec states that list's form, so no citation replaces it.

## R388

An agent placed this, as a subagent, from UC23.12, to check G23 and G19, on cyber-sdd#289 Q293 O514.

Approved by the Council 2026-12-19, cyber-sdd#289 Q293 O514.

## R391

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, UC26, and UC27, to check G23 and G18, from cyber-sdd#289 Q290: the registry holds the current graph and the retired IDs, so every command that changes the spec set keeps it current, and R306 can learn the retired IDs from it.

Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527: the registry is never written from a state with an invalid reference. An agent revised this (induced), as a subagent: the registry is written only from a result that holds no invalid reference (R395), in the same all-or-nothing change as the files (R320).

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this (induced), as a subagent: "it is written only from a result that holds no invalid reference (R395)" now reads that the registry holds the result for each statement whose references are all valid, a statement that still holds an invalid reference keeps its previous registry value or is absent when new (R395), and the registry never holds an invalid reference. It stays induced: it is derived from UC18 to UC27 and the decisions, as before.

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent revised this (induced), as a subagent: the registry also holds the result of a move of a spec file or folder (UC30).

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

## UC18.7

An agent placed this (assumed), as a subagent, as a failure path of UC18, on cyber-sdd#289 F164: nothing decides whether an unused ID that is not the next may be taken; refusing it keeps R303's next-ID rule.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## UC18.8

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC20.8

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F165. R320 is the shared criterion.

## UC23.14

Council 2026-12-19, cyber-sdd#289 Q297 O523, on cyber-sdd#289 F153, F154, and F155: duplicate detection moves out of R385 into its own UC23 extension and criterion; a pointer line that lists IDs moved to the parent, as V9 treats one, is exempt; a duplicate makes the check's outcome not valid. An agent placed this, as a subagent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q297 O523.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this, as a subagent: an ID labels two items of the project's tree of design specs (R385, V2), no longer of one family, the parent spec and its children. It stays approved.

## UC23.15

An agent placed this (assumed), as a subagent, as a failure path of UC23, on cyber-sdd#289 F156: nothing decides what the check does with a registry it cannot read; reporting it and the outcome not valid keeps a broken registry from passing verify.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## UC24.7

An agent placed this (induced), as a subagent, as a failure path of UC24, on cyber-sdd#289 F152, from parent R295: an issue or pull request reference is checked by its form, so the form after the `#` decides between it and a feature reference.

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

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent revised its Trigger (induced), as a subagent: a command that settles a connection (UC31) also brings the registry up to date first, since it writes the registry.

## UC29.1

Council 2026-12-19, cyber-sdd#289 Q294 O536, cyber-sdd#289 Q295 O520, and cyber-sdd#289 Q298 O527: the command refuses while the files hold an invalid reference, and the registry is never written from such a state. An agent placed this, as a subagent, as a failure path of UC29; it carries the rule of the removed UC28.1.

Approved by the Council 2026-12-19, cyber-sdd#289 Q294 O536 and cyber-sdd#289 Q298 O527.

Council 2026-12-19, cyber-sdd#289 Q303 O539, chosen over the options of Q303: a command refuses only when its write would create an invalid reference it did not find, and R384 stands as written; the registry takes the files' state for each statement whose references are all valid, and a statement that still holds an invalid reference keeps its previous registry value, or is absent when it is new, until it is repaired, so the registry never holds an invalid reference; repairs can go one reference at a time, an unrelated write is not blocked by a break elsewhere, and N14, R335, UC23.4, and R384 stand. O537 (a command refuses only when its result would still hold an invalid reference, R384 dropping its last clause) and O538 (every command refuses while the files hold an invalid reference, and the agent repairs a hand edit by hand) were not chosen. An agent revised this, as a subagent: the command no longer refuses while the files hold an invalid reference; it refuses only as R384 says, and the statement that holds the invalid reference keeps its previous registry value, or is absent when new, until it is repaired, so repairs go one reference at a time and a break elsewhere blocks no unrelated write.

Approved by the Council 2026-12-19, cyber-sdd#289 Q303 O539.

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

Council 2026-12-19, cyber-sdd#289 Q324 O583: "ok". Read as: a connection exists only while its reference is in the files; a statement removed by hand takes its own references, its connections, with it, so only a statement still in the files can keep a removed statement in the registry; two statements removed by hand that cite only each other are retired in one update. O584 (R405 stands; the agent restores both statements, drops the reference between them, and removes each through the command) was not chosen. Q324 is answered and removed from Open questions. An agent narrowed this, as a subagent: "a statement in the files or in the registry" now reads "a statement the files hold", the removed statement's own references left the files with it so it keeps no other statement in the registry, and "once nothing does" now reads "once no statement the files hold cites it". It stays approved. Whether the previous registry value a statement the files hold keeps under R395 counts as citing is held as Q326.

Approved by the Council 2026-12-19, cyber-sdd#289 Q324 O583.

Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement S still in the files whose text holds an invalid reference keeps its previous registry value (R395); when that kept value cites R, a statement removed by hand, S's connection to R is strained and not yet discharged, and in Truss a connection stands until its strain is discharged, so R stays in the registry, marked to be removed, and the check warns (R410); once the agent repairs S, the connection is gone and R retires. The registry never holds an invalid reference, and R395 and UC29's Success stand unchanged. O588 (only a reference in the files counts; R retires and S's kept value drops its reference) was not chosen. Q326 is answered and removed from Open questions. An agent amended this, as a subagent: a statement the files hold cites the removed statement by its text in the files or by the previous registry value it keeps while it holds an invalid reference (UC29.1), since that connection stands, strained, until the agent repairs the citer; "once no statement the files hold cites it" now reads "once no statement the files hold cites it either way". It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q326 O587.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: a statement the files hold keeps the removed statement in the registry because that connection stands, strained, until the agent repairs the citer (cyber-sdd#289 Q326 O587); the removed statement keeps no other statement because its own references left the files with it (cyber-sdd#289 Q324 O583). The text now says it cites nothing itself, as R405 does. Every rule is kept; the state is unchanged.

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

## R400

An agent placed this (assumed), as a subagent, from UC23.15, to check G23 and G19, on cyber-sdd#289 F156.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## R401

An agent placed this (induced), as a subagent, from UC24.7, to check G21, on cyber-sdd#289 F152, from parent R295.

## R402

An agent placed this (induced), as a subagent, from UC19, UC20, UC21, UC22, and UC25, to check G18 and G17, on cyber-sdd#289 F159: how the commands address a line that carries references but no ID, and where its record paragraph goes, as the controller's record entries put a use case's field bullets in one `## UC<n>` entry and a line with no ID in its section's entry.

## R403

An agent placed this (induced), as a subagent, from UC18.6, to check G18, on cyber-sdd#289 F164.

Council 2026-12-19, cyber-sdd#289 Q315 O565: statement IDs are unique across the project's whole tree of design specs, extending the rule for the root spec and its children. O566 was not chosen. An agent revised this (induced), as a subagent: the ID is held by a statement of the project's tree of design specs (R385), no longer of the family.

## R404

An agent placed this (assumed), as a subagent, from UC18.7, to check G18, on cyber-sdd#289 F164.

Council 2026-12-19, cyber-sdd#289 Q304 O540: the Council confirmed the assumed statement as written. An agent set its state from assumed to approved, as a subagent, and cited the decision in its `sdd.from`.

Approved by the Council 2026-12-19, cyber-sdd#289 Q304 O540.

## R405

An agent placed this (assumed), as a subagent, from UC29.4, to check G23 and G18, from cyber-sdd#289 Q303 O539: the registry never holds an invalid reference. Held for the Council's confirmation as Q305.

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. An agent revised this, as a subagent, from (assumed) to (approved): the registry keeps a statement gone from the files while anything in the files or the registry still cites it, marked to be removed, and does not retire its ID as R394 retires the others; the next command that brings the registry up to date after nothing cites it retires the ID. The clause on a statement that cites one the registry leaves out is gone, as the second case needs no rule (see UC29).

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544.

Council 2026-12-19, cyber-sdd#289 Q324 O583: "ok". Read as: a connection exists only while its reference is in the files; a statement removed by hand takes its own references, its connections, with it, so only a statement still in the files can keep a removed statement in the registry; two statements removed by hand that cite only each other are retired in one update. O584 (R405 stands; the agent restores both statements, drops the reference between them, and removes each through the command) was not chosen. Q324 is answered and removed from Open questions. An agent narrowed this, as a subagent: "a statement in the files or in the registry still cites it" now reads "a statement the files hold still cites it"; a statement gone from the files cites nothing, since its references left the files with it, so it keeps no other statement in the registry; and "once nothing cites it" now reads "once no statement the files hold cites it". It stays approved. Whether the previous registry value a statement the files hold keeps under R395 counts as citing is held as Q326.

Approved by the Council 2026-12-19, cyber-sdd#289 Q324 O583.

Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement S still in the files whose text holds an invalid reference keeps its previous registry value (R395); when that kept value cites R, a statement removed by hand, S's connection to R is strained and not yet discharged, and in Truss a connection stands until its strain is discharged, so R stays in the registry, marked to be removed, and the check warns (R410); once the agent repairs S, the connection is gone and R retires. The registry never holds an invalid reference, and R395 and UC29's Success stand unchanged. O588 (only a reference in the files counts; R retires and S's kept value drops its reference) was not chosen. Q326 is answered and removed from Open questions. An agent amended this, as a subagent: a statement the files hold cites what its text in the files cites and, while it keeps its previous registry value under R395, what that kept value cites, since that connection stands, strained, until the agent repairs the statement; "once no statement the files hold cites it" now adds "by its text or by its kept value". It stays approved.

Approved by the Council 2026-12-19, cyber-sdd#289 Q326 O587.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: a statement the files hold cites what its kept registry value cites because that connection stands, strained, until the agent repairs the statement (cyber-sdd#289 Q326 O587); a statement gone from the files cites nothing because its references left the files with it (cyber-sdd#289 Q324 O583). The rule that a statement gone from the files cites nothing stays in the text. Every rule is kept; the state is unchanged.

## UC21.12

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, as a path of UC21 that does not reach its goal at once: a removal with no successor while something cites the statement marks it to be removed with `sdd.removing` and names every citer, and a second removal completes it once the agent has repaired each citer. It replaces UC21.7 and UC21.11.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, and cyber-sdd#289 Q307 O547.

## UC21.13

Council 2026-12-19, cyber-sdd#289 Q307 O547: when citers remain, a removal with no successor marks the statement `sdd.removing` and names every citer; the agent repairs each citer; a second removal removes the statement and retires its ID, and refuses while any citer remains; the command never completes a removal on its own (cyber-sdd#289 Q271 O466); a removal with a successor still repoints every citer in one write (R315). It replaces the refusals of UC21.7, UC21.11, and R368 (cyber-sdd#289 Q287 O500). O548 was not chosen. An agent placed this, as a subagent, as a failure path of UC21: the second removal is refused while a citer remains.

Approved by the Council 2026-12-19, cyber-sdd#289 Q307 O547.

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

## R410

Council 2026-12-19, cyber-sdd#289 Q305 O544, the Council's own option: "we can introduce a `to-be-remove` state, which is a intermediate state that the skill side should clean up anything that reference to it so the reference can be removed. The cli check should report warning or error when the project has reference in this state." On the second case of Q305 (a statement whose references are all valid citing one the registry leaves out): "I think the second part doesn't exist. Why or how can you reference something not yet exist? You should go create that entry first". O542 and O543 were not chosen. Council 2026-12-19, cyber-sdd#289 Q306 O545: the mark is an annotation marker, `sdd.removing`, not a sixth state; the statement keeps its state. O546 (a sixth state on the line) was not chosen. Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent placed this, as a subagent, from UC23.16, to check G19 and G23.

Approved by the Council 2026-12-19, cyber-sdd#289 Q305 O544, cyber-sdd#289 Q306 O545, and cyber-sdd#289 Q308 O549.

## R411

Council 2026-12-19, cyber-sdd#289 Q308 O549: the check reports each statement marked `sdd.removing` as a warning, with its citers, or as ready for the second removal when none remain; the check's outcome stays valid and verify passes; the spec cannot be recorded ready while any remain. O550 was not chosen. An agent placed this, as a subagent, from UC23.16, to check G19.

Approved by the Council 2026-12-19, cyber-sdd#289 Q308 O549.

An agent added K14 to `sdd.from`, as a subagent, on cyber-sdd#289 F182, annotation only: this criterion names parent K14 in its text, but no `sdd.from` or `sdd.serves` item declared the connection between them; it is declared now, a missing connection found outside the run. Parent K14 was amended on its end to name this condition (cyber-sdd#289 Q322, as cyber-sdd#289 Q318 O571). Text and state unchanged.

## UC24.8

Council 2026-12-19, cyber-sdd#289 Q316 O567: a reference names a nested design spec as `<path>#<ID>`, the path under `.agents/spec/` (as `spec-integrity/registry#R394`); the last folder name alone suffices when no other design spec of the project shares it, and is otherwise refused with the candidates named, as R340 says; `parent` means the nearest design spec above the citing file. O568 was not chosen.

An agent placed this (induced), as a subagent, as a path of UC24, from R386's earlier text and the files that use the form now, the root realization's `## parent#R6` keys and the functional specs' `**serves:** parent#R36` lines (cyber-sdd#289 F139, R195, R286). cyber-sdd#289 Q316 O567 makes `parent` the nearest design spec above the citing file; a file of the root design spec's folder, or a file outside `.agents/spec/`, belongs to no design spec below the root, so `parent` keeps naming the root for it, as it does today.

## UC27.5

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this (induced), as a subagent, as a failure path of UC27, mirroring UC21.6 and R349, which refuse to remove a statement that holds others: once design specs nest (R413), removing a design spec's `README.md` whose folder holds nested design specs would leave them with no parent.

## R418

An agent placed this (induced), as a subagent, from UC27.5, to check G18 and G22, on cyber-sdd#289 Q313 O562 and the pattern of R349.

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

## UC30.1

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC27.1 is of UC27.

## UC30.2

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. The Council's direction for the use case names this refusal: the move is refused when the destination exists. An agent placed it, as a subagent, as a failure path of UC30.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## UC30.3

An agent placed this (induced), as a subagent, as a failure path of UC30, from R385 and R413: a design spec belongs in the project's tree, inside `.agents/spec/` or a design spec's folder; a folder cannot move inside itself; a functional spec is a `*.spec.md` file; and the root design spec, which every other is nested in, has no place to move to.

## UC30.4

An agent placed this (induced), as a subagent, as a failure path of UC30, as UC26.3 is of UC26 (V13).

## UC30.5

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F124, as for every command that writes.

## UC30.6

An agent placed this (induced), as a subagent, as a failure path of UC30, on cyber-sdd#289 F165, as for every command that writes more than one file.

## R413

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC23, UC24, and UC26, to check G18, G19, and G21: the project's design specs form one tree at any depth, and the commands, the check, and the validation apply to a design spec at any depth what they apply to a child of the root, and to one that has children what they apply to a parent.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. An agent revised this, as a subagent: "apply to a design spec at any depth what they apply to a child of the root, and to a design spec that has children what they apply to a parent" is gone; a design spec's link to its parent's terms and its table of children are its connections, the commands, the check, and the spec's validation know no kind of design spec, and each rule about a parent or children applies through the connection that holds it, so a design spec that has both is held to both. It stays (approved).

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580 and cyber-sdd#289 Q319 O579.

## R414

An agent placed this (induced), as a subagent, from UC24.8, to check G21, from R386's earlier text and the files that use the form now (cyber-sdd#289 F139, R195, R286); see UC24.8.

## R415

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC30, to check G18, G20, and G22.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## R416

Council 2026-12-19, cyber-sdd#289 Q313 O562: "split is a must. That's why we talk about scope." and "yes, the split needs to be taken cared by the cli, so that reference can be updated. Essentially we are bulding an editor. just like vscode, if you move a file, the import statements in other files need to be updated." Read as: design specs may nest to any depth under the project, a design spec may have children of its own, and the commands, the check, and the spec's validation handle the nested tree; the command line is an editor, and every structural change (a statement moved, a spec file or folder created, moved, or renamed) rewrites every reference that names what moved, as an editor updates imports. cyber-sdd#289 Q301 O532's split stands. O559 (do not split), O560 (sibling folders), and O561 (change the tools before the build) were not chosen. An agent placed this, as a subagent, from UC30.2, to check G18.

Approved by the Council 2026-12-19, cyber-sdd#289 Q313 O562.

## R417

An agent placed this (induced), as a subagent, from UC30.3, to check G18; see UC30.3.

## UC23.17

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, as a path of UC23: the check reports each unsettled connection with both its ends and does not evaluate it, and the unsettled connection by itself leaves the outcome valid.

## UC24.9

Council 2026-12-19, cyber-sdd#289 Q319, on cyber-sdd#289 F173: "that's not true. The parent and child is a connection." The Council's own option, O579: reference resolution follows connections; a spec's link to its parent and its table of children are connections, and a bare statement ID resolves through the chain of them, to the spec's ancestors, transitively up to the root, and to its descendants, unambiguously since IDs are unique across the tree (cyber-sdd#289 Q315 O565); there is no root path form. O573 (as framed) and O574 were not chosen. An agent placed this, as a subagent, as a path of UC24, on cyber-sdd#289 F173: a bare ID of a design spec above or below the citing one resolves through the chain of parent connections, so a spec two or more levels down names a root statement by its bare ID.

Approved by the Council 2026-12-19, cyber-sdd#289 Q319 O579.

## UC25.6

An agent placed this (induced), as a subagent, as a path of UC25, on cyber-sdd#289 F172 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. A moved statement's own references that would no longer resolve from the destination are rewritten, as R415 words it for a moved spec.

## UC26.6

Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. An agent placed this, as a subagent, as a path of UC26: a parent that gains its first child gains a table of children.

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: a table of children is the parent's connection to its children (R413), so the parent's first child gives it one. Every rule is kept; the state is unchanged.

## UC26.7

An agent placed this (induced), as a subagent, as a path of UC26, on cyber-sdd#289 F174 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. A new folder whose name another design spec has would make each reference by that short name ambiguous, so the command rewrites each to its full path.

## UC27.6

Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. An agent placed this, as a subagent, as a path of UC27: a parent that loses its last child loses its table of children.

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: a parent with no children left has nothing for a table of children to connect to (R413). Every rule is kept; the state is unchanged.

## UC29.5

An agent placed this (induced), as a subagent, as a path of UC29, on cyber-sdd#289 F180: within one registry update, the citers of a statement gone from the files are judged after that update's retirements, repeated until nothing changes, so A citing B, both removed by hand, both retire in one command.

Council 2026-12-19, cyber-sdd#289 Q324 O583: "ok". Read as: a connection exists only while its reference is in the files; a statement removed by hand takes its own references, its connections, with it, so only a statement still in the files can keep a removed statement in the registry; two statements removed by hand that cite only each other are retired in one update. O584 (R405 stands; the agent restores both statements, drops the reference between them, and removes each through the command) was not chosen. Q324 is answered and removed from Open questions. An agent revised this (induced), as a subagent, to agree with UC29.4: statements removed by hand that cite each other, in a chain or a cycle, count as no one's citers, so both are retired in the same update; the repeated judging after each retirement is gone, since only the files, which the update does not change, hold citers.

Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement S still in the files whose text holds an invalid reference keeps its previous registry value (R395); when that kept value cites R, a statement removed by hand, S's connection to R is strained and not yet discharged, and in Truss a connection stands until its strain is discharged, so R stays in the registry, marked to be removed, and the check warns (R410); once the agent repairs S, the connection is gone and R retires. The registry never holds an invalid reference, and R395 and UC29's Success stand unchanged. O588 (only a reference in the files counts; R retires and S's kept value drops its reference) was not chosen. Q326 is answered and removed from Open questions. An agent revised this (induced), as a subagent, to agree with UC29.4: the citers that count are statements the files hold, by their text or the previous registry value they keep, and the update changes neither, so one pass still gives a result that does not depend on the order the statements are taken in.

An agent moved the inline reason out of this, as a subagent, on cyber-sdd#289 F187 (V8: rationale appears only as links), as cyber-sdd#289 Q279 (c) does for settled statements. The reason, now kept here: neither counts as a citer of the other because each one's references left the files with it (UC29.4, cyber-sdd#289 Q324 O583). Every rule is kept; the state is unchanged.

## UC30.7

Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. An agent placed this, as a subagent, as a path of UC30: a move that leaves a parent with no child, or gives one its first, keeps each table of children current.

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580.

## UC30.8

An agent placed this (induced), as a subagent, as a path of UC30, on cyber-sdd#289 F175 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports. A moved functional spec's own `implements:` and `tests:` paths, and each `implements:` path naming a moved spec file, are rewritten.

## UC31

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this use case (induced), as a subagent, for A8: settle the connections a change unsettled, with its Trigger, Entry points, Inputs, and Success.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set the state of the heading, the Trigger, the Inputs, and the Success from induced to approved, as a subagent; their text is unchanged. The Entry points, the delivery and not the frame, and the extensions UC31.1 to UC31.4 stay induced.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585, for its heading, Trigger, Inputs, and Success.

## UC31.1

An agent placed this (induced), as a subagent, as a failure path of UC31, on cyber-sdd#289 Q322.

## UC31.2

An agent placed this (induced), as a subagent, as a path of UC31, on cyber-sdd#289 Q322: the amendment that discharges a strained connection is itself a change, so it unsettles the connections on the amended statement.

## UC31.3

An agent placed this (induced), as a subagent, as a path of UC31, on cyber-sdd#289 Q322: a connection is gone when its reference is, as when the agent repairs a citer of a statement marked to be removed (UC21.12); this is how the mark-then-repair rule of cyber-sdd#289 Q307 O547 reads as discharge.

## UC31.4

An agent placed this (induced), as a subagent, as a failure path of UC31, as for every command that writes a file (cyber-sdd#289 F124).

## R419

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC31 and the use cases of each command that changes a statement, to check G17, G23, and G18: each change unsettles each connection on the changed statement, a registry update that finds a statement changed by hand unsettles its connections the same way, and the registry holds the unsettled connections, current state only (G23).

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

An agent revised this, as a subagent, on cyber-sdd#289 F183, as an induced clarification under cyber-sdd#289 Q322 and K27 (see G17): the connections a change unsettles are the references between the changed statement and another statement or a spec file; a reference with an end that is neither, as a test name, is not a connection and is not unsettled. It stays approved.

## R420

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC23.17, to check G19, G23, and G17.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

An agent revised this, as a subagent, on cyber-sdd#289 F183, as an induced clarification under cyber-sdd#289 Q322 and K27 (see G17): each of the two ends the check reports is a statement or a spec file. It stays approved.

## R421

An agent placed this (assumed), as a subagent, from UC23.17, to check G19: no Council decision says whether an unsettled connection blocks readiness; it follows the rule for a statement marked to be removed (R411, cyber-sdd#289 Q308 O549). Q323 asks the Council to confirm it.

Council 2026-12-19, cyber-sdd#289 Q323 O581: "ok". An unsettled connection keeps a design spec from being recorded ready, and the readiness check names each one, so a change no one has evaluated never reads as ready. O582 (the check reports unsettled connections and readiness does not read them) was not chosen. An agent set its state from assumed to approved, as a subagent; its text is unchanged. Q323 is answered and removed from Open questions.

Approved by the Council 2026-12-19, cyber-sdd#289 Q323 O581.

An agent added K14 to `sdd.from`, as a subagent, on cyber-sdd#289 F182, annotation only: this criterion names parent K14 in its text, but no `sdd.from` or `sdd.serves` item declared the connection between them; it is declared now, a missing connection found outside the run. Parent K14 was amended on its end to name this condition (cyber-sdd#289 Q322, as cyber-sdd#289 Q318 O571). Text and state unchanged.

## R422

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC31, to check G17 and G23: the agent settles a connection through an explicit command, and the command judges nothing (cyber-sdd#289 Q280).

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

An agent narrowed this, as a subagent, on cyber-sdd#289 F185: it is the settle that does not decline the connection, so a decline, which settles a strained connection with a reason (R432), is not held to its "changes no spec file". The Truss frame adopted under cyber-sdd#289 Q322 and approved by cyber-sdd#289 Q325 O585 includes the glossary's lifecycle (K27), in which a strained connection is discharged done or declined; this criterion's settle ends both the holding path and the done path (R423). It stays approved.

## R423

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC31 and UC31.2, to check G17 and G18: discharge amends either end, the repair direction (K27) being the agent's choice.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

## R424

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC31, to check G17 and G23: confluence (K27).

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

## R425

An agent placed this (induced), as a subagent, from UC31.1, to check G18, on cyber-sdd#289 Q322.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

## R426

An agent placed this (induced), as a subagent, from UC26.7, to check G18 and G21, on cyber-sdd#289 F174 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports.

## R427

An agent placed this (induced), as a subagent, from UC29.5, to check G23 and G18, on cyber-sdd#289 F180: it reads R405's "still cites it" after the retirements of the same update, repeated to a fixed point, so the result does not depend on the order the statements are taken in; it does not change R405. A cycle of statements gone from the files, each citing the other, still keeps both under R405; Q324 asks the Council about it.

Council 2026-12-19, cyber-sdd#289 Q324 O583: "ok". Read as: a connection exists only while its reference is in the files; a statement removed by hand takes its own references, its connections, with it, so only a statement still in the files can keep a removed statement in the registry; two statements removed by hand that cite only each other are retired in one update. O584 (R405 stands; the agent restores both statements, drops the reference between them, and removes each through the command) was not chosen. Q324 is answered and removed from Open questions. An agent revised this (induced), as a subagent, to agree with R405: only a statement the files hold counts as a citer of a statement gone from the files, so A and B removed by hand, in a chain or citing each other, are both retired in the same update; the repeat to a fixed point is gone, since the citers are only in the files, which the update does not change. The cycle that R405 kept is no longer kept.

Council 2026-12-19, cyber-sdd#289 Q326 O587: "ok". Read as: a statement S still in the files whose text holds an invalid reference keeps its previous registry value (R395); when that kept value cites R, a statement removed by hand, S's connection to R is strained and not yet discharged, and in Truss a connection stands until its strain is discharged, so R stays in the registry, marked to be removed, and the check warns (R410); once the agent repairs S, the connection is gone and R retires. The registry never holds an invalid reference, and R395 and UC29's Success stand unchanged. O588 (only a reference in the files counts; R retires and S's kept value drops its reference) was not chosen. Q326 is answered and removed from Open questions. An agent revised this (induced), as a subagent, to agree with R405: a statement the files hold counts as a citer by its text in the files or by the previous registry value it keeps (R395, R405), neither of which the update changes, so one pass still gives a registry that does not depend on the order the statements are taken in.

## R428

Council 2026-12-19, cyber-sdd#289 Q317, on cyber-sdd#289 F176: "doesn't matter, it's all relations and connections." The Council's own option, O580: there are no spec kinds for the commands; a spec's link to its parent and its table of children are its connections, and the commands keep them current. O569 and O570 were not chosen. An agent placed this, as a subagent, from UC26.6, UC27.6, and UC30.7, to check G18 and G22: the commands keep each design spec's connections to its parent and its children current.

Approved by the Council 2026-12-19, cyber-sdd#289 Q317 O580.

## R429

An agent placed this (induced), as a subagent, from UC30.8, to check G18 and G22, on cyber-sdd#289 F175 and cyber-sdd#289 Q313 O562: the command line is an editor, and every structural change rewrites every reference that names what moved, as an editor updates imports.

## R430

Council 2026-12-19, cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." Read as: the graph is a Truss connection graph (K27); each reference is a connection between two nodes, statements or spec files, declared once and traversed from either end; a change to a statement unsettles each connection on it; the check reports each unsettled connection with both its ends for the agent or a judge to evaluate, never the command (cyber-sdd#289 Q280); one that holds is settled through a command, and one that is strained is discharged by amending either end, the repair direction being the agent's choice, and then settled; and the settled state does not depend on which end changed first (confluence). An agent placed this (induced), as a subagent, from UC31.3, to check G17 and G23.

Council 2026-12-19, cyber-sdd#289 Q325 O585: "ok". The statements that set up the Truss frame (G17, R419, R420, R422 to R425, R430, and UC31) place the Council's cyber-sdd#289 Q322 direction, so they are approved. O586 was not chosen. An agent set its state from induced to approved, as a subagent; its text is unchanged.

Approved by the Council 2026-12-19, cyber-sdd#289 Q325 O585.

## UC31.5

An agent placed this (induced), as a subagent, as a path of UC31, on cyber-sdd#289 F185: in the Truss frame adopted under cyber-sdd#289 Q322, the Council's own direction: "All your questions is becuase of you are not using the Truss model. When adding this work, it should cause q318 issue to be fixed as the 2 features are connected." and approved by cyber-sdd#289 Q325 O585, the glossary's lifecycle discharges a strained connection done or declined (K27); amending an end is the done path (R423), and declining it with a reason is the other. A decline here discharges a connection between two statements; it is not a criterion's `declined` verdict, which only the Council sets (parent R177).

## R431

An agent placed this (induced), as a subagent, from UC26, UC27, UC30, and UC23, to check G17, G18, and G19, on cyber-sdd#289 F184: a spec's link to its parent's terms and the rows of a table of children are the connections between spec files (cyber-sdd#289 Q317 O580, cyber-sdd#289 Q319 O579); only the commands that create, remove, and move spec files make and change them, and they keep each one holding (R428), so none is left unsettled; the check verifies each as a reference, as it does a path item (R329).

## R432

An agent placed this (induced), as a subagent, from UC31.5, to check G17 and G23, on cyber-sdd#289 F185: in the glossary's lifecycle (K27), adopted under cyber-sdd#289 Q322 and approved by cyber-sdd#289 Q325 O585, a strained connection is discharged done or declined. The command settles a declined connection and judges nothing (cyber-sdd#289 Q280). A decline with no reason is refused: the reason is what makes the decline traceable, and a settle with no reason is R422's.

## R433

An agent placed this (assumed), as a subagent, from UC31.5 and R432, on cyber-sdd#289 F185: no Council words say where a decline's reason is kept. A statement's history and evidence go to its record entry (parent R292), so the reason goes to the entry of the statement at the end the agent names. It is assumed.
