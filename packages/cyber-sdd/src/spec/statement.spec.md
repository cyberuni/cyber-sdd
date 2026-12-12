---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - statement.test.ts
---

# Statement: the line of a statement and its lint

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs statement` and `lint` (parent R199, K1, K2, R55, R184,
R194). A statement is one line of a spec with an ID and a state, and parent R199 gives its form,
`- <ID> (<state>[, <source>]…) <text>`, and says a validator checks it. Reading the form needs no judgment, so it is its
own piece, with its code in `src/spec/statement.ts` and its criteria in its vitest tests (parent R194). The skill asks
the script whether a line, or every line of a file, has the form, and does not read the form itself.

- A1 (induced, from `statement.ts`) `spec-controller`, which writes statements and checks the ones it, a subagent, or the Council wrote.

## Use cases

### UC1 — Read one statement line (A1)

- **Trigger:** `spec-controller` has a line and needs its ID, state, sources, and text, or needs to know it is malformed.
- **Entry node:** `S` in the statement flowchart.
- **Entry points:** `rules.mjs statement "<line>"` (primary).
- **Inputs:** one list-item line that starts with an ID.
- **Success:** the ID, the state, the sources, and the text, or the reason the line is malformed.
- **serves:** parent#R6
- **Extensions:** none, every line is read or refused with its reason.

### UC2 — Lint a spec file (A1)

- **Trigger:** `spec-controller` finishes a Write or a Reconcile, or reviews a spec.
- **Entry node:** `L` in the lint flowchart.
- **Entry points:** `rules.mjs lint <file>` (primary).
- **Inputs:** the path of a spec file.
- **Success:** every statement line of the file that is malformed, with its line number and the reason, and a failing
  exit code when there is one.
- **serves:** parent#R6
- **Extensions:** none, a file with no malformed statement reports none.

## Decision graph

```mermaid
flowchart TD
  S([A statement line])
  S -->|E1: the form| ok[The ID, state, sources, and text]
  S -->|E2: a word that is not a state| rej[Refused with its reason]
  S -->|E3: retired in place of a state| ok
  S -->|E4: commas inside quotes or brackets| ok
  S -->|E5: a second state among the sources| rej
  S -->|E6: induced with no source| rej
  S -->|E7: no state, an unclosed parenthesis, or no text| rej
  S -->|E8: the state followed by a semicolon, a colon, or words| rej
  L([A line of a file])
  L -->|E9: a statement line that is malformed| rep[Reported with its line and reason]
  L -->|E10: a list item that starts with an ID| S
  L -->|E10: any other line, or a line in a fence or the front matter| skip[Not read]
  L -->|E11: one or more malformed| code[The command fails]
  L -->|E12: a statement wrapped onto indented lines| S
```

- E1 (induced, from parent R199, D14) a statement line is `- <ID> (<state>[, <source>]…) <text>`, and reads as its ID,
  its state, its sources (the comma-separated parts after the state), and its text.
- E2 (induced, from parent K2, R55) the state is one of approved, directed, tentative, induced, or assumed; any other
  word in its place is refused.
- E3 (assumed) `retired` is accepted in the place of a state, since the parent writes a retired statement
  `(retired, …)` and keeps its ID (parent R186).
- E4 (assumed) a source may hold a comma inside double quotes or brackets, so a quoted phrase of the Council is one
  source.
- E5 (induced, from parent K2: exactly one state) a statement names one state; a second state among the sources is
  refused.
- E6 (induced, from parent K5: an induced statement names its source) an induced statement with no source is refused.
- E7 (induced, from parent R199) a line with no parenthesized state after its ID, a parenthesis never closed, or no text
  after it is refused.
- E8 (assumed) the state must be followed by a comma or the closing parenthesis: `(induced; from X)`, `(induced from X)`
  and `(tentative: "…")` are refused, though older statements of the repository are written so.
- E9 (induced, from parent R199: a validator checks it) `lint` reports each malformed statement line with its line
  number, its ID, the reason, and the line.
- E10 (assumed) a statement line is a list item whose first word is an ID; table rows, headings, bold labels, and prose
  are not read, and neither is a line in a code fence or the front matter.
- E11 (assumed) `lint` and `statement` fail with exit code 1 when a line is malformed, and print the same JSON either way.
- E12 (assumed, from F127, 2026-12-09: the house specs wrap a long provenance parenthesis onto the next lines) a
  statement wrapped onto lines indented past its bullet reads as one line joined by spaces, up to a blank line, a fence,
  a nested list item, or the next statement; its line number stays the first line's. `lint`, the spec facts, and the
  conservative-change check read it so.
