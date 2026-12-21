---
"cyber-sdd-2": minor
---

Route every spec reference change through a reference graph, so a write that would leave a dangling reference, a self-citation, or a citation of a removed statement is refused ([cyber-sdd#304](https://github.com/cyberuni/cyber-sdd/issues/304)).

- Add `rules.mjs check-spec`, which checks every reference across the project's specs against a committed registry, `.agents/spec/registry.json`. `pnpm verify` runs it, together with `validate` over every design spec.
- Add commands that write statements and specs through the graph: `create`, `read`, `update`, `remove`, `renumber`, `move-statement`, `create-spec`, `remove-spec`, `move`, `entry add|remove|rekey|move`, `format`, and `verify-urls`. `move` carries a folder's non-Markdown files along. `remove-spec` refuses the project's root design spec.
- Cite another spec's statement through a key its front matter declares, as `<key>#<ID>` or `<key>#{R1, R2}`. A bare ID names the citing file's own statement. A decision goes in `sdd.decided-by`, not `sdd.from`. When two entries would derive the same key, the command refuses and names them, and the agent gives each one a key that says what the file is. No command adds a numbered suffix.
- Write a statement as `- **R1** (directed) Every note is kept.`, with the ID in bold. Its `ail` annotation no longer carries `id`, and a use case heading is `### **UC1** (approved) — Title (A1)`. Only a bold label declares an item. `rules.mjs migrate --bold` rewrites a project's specs to this form, and `--dry-run` counts what it would change.
- Write a functional spec's use case as a statement too, in the same heading form, with its upward links in the annotation's `sdd.serves` in place of a `serves` field bullet. `check-spec` refuses a plain use case heading or a leftover `serves` bullet in a functional spec. `rules.mjs update <path>#UC1` adds or removes a use case's links and sources.
- Let a decision item name the Council without a date, as `Council {Q59, O55}`. `sdd.decided-by` holds only decisions: an agent's own finding stays in the record, unless it was reported to the Council and not objected to.
- Add the Oracle's need check to every controller. Before a controller makes a change or asks the Council a question, it names the use case, goal, or Council decision the change serves. A question with no answer to that is not asked, and a cold reader checks each question before it reaches the Council ([cyber-sdd#308](https://github.com/cyberuni/cyber-sdd/issues/308)).

The reader still accepts the old statement form and the earlier reference forms. A later release stops accepting them ([cyber-sdd#308](https://github.com/cyberuni/cyber-sdd/issues/308)).

Migration:

- Run `rules.mjs migrate --bold` from the repository root to rewrite statements and labels to the bold form.
- Run `rules.mjs migrate --bold --use-cases` to turn each functional spec's use cases into statements and move their `serves` bullets into `sdd.serves`. It refuses, and writes nothing, while any use case has no source or any link resolves to no file; settle those first.
- Run `rules.mjs check-spec --no-legacy` and rewrite each reference it reports through a key, with `rules.mjs update --remove-from` and `--add-from`.
