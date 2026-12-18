# Changes

The record of the statements of `resolve.spec.md` (parent R295).

## A1

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Placement: the actor, induced from the callers of `makeResolver` in `validate.ts` and `migrate.ts`.

## E1

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from the form checks at the top of `why`.

Revised by the agent at the same repair, from the cold judge's finding on `resolve.ts` (a statement departing from the code): E1 now says a commit hash is not all digits, which the code and its test already held.

Revised at cyber-sdd#289 O3 (the Oracle's finding that a decision ID with a letter suffix, such as `F4b`, failed V2 and the migration dropped it from R254's sources): E1 now accepts one optional lowercase letter after the number, and the form is defined once, in `resolve.ts`, which the migration reads too.

## E2

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from `idResolves` and the range check.

## E3

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from `qualified`.

## E4

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from the path check at the end of `why`.

Revised in revision 3 of the gate of cyber-sdd#289, on the cold judge's finding: the text said "under the package root", but the code, and `migrate.spec.md` E34, resolve a `../` path relative to the root, and `.agents/spec/README.md` cites one in `sdd.from`. The text now says a path resolves relative to the package root when the file exists there, `../` included, as the code does; the rule did not change.

## E5

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from the last line of `why` and its empty check.

## E6

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from the `removed` argument of `makeResolver`; the Council's decision on retired statements is cyber-sdd#289 Q125 O315.

Revised at revision 3 of cyber-sdd#289 (the Oracle's reconcile finding on sources in visible text, parent R280): the words held the source as `(cyber-sdd#289 Q125 O315)`. It is in `sdd.from` already, so the words no longer carry it.

## E7

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from `specFiles`, which `migrate.ts` held a second copy of until this change.

## E8

Source: the cold judge's finding on `src/spec/resolve.ts` at the gate of cyber-sdd#289 (F82): the piece had no functional spec. Induced from `packageRootOf` and `isBareId`; the Council's decision on bare IDs is cyber-sdd#289 Q109 O273.
