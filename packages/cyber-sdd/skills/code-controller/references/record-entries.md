<!-- ail 1.0 -->

# Record entries

Read when a Write adds, revises, or removes a statement of a code spec or of the realization, and when a Reconcile records the Council's hand edit of a code spec's statements (parent R292, R293, R294; `code-controller.spec.md` E136 to E140).

Change a statement, a reference, or a spec file only through `node <this skill's folder>/scripts/rules.mjs <command>`, never by hand, so the graph checks it (spec-integrity R345, R442). `create` adds a statement (`--prefix` or `--id`, `--state`, `--text`, and its references), `update` changes its text, state, or references, `remove` removes it (`--successor <ID>` or `none`), `renumber` changes its ID, `move-statement` moves it, `entry` changes a spec file's `implements:`, `imports:`, or `sources:` records, `create-spec`, `remove-spec`, and `move` change a spec file or folder, `format <spec file>` writes its reference lists, and `check-spec` checks the graph over the project. Each writes the line, its annotation, its record paragraph (`--record <text>`), and the registry together, or refuses and writes nothing; a command run with too few arguments names what it takes. On a refusal, read its reason, then fix the input, or ask the Council when the fix is its decision; never edit around it. Still by hand: prose that holds no reference, and the realization's edge lines, which `select.mjs --check` checks. The migration converts files once, not through the commands.

1. The command writes the statement as `- **<ID>** (<state>) <text>`, with its `ail` annotation on the line under it: `<!-- ail sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`.
   A use case's field bullet with a state has no ID: write it as `- <Field> (<state>) <text>`, such as
   ``- Success (approved) each merged branch is returned under `archive/`.``, the field plain, not bold, and no colon,
   with its annotation, which has no `id` key (`<!-- ail -->`, or `<!-- ail sdd.from: <sources> -->`), on the line under
   its last line. The parenthesis holds the state alone: the Council's quote goes in the record entry, never inside
   it (parent R287).
2. The same command adds its record entry in the same change: `<name>.changes.md` beside a code spec `<name>.spec.md`, or `changes.md` beside `realization.md`, under the heading that is its ID. The entry opens with its source and the quote or evidence. A use case's first stateful field bullet opens its `## UC<n>` entry; a later bullet adds a paragraph to it.
3. `update --record` adds a paragraph to its entry naming the source of the change, the evidence, and what changed.
4. `remove` removes the statement and its entry. No statement is kept as retired (cyber-sdd#289 Q125 O315). Drop no citing item: with a successor, each `sdd.from` and `sdd.serves` item that cited the removed ID cites the successor; with none, while anything still cites it, mark the statement to be removed instead and repair each citer before a second removal completes it (parent R282; spec-integrity R405, R406, R407, UC21.12; `code-controller.spec.md` E142). Add a paragraph to the entry of each citing statement, naming the removed ID and what replaced it, or the repair. Removing a use case's last stateful field bullet removes its `## UC<n>` entry; removing another bullet adds a paragraph naming the field.
5. An edit the Council made by hand is recorded the same way: an entry for each statement it added, a paragraph citing the edit for each it changed, and the entry of each it removed gone; the statements that cited a removed one are handled as step 4 says, and no citing item is dropped. Change none of the Council's words.
6. Qualify a decision ID by where it was recorded, as `cyber-sdd#289 Q65 O189` (parent R294).
7. Run `node <this skill's folder>/scripts/rules.mjs check-spec` after your writes, and `validate` on each code spec you wrote and on the project spec folder after writing an edge; stop on a failure.
