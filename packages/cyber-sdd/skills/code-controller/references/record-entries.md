# Record entries

Read when a Write adds, revises, or removes a statement of a functional spec or of the realization, and when a Reconcile records the Council's hand edit of a functional spec's statements (parent R292, R293, R294; `code-controller.spec.md` E136 to E140).

1. Write the statement as `- <ID> (<state>) <text>`, with its `ail` annotation on the line under it: `<!-- ail id: <ID>; sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`.
   A use case's field bullet with a state has no ID: write it as `- <Field> (<state>) <text>`, such as
   ``- Success (approved) each merged branch is returned under `archive/`.``, the field plain, not bold, and no colon,
   with its annotation, which has no `id` key (`<!-- ail -->`, or `<!-- ail sdd.from: <sources> -->`), on the line under
   its last line. The parenthesis holds the state alone: the Council's quote goes in the record entry, never inside
   it (parent R287).
2. Add its record entry in the same change: `<name>.changes.md` beside a functional spec `<name>.spec.md`, or `changes.md` beside `realization.md`, under the heading that is its ID. The entry opens with its source and the quote or evidence. A use case's first stateful field bullet opens its `## UC<n>` entry; a later bullet adds a paragraph to it.
3. Revising a statement adds a paragraph to its entry naming the source of the change, the evidence, and what changed.
4. Removing a statement removes it and its entry. No statement is kept as retired (cyber-sdd#289 Q125 O315). Drop no citing item: with a successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor; with none, while anything still cites it, mark the statement to be removed instead and repair each citer before a second removal completes it (parent R282; spec-integrity R405, R406, R407, UC21.12; `code-controller.spec.md` E142). Add a paragraph to the entry of each citing statement, naming the removed ID and what replaced it, or the repair. Removing a use case's last stateful field bullet removes its `## UC<n>` entry; removing another bullet adds a paragraph naming the field.
5. An edit the Council made by hand is recorded the same way: an entry for each statement it added, a paragraph citing the edit for each it changed, and the entry of each it removed gone; the statements that cited a removed one are handled as step 4 says, and no citing item is dropped. Change none of the Council's words.
6. Qualify a decision ID by where it was recorded, as `cyber-sdd#289 Q65 O189` (parent R294).
7. Run `node <this skill's folder>/scripts/rules.mjs validate` on each functional spec you wrote and on the design folder after writing an edge; stop on a failure.
