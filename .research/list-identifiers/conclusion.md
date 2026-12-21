# Conclusion: List Identifiers

## Question

What is a list identifier, the label that `<key>#<ID>` points at in a file that is not a spec, and how does it map onto AIL? (Answers cyber-sdd#304 Q5.)

## Verdict

**A list identifier is one open form with one definition, used for spec statements, dossier items, and conversation labels alike (E23, E24). Only its placement, its scope, and its qualifier differ by context. The form is `<prefix><number>[.<number>]…` with any prefix of one to three capital letters; no letter is reserved or fixed (E13, E24). A deterministic check can test it by position. The repository already tests it that way for spec files (E01, E02, E03); what is missing is the same rule written for other files, and a rule on the false definitions it produces (E10, E11).** The recommendation is O18.

## 1. What the evidence says

- **One grammar, already in code.** `[A-Z]{1,3}\d+(\.\d+)*` is the label; the hyphen tail of `ID` names a pair of labels (E01, E14).
- **Positions.** A label defines an item when it is the first token of a heading, a list item (bullet or numbered, with the label bold or in backticks), or the first cell of a table row, and, in an implementation spec's decision graph, an edge label (E02, E07 to E09).
- **No fixed letters.** `E`, `D`, `C`, `A` each mean different things in different files (E13). The Council confirms the letters are not fixed (E24). The one hard-coded letter is `E` for edge labels (E02); that is a spec-context rule.
- **No fixed padding.** `E01` and `E1` both occur, by dossier (E14).
- **Scope.** A statement ID is unique per file (E15); a conversation label is unique per thread and qualified by it (E17). AIL scopes an entry id to its enclosing section (E20), a looser rule that agrees when headings carry no AIL ids (E22).
- **False definitions.** A label starting a conclusion bullet often cites an evidence item (`- **E25**, …`); the recognizer accepts `,` and `;` after the label, which defines such items (E10).
- **AIL.** AIL declares ids by annotation only, and has no table-row or edge-label placement (E19, E21). The statement's annotation repeats its label (E04).

## 2. Proposed definition

1. **Form.** A *label* is a prefix of one to three capital ASCII letters and a number of one or more digits, with optional dotted numbers (`UC3.2`). Digits are compared as written: `E01` and `E1` are different labels. A check also reports two labels of one file with the same prefix and the same numeric value as a duplicate, so padding cannot hide one. A hyphen joining two labels (`R1-E1`) is two labels, not one.
2. **Kind.** The prefix means nothing to the form. A context (a spec, a dossier, a conversation) may fix a closed set of prefixes for itself, such as `UC G K A N R E W` for spec statements; that set is that context's vocabulary and a profile adds it, the definition does not.
3. **Item.** A label defines an item only at the start of one of these, and nowhere else:
   - a heading, `### E07`, `## E1 — title`, `## D2. title`;
   - a list item, bullet or numbered, with the label bare, in `**…**`, or in backticks;
   - the first cell of a table row;
   - in an implementation spec's decision graph, an edge label (profile rule, as now).
   
   The label must be followed by the end of the line, a space, `.`, `:`, `)`, `|`, or an em dash. **`,` and `;` are removed from the separator set**: seven list items in this repository start with a label and a comma, and none defines an item (E10). A label in prose, in a later table cell, in an annotation's `id`, `sdd.from`, `sdd.serves`, or `sdd.decided-by`, at the start of a plain bold paragraph, or in a code fence defines nothing (E03, E08, E11).
4. **What it resolves to.** The *extent* of the item the label names: for a heading, the heading line through the line before the next heading of the same or a higher level (nested sections included); for a list item, its line, its wrapped lines, its nested items, and its annotation line; for a table row, the row. A decision-graph edge label names its label text. A reference to the label resolves to that extent, and a check that reads the item reads that text.
5. **Uniqueness.** A label is unique in its file. A heading label equal to a list-item label in the same file is a duplicate (as AIL says of an entry and a nested section, E20).
6. **Duplicate.** When a label is defined twice, a check reports each place with its file and line, and a reference to it does not resolve (AIL: an address that matches more than one resolves to nothing, E20; R399, E15).
7. **Inline only.** When a label appears only inline, a reference to it through `<key>#<ID>` does not resolve and the check names the file. It is not a duplicate and defines nothing (ids.spec E7, E03).
8. **Never reuse.** A label that git history shows removed from a file is not given to a new item in that file (E16). For spec files the registry already holds this (R444); for other files the check reads history, as `ids.ts` does (E3 of ids.spec).
9. **Qualifier and scope.** A file item is qualified by the file, through a key or a path (`evidence#E07`, `spec#R282`), and scoped to the file. A conversation label is qualified by its thread, `<repo>#<number> <label>`, with a braced group for several (`cyber-sdd#289 {Q97, O245}`), scoped to the thread, and its number is the thread's running count (E17). The qualifier belongs to the reference, not to the label.
10. **Compatibility with AIL.** The label grammar is a subset of AIL's entry id, so every label is a valid AIL id (E22).

## 3. Options for cyber-sdd#304 Q5

- **O16: position only, no AIL change.** Keep the rule as the repository checks it today: the label's position defines the item, written as in section 2. Dossier files stay plain Markdown and carry no annotation; AIL moves only the statement line and its annotation.
  - *For:* no file changes; the recognizer exists (E01, E02); the cheapest.
  - *Against:* two recognizers remain (AIL's by annotation, SDD's by position), so "move most of the syntax to AIL" stops short for list items; dossiers are read by a rule that AIL does not know.
- **O17: declared only, by AIL annotation.** In a non-spec file a label defines an item only when an `<!-- ail id: E07 -->` annotation follows it, as it does for a statement (E04, E19). The label is the visible mirror.
  - *For:* one rule for all files; fits AIL's "declared identifiers" and "no heuristic" (E19, E21); a cite at the start of a bullet never defines anything (removes E10).
  - *Against:* 173 dossier headings and every table row need an annotation, and a table row has no AIL placement (E21), so rows would have to leave the form or AIL must add a placement; noise in files written for people.
- **O18: the label is the declaration in an opted-in file (recommended).** AIL core gains one rule: in a file that opts in, an item that starts with a label (section 2, item 3) is a declared item whose id is that label; an `id` annotation is optional and must equal the label when present. A dossier file opts in with one line, `<!-- ail 1.0 -->`, as a file without front matter does (E21). Table-row first cells become entries, and the decision-graph edge label stays a profile rule of SDD.
  - *For:* one recognizer, owned by AIL, which satisfies the Council's move of the syntax to AIL; no annotation per item; the statement's annotation keeps carrying state, sources, and reasons and no longer needs to repeat its label as a separate declaration; the explicit opt-in keeps AIL's rule that no heuristic opts a file in (E21).
  - *Against:* a change to AIL's core and its schema in cyber-agentkit (a heading text becomes part of identity, which D1 avoided, E19); false definitions by position (E10) must be handled by the separator rule and by authors; a table-row entry is an AIL extension.

**Recommendation: O18.** It is the only option that gives AIL the definition without annotating every dossier line. If the Council wants AIL left untouched, O16 is the fallback, with its two recognizers noted.

## 4. Open points for the Council

1. **Padding.** The proposal compares as written and reports a padding-only duplicate. The alternative is to fix two digits for dossiers. Not supported by the evidence: three dossiers use one digit (E14).
2. **Scope difference with AIL.** SDD scopes a statement ID to the file; AIL to the enclosing section (E22). The proposal keeps the file rule for labels and lets AIL's section scoping apply only to ids that AIL declares itself.
3. **Never reuse outside spec files.** Whether a dossier's evidence label must be kept unreused has no rule today; the proposal extends the spec rule by history (item 8).
4. **A conclusion bullet that starts with a cited label** (`- **E25**, …`) still reads as a definition if its file is opted in; the proposal asks that such a bullet not start with the bare label, or that the file not be a target of `<key>#<ID>`.
5. **`R1-E1`.** The code's `ID` accepts a hyphen tail as one ID (E01, E14); the proposal makes it two labels. Existing uses were not counted in this repository.

## Unverified

- The AIL parser source was not read; AIL's rules are from its design document (topic.md).
- The older repositories' histories were not searched, so "no form was dropped" (E18) means no file says so.
- The count of seven comma-led list items (E10) covers `sdd/`, `.research/`, and `docs/` only.
