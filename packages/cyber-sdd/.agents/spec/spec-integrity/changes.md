# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

## Section: Spec integrity

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) from the Council's words: "You need to build a graph and every changes need to go through the graph to ensure things are stable. This could be related to dna work." and "What we need is building cli that manage the graph(s) and changes to the graph."

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

Council 2026-12-19, cyber-sdd#289 Q269 O462 and cyber-sdd#289 Q271 O466. The Council's words: "The command is called with direction. e.g. `delete id X`." Read (Q271 O466): the caller decides and the command carries out exactly what it is told, keeping the graph valid; it never judges states or who may change a settled statement, which stays with `spec-controller` and the Council (N11). An agent added this to the What section.

## G17

Council 2026-12-19, an agent placed this (induced) on "the graph needs to be complete".

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that. We only concern about the current integraty of the graphs". Removed the lifecycle edges; the graph checks the current state only.

## G18

Council 2026-12-18 and 2026-12-19, an agent placed this (induced) on "every changes need to go through the graph" and "crud needs to go thrugh the code to make sure the spec does not get to an invalid state".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G19

Council 2026-12-19, an agent placed this (induced) on "We should have a validation/check command to make sure the graph is in valid state." The functional-spec reach is cyber-sdd#289 Q146 O364.

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G20

An agent placed this (induced) on the Council's decisions cyber-sdd#289 Q145 and cyber-sdd#289 Q151 O374: cite the removed ID's successor, drop only when there is none.

Council 2026-12-19, cyber-sdd#289 Q155: "We don't need to keep history like that." Added that the command knows the successor when it makes the removal or renumbering and rewrites the citations then, so no history is stored.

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

## A1

Record before 2026-12-18: (directed), the same A1 as the parent's.

## A8

Council 2026-12-19, an agent placed this (induced) on "agents ... changes" in cyber-sdd#289 Q150: the agents that change specs.

## G22

Council 2026-12-19, an agent placed this (induced) on the Council's words, cyber-sdd#289 Q155 (answering Q265): "We really need to cover all references in the spec, not just reference graph. But we can start from there. The bottom line is there should be not invalid links".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## G23

cyber-sdd#289 Q155 O385: the Council answered yes to rebuilding the graph from the files on each run (answering Q266). An agent placed this (induced).

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## N13

Council 2026-12-19, an agent placed this (induced) on the Council's words, cyber-sdd#289 Q155 (answering Q267): "We don't need to keep history like that. We only concern about the current integraty of the graphs".

Approved by the Council 2026-12-19, cyber-sdd#289 Q153 O379: "ok", on the README as shown.

## UC18

An agent placed this (induced), as a subagent, from the approved goals G18, G17 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

## UC18.1

An agent placed this (induced), as a subagent, as a failure path of UC18.

## UC18.2

An agent placed this (induced), as a subagent, as a failure path of UC18.

## UC18.3

An agent placed this (induced), as a subagent, as a failure path of UC18.

## UC19

An agent placed this (induced), as a subagent, from the approved goals G17, G22 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

## UC19.1

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC19.2

An agent placed this (induced), as a subagent, as a failure path of UC19.

## UC20

An agent placed this (induced), as a subagent, from the approved goals G18, G19 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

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

## UC21.1

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.2

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC21.3

An agent placed this (induced), as a subagent, as a failure path of UC21.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## UC21.4

An agent placed this (induced), as a subagent, as a failure path of UC21.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## UC21.5

An agent placed this (induced), as a subagent, as a failure path of UC21.

## UC22

An agent placed this (induced), as a subagent, from the approved goals G20, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

## UC22.1

An agent placed this (induced), as a subagent, as a failure path of UC22.

## UC22.2

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## UC22.3

An agent placed this (induced), as a subagent, as a failure path of UC22.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## UC23

An agent placed this (induced), as a subagent, from the approved goals G19, G22, G23 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

Council 2026-12-19, cyber-sdd#289 Q265 O454: the command line is offered both ways, as a subcommand of the package's `sdd` command line and as a script of the `spec-controller` skill beside `rules.mjs`, both calling the same module, which the check reuses. An agent revised its Entry points (induced).

## UC23.1

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.2

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.3

An agent placed this (induced), as a subagent, as a failure path of UC23.

Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. An agent revised this (induced).

## UC23.4

An agent placed this (induced), as a subagent, as a failure path of UC23.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

## UC23.5

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC23.6

An agent placed this (induced), as a subagent, as a failure path of UC23.

## UC24

An agent placed this (induced), as a subagent, from the approved goals G21, G18 and the Council's words cyber-sdd#289 Q150: "What we need is building cli that manage the graph(s) and changes to the graph. We should have a validation/check command to make sure the graph is in valid state." Grounded in the code Ask of src/spec/resolve.ts, validate.ts, ids.ts, statement.ts, and deprecate.ts.

## UC24.1

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.2

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.3

An agent placed this (induced), as a subagent, as a failure path of UC24.

## UC24.4

An agent placed this (induced), as a subagent, as a failure path of UC24.

## R303

An agent placed this (induced), as a subagent, from UC18, to check G18, G17.

## R304

An agent placed this (induced), as a subagent, from UC18.1, to check G18, G19.

## R305

An agent placed this (induced), as a subagent, from UC18.2, to check G18.

## R306

An agent placed this (induced), as a subagent, from UC18.3, to check G18, G20.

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

## R316

An agent placed this (induced), as a subagent, from UC21, to check G20.

## R317

An agent placed this (induced), as a subagent, from UC21, to check G20, G18.

## R318

An agent placed this (induced), as a subagent, from UC21.2, to check G20, G19, G22.

## R319

An agent placed this (induced), as a subagent, from UC21.1, to check G20, G18.

## R320

An agent placed this (induced), as a subagent, from UC21.4, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## R321

An agent placed this (induced), as a subagent, from UC21.3, to check G20.

Council 2026-12-19, cyber-sdd#289 Q270 O464: a removal or renumbering that hits an ID at the end of a cited range, such as `R1-R5`, is refused and names the range, because the successor of an end is not the next ID; the caller then directs the rewrite through update. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## R322

An agent placed this (induced), as a subagent, from UC21.5, to check G18.

## R323

An agent placed this (induced), as a subagent, from UC22, to check G20, G18.

## R324

An agent placed this (induced), as a subagent, from UC22.1, to check G18, G20.

## R325

An agent placed this (induced), as a subagent, from UC22.3, to check G18, G20.

Council 2026-12-19, cyber-sdd#289 Q266 O455: a write that touches several files computes every edit in memory, checks the whole result with the graph check, and writes only when it is valid, so a failure before writing leaves every file as it was. An agent revised this (induced); it was resting on the recommendation, and now rests on the decision.

## R326

An agent placed this (induced), as a subagent, from UC22, to check G19, G20.

## R327

An agent placed this (induced), as a subagent, from UC23, to check G19.

## R328

An agent placed this (induced), as a subagent, from UC23, to check G19.

## R329

An agent placed this (induced), as a subagent, from UC23.1, to check G19.

## R330

An agent placed this (induced), as a subagent, from UC23.2, to check G19.

## R331

An agent placed this (induced), as a subagent, from UC23.3, to check G19.

Council 2026-12-19, cyber-sdd#289 Q268 O460: with no history, a removed ID is an absent one, so the graph reports a citation of an absent ID; the check of V3 against git stays the guard against reusing an ID. An agent revised this (induced).

## R332

An agent placed this (induced), as a subagent, from UC23, to check G19, G22.

## R333

An agent placed this (induced), as a subagent, from UC23.6, to check G22.

## R334

An agent placed this (induced), as a subagent, from UC23, to check G23.

## R335

An agent placed this (induced), as a subagent, from UC23.4, to check G18, G19.

Council 2026-12-19, cyber-sdd#289 Q267 O458: no adopt command; the check reports a hand edit that bypassed the command, and the agent repairs it with the update, remove, or renumber command. An agent revised this (induced).

## R336

An agent placed this (induced), as a subagent, from UC23.5, to check G19, G21.

## R337

An agent placed this (induced), as a subagent, from UC24.1, to check G21.

## R338

An agent placed this (induced), as a subagent, from UC24.2, to check G21.

## R339

An agent placed this (induced), as a subagent, from UC24.3, to check G21.

## R340

An agent placed this (induced), as a subagent, from UC24.4, to check G21.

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
