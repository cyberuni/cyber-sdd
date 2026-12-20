# Changes

The record of the statements of `project.spec.md` (spec-integrity unit 4).

## A1

Source: the whole-project check of spec-integrity (R341), built from the Council's order for a spec reference graph. Placement: the actor, induced from the callers the build adds.

## E1

Source: spec-integrity R327, R410 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E1`.

## E2

Source: spec-integrity R328, R373 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E2`.

## E3

Source: spec-integrity R355 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E3`.

## E4

Source: spec-integrity R356 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E4`.

## E5

Source: spec-integrity R410 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E5`.

## E6

Source: spec-integrity R385 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E6`.

## E7

Source: spec-integrity R413 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E7`.

## E8

Source: spec-integrity R385, R399 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E8`.

## E9

Source: spec-integrity R341 (approved by the Council), unit 4 of its build. Induced from `src/spec/project.ts`, with its test `E9`.

## E10

Source: spec-integrity R392 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E10`.

## E11

Source: spec-integrity R388, R398 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E11`.

## E12

Source: spec-integrity R400 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E12`.

## E13

Source: spec-integrity R410, R405 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E13`.

## E14

Source: spec-integrity R331 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E14`.

## E15

Source: spec-integrity R394, R396, R434 (approved by the Council), unit 5 of its build. Induced from `src/spec/project.ts`, with its test `E15`.

Unit 6 of spec-integrity (the Architect's review of units 1 to 5, F83): `updatedRegistry` moved from `src/spec/project.ts` to `src/spec/update.ts`, so the check and the write step depend only on what each needs; the test `E15` keeps its name and now imports it from there, and the realization's cites of it are unchanged.

## E16

Source: spec-integrity R327, R342 (approved by the Council), unit 6 of its build. Induced from `src/skill-scripts/rules.ts`, the `check-spec` subcommand, with its test `E16` in `project.test.ts`.

## E17

Source: spec-integrity R496, R410 (induced, UC27.11), unit 7k of its build: the cross-cutting parts of a spec file's removal mark that unit 7j left. Induced from `src/spec/project.ts`, with its test `E17`.

## E18

Source: spec-integrity R332 (induced), the check's scope, which the code already carried and the functional spec did not name. Induced from `src/spec/project.ts`, with its test `E18`.


## E19

Source: spec-integrity R334, R398 (induced), the check's scope, which the code already carried and the functional spec did not name. Induced from `src/spec/project.ts`, with its test `E19`.


## E20

Source: spec-integrity R335 (induced), the check's scope, which the code already carried and the functional spec did not name. Induced from `src/spec/project.ts`, with its test `E20`.
## E21
Source: spec-integrity R342 (induced), the package's command line serves the commands as `rules.mjs` does. Induced from `src/spec-command.ts`, its test `E21`.

## E22

Source: spec-integrity R341, R502 (induced), unit 8a of its build: the count of the migration to the keyed forms, which the narrowing of unit 8 waits on. Induced from `src/skill-scripts/rules.ts`, the `check-spec` subcommand, with its test `E22` in `project.test.ts`.

Updated through the command: added sdd.from rules; removed sdd.from src/skill-scripts/rules.ts; imports entry rules.
