# Changes

The record of the statements of `statement.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `statement.ts`)

## E1

Record before 2026-12-18: (induced, from parent R199, R279, R280, D14, cyber-sdd#289 Q64 O178)

## E2

Record before 2026-12-18: (induced, from parent K2, R55, R279)

## E3

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q125 O315, parent R282)

## E5

Record before 2026-12-18: (induced, from parent K2, R279, cyber-sdd#289 Q65 O189: the state is written only after the ID, revised by the agent, cyber-sdd#289 round 6 J261)

## E6

Record before 2026-12-18: (induced, from parent K5: an induced statement names its source, R280)

Source: spec-integrity R501 (approved by the Council), unit 3 of its build: a decision the statement rests on, an item of `sdd.decided-by` (E29), is a source, so an induced statement resting only on a decision is not refused. The line and its test `E6` changed with it.

Revised by the agent, replaced the `;` inside `sdd.why` that made the annotation unreadable, since `;` separates keys; found by unit 4's whole-project check.

## E7

Record before 2026-12-18: (induced, from parent R199, R279)

## E8

Record before 2026-12-18: (assumed, revised by the agent, cyber-sdd#289 round 6 J262)

## E9

Record before 2026-12-18: (induced, from parent R199: a validator checks it)

## E10

Record before 2026-12-18: (assumed)

## E11

Record before 2026-12-18: (assumed)

## E12

Record before 2026-12-18: (induced, from F127, cyber-sdd#289 Q64 O178, `ail` 2.29.0: the house specs wrap a long statement onto the next lines)

## E13

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q67 O185, parent R283)

## E14

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q64 O178, parent R280)

## E15

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q64 O178, cyber-sdd#289 Q74 O203, parent R280)

## E16

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 P25, parent R281)

## E17

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 P25, parent R281)

## E18

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 P25, cyber-agentkit#737, parent R289)

## E19

Record before 2026-12-18: (assumed, from parent R280)

Source: spec-integrity R405, R406, R501, R502, unit 3 of its build: the keys `sdd.decided-by` (E29) and `sdd.removing` (E30) are added to those E19 allows; a mistyped key is still refused.

## E20

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q68 O188, parent R284, revised by the agent, cyber-sdd#289 round 6 J264)

Revised by agent, from Council's words 2026-12-18 on cyber-sdd#289 Q133, option O334: "revise R284 to opt such files in with `metadata.ail` front matter", and parent R301 (agent decisions F85, F86). Statement named only the comment before the first heading, which `instruction check` of cyber-agentkit does not read in a file with front matter. Now a file with front matter is opted in only by `metadata.ail: "1.0"` (YAML string), and a leftover comment, another value, or an unquoted number does not opt it in. The comment stays the form of a file without front matter. `cyber-sdd#289 Q133 O334` and `parent R301` added to `sdd.from`; the message of the lint names the form the front matter calls for.

## E21

Record before 2026-12-18: (directed, the Council 2026-12-17, cyber-sdd#289 Q74 O203, cyber-sdd#289 Q86 O216, revised by the agent, cyber-sdd#289 round 5 J244 J254, revised by the agent, cyber-sdd#289 round 6 J263, parent R199, R280: "They don't need id as long as no one references them.")

## E22

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q125 O315, parent R280)

## E23

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q123 O311, parent R199, R280)

## E24

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q120 O304, parent R199)

## E25

Record before 2026-12-18: (directed, the Council, cyber-sdd#289 Q126 O317, parent K2)

## E26

Placed by the agent, induced from `src/spec/statement.ts`, `withOptIn`, when it built cyber-sdd#289 Q133 O334 (revise R284 to opt such files in with `metadata.ail` front matter) and parent R301: `migrate.spec.md` E14 and `deprecate.spec.md` E6 both write the opt-in, and the cold judge found its writer held by no criterion of the piece that holds the reader. A cold judge also found the fenced comment and the invalid front matter cases, now part of the criterion.

## E27

Placed by the agent, induced from `src/spec/statement.ts`, `parseStatement`, at revision 3 of cyber-sdd#289: the Oracle's reconcile found 782 statement lines that kept the old separator, `- <ID> (<state>): <text>`, which `parseStatement` accepted and read as text that began with a colon, though the form is `- <ID> (<state>) <text>` (parent R199). `parseStatement` now refuses it with the `bad-separator` reason, and the lines were rewritten by dropping the colon and nothing else: 782 statement lines and 70 field bullets, in the design specs and the functional specs, with no wording changed. The 4 lines that read `- Extensions (<state>):` and open a list stay as they were.

## E28

Source: spec-integrity R481 (approved by the Council), unit 1 of its build: the resolver reads the keyed reference model, additively. Induced from `src/spec/statement.ts`, with its test `E28`.

## E29

Source: spec-integrity R501, R502, R512, R518 (approved by the Council), unit 3 of its build: the statement form takes `sdd.decided-by`. Induced from `src/spec/statement.ts`, with its tests `E29`. The key is written after `sdd.from`, as the realization's note says (`realization.md`, the `sdd.decided-by` note). The check of an item is `validate.spec.md` E35.

## E30

Source: spec-integrity R405, R406, R411 (approved by the Council), unit 3 of its build: the statement form takes `sdd.removing`. Induced from `src/spec/statement.ts`, with its tests `E30`. The criteria give the mark's name and say it is not a state, and give no form for its value; the reader keeps one value as written, as for `sdd.why`, and refuses an empty one, so the form fixes no value the Council has not set. The command that sets and clears the mark is a later unit's.
