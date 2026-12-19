# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

## Section: Spec integrity

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) from the Council's words: "You need to build a graph and every changes need to go through the graph to ensure things are stable. This could be related to dna work." and "What we need is building cli that manage the graph(s) and changes to the graph."

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q269 O462 and cyber-sdd#289 Q271 O466. The Council's words: "The command is called with direction. e.g. `delete id X`." Read (Q271 O466): the caller decides and the command carries out exactly what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). An agent added this to the What section.

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): dropped the long-term-home sentence and the DNA-datum modeling from the What section (N12 holds the home), and the note on how the graph is rebuilt now links G23 and N13. Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent also replaced the fragment on line 8 with a plain sentence: this spec carries out R282 and R295 for the writers (cyber-sdd#289 F113).

## G17

Council 2026-12-19, an agent placed this (induced) on "the graph needs to be complete".

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Removed the lifecycle edges; the graph checks the current state only.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): the graph holds the current state, and the sentence now links N13, the one home of "no history" (cyber-sdd#289 F113).

## G18

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) on "every changes need to go through the graph" and "crud needs to go thrugh the code to make sure the spec does not get to an invalid state".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G19

Council 2026-12-19, an agent placed this (induced) on "We should have a validation/check command to make sure the graph is in valid state." The functional-spec reach is cyber-sdd#289 Q146 O364.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G20

An agent placed this (induced) on the Council's decisions cyber-sdd#289 Q145 and cyber-sdd#289 Q151 O374: cite the removed ID's successor, drop only when there is none.

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that." Added that the command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.

Council 2026-12-19, cyber-sdd#289 Q273 O471: the graph stores no history, but the record entries of changes.md are outside the graph and keep naming a removed ID and what replaced it (R282, R317). An agent revised this (induced): it no longer says "no history is stored" but that the graph keeps none (N13), and it cites R282 as the home of the successor rule (cyber-sdd#289 F113).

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

## A1

Record before 2026-12-18: (directed), the same A1 as the parent's.

## A8

Council 2026-12-19, an agent placed this (induced) on "agents ... changes" in cyber-sdd#289 Q150: the agents that change specs.

## G22

Council 2026-12-19, an agent placed this (induced) on the Council's words, cyber-sdd#289 Q155 (answering the spec's question on which graphs it covers): "We really need to cover all references in the spec, not just reference graph. But we can start from there. The bottom line is there should be not invalid links".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G23

cyber-sdd#289 Q155 O385: the Council answered yes to rebuilding the graph from the files on each run (answering the spec's question on whether the graph is stored or rebuilt). An agent placed this (induced).

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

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

## UC18.1

An agent placed this (induced), as a subagent, as a failure path of UC18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: the three kinds of unresolved reference are named apart, and "an ID that no longer exists" became an ID that names no statement, since no history says what once existed.

## UC18.2

An agent placed this (induced), as a subagent, as a failure path of UC18.

## UC18.3

An agent placed this (induced), as a subagent, as a failure path of UC18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F117: it offers the next ID of its prefix, and R306 now says so.

## UC19

An agent placed this (induced), as a subagent, from the approved goals G17, G22 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

## UC19.1

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC19.2

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC20

An agent placed this (induced), as a subagent, from the approved goals G18, G19 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

Council 2026-12-19, cyber-sdd#289 Q274 O473: the spec keeps outcomes only and the mechanisms move to realization.md as design notes. An agent revised this (induced): the entry points are the package's command line and the skill's script, which give the same result (R342); the mechanisms (one shared module the check reuses, placed beside `rules.mjs`) moved to realization.md. An agent revised its Entry points (induced).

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

## UC21.1

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.2

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.3

An agent placed this (induced), as a subagent, as a failure path of UC21.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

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

## UC22.1

An agent placed this (induced), as a subagent, as a failure path of UC22.

## UC22.2

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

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

## UC24.1

An agent placed this (induced), as a subagent, as a failure path of UC24.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: it defines a feature's name (its folder under `.agents/spec/`) and how the item is told apart (a bare word followed by an ID, matching a folder).

## UC24.2

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.3

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.4

An agent placed this (induced), as a subagent, as a failure path of UC24.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: a name matches a feature folder or does not.

## R303

An agent placed this (induced), as a subagent, from UC18, to check G18, G17.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F110: "the next free ID of the spec's family" now says the intended reading, the next number of the ID's prefix after the highest it ever had in the parent spec and its children, with a removed ID not reused (V2, V3), as `rules.mjs next-id` allocates (src/spec/ids.ts).

## R304

An agent placed this (induced), as a subagent, from UC18.1, to check G18, G19.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F111: dropped "no longer exists", which cannot be told from absent without history; the three failures are now a path to no file or item of no recognized kind, the statement itself, and an ID that names no statement.

## R305

An agent placed this (induced), as a subagent, from UC18.2, to check G18.

## R306

An agent placed this (induced), as a subagent, from UC18.3, to check G18, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F117: the refusal also offers the next ID of its prefix, as UC18.3 says.

## R307

An agent placed this (induced), as a subagent, from UC19, to check G17, G22.

## R308

An agent placed this (induced), as a subagent, from UC19.1, to check G17, G21.

## R309

An agent placed this (induced), as a subagent, from UC19.2, to check G17.

## R310

An agent placed this (induced), as a subagent, from UC20, to check G18, G19.

## R311

An agent placed this (induced), as a subagent, from UC20.1, to check G18, G19.

## R312

An agent placed this (induced), as a subagent, from UC20.2, to check G18.

## R313

An agent placed this (induced), as a subagent, from UC20.3, to check G18.

## R314

An agent placed this (induced), as a subagent, from UC20.4, to check G18, G17.

## R315

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282, the home of the successor rule.

## R316

An agent placed this (induced), as a subagent, from UC21, to check G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F106 and F113: a removal that would leave a citing statement with no source is refused (R350), and it serves R282.

## R317

An agent placed this (induced), as a subagent, from UC21, to check G20, G18.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F113: it serves R282. The Council's cyber-sdd#289 Q273 O471 keeps this paragraph in the record entries, outside the graph.

## R318

An agent placed this (induced), as a subagent, from UC21.2, to check G20, G19, G22.

An agent revised this (induced), as a subagent, on cyber-sdd#289 Q275 O475: it says that a range spanning the removed ID without ending on it does not cite it (R351).

## R319

An agent placed this (induced), as a subagent, from UC21.1, to check G20, G18.

## R320

An agent placed this (induced), as a subagent, from UC21.4, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F109: a failure found before writing begins leaves every file as it was; a failure during the writes is not undone, and the command reports which files it wrote while the check reports any invalid reference left (cyber-sdd#289 Q266 O455, F109). The whole-result check is no longer named as the means (Council 2026-12-19, cyber-sdd#289 Q274 O473).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q266 O455, which this statement places.

## R321

An agent placed this (induced), as a subagent, from UC21.3, to check G20.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, which this statement places.

## R322

An agent placed this (induced), as a subagent, from UC21.5, to check G18.

## R323

An agent placed this (induced), as a subagent, from UC22, to check G20, G18.

## R324

An agent placed this (induced), as a subagent, from UC22.1, to check G18, G20.

## R325

An agent placed this (induced), as a subagent, from UC22.3, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F109: a failure found before writing begins leaves every file as it was; a failure during the writes is not undone, and the command reports which files it wrote while the check reports any invalid reference left (cyber-sdd#289 Q266 O455, F109). The whole-result check is no longer named as the means (Council 2026-12-19, cyber-sdd#289 Q274 O473).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q266 O455, which this statement places.

## R326

An agent placed this (induced), as a subagent, from UC22, to check G19, G20.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F119: it uses R318's scope, any design or functional spec, and says a range does not cite the old ID.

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

## R334

An agent placed this (induced), as a subagent, from UC23, to check G23.

## R335

An agent placed this (induced), as a subagent, from UC23.4, to check G18, G19.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, which this statement places.

## R336

An agent placed this (induced), as a subagent, from UC23.5, to check G19, G21.

## R337

An agent placed this (induced), as a subagent, from UC24.1, to check G21.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: it defines a feature's name and how the item is told apart.

## R338

An agent placed this (induced), as a subagent, from UC24.2, to check G21.

## R339

An agent placed this (induced), as a subagent, from UC24.3, to check G21.

## R340

An agent placed this (induced), as a subagent, from UC24.4, to check G21.

An agent revised this (induced), as a subagent, on cyber-sdd#289 F118: a feature folder in place of a spec.

## R341

An agent placed this (induced), as a subagent, from UC24, to check G21, G18, G19.

## N14

Council 2026-12-19, cyber-sdd#289 Q267 O458, an agent placed this (induced): no adopt command; the check reports a hand edit that bypassed the command.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q267 O458, the option this statement places.

## N15

Council 2026-12-19, cyber-sdd#289 Q268 O460, an agent placed this (induced): with no history, a removed ID is an absent one, and the check of V3 against git stays the guard against reusing an ID.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q268 O460, the option this statement places.

## R342

Council 2026-12-19, cyber-sdd#289 Q265 O454, an agent placed this (induced), from UC18 and UC23, to check G18, G19: the command is offered both ways and each gives the same result.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q265 O454, the option this statement places.

## R343

Council 2026-12-19, cyber-sdd#289 Q269 O462 and cyber-sdd#289 Q271 O466. The Council's words: "The command is called with direction. e.g. `delete id X`." Read (Q271 O466): the caller decides and the command carries out exactly what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). An agent placed this (induced), from UC20, to check G18.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q271 O466, the option this statement places.

## R344

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision. An agent placed this (induced), from UC22.2, to check G20.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q270 O464, the option this statement places.

## UC18.4

An agent placed this (induced), as a subagent, as a failure path of UC18, on cyber-sdd#289 F108: the spec file or section named does not exist.

## UC20.5

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the statement named does not exist.

## UC20.6

An agent placed this (induced), as a subagent, as a failure path of UC20, on cyber-sdd#289 F108: the reference to add is already carried.

## UC21.6

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F108: the statement holds others.

## UC21.7

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 F106: a removal with no successor can leave a citing statement with no `sdd.from` source, which UC18.2 says breaks the form.

## UC21.8

An agent placed this (induced), as a subagent, as a failure path of UC21, on cyber-sdd#289 Q275 O475: removing an ID inside a cited range leaves the range, which resolves by its two ends (parent R295) and now covers the IDs that remain.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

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

## UC25.1

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

## UC25.2

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

## UC25.3

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105, and F109.

## UC25.4

An agent placed this (induced), as a subagent, as a failure path of UC25, on cyber-sdd#289 F105.

## R345

An agent placed this (induced), as a subagent, from UC18, UC20, UC21, UC22, UC25, to check G18, on cyber-sdd#289 F104: each writer of A8 makes its changes only through the command, which serves G18. Wiring the writers is the build's work; the criterion states the outcome.

## R346

An agent placed this (induced), as a subagent, from UC18.4, to check G18, on cyber-sdd#289 F108.

## R347

An agent placed this (induced), as a subagent, from UC20.5, to check G18, on cyber-sdd#289 F108.

## R348

An agent placed this (induced), as a subagent, from UC20.6, to check G18, on cyber-sdd#289 F108.

## R349

An agent placed this (induced), as a subagent, from UC21.6, to check G18, G20, on cyber-sdd#289 F108.

## R350

An agent placed this (induced), as a subagent, from UC21.7, to check G18, G20, on cyber-sdd#289 F106.

## R351

An agent placed this (induced), as a subagent, from UC21.8, to check G20, G19, on cyber-sdd#289 Q275 O475.

Approved by the Council 2026-12-19: it chose cyber-sdd#289 Q275 O475, which this statement places.

## R352

An agent placed this (induced), as a subagent, from UC22.4, to check G18, on cyber-sdd#289 F108.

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

## R358

An agent placed this (induced), as a subagent, from UC25.1, to check G18, on cyber-sdd#289 F105.

## R359

An agent placed this (induced), as a subagent, from UC25.2, to check G18, on cyber-sdd#289 F105.

## R360

An agent placed this (induced), as a subagent, from UC25.3, to check G18, on cyber-sdd#289 F105 and F109.

## R361

An agent placed this (induced), as a subagent, from UC25.4, to check G18, on cyber-sdd#289 F105.

## N16

An agent placed this (induced, assumed), as a subagent, from the dossier `.research/spec-integrity/conclusion.md` risk 1, on cyber-sdd#289 Q272 O469: flagging suspect citers is not handled, since the graph holds no history (N13).

## R362

An agent placed this (induced), as a subagent, from UC23.4 and the dossier `.research/spec-integrity/conclusion.md` risk 2, to check G19, G18, on cyber-sdd#289 Q272 O469.

## R363

An agent placed this (induced), as a subagent, from UC23 and the dossier `.research/spec-integrity/conclusion.md` risk 3, to check G19, on cyber-sdd#289 Q272 O469.
