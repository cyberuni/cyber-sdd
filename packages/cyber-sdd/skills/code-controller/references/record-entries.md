# Record entries

Read when a Write adds, revises, or removes a statement of a functional spec or of the realization (parent R292, R293, R294; `code-controller.spec.md` E136 to E140).

1. Write the statement as `- <ID> (<state>) <text>`, with its `ail` annotation on the line under it: `<!-- ail id: <ID>; sdd.from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`.
2. Add its record entry in the same change: `<name>.changes.md` beside a functional spec `<name>.spec.md`, or `changes.md` beside `realization.md`, under the heading that is its ID. The entry opens with its source and the quote or evidence. A use case's first stateful field bullet opens its `## UC<n>` entry; a later bullet adds a paragraph to it.
3. Revising a statement adds a paragraph to its entry naming the source of the change, the evidence, and what changed.
4. Removing a statement removes it and its entry. No statement is kept as retired (cyber-sdd#289 Q125 O315). Drop its ID from each `sdd.from` and `sdd.serves` that cites it, and add a paragraph to the entry of each statement that cited it. Removing a use case's last stateful field bullet removes its `## UC<n>` entry; removing another bullet adds a paragraph naming the field.
5. An edit the Council made by hand is recorded the same way: an entry for each statement it added, a paragraph citing the edit for each it changed, and the entry of each it removed gone.
6. Qualify a decision ID by where it was recorded, as `cyber-sdd#289 Q65 O189` (parent R294).
7. Run `node <this skill's folder>/scripts/rules.mjs validate` on each functional spec you wrote and on the design folder after writing an edge; stop on a failure.
