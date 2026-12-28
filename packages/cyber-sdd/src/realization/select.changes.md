# Changes

The record of the statements of `select.spec.md` (parent R292).

## A1

Record before 2026-12-18: (induced, from `select.ts`)

## A2

Record before 2026-12-18: (induced, from `select.ts`)

## UC1.1

Record before 2026-12-18: (induced, from `select.ts`)

## UC1.2

Record before 2026-12-18: (induced, from `select.ts`)

## E1

Record before 2026-12-18: (directed, the Council 2026-12-03, Q135 D10, from parent R195)

## E2

Record before 2026-12-18: (induced, from `select.ts`)

## E3

Record before 2026-12-18: (directed, from code-controller.spec.md E66)

## E4

Record before 2026-12-18: (induced, from `select.ts`)

## E5

Record before 2026-12-18: (directed, from code-controller.spec.md E68)

## E6

Record before 2026-12-18: (induced, from `select.ts`)

## E7

Record before 2026-12-18: (induced, from code-controller.spec.md E77)

## E8

Record before 2026-12-18: (induced, from code-controller.spec.md E77)

## E9

Record before 2026-12-18: (induced, from `select.ts`)

Revised at revision 2 of cyber-sdd#289 (the cold judge's finding at the gate after revision 1, builder.code): the example named the source in the old form, `from src/verdicts/verdicts.ts gate`, which the parser no longer reads; it now shows the item of `sdd.from` the parser does read, `sdd.from: src/verdicts/verdicts.ts`. What the statement says is unchanged.

## E10

Record before 2026-12-18: (induced, from `select.ts`)

## E11

Record before 2026-12-18: (induced, from `select.ts`)

## E12

Directed by the Council 2026-12-03, Q135 D14, from parent R199; revised for cyber-sdd#289 Q69 O192. The Council 2026-12-20, cyber-sdd#304 Q11 O30, made the edge ID `R<n>.<m>`; the old form is not accepted. Per the Council 2026-12-24, cyber-sdd#340, the one-time migration left the package. On 2026-12-28 the maintainer was asked, about cyber-sdd#483 at 4754035ea, "Do you approve the 48 renames, the new R280 wording and the three choices above, and may I have the pod apply those texts, then merge the cyber-sdd pull request and its release pull request once each is green?", and answered "yes". The source key is now written `from`, the key of the instruction language (cyber-sdd#405).

## E13

Record before 2026-12-18: (directed, from parent R199, R184, R285)

## E14

Record before 2026-12-18: (induced, from `select.ts`)

## E15

Record before 2026-12-18: (induced, from `select.ts`)

Revised by an agent for the Council 2026-12-20 (cyber-sdd#289 Q413 O771, Q402 O747): a section's heading is the bare `R<n>` of a criterion of the project spec the realization's front matter declares in `implements:`, in place of `<feature>#R<n>`; the front matter is required, and the old heading is an error. A selection still names a criterion as `<feature>#R<n>`.

Revised by an agent for the spec-integrity build, unit 2 (spec-integrity R484, R446): the key under which the realization's `implements:` declares the project spec beside it is any key that follows the key rule, as `spec-integrity` or `spec`, not `spec` alone; where `implements:` holds several entries the first that names a file beside the realization is the project spec. A key that breaks the key rule is a malformed declaration.

Updated through the command: text.

## E16

Record before 2026-12-18: (induced, from `select.ts`)

## E17

Record before 2026-12-18: (assumed, Q226 O346)

cyber-sdd#314 build-order unit 8: the spec root's feature key is project-spec, the key every file gives the root (spec-integrity R498), no longer the built-in parent Updated through the command: text.

## E18

Record before 2026-12-18: (directed, the Council 2026-12-09, F152, from code-controller.spec.md E77)

## E19

Spec-integrity unit 8d: rewriting the path sources of a realization to keys must keep the edge's footprint.

## UC1

Record before 2026-12-21: the heading `### UC1 — Select the tests a project criterion involves (A1, A2)`, now `### **UC1** (induced) — Select the tests a project criterion involves (A1, A2)`.

Record before 2026-12-21: the bullet `- **serves:** project-spec#R7, implement#R102`, whose items moved to sdd.serves.

## UC2

Record before 2026-12-21: the heading `### UC2 — Find the project criteria a change touches (A1)`, now `### **UC2** (induced) — Find the project criteria a change touches (A1)`.

Record before 2026-12-21: the bullet `- **serves:** implement#R102`, whose items moved to sdd.serves.

## UC3

Record before 2026-12-21: the heading `### UC3 — Fail on a realization the grammar does not accept (A1, A2)`, now `### **UC3** (induced) — Fail on a realization the grammar does not accept (A1, A2)`.

## E20

Source: cyber-sdd#354. A title of it.each holds placeholders and reads as a regular expression, so passing it to the runner as written selects no row.

Source: issue 354, cited by its URL, which sdd.from takes. Updated through the command: added sdd.from 354; removed sdd.from cyber-sdd#354; imports entry 354.

Source: issue 354; the piece is the source, and the issue is named here rather than imported. Updated through the command: removed sdd.from 354.

## E21

Induced by the Architect in the closing check of cyber-sdd#304: the scanner that skipped strings and comments lost its place on a regular expression, JSX text, or another language's comment, and every later title vanished.
