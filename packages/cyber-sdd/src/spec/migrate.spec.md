---
tests:
  - migrate.test.ts
  - migrate-use-cases.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.statement: ./statement.spec.md
  ail.imports.record: ./record.spec.md
  ail.imports.migrate: ./migrate.ts
  ail.imports.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.migrate-bold: ./migrate-bold.ts
  ail.imports.migrate-use-cases: ./migrate-use-cases.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Migrate: every statement of every spec into the annotated form

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs migrate` (parent R283, R199, R184, R194). It
rewrites each statement line of every spec, from the old form `- <ID> (<state>[, <source>]...) <text>` into the line
`- **<ID>** (<state>) <text>`, its ID in bold, followed by its `ail` annotation, which holds no `id` key, as `statement.spec.md` reads it (parent R279 to R289 and R291 to R294). It
runs once, over the whole spec set, and afterwards the tools read only the new form. It is a hybrid (cyber-sdd#289 Q113 O285): the script maps the clear-cut sources, which map the same way every run, and moves the old parenthesis of each statement, whole, to its record entry (parent R292), so nothing is dropped; an agent maps the sources the script leaves out, from the words of the old parenthesis only, with nothing invented, and what needs the Council is listed for the Council, not guessed (E33). So it is its own piece, with its code in `src/spec/migrate.ts` and its criteria in its vitest tests (parent R194).

- **A1** (directed) The maintainer, who runs the migration once over the spec set and reads its dry run.
  <!-- ail sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **A2** (induced) `spec-controller`, whose tools read only the new form once the migration has run.
  <!-- ail sdd.from: project-spec#R283 -->

## Use cases

### **UC1** (induced) — Preview what the migration cannot map (A1)

<!-- ail sdd.from: migrate; sdd.serves: project-spec#R283 -->

- **Trigger:** the maintainer is about to migrate the spec set.
- **Entry node:** `D` in the migration flowchart.
- **Entry points:** `rules.mjs migrate --dry-run [<root>]` (primary), and `rules.mjs migrate --bold --dry-run [--labels] [<root>]` for the pass to the bold form (E40, E41), with `--use-cases` for the use cases of the code specs (E44, E53).
- **Inputs:** the root that holds the spec files: every `*.spec.md` and every `.agents/spec/` file, `realization.md` files
  included.
- **Success:** each line the migration cannot map, each fixture file it cannot rewrite (E20), and each file it cannot read (E23), with its file, its line where it has one, and the reason, the worklist of sources it left out for an agent (E32), and nothing written.
- **Extensions:**
  - **UC1.1** (assumed) The root is missing, or holds no spec file: nothing is listed and nothing is written (E27).
    <!-- ail sdd.from: project-spec#R283 -->

### **UC2** (induced) — Rewrite every spec in one pass (A1, A2)

<!-- ail sdd.from: migrate; sdd.serves: project-spec#R283 -->

- **Trigger:** the dry run lists no line, no fixture, and no unreadable file.
- **Entry node:** `M` in the migration flowchart.
- **Entry points:** `rules.mjs migrate [<root>]` (primary), and `rules.mjs migrate --bold [--labels] [<root>]` for the pass to the bold form (E40, E42, E43), with `--use-cases` for the use cases of the code specs (E44 to E52).
- **Inputs:** the same root.
- **Success:** every statement line of every file in the new form, each file that holds a statement opted in (E14, parent R284), its record file written (E24), a count of what was written, and `spec-controller`'s tools reading only the new form afterwards.
- **Extensions:**
  - **UC2.1** (assumed) A line the migration cannot map, a fixture, or an unreadable file remains: nothing is written, and they are listed as the dry run lists them (E2).
    <!-- ail sdd.from: project-spec#R283 -->
  - **UC2.2** (assumed) A write fails partway: every file already written is restored to its text before the run, and the failure is reported (E23).
    <!-- ail sdd.from: project-spec#R283 -->
  - **UC2.3** (assumed) The root is missing, or holds no spec file: nothing is listed and nothing is written (E27).
    <!-- ail sdd.from: project-spec#R283 -->

## Decision graph

```mermaid
flowchart TD
  D([The dry run, --dry-run])
  M([The spec files under a root])
  M -->|E1: every statement line of every file| all[Rewritten in one pass]
  M -->|E2: a line that cannot be mapped| hold[Listed, and nothing written while any remains]
  D -->|E3: lists every E2 line, E20 fixture, and E23 unreadable file| dry[The listed lines, and nothing written]
  M -->|E4: a state with sources| st[The state alone in the parenthesis, and the sources in sdd.from]
  M -->|E5: a cited ID or file path| fr[Kept in sdd.from]
  M -->|E6: a quote, a date, the Council, agent choice accepted, an amended-by list, a was: trail| dr[Not in sdd.from, and in the record entry]
  M -->|E7: a Council source with no ID| cn[Council date in sdd.from when it has a date, else in the record entry only]
  M -->|E8: no source| none[An annotation with no sdd.from]
  M -->|E9: serves, a goal's actor, a use case's goal| sv[Moved to sdd.serves]
  M -->|E10: a list item marked retired, with or without an ID| rm[Deleted, with a lead-in or heading it leaves empty]
  M -->|E11: a reason after a colon of an assumed or induced statement| wy[Moved to sdd.why]
  M -->|E24: the whole old parenthesis of a statement| rc[Moved to its record entry]
  M -->|E21: the migration's own criteria| cv[Stand in for the conservative check, and every verdict row on a migrated statement goes stale once]
  M -->|E22: an ID removed with its retired item| ct[Dropped from every sdd.from and sdd.serves citing it, and a paragraph in each citing entry]
  M -->|E28: a qualifier before IDs, or a bare R ID of the parent in a code spec| ql[Kept on each bare ID it covers, and parent R for the parent's]
  M -->|E29: a line with a state and no ID| sl[Opens with its lowest state, its record entry under its section]
  M -->|E30: a state inside a statement's text| fo[Folded into the statement, listed when settled over unsettled]
  M -->|E31: a use case heading, an extension with no state| uh[The lowest weight of its field bullets, the Extensions bullet's state]
  M -->|E32: an item that does not resolve| wl[Left out of the annotation, on the worklist, listed too when settled]
  M -->|E33: the worklist| ag[Mapped by an agent from the old words, sampled by a cold judge]
  M -->|E34: a path| rp[Relative to the package root]
  M -->|E25: a record file or an entry already exists, or a second run| nw[No entry overwritten, and a migrated statement unchanged]
  M -->|E26: the commit that first holds the opt-in, the key or the line, in a file E1 rewrites| mc[The migration commit, found by git]
  D -->|E27: a root that is missing, or holds no spec file| ne[Nothing listed and nothing written, for the dry run and the write]
  M -->|E27: a root that is missing, or holds no spec file| ne
  M -->|E13: a value with a semicolon| sc[Listed, as a line it cannot map]
  M -->|E14: a file with statements| oi[Opted in by metadata.ail in its front matter, or by ail 1.0 before its first heading when it has none]
  M -->|E15: an edge line of a realization| ed[Rewritten as a statement is]
  M -->|E16: a line already in the new form| id[Left as it is]
  M -->|E17: the ID, the state, and the text of a line| keep[Unchanged]
  M -->|E18: any other file| no[Not read or written, E20 and E24 aside]
  M -->|E19: a use-case field bullet| fb[Rewritten with no id key]
  M -->|E20: an eval fixture spec, or a .diff fixture| fx[Migrated, or listed to fix by hand]
  M -->|E23: an unreadable file, or a write that fails partway| fl[Listed with nothing written, or every file restored]
  M -->|E39: the write| wr[Through the write step, checked whole, with the registry, or refused and nothing written]
  M -->|E40: the pass to the bold form| bold[Each ID bold, no id key, nothing else changed]
  D -->|E41: the dry run of the bold pass| counts[The counts, no file written]
  M -->|E42: the labels of a file outside the specs| lab[A bold label at the start of its item]
  M -->|E43: a write of the bold pass| wr[Through the write step, or nothing written]
  M -->|E44: the use-case pass, --use-cases| uc[The use cases of the code specs, in R199 form]
  M -->|E45: a plain use-case heading| uh2[Its bold heading, state, and annotation under it]
  M -->|E46: the state of a use case| ust[The lowest weight of its stateful field bullets, else induced]
  M -->|E47: the serves bullet| sb[Its items in sdd.serves, the bullet removed]
  M -->|E48: a state-first field bullet| sf[The field-bullet form, before the state is read]
  M -->|E49: the source of a use case| sf2[Its sdd.from key]
  M -->|E50: the decisions of a field bullet| db[Copied to the use case]
  M -->|E51: an item the key does not hold| rk[Re-keyed to the file that holds it, or refused]
  M -->|E52: the old forms| ur[Recorded in the entry of the use case]
  D -->|E53: the dry run of the use-case pass| ud[The counts and the refusals, no file written]
  M -->|E54: a list item whose label is close to an ID| nr[Listed, so no ID is dropped unnoticed]
```

- **E1** (directed) the migration rewrites every statement line of every spec file under the root in one pass, the project specs, the
  code specs, and the `realization.md` files; there is no mode that rewrites some of them.
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **E2** (directed) a line the migration cannot map (E13, E19, E25, E29, E30), a file name E5 cannot resolve or that resolves to several files, a source of a settled statement that does not resolve (E32), an induced statement left with an empty `sdd.from` once E6 keeps its sources out of it (`statement.spec.md` E6), a fixture E20 names, and a file E23 cannot read, is listed with its file, its line, and its reason, and while any is listed the
  migration writes no file, so a spec set is never left half in each form.
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185, Q102, O258, Q116, O292} -->
- **E3** (directed) `--dry-run` lists each line, fixture, and unreadable file E2 holds, and writes nothing, whether or not any is listed.
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **E4** (directed) a rewritten line opens with its ID in bold, its parenthesis holds only its state, no `id` key stands in its annotation, and the sources that E5 to E11 keep in `sdd.from` become the items of the `sdd.from` of the annotation under it, in the order written.
  <!-- ail sdd.from: project-spec#{R279, R280}; sdd.decided-by: cyber-sdd#289 {Q65, O189, Q64, O178, J251} -->
- **E5** (directed) a source that cites an ID is kept as that ID: a decision (`Q`, `O`, `P`, `D`, `F`), a statement ID, a `UC`, `G`,
  `K`, or `A` ID, or a file path, a commit hash, or a Markdown link becoming its bare path. A qualified reference, such as `parent R3`, `` `x.spec.md` E59 ``, or `cyber-sdd#289 Q65 O189`, is one item as written, never stripped of its qualifier (parent R294). A commit hash, an issue or pull request reference, a range, a wildcard, a parent or child ID, and decisions joined by "and" (each is its own item) are clear-cut, and a finding `J` is a decision-like item (cyber-sdd#289 Q116 O292, J277). A source in the implementation keeps only its file path as an item: the words after the path (a symbol, a step, a section) stay in the record entry (E24), except a statement ID after a path (`` `x.spec.md` E59 ``), which is a qualified reference and stays one item as written; two paths joined by "and" are two items. A file name with no path, such as `` `update.md` step 4 of the `sdd` skill ``, is its path when the source names a skill and that skill's folder holds exactly one file of that name; one the source qualifies by no skill, or whose skill's folder holds none or more than one (`` `spec-controller` `controller.md` Verdict record ``), is not guessed and is listed for the Council (E2) (cyber-sdd#289 Q103 O261). An `ADR-NNNN` name becomes the path of its record under `docs/adr/`, from the spec's folder, and a Markdown link to an external page that is not an issue or pull request becomes its bare URL (cyber-sdd#289 Q102 O258, F54). A decision that revised or confirmed the
  statement is kept like any other, so `revised by the Council 2026-12-14, Q18 O47` keeps `Q18 O47`. A decision such as `Q18 O47` is one item. A Markdown link to an issue or pull request becomes its reference as written (`cyber-sdd#289`).
  <!-- ail sdd.from: project-spec#R287; sdd.decided-by: cyber-sdd#289 {Q102, O258, Q103, O261, F54, Q71, P24, Q72, O197, Q96, O243, Q99, O252, J272} -->
- **E6** (directed) a quote, a date, the words "the Council" and "agent choice accepted", an `amended by` list, a `was:` trail, and a `replaces X` or `revises X` (history, parent R287) are not in
  `sdd.from`: they are in the record entry (E24), where nothing is lost.
  <!-- ail sdd.from: project-spec#R287; sdd.decided-by: cyber-sdd#289 {Q71, P24, Q89, O222} -->
- **E7** (directed) a source with no ID, no path, and no link that names the Council, or a session of it, with a date, such as `the Council in the session of 2026-11-29` or `session 2026-11-29`, becomes the item `Council <date>`; any other such source, one with no date or a free phrase such as `cold review 2026-11-30`, adds no item, and its words are in the record entry (E24) only. `Council <date>` is an item only when no decision follows before the next Council or agent phrase or the `;`: `the Council 2026-12-14, Q18 O47` is `Q18 O47` alone (cyber-sdd#289 Q102 O258, F58). The words that only join or introduce a source, such as `revised by` and `the agent`, add no item.
  <!-- ail sdd.from: project-spec#R287; sdd.decided-by: cyber-sdd#289 {Q71, P24, Q102, O258, F51, F55} -->
- **E8** (directed) a statement with no source gets no `sdd.from` key; its annotation holds the `sdd.serves` and `sdd.why` that E9, E10, and E11 give it, so every statement carries one.
  <!-- ail sdd.from: project-spec#R280; sdd.decided-by: cyber-sdd#289 {Q64, O178} -->
- **E9** (directed) a `serves <IDs>` source, the bare `A` ID a goal cites, and the bare `G` and `A` IDs a use case's field bullets and extension statements cite (`Trigger (approved, G1)`, `UC1.2` citing `G7`) become the items of `sdd.serves`, not of `sdd.from`; an explicit `from X` is always `sdd.from`. The bold `- **serves:** parent#R6` bullets of code specs are left as they are by this pass (R283); the later pass of project-spec R306 moves them into the `sdd.serves` of their use cases, which are statements (R286). A range such as `R245 to R253` and a wildcard such as `UC*` are each one item as written. A bare `G`, `K`, `UC`, or statement ID that a statement cites with no `from` is an item of `sdd.from`, since only these cases go to `sdd.serves` (parent R286, R287). On an induced line whose only cited IDs are goals, those goals are its `sdd.from`, so it keeps a source (cyber-sdd#289 Q105 O265).
  <!-- ail sdd.from: project-spec#{R286, R306}; sdd.decided-by: cyber-sdd#289 {Q70, O195, Q105, O265}, cyber-sdd#304 {Q37, O91} -->
- **E10** (directed) the migration deletes every list item marked retired, with or without an ID, with what is nested under it, so no statement is kept as retired and `retired` is not a state (`statement.spec.md` E3). It also deletes a lead-in line that ended in a colon and now has no list under it, and a subsection heading it leaves with nothing under it; a section heading that the spec's form requires stays (parent R283). Its reason and its history are in git, and no record entry is written for it.
  <!-- ail sdd.from: project-spec#{R282, R283}; sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E11** (directed) a reason after a colon inside the parenthesis of an assumed or induced statement, a `was:` trail aside, becomes the `sdd.why` of the statement, and stays out of
  `sdd.from`; on any other state the text after a colon is in the record entry only (E24). The reason runs from the colon to the next semicolon outside double quotes, or to the closing parenthesis, and what follows a semicolon is read as sources again (E5 to E9).
  <!-- ail sdd.from: project-spec#R288; sdd.decided-by: cyber-sdd#289 {Q73, O202, Q89, O222} -->
- **E13** (directed) a value that would hold a semicolon is a line the migration cannot map, and is listed (E2), since `ail` 2.29.0 drops such an
  annotation silently (cyber-agentkit#737).
  <!-- ail sdd.from: project-spec#R289; sdd.decided-by: cyber-sdd#289 P25 -->
- **E14** (directed) a file with a statement is opted in as parent R284 says. A file with front matter gets `metadata.ail: "1.0"` in it, written into the `metadata` map when it holds one and with the rest of the front matter kept, and a `<!-- ail 1.0 -->` comment it holds before its first heading is removed (parent R301); a file without front matter gets `<!-- ail 1.0 -->` before its first heading.
  <!-- ail sdd.from: project-spec#{R284, R301}; sdd.decided-by: cyber-sdd#289 {Q68, O188, Q133, O334} -->
- **E15** (directed) an edge line of a `realization.md` is rewritten as any statement is.
  <!-- ail sdd.from: project-spec#R285; sdd.decided-by: cyber-sdd#289 {Q69, O192} -->
- **E16** (assumed) a line already followed by an annotation is left as it is, so a second run changes nothing. The annotation of a paragraph may stand at the margin.
  <!-- ail sdd.from: project-spec#R283 -->
- **E17** (assumed) the ID, the state, and the text of a line are not changed; only the parenthesis and the annotation are.
  <!-- ail sdd.from: project-spec#R199 -->
- **E18** (assumed) a file that is not a spec file, such as code, a test, a `SKILL.md`, or a reference, is neither read nor written, but for the fixtures of E20 and the record files of E24. A stub reply file under an eval `stubs` folder, even one named `<x>.spec.md`, is a reply, not a spec.
  <!-- ail sdd.from: project-spec#R283 -->
- **E19** (directed) a use-case field bullet is rewritten without an `id` key (`statement.spec.md` E21): its parenthesis keeps the state, and its sources and links move as for any statement; one whose parenthesis holds the state followed by `from` and no comma, such as `(induced from G2)`, reads as `(induced, from G2)`, so `G2` is its `sdd.from` (cyber-sdd#289 F52), and one whose state is followed by any other words and no comma is a line the migration cannot map and is listed (E2). A bullet with no parenthesized state, bold or not (`- **Trigger:**`, `- **serves:**`, `- Extensions:`), is not a field bullet (`statement.spec.md` E21) and is left untouched by this pass (R283); the later pass of project-spec R306 moves a `- **serves:**` bullet into the `sdd.serves` of its use case and rewrites a Council-worded `- (directed) **Trigger:**` into the field-bullet form.
  <!-- ail sdd.from: project-spec#{R283, R199, R306}; sdd.decided-by: cyber-sdd#289 {Q67, O185, Q74, O203, F52}, cyber-sdd#304 {Q37, O91} -->
- **E20** (directed) the eval fixture specs under `skills/*/evals/**` migrate like any spec, and a fixture that is not a spec file, such as a `.diff`, is not rewritten: when it holds a statement line in the old form, the dry run lists it, to be fixed by hand, and while it is listed nothing is written (E2).
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **E21** (directed) the migration's own criteria stand in for the conservative check across its commit: each statement's ID, state, and text are unchanged and only provenance moved (E17); the commit is the migration commit of E26; `conservative` is not run over that commit, and every verdict row whose input is a migrated statement (`src/verdicts/hash.spec.md` E8) or a migrated file goes stale once.
  <!-- ail sdd.from: project-spec#{R283, R199}; sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **E22** (directed) removing an ID with its retired item (E10) drops that ID from every `sdd.from` and `sdd.serves` that cites it, bare in its own file or qualified by the file that held it (`parent R186`), and adds a paragraph to the record entry of each citing statement that names the removed ID.
  <!-- ail sdd.from: project-spec#R282; sdd.decided-by: cyber-sdd#289 {Q125, O315} -->
- **E23** (assumed) the run never leaves a spec set half in each form: a file that cannot be read is listed with its reason (E2) and nothing is written; a write that fails partway restores every file already written, and every record file
  already created is removed, to its state before the run, and the failure is reported.
  <!-- ail sdd.from: project-spec#R283 -->
- **E24** (directed) the migration moves the whole old parenthesis of every statement into its record entry, which it creates: the record file is `changes.md` beside a `README.md` or a `realization.md` (one file for both), and `<name>.changes.md` beside `<name>.spec.md`, with one `##` heading per statement ID; the field bullets of a use case are under the heading `## UC<n>` of the use case, whose entry holds one `Record before <date>: …` line per field bullet, each naming its field (Trigger, Inputs, …). An entry opens with
  `Record before <date>: <the old parenthesis, whole>`, the date being the day of the run. A line with no ID that holds a state has its entry under `## Section: <title of the nearest heading above it>` (E29), and the use case a heading carries a state for has its `## UC<n>` entry (E31). The record holds no criteria, and a file with no statement gets none.
  <!-- ail sdd.from: project-spec#{R292, R287, R288}; sdd.decided-by: cyber-sdd#289 {Q89, O222, J249} -->
- **E25** (directed) when a record file already exists, or a statement already has an entry, the run creates an entry only for a statement that is still in the old form and has none, and never overwrites or edits an entry that exists; a statement already in the new form is left as it is (E16), so a second run changes no statement and no record file, and a statement still in the old form with an entry already is listed (E2) for the Council.
  <!-- ail sdd.from: project-spec#{R292, R283}, statement#E13; sdd.decided-by: cyber-sdd#289 {Q89, O222} -->
- **E26** (directed) the commit of the migration is the one `record.spec.md` E3 finds by git, not by reading the old form: the first commit that holds the opt-in (as E14 places it) in a file of the spec set that E1 rewrites; a revision predates the migration, and a spec set with no such commit has not been migrated, as that statement says.
  <!-- ail sdd.from: project-spec#{R283, R301}, record#E3; sdd.decided-by: cyber-sdd#289 {Q93, O238, J250, Q133, O334} -->
- **E27** (assumed) a root that is missing, or that holds no spec file, lists nothing and writes nothing, in the dry run and in the write, so a run over it ends with an empty list and no file changed.
  <!-- ail sdd.from: project-spec#R283 -->
- **E28** (directed) a qualifier before IDs is never stripped: it stays on each bare ID it covers, which are the IDs that follow it up to the next item that is not a bare ID, or the `;`, so `parent R3, R4, Q5 O6, R7` is `parent R3`, `parent R4`, `Q5 O6`, `R7`, and `parent R239 R241` is `parent R239` and `parent R241`; a decision after a qualifier stays one item with it (`cyber-sdd#289 Q65 O189`). A bare ID the old line wrote with no qualifier stays bare, but for a bare `R<n>` in a code spec that the spec does not define itself: it is the parent's, and becomes `parent R<n>` when the parent defines it, or when the run removes it there, so E22 drops it. One the parent does not define is not written `parent R<n>`: it is left out as E32 says.
  <!-- ail sdd.from: project-spec#{R287, R294}; sdd.decided-by: cyber-sdd#289 {Q109, O273, Q116, O292, J277, Q143, O357} -->
- **E29** (directed) a line with no ID that holds a state, a list item or a paragraph with a parenthesis that opens with a state, takes the form `(<state>) <text>` with an annotation after its last line and no `id` key (`statement.spec.md` E23): each such parenthesis leaves the text, the line opens with the lowest of the states (parent K2), the sources of all of them are its `sdd.from`, and the record entry is under `## Section: <title of the nearest heading above the line>`, one `Record before <date>: …` line per migrated line, each naming the line's first words. When a state the line drops is settled and the one it opens with is not, the line is listed for the Council (E2); a line above the first heading has no section, and is listed.
  <!-- ail sdd.from: project-spec#{R199, R292}; sdd.decided-by: cyber-sdd#289 {Q123, O311} -->
- **E30** (directed) a state written inside the text of a statement folds into that statement: its parenthesis leaves the text and goes whole to the statement's record entry, and its sources to the statement's `sdd.from`; when the inline state is settled and the statement's own is not, the line is listed for the Council (E2). A parenthesis in backticks is not read.
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q123, O311} -->
- **E31** (directed) a use case's heading `### UC<n> — <title> (<actor IDs>)` is migrated to `### **UC<n>** (<state>) — <title> (<actor IDs>)` with `<!-- ail -->`, or the annotation its sources call for, under it, after one blank line, and no `id` key, its state being the lowest weight among its stateful field bullets, and a use case with no stateful field bullet is left as it is. An extension, `UC<n>.<m>`, that has no state of its own takes the state of its use case's Extensions bullet.
  <!-- ail sdd.from: project-spec#{R283, K2}; sdd.decided-by: cyber-sdd#289 {Q120, O304, Q121, O307, Q126, O317}, Council 2026-12-24 -->
- **E32** (directed) every item the migration would write to `sdd.from` or `sdd.serves` is checked by the criterion of the validator (parent R295: it resolves to what it names); an item that does not resolve is left out of the annotation, kept in the record entry, and put on the worklist with its file, its line, the statement, and why it does not resolve, and when its statement is settled (parent K7) it is also listed for the Council (E2). An eval fixture is not checked.
  <!-- ail sdd.from: project-spec#R295; sdd.decided-by: cyber-sdd#289 {Q113, O285, Q116, O292} -->
- **E33** (directed) the script maps only the clear-cut sources, and a clear-cut source maps the same way every run; the rest are the worklist, which an agent maps by judgment using only words of the statement's old parenthesis, inventing nothing. The write waits on the Council for a judgment mapping of a settled statement's source, a source that resolves to several items, an induced statement left with no source, and a value that parent R289 refuses. After the agent maps the worklist, one cold judge, a subagent that did not map it, samples the judgment mappings against parent R287 and R295: of each kind of mapping (a path or file name, an ID re-pointed, a free phrase mapped to an ID, a reason moved to `sdd.why`, a source left out) all of them when ten or fewer, else ten and a tenth of the rest, rounded up. A mapping the Council confirmed is left out of the sample, and when none is left there is no round. A finding of the judge holds the commit until it is fixed; when no subagent can be started there is no commit. The agent's mappings enter the run through `--mappings <file>`, one JSON object a line with the statement's file and line, its `from`, `serves`, and `why`, and `confirmed` for one the Council confirmed (an empty confirmed one keeps the old parenthesis in the record only); each item of a mapping goes through the criterion validator like any other (E32), and one that does not resolve, or a `why` that holds a semicolon, is listed even when confirmed. A mapping may also give `state`, a state the Council gave the statement in place of its own (an induced statement with no source becomes assumed): the head takes it, the old parenthesis stays whole in the record, and a paragraph there says the state changed. A confirmed mapping also clears the listing of its statement's file name that resolves to none or several files, and of its line that holds a settled state besides the one it opens with.
  <!-- ail sdd.from: project-spec#{R283, R287}; sdd.decided-by: cyber-sdd#289 {Q113, O285, Q114, O288, Q116, O292} -->
- **E34** (directed) every path an item holds is relative to the package root: a path the old line wrote relative to its file's folder, and a Markdown link, read from its file's folder, are converted, and an ADR at `docs/adr/` at the repo root is written relative to the package root, with its `../`.
  <!-- ail sdd.from: project-spec#R287; sdd.decided-by: cyber-sdd#289 {Q110, O276} -->
- **E35** (induced) a use case heading that comes out induced takes as its `sdd.from` the sources of its induced field bullets, each once, derived the way its state is (E31); when none of those bullets names a source the heading is listed for the Council (E2), and nothing is written.
  <!-- ail sdd.from: project-spec#K5; sdd.decided-by: cyber-sdd#289 {Q120, O304} -->
- **E36** (induced) an extension written `- UC<n>.<m>: <text>`, with no state of its own, is rewritten `- **UC<n>.<m>** (<state>) <text>` with the state of its Extensions bullet (E31), its annotation gives it the `sdd.from` of that bullet when that state is induced, and its record entry says the state and the sources were taken from the bullet.
  <!-- ail sdd.from: project-spec#{K5, R199}; sdd.decided-by: cyber-sdd#289 {Q121, O307} -->
- **E37** (induced) the annotation of a list item that holds a nested item or a table is written as the last line of the item, after them, indented to the item's text, where `ail` reads it (`statement.spec.md` E12); any other statement has it right under its text.
  <!-- ail sdd.from: statement#E12; sdd.decided-by: cyber-sdd#289 F83 -->
- **E38** (induced) a rewritten line has no colon after its state: the old separator `- <ID> (<state>): <text>` becomes `- **<ID>** (<state>) <text>` (`statement.spec.md` E27), and a colon with nothing after it, which opens the list under a field bullet, stays.
  <!-- ail sdd.from: migrate, project-spec#R199 -->
- **E39** (induced) the write goes through the write step (`write.spec.md`, spec-integrity R345), so the files and the project's registry are checked whole and written together: an output that would create an invalid reference, one that a statement's old text already held among them, is listed with its file and line as a line the migration did not write (E2), and a registry that cannot be read refuses it (spec-integrity R397); in either case nothing is written.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R345, R384, R397}, migrate -->
- **E40** (directed) the migration has a pass to the bold form, `rules.mjs migrate --bold [--labels] [--dry-run] [<root>]`, over the same files E1 reads: each statement line `- <ID> (<state>) <text>` becomes `- **<ID>** (<state>) <text>`, a use case heading `### UC<n> (<state>) — <title> (<actors>)` becomes `### **UC<n>** (<state>) — …`, an edge line of a realization the same, and each annotation loses its `id` key; the state, the text, its wrapped lines, and every other key stay as they were, a line already in the bold form is not touched, and a second run changes nothing (parent R283, R199, spec-integrity R546).
  <!-- ail sdd.from: project-spec#{R283, R199}, spec-integrity#R546 -->
- **E41** (directed) the dry run of the bold pass, `migrate --bold --dry-run`, writes no file and gives the counts of what the pass would write: the files, the statement lines, the use case headings, the annotations that lose their `id`, and the labels `--labels` would bold, with the files named; a run with nothing to write gives zeros and the same counts when run again after the write (E1, E40).
  <!-- ail sdd.from: project-spec#R283 -->
- **E42** (directed) with `--labels` the bold pass also writes the bare label, or the label in backticks, that opens a list item or a heading of an opted-in Markdown file outside the spec set and outside `evals/`, as a bold label, followed by what followed it (`- E1: text` becomes `- **E1**: text`); a table row, a group heading `### UC<n>` under `## Criteria`, a label in a paragraph or a fenced block, a record file (`changes.md`, `<name>.changes.md`, `<name>.verdicts.md`), a `SKILL.md`, and a file that does not opt in are not touched (spec-integrity R546, R532).
  <!-- ail sdd.from: spec-integrity#{R546, R532} -->
- **E43** (directed) the bold pass writes through the write step as E1 does, the files and the registry together, restoring every file already written when a write fails, and it leaves the eval fixtures under `skills/*/evals/` as they are; the check the write step runs refuses a set that leaves the project invalid, and then names why and writes nothing (parent R283, spec-integrity R320, R345).
  <!-- ail sdd.from: project-spec#R283, spec-integrity#{R320, R345} -->
- **E44** (assumed) the pass to the use cases of the code specs is `rules.mjs migrate --bold --use-cases [--dry-run] [<root>]`, a part of the pass to the bold form as `--labels` is; without `--use-cases` the bold pass reads no use case, and `--use-cases` with no `--bold` is a usage error. It reads the code specs of the project, the `*.spec.md` files that opt in, and leaves the fixture trees under `evals/` and every project spec as they are (parent R306).
  <!-- ail sdd.from: project-spec#R306; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E45** (induced) the pass writes each plain use-case heading of a code spec, `### UC<n> — <title> (<actor IDs>)`, as `### **UC<n>** (<state>) — <title> (<actor IDs>)` with an annotation under it, after one blank line, then a blank line, whose `sdd.from` is the key E49 gives, whose `sdd.serves` holds the items of its `- **serves:**` bullet (E47), and whose `sdd.decided-by` holds the Council decisions E50 copies; a use case in the bold form is not touched, so a second run changes nothing (parent R306, R199).
  <!-- ail sdd.from: project-spec#R306; sdd.decided-by: cyber-sdd#304 {Q37, O91}, Council 2026-12-24; sdd.serves: project-spec#R199 -->
- **E46** (induced) the state of a use case is the lowest weight among its field bullets that carry a state (Trigger, Entry node, Entry points, Inputs, Success, Extensions), read after E48 has normalized them, and `induced` when none carries one; an extension statement under Extensions does not count, as in V4 (parent R305).
  <!-- ail sdd.from: project-spec#{R305, R199}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E47** (induced) the pass moves each item of a use case's `- **serves:**` bullet, wrapped lines included and items separated by commas, to its `sdd.serves`, each written through the key the spec declares for the file it names, in the form spec-integrity R472 gives (a path item such as `../../.agents/spec/spec-integrity/README.md#R303` becomes `spec-integrity#R303`, the items of one key one braced group), then removes the bullet; a use case with no such bullet gets no `sdd.serves`; an item that is no `<key or path>#<ID>`, `<key>#{<IDs>}`, or `<key>#<ID>..<ID>` is refused (E51) and the pass writes nothing (parent R306, R286, spec-integrity R472).
  <!-- ail sdd.from: project-spec#R306; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E48** (induced) before the state is read (E46), the pass writes each state-first field bullet the Council worded, `- (<state>) **<Field>:** <text>`, in the field-bullet form of R199, `- <Field> (<state>) <text>`, its wrapped lines and its annotation kept, and an `<!-- ail -->` annotation under it when it had none; a field bullet that carries no state, and any other line, is left as it is (parent R306, R199).
  <!-- ail sdd.from: project-spec#R306; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E49** (induced) the `sdd.from` of a migrated use case is the key its actors and its extensions already hold in their `sdd.from`, a bare key the spec declares; with none, the key of the `imports:` entry for the code or skill the spec specifies, the entry that names `./<name>.ts` or `./SKILL.md` in the spec's folder, which the pass adds when the file is there and no entry names it (E51); when no such file sits beside the spec, the key of the spec's sole `imports:` entry; with none, or with more than one, a use case that comes out `induced` and has no such key is refused (E51), as an induced statement keeps a source (parent K5, R305).
  <!-- ail sdd.from: project-spec#{R305, K5}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E50** (induced) the pass copies, and does not move, the Council's `sdd.decided-by` items of each stateful field bullet to the annotation of the use case, each decision once (the items of one source, such as `Council 2026-12-09`, merged into one braced group that names each ID once), so a directed use case cites its decision (spec-integrity R501); the bullet keeps its own (parent R306).
  <!-- ail sdd.from: project-spec#R306, spec-integrity#R501; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E51** (induced) an item of `sdd.serves` whose ID is held by a file other than the one its key or path names, or whose key the spec does not declare, is re-keyed to the file that holds it: the files the spec declares are searched first, then the project specs of the project, the key of a declared file is reused, and for any other file an `imports:` entry is added as spec-integrity R473 says; only an item no file holds, one two files of the same step hold, one that is no item (E47), and a use case that comes out `induced` with no source (E49) are refused, each listed with its file, its line, and why, and the pass writes nothing while any is listed (parent R306, spec-integrity R473).
  <!-- ail sdd.from: project-spec#R306, spec-integrity#R473; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E52** (induced) the `## UC<n>` entry of each migrated use case, in the record file of its spec, holds one `Record before <date>: …` paragraph for its old heading, one for each field bullet the pass wrote in another form, and one for its `- **serves:**` bullet, whole, naming each item it re-keyed and how; a paragraph is added to an entry the use case already has, and the entry is made when it has none (parent R306, R292).
  <!-- ail sdd.from: project-spec#{R306, R292}; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E53** (induced) `migrate --bold --use-cases --dry-run` writes no file and gives the counts of what the pass would write: the files, the use cases, the field bullets written in another form, the `- **serves:**` bullets, the items moved, the items re-keyed, the `imports:` entries added, and the items and use cases refused, each of them with its file, line, and reason, whether or not any is refused; the write itself goes through the write step as E43 says, so the files, their record files, and the registry are checked whole and written together, or nothing is written and every file already written is restored (parent R306, R320).
  <!-- ail sdd.from: project-spec#R306, spec-integrity#R320; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: project-spec#R199 -->
- **E54** (induced) a list item that opens with something close to a statement ID, and that no other rule here reads, is listed with its label and its reason (E2), so that no statement loses its ID or stays in the old form unnoticed: a label that starts as an ID does and is none, before a parenthesis that opens with a state (`- E19a (induced, R1): text`), in bold or not; and bold text that opens with an ID and a period or a colon (`- **K1. Aspect.** text`), unless the ID is a decision or a finding, or the file is opted in and the line holds no state.
  <!-- ail sdd.from: project-spec#R283, migrate -->
