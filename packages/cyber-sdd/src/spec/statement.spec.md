---
tests:
  - statement.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.statement: ./statement.ts
  ail.imports.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.cyber-agentkit: https://github.com/cyber-uni/cyber-agentkit
---

# Statement: the line of a statement and its lint

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs statement` and `lint` (parent R199, K1, K2, R55, R184,
R194). A statement is one line of a spec with an ID and a state (parent K1), together with the annotation line under it, and parent R199 gives its form: the line is
`- **<ID>** (<state>) <text>`, the ID in bold, and an indented `ail` annotation on its own line follows it,
`<!-- ail sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`, holding the sources, the
upward links, and the reason, which any statement may hold (parent R279 to R289 and R291 to R294). A use-case field bullet is not a
statement (parent K1) and has no ID, yet it takes the form with an annotation (E21). A statement's history, quotes, and evidence are not in the annotation: they are in its record entry (parent R292). Reading the form needs no judgment, so it is its
own piece, with its code in `src/spec/statement.ts` and its criteria in its vitest tests (parent R194). The skill asks
the script whether a line, or every line of a file, has the form, and does not read the form itself. A line in an old
form, sources after the state, a bare ID, or an `id` in its annotation, is refused, and the reason gives the form to write (E13, E15, E31).

- **A1** (derived) `spec-controller`, which writes statements and checks the ones it, a subagent, or the Council wrote.
  <!-- ail sdd.from: statement -->

## Use cases

### **UC1** — Read one statement line (A1)

<!-- ail sdd.from: statement; sdd.serves: project-spec#R6 -->

(derived)

- **Trigger:** `spec-controller` has a statement line, or a use-case field bullet, with the annotation line under it, and needs its ID, state, text, and annotation, or needs to know it is malformed.
- **Entry node:** `S` in the statement flowchart.
- **Entry points:** `rules.mjs statement "<line>"`, passing the statement line together with the annotation line under it (primary).
- **Inputs:** one list-item line that starts with an ID, or a use-case field bullet (E21), passed together with the annotation line under it.
- **Success:** the ID (none for a field bullet), the state, the text, the sources, the upward links, and the reason, or the reason the line is
  malformed.
- **Extensions:** none, every line is read or refused with its reason.

### **UC2** — Lint a spec file (A1)

<!-- ail sdd.from: statement; sdd.serves: project-spec#R6 -->

(derived)

- **Trigger:** `spec-controller` finishes a Write or a Reconcile, or reviews a spec.
- **Entry node:** `L` in the lint flowchart.
- **Entry points:** `rules.mjs lint <file>` (primary).
- **Inputs:** the path of a spec file.
- **Success:** every statement line of the file that is malformed, with its line number and the reason, and a failing
  exit code when there is one.
- **Extensions:** none, a file with no malformed statement reports none.

## Decision graph

```mermaid
flowchart TD
  S([A statement line])
  S -->|E1: the form| ok[The ID, state, text, and annotation values]
  S -->|E2: a word that is not a state| rej[Refused with its reason]
  S -->|E3: retired in place of a state| rej
  S -->|E5: words in sdd.why that name a state| ok
  S -->|E6: derived with no source in sdd.from or sdd.decided-by| rej
  S -->|E7: no state, an unclosed parenthesis, or no text| rej
  S -->|E8: the state followed by a semicolon, a colon, or words| rej
  S -->|E13: an old form, a comma and sources after the state| rej
  S -->|E14: no annotation line under the statement| rej
  S -->|E15: an annotation with an id, an old form| rej
  S -->|E21: a use-case field bullet| fb[Read with no id key]
  S -->|E21: a field bullet with no annotation line under it| rej
  S -->|E16: sdd.from and sdd.serves| lst[Each read as a list]
  S -->|E17: sdd.why| one[Each read as one value]
  S -->|E18: a semicolon inside a value| rej
  S -->|E19: an sdd key that is not from, decided-by, serves, why, or removing| rej
  S -->|E22: sdd.why on any state| ok
  S -->|E23: a line that opens with its state and holds no ID| bare[Read with no id key]
  S -->|E24: a use-case heading with its state under it| hd[Read with its ID]
  S -->|E25: the weight order and its lowest| wt[approved to assumed, the lightest taken]
  L([A line of a file])
  L -->|E9: a statement line that is malformed| rep[Reported with its line and reason]
  L -->|E10: a list item that starts with an ID, bold or bare, a use-case field bullet, a use-case heading, or a line that opens with its state| S
  L -->|E10: any other line, or a line in a fence or the front matter| skip[Not read]
  L -->|E11: one or more malformed| code[The command fails]
  L -->|E12: a statement wrapped onto indented lines| S
  W([A file to opt in])
  W -->|E26: a file with front matter| key[metadata.ail 0.1 in its front matter, the comment removed]
  W -->|E26: a file with none| cm[ail 0.1 before its first heading]
  W -->|E26: front matter that is not valid YAML or holds a metadata that is not a map| wr[Refused]
  L -->|E20: a file with a statement and no ail opt-in| rep
  L -->|E20: a file with a statement and no ail opt-in| code
  S -->|E28: a braced item| br28[Kept as one item]
  S -->|E29: sdd.decided-by| db29[Read as a list, written after sdd.from]
  S -->|E30: sdd.removing| rm30[Read as one marker value, the state kept]
  S -->|E6: derived with no sdd.from and no sdd.decided-by| rej
  S -->|E31: an ID that is not in bold, an old form| rej
  S -->|E32: an annotation a command writes| ok
  L -->|E33: in an opted-in file, a list item whose label is close to a statement ID| rep
  S -->|E34: an old state word, directed or induced| rej
  S -->|E35: an annotation that opens with no key and value| rej
  S -->|E36: from, or both from and sdd.from| fk[Read as one list, written as from]
  S -->|E27: a colon after the state| oE27[The old form and refused]
```

- **E1** (derived) a statement is a list item `- **<ID>** (<state>) <text>`, its ID in bold, followed by an indented annotation line (E14), and reads as its ID, its state (the word in the parenthesis), its text, and the values of the annotation's keys (E16, E17).
  <!-- ail sdd.from: project-spec#{R199, R279, R280}, spec-integrity#R546; sdd.decided-by: Council 2026-12-03 D14, cyber-sdd#289 {Q64, O178} -->
- **E2** (derived) the state is one of approved, decided, accepted, tentative, derived, borrowed, or assumed;
  <!-- ail sdd.from: project-spec#{K2, R55, R279} -->
- **E3** (decided) `retired` is not a state: no statement is kept as retired, and a statement that no longer holds is removed with its record entry, so `(retired)` in the place of a state is refused, and the reason says the statement is removed.
  <!-- ail sdd.from: project-spec#R282; sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E5** (derived) a state is written once, after the
  ID; the words of a `sdd.why` are never read as a state.
  <!-- ail sdd.from: project-spec#{K2, R279}; sdd.decided-by: cyber-sdd#289 {Q65, O189}; sdd.why: the state is written only after the ID, revised by the agent, cyber-sdd#289 round 6 J261 -->
- **E6** (derived) a derived or borrowed statement with no source, neither an item of `sdd.from` nor one of `sdd.decided-by` (E29), is refused, a use case heading (E24) of those states among them (parent K5, K33).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R501, project-spec#K5; sdd.why: a derived statement names its source, R280, and a decision the statement rests on is one -->
- **E7** (derived) a line with no parenthesized state after its ID, a parenthesis never closed, or no text
  after it is refused; so is an extension written `- UC<n>.<m>: <text>`, with a colon where its state belongs (parent R199).
  <!-- ail sdd.from: project-spec#{R199, R279} -->
- **E8** (assumed) anything after the state word in the parenthesis is refused: a comma and sources by E13, with its own reason, and anything else by this criterion, so `(derived; from X)`, `(derived from X)` and `(tentative: "...")` are refused.
  <!-- ail sdd.decided-by: cyber-sdd#289 J262 -->
- **E9** (derived) `lint` reports each malformed statement line with its line
  number, its ID, the reason, and the line.
  <!-- ail sdd.from: project-spec#R199; sdd.why: a validator checks it -->
- **E10** (assumed) a statement line is a list item whose first word is an ID, in bold or bare (E31), a use-case field bullet (E21), a use-case heading (E24), or a line that opens with its state (E23); table rows, other headings, other bold labels, and other prose are not read as statements, though `lint` reports a label close to an ID (E33), and neither is a line in a code fence or the front matter.
  <!-- ail -->
- **E11** (assumed) `lint` and `statement` fail with exit code 1 when a line is malformed, and print the same JSON either way.
  <!-- ail -->
- **E12** (derived) a statement wrapped onto
  lines indented past its bullet reads as one line joined by spaces, up to the annotation line, a blank line, a fence, a
  nested list item, or the next statement; its line number stays the first line's, and its annotation is the last line of
  its list item, indented to the item's text, after any nested list item or table it holds, which is where `ail` reads a
  list item's annotation; one amid the item's content is not read, and the statement is refused for having none. `lint`, the spec facts, and the conservative-change check read it so.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q64, O178}; sdd.why: the house specs wrap a long statement onto the next lines -->
- **E13** (decided) a line in an old form, a comma and sources after the state, such as `(derived, from X)`, is refused, and the reason names the line, says that its sources are in the parenthesis, and gives the line and the annotation to write, with those sources in `from`; no tool reads both forms.
  <!-- ail from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419, Council 2026-12-28 -->
- **E14** (decided) each statement is followed by an annotation, a line on its own, indented under a list item and at the margin under a paragraph (E23) or a heading (E24), that starts `<!-- ail ` and ends `-->`; a statement with no source has no `from` key and still carries one, holding the `sdd.serves` and `sdd.why` its rules give it (a use-case field bullet with nothing to hold, and a statement with nothing to hold, carry `<!-- ail -->`), and a statement with none under it is refused.
  <!-- ail from: project-spec#R280; sdd.decided-by: cyber-sdd#289 {Q64, O178}, Council 2026-12-24, Council 2026-12-28 -->
- **E15** (decided) the annotation holds no `id` key, since the bold label declares the item (parent R280): one that holds an `id`, wherever it stands and on any line, is an old form and is refused, and the reason names the line, gives the annotation to write without the `id`, and says to write the ID in bold on the statement's line.
  <!-- ail sdd.from: project-spec#R280; sdd.decided-by: cyber-sdd#289 {Q64, O178, Q74, O203}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-26, cyber-sdd#419 -->
- **E16** (decided) `from` and `sdd.serves` are lists: the values separated by commas, each trimmed, kept in the order written. A decision such as `Q230 O354` is one item; a range such as `R245 to R253` and a wildcard such as `UC*` are each one item as written.
  <!-- ail from: project-spec#R281; sdd.decided-by: cyber-sdd#289 P25, Council 2026-12-28 -->
- **E17** (decided) `sdd.why` holds one value. `ail` splits a value at its commas, so the reader rejoins the pieces of `sdd.why` with a comma and a space: a reason whose commas are each followed by one space reads as written, and one whose commas had other spacing reads with a comma and a space in their place (parent R281).
  <!-- ail sdd.from: project-spec#R281; sdd.decided-by: cyber-sdd#289 P25, Council 2026-12-24, cyber-sdd#340 -->
- **E18** (decided) a value never contains a semicolon: `ail` 2.29.0 silently drops an annotation with one in a value, so the
  reader refuses a value that holds one, and `lint` reports it.
  <!-- ail sdd.from: project-spec#R289; sdd.decided-by: cyber-sdd#289 P25, cyber-agentkit#737 -->
- **E19** (assumed) a key of SDD, `sdd.<key>`, other than `sdd.from`, `sdd.decided-by`, `sdd.serves`, `sdd.why`, and `sdd.removing` is refused, so a mistyped one never reads as no sources; this includes `sdd.state` and any key for history or quotes, which are in the record (parent R292). `sdd.from`, the old name of `from`, is read as `from` and not written, until the specs that still use it are converted. A key SDD does not use, one of the instruction language, such as `seal` or `depends`, or one of another tool, is not refused. The key `id` of an old form is refused as E15 says.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R405, R406, R501, R502}, project-spec#R280 -->
- **E20** (decided) a file that holds a statement is opted in by `metadata.ail: "0.1"` in its front matter when it has front matter, and by `<!-- ail 0.1 -->` before its first heading when it has none (parent R284). In a file with front matter only the key opts it in: a leftover `<!-- ail 0.1 -->` comment, a `metadata.ail` of another value, and an unquoted `ail: 0.1`, which YAML reads as a number, do not (parent R301). A file that holds a statement and is not opted in is reported by `lint` once, and that fails the command as E11 does for a malformed line, since without it the annotations are not read as `ail`; the message names the form the file's front matter calls for.
  <!-- ail sdd.from: project-spec#{R284, R301}; sdd.decided-by: cyber-sdd#289 {Q68, O188, J264, Q133, O334}, Council 2026-12-28 -->
- **E21** (decided) a use-case field bullet (`- Trigger (approved) ...`, `- Entry node`, `- Entry points`, `- Inputs`, `- Success`, `- Extensions`) is not a statement (parent K1) and has no ID, yet it takes the same form, with a state in its parenthesis and an annotation holding the keys of parent R280, so `from`, `sdd.serves`, and `sdd.why` are allowed and an `id` key is not (E15); its history is in the record under the heading of its use case (parent R292). A field bullet with no annotation line under it is refused, as E14 refuses a statement, and a bullet with nothing to hold carries the empty `<!-- ail -->` (parent R280). `conservative.spec.md` E10 protects its state. A bullet with no parenthesized state, bold or not (`- **Trigger:**`, `- **serves:**`, `- Extensions:`), is not a field bullet: it carries no state and is not read, and `integrity.spec.md` E13 refuses a `- **serves:**` bullet of a code spec.
  <!-- ail from: project-spec#{R199, R280}; sdd.decided-by: cyber-sdd#289 {Q74, O203, Q86, O216, J244, J254, J263}, cyber-sdd#304 {Q37, O91}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-28 -->
- **E22** (decided) `sdd.why` is optional on every state, since no statement is kept as retired (E3).
  <!-- ail sdd.from: project-spec#R280; sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E23** (decided) a line with a state and no ID, a field bullet (E21) and a use case's state line (E24) aside, opens with its state: `(<state>) <text>`, bare or as a list item, as an outcome line or a prose paragraph does. It takes the form with an annotation that has no `id` key, and its annotation is the line that follows its last line of text, a paragraph's lines up to a blank line, a heading, or a list item being its text. Under a paragraph the annotation is at the margin, and one that is indented reads the same. One with no annotation under it is refused, as E14 refuses a statement.
  <!-- ail sdd.from: project-spec#{R199, R280}; sdd.decided-by: cyber-sdd#289 {Q123, O311}, Council 2026-12-24, cyber-sdd#412 Q95 -->
- **E24** (decided) a use case's state stands on its own line under its heading, `### **UC<n>** — <title> (<actor IDs>)`, its ID in bold, as `(<state>)` alone, after the annotation and with a blank line after it, and never in the heading, and the heading is then a statement: it reads with its ID `UC<n>`, its state, and its annotation, which is the first line under the heading that is not blank, whether or not a blank line stands between, and one with no title after its ID and a dash is refused, as is one whose state line text follows with no blank line between. A heading with no state under it, such as a group heading `### UC<n>`, is no statement.
  <!-- ail sdd.from: project-spec#R199; sdd.decided-by: cyber-sdd#289 {Q120, O304}, Council 2026-12-24, cyber-sdd#340, cyber-sdd#412 Q95 -->
- **E25** (accepted) the weight order of the states is approved, decided, accepted, tentative, derived, borrowed, assumed, from the heaviest to the lightest, and a set of states takes its lightest, as a use case takes the lowest weight among its stateful field bullets (cyber-sdd#289 Q120 O304) and a line holding several states opens with the lowest (cyber-sdd#289 Q123 O311).
  <!-- ail sdd.from: project-spec#K2; sdd.decided-by: cyber-sdd#289 {Q126, O317}, cyber-sdd#388 {Q57, O120}, cyber-sdd#412 Q95 -->
- **E26** (derived) the opt-in of a file is written in the form E20 reads: `metadata.ail: "0.1"` goes into the front matter of a file that has front matter, into its `metadata` map when it holds one, with the rest of the front matter kept, and a `<!-- ail 0.1 -->` comment before the first heading is removed; a file without front matter gets `<!-- ail 0.1 -->` before its first heading; a file already opted in is unchanged; front matter that is not valid YAML, or whose `metadata` is not a map, is refused. `lint` says of front matter that is not valid YAML that it opts in nothing.
  <!-- ail sdd.from: statement, project-spec#{R284, R301}; sdd.decided-by: Council 2026-12-28 -->
- **E27** (derived) a colon after the state, `- <ID> (<state>): <text>`, is the separator of the old form and is refused, on a statement and on a field bullet, with the reason that the text follows the state with no colon (parent R199); a colon with nothing after it, which opens the list under a field bullet such as `- Extensions (assumed):`, is not one.
  <!-- ail sdd.from: statement, project-spec#R199 -->
- **E28** (derived) a comma inside braces does not separate items of `sdd.from` or `sdd.serves`, so `spec#{R195, R286}` is one item; writing accepts a braced item, and still refuses a comma outside braces and an unbalanced brace.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R481, statement -->
- **E29** (derived) `sdd.decided-by` is a list, read and written as `from` and `sdd.serves` are (E16, E28): the items separated by commas outside braces, each trimmed, kept in the order written, `cyber-sdd#289 {Q97, O245}` one item; it is written after `from` and before `sdd.serves`, and an annotation with no decisions has none; an empty value is refused as it is for every key, and writing refuses an item with a semicolon, an empty item, or a comma outside braces or an unbalanced brace. Whether an item is a valid decision is not this piece's: `folder-check.spec.md` E35 checks it.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R501, R502, R512, R518}, ../../.agents/spec/spec-integrity/realization.md -->
- **E30** (derived) `sdd.removing` marks the statement to be removed and is not a state (E3): it holds one value, kept as written and written last, the statement keeps its state, and it is allowed on a statement, a use-case field bullet, and a line with a state and no ID; an empty value is refused. What the value says, and the command that sets and clears the mark, are not this piece's, and the readiness check reads the mark (`ready.spec.md` E10).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R405, R406, R411}, ../../.agents/spec/spec-integrity/realization.md -->
- **E31** (decided) the ID of a statement line, a field bullet aside, is in bold: a list item that opens with a bare ID and a state, `- E65 (derived) text`, is an old form and is refused, and the reason names the line and gives the line to write, with the ID in bold. A use-case heading that holds its state, `### **UC18** (approved) — title (A1)`, is an old form and is refused too, and the reason names the line and says to move the state to its own line under the heading (E24). A bold ID is `**<ID>**` followed by a space, so `- **E65**: text` and `- **E65:** text` are no statement line, and the label declares its item as `labels.spec.md` says (parent R199, spec-integrity R546, R532).
  <!-- ail sdd.from: project-spec#R199, spec-integrity#{R532, R546}; sdd.decided-by: Council 2026-12-20 {CQ4, O68}, Council 2026-12-24, cyber-sdd#340, cyber-sdd#412 Q95, Council 2026-12-26, cyber-sdd#419 -->
- **E32** (decided) every annotation a command writes, a statement's, a citer's, or an edge's, holds no `id` key, since the bold ID declares the item (parent R280), and one that is read and written again comes back as it was (parent R199, spec-integrity R546).
  <!-- ail sdd.from: project-spec#R280, spec-integrity#R546; sdd.decided-by: Council 2026-12-24, cyber-sdd#340 -->
- **E33** (derived) in a file opted into `ail` (E20), a list item that is no statement line (E10) and whose label is close to a statement ID is reported by `lint`, with its line and a reason that gives the statement form, and so fails the command (E11) and the check of the project: a label that starts as an ID does, bold, backticked, or bare, before a parenthesis that opens with a state, as `- E19a (derived, R1) text`; and bold text that opens with an ID and a period or a colon and goes on with other words, as `- **K1. Aspect.** text`, unless the ID is a question, a decision, or a finding (`Q`, `O`, `P`, `D`, `F`, `J`). A label with a state that does not start as an ID does, such as a field bullet, is not one, and neither is a bold label that holds the ID alone (E31).
  <!-- ail sdd.from: project-spec#R199, spec-integrity#R373; sdd.why: a mistyped ID would otherwise pass unseen, and nothing would check its sources, cyber-sdd#375 -->
- **E34** (derived) a state word of an earlier version, directed or induced, is refused, and the message names the word that replaced it, decided or derived.
  <!-- ail sdd.from: statement -->
- **E35** (derived) an annotation whose first part is no `<key>: <value>` is refused with the reason `bad-annotation`, which names that part. Only a later part with no key is taken for a semicolon inside a value (E18).
  <!-- ail sdd.from: statement -->
- **E36** (derived) `from` is a key of the annotation, read into the same list as `sdd.from`: an annotation with both holds the items of both in the order written, an item both name kept once, and writing an annotation writes `from` (parent R346).
  <!-- ail from: project-spec#R346 -->
