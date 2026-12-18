---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/spec-controller/spec-controller.spec.md
tests:
  - statement.test.ts
---

# Statement: the line of a statement and its lint

The functional spec of the rule `spec-controller` runs as `scripts/rules.mjs statement` and `lint` (parent R199, K1, K2, R55, R184,
R194). A statement is one line of a spec with an ID and a state (parent K1), together with the annotation line under it, and parent R199 gives its form: the line is
`- <ID> (<state>) <text>`, and an indented `ail` annotation on its own line follows it,
`<!-- ail id: <ID>; sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`, holding the sources, the
upward links, and the reason, which any statement may hold (parent R279 to R289 and R291 to R294). A use-case field bullet is not a
statement (parent K1) and has no ID, yet it takes the form with an annotation that has no `id` key (E21). A statement's history, quotes, and evidence are not in the annotation: they are in its record entry (parent R292). Reading the form needs no judgment, so it is its
own piece, with its code in `src/spec/statement.ts` and its criteria in its vitest tests (parent R194). The skill asks
the script whether a line, or every line of a file, has the form, and does not read the form itself. A spec in the old
form, `- <ID> (<state>, <source>…) <text>`, is not read: `src/spec/migrate.spec.md` rewrites it once.

- A1 (induced, from `statement.ts`) `spec-controller`, which writes statements and checks the ones it, a subagent, or the Council wrote.

## Use cases

### UC1 — Read one statement line (A1)

- **Trigger:** `spec-controller` has a statement line, or a use-case field bullet, with the annotation line under it, and needs its ID, state, text, and annotation, or needs to know it is malformed.
- **Entry node:** `S` in the statement flowchart.
- **Entry points:** `rules.mjs statement "<line>"`, passing the statement line together with the annotation line under it (primary).
- **Inputs:** one list-item line that starts with an ID, or a use-case field bullet (E21), passed together with the annotation line under it.
- **Success:** the ID (none for a field bullet), the state, the text, the sources, the upward links, and the reason, or the reason the line is
  malformed.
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
  S -->|E1: the form| ok[The ID, state, text, and annotation values]
  S -->|E2: a word that is not a state| rej[Refused with its reason]
  S -->|E3: retired in place of a state| rej
  S -->|E5: words in sdd.why that name a state| ok
  S -->|E6: induced with no sdd.from| rej
  S -->|E7: no state, an unclosed parenthesis, or no text| rej
  S -->|E8: the state followed by a semicolon, a colon, or words| rej
  S -->|E13: the old form, a comma and sources after the state| rej
  S -->|E14: no annotation line under the statement| rej
  S -->|E15: an annotation whose id is not first or not the line's ID| rej
  S -->|E21: a use-case field bullet| fb[Read with no id key]
  S -->|E21: a field bullet with no annotation line under it| rej
  S -->|E16: sdd.from and sdd.serves| lst[Each read as a list]
  S -->|E17: sdd.why and id| one[Each read as one value]
  S -->|E18: a semicolon inside a value| rej
  S -->|E19: a key that is not id, sdd.from, sdd.serves, or sdd.why| rej
  S -->|E22: sdd.why on any state| ok
  S -->|E23: a line that opens with its state and holds no ID| bare[Read with no id key]
  S -->|E24: a use-case heading with its state| hd[Read with its id]
  S -->|E25: the weight order and its lowest| wt[approved to assumed, the lightest taken]
  L([A line of a file])
  L -->|E9: a statement line that is malformed| rep[Reported with its line and reason]
  L -->|E10: a list item that starts with an ID, a use-case field bullet, a use-case heading, or a line that opens with its state| S
  L -->|E10: any other line, or a line in a fence or the front matter| skip[Not read]
  L -->|E11: one or more malformed| code[The command fails]
  L -->|E12: a statement wrapped onto indented lines| S
  L -->|E20: a file with a statement and no ail opt-in before its first heading| rep
  L -->|E20: a file with a statement and no ail opt-in before its first heading| code
```

- E1 (induced, from parent R199, R279, R280, D14, cyber-sdd#289 Q64 O178) a statement is a list item `- <ID> (<state>) <text>` followed by an
  indented annotation line (E14), and reads as its ID, its state (the word in the parenthesis), its text, and the values
  of the annotation's keys (E16, E17).
- E2 (induced, from parent K2, R55, R279) the state is one of approved, directed, tentative, induced, or assumed;
  any other word in its place is refused, `retired` included, which is not a sixth state (E3, parent R279).
- E3 (directed, the Council, cyber-sdd#289 Q125 O315, parent R282) `retired` is not a state: no statement is kept as retired, and a statement that no longer holds is removed with its record entry, so `(retired)` in the place of a state is refused, and the reason says the statement is removed.
- E5 (induced, from parent K2, R279, cyber-sdd#289 Q65 O189: the state is written only after the ID, revised by the agent, cyber-sdd#289 round 6 J261) a state is written once, after the
  ID; the words of a `sdd.why` are never read as a state.
- E6 (induced, from parent K5: an induced statement names its source, R280) an induced statement with no `sdd.from` is refused.
- E7 (induced, from parent R199, R279) a line with no parenthesized state after its ID, a parenthesis never closed, or no text
  after it is refused.
- E8 (assumed, revised by the agent, cyber-sdd#289 round 6 J262) anything after the state word in the parenthesis is refused: a comma and sources by E13, with its migration reason, and anything else by this criterion, so `(induced; from X)`, `(induced from X)` and
  `(tentative: "...")` are refused.
- E9 (induced, from parent R199: a validator checks it) `lint` reports each malformed statement line with its line
  number, its ID, the reason, and the line.
- E10 (assumed) a statement line is a list item whose first word is an ID, a use-case field bullet (E21), a use-case heading (E24), or a line that opens with its state (E23); table rows, other headings, bold labels, and other prose
  are not read, and neither is a line in a code fence or the front matter.
- E11 (assumed) `lint` and `statement` fail with exit code 1 when a line is malformed, and print the same JSON either way.
- E12 (induced, from F127, cyber-sdd#289 Q64 O178, `ail` 2.29.0: the house specs wrap a long statement onto the next lines) a statement wrapped onto
  lines indented past its bullet reads as one line joined by spaces, up to the annotation line, a blank line, a fence, a
  nested list item, or the next statement; its line number stays the first line's, and its annotation is the line that
  follows its last line of text, which is where `ail` reads a list item's annotation. `lint`, the spec facts, and the conservative-change check read it so.
- E13 (directed, the Council, cyber-sdd#289 Q67 O185, parent R283) a line in the old form, a comma and sources after the state, such as
  `(induced, from X)`, is refused, and the reason says `rules.mjs migrate` rewrites it; no tool reads both forms.
- E14 (directed, the Council, cyber-sdd#289 Q64 O178, parent R280) each statement is followed by an annotation, an indented line on its own that
  starts `<!-- ail ` and ends `-->`; a statement with no source has no `sdd.from` key and still carries one, holding `id` and the `sdd.serves` and `sdd.why` its rules give it
  (a use-case field bullet with nothing to hold: `<!-- ail -->`), and a statement with none under it is refused.
- E15 (directed, the Council, cyber-sdd#289 Q64 O178, cyber-sdd#289 Q74 O203, parent R280) on a line that has an ID, `id` is the first key of the annotation and equals that ID;
  an annotation whose `id` comes later, is missing, or names another ID is refused. A line with no ID has no `id` key, and one is refused.
- E16 (directed, the Council, cyber-sdd#289 P25, parent R281) `sdd.from` and `sdd.serves` are lists: the values separated by commas, each trimmed, kept in the order
  written. A decision such as `Q230 O354` is one item; a range such as `R245 to R253` and a wildcard such as `UC*`
  are each one item as written.
- E17 (directed, the Council, cyber-sdd#289 P25, parent R281) `id` and `sdd.why` hold one value each. `ail` splits a value at its commas, so
  the reader rejoins the pieces of `sdd.why` with a comma and a space: a reason whose commas are each followed by one space reads as written, and one whose commas had other spacing reads with a comma and a space in their place (parent R281).
- E18 (directed, the Council, cyber-sdd#289 P25, cyber-agentkit#737, parent R289) a value never contains a semicolon: `ail` 2.29.0 silently drops an annotation with one in a value, so the
  reader refuses a value that holds one, and `lint` reports it.
- E19 (assumed, from parent R280) a key of the annotation other than `id`, `sdd.from`, `sdd.serves`, and `sdd.why` is refused, so a mistyped key never
  reads as no sources; this includes `sdd.state` and any key for history or quotes, which are in the record (parent R292).
- E20 (directed, the Council, cyber-sdd#289 Q68 O188, parent R284, revised by the agent, cyber-sdd#289 round 6 J264) a file that holds a statement and has no `<!-- ail 1.0 -->` line before its first heading is
  reported by `lint` once, and that fails the command as E11 does for a malformed line, since without it the annotations are not read as `ail`.
- E21 (directed, the Council 2026-12-17, cyber-sdd#289 Q74 O203, cyber-sdd#289 Q86 O216, revised by the agent, cyber-sdd#289 round 5 J244 J254, revised by the agent, cyber-sdd#289 round 6 J263, parent R199, R280: "They don't need id as long as no one references them.") a use-case field bullet (`- Trigger (approved) ...`, `- Entry node`, `- Entry points`, `- Inputs`, `- Success`, `- Extensions`) is not a statement (parent K1) and has no ID, yet it takes the
  same form, with a state in its parenthesis and an annotation holding the keys of parent R280 except `id`, so `sdd.from`, `sdd.serves`, and `sdd.why` are allowed and the `id` key is not (E15); its history is in the record under the heading of its use case (parent R292). A field bullet with no annotation line under it is refused, as E14 refuses a statement, and a bullet with nothing to hold carries the empty `<!-- ail -->` (parent R280). No check protects its state (cyber-sdd#298). A bullet with no parenthesized state, bold or not (`- **Trigger:**`, `- **serves:**`, `- Extensions:`), is not a field bullet: it carries no state, is not read, and the migration leaves it untouched (parent R286, `migrate.spec.md` E19).
- E22 (directed, the Council, cyber-sdd#289 Q125 O315, parent R280) `sdd.why` is optional on every state, since no statement is kept as retired (E3).
- E23 (directed, the Council, cyber-sdd#289 Q123 O311, parent R199, R280) a line with a state and no ID, a field bullet aside (E21), opens with its state: `(<state>) <text>`, bare or as a list item, as an outcome line or a prose paragraph does. It takes the form with an annotation that has no `id` key, and its annotation is the line that follows its last line of text, a paragraph's lines up to a blank line, a heading, or a list item being its text. One with no annotation under it is refused, as E14 refuses a statement.
- E24 (directed, the Council, cyber-sdd#289 Q120 O304, parent R199) a use case's heading carries its state, `### UC<n> (<state>) — <title> (<actor IDs>)`, and is a statement: it reads with its ID `UC<n>`, its state, and its annotation, which is the line under the heading, and one with no title after its state is refused.
- E25 (directed, the Council, cyber-sdd#289 Q126 O317, parent K2) the weight order of the states is approved, directed, tentative, induced, assumed, from the heaviest to the lightest, and a set of states takes its lightest, as a use-case heading takes the lowest weight among its stateful field bullets (cyber-sdd#289 Q120 O304) and a line holding several states opens with the lowest (cyber-sdd#289 Q123 O311).
