# Evidence: List Identifiers

Collected 2026-12-19. Every item was **read** in the file named. Source type is primary (a file of the repositories). Paths are relative to `/home/unional/code/cyberuni/cyber-sdd` unless they start with a repository name; `sdd/` means `packages/cyber-sdd/`.

## Cluster 1: what this repository defines today

### E01
- **Claim:** The code has one label grammar and one "leading ID" recognizer. The grammar is one to three capital letters, digits, optional dotted digits, and an optional second such label after a hyphen: `[A-Z]{1,3}\d+(\.\d+)*(-[A-Z]{1,3}\d+(\.\d+)*)?`. The recognizer takes an optional `**` and backtick around the label, then needs a space or one of `: . , ; ) |` or the end of the line after it.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/src/spec/markdown.ts:7` (grammar), `:123-128` (recognizer)

### E02
- **Claim:** The code defines an ID where a list item, a table row (first cell only), or a heading starts with the label, plus a decision-graph edge label written as `|E<n>…|` (the letter `E` is hard-coded). Lines in front matter and code fences are skipped, but a mermaid fence is read for edge labels.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/src/spec/markdown.ts:190-207`

### E03
- **Claim:** The implementation spec states the same rule in prose: an ID defines an item only where a list item, a table row, a heading, or an edge label starts with it; one cited in prose or in another spec's text does not (E7). An ID inside the annotation as `id`, `sdd.from`, or `sdd.serves` defines nothing (E9). A prefix must be capital letters or an ID of them, and nothing else is checked about the letters (E8).
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/src/spec/ids.spec.md:59-67`

### E04
- **Claim:** For a statement, the AIL `id` annotation repeats the label of the line. The annotation's first key must be `id` and must equal the line's ID, or the line is refused. A use-case field bullet has a state and an annotation with no `id` and no label.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/src/spec/statement.spec.md:130` (E15), `:149` (E21)

### E05
- **Claim:** The project spec lets `<key>#<ID>` name an item of a non-spec file, with `evidence#E07` in `evidence.md` as its example, and `research#D8` in `sdd.decided-by`. It never says what "an item" of such a file is. No code reads items of a non-spec file: a search of `sdd/src` for `dossier`, `E07`, `evidence#`, and `research#` finds nothing that resolves one.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/.agents/spec/spec-integrity/README.md:298` (UC24.10), `:302` (UC24.12), `:784` (R435), `:788` (R445), `:812` (R501)

### E06
- **Claim:** The phrase "list identifier" is defined in one place only, the user's global agent instructions, and there it means a label for an option, question, finding, or proposal put to the user: a letter for the kind and a number (`O1`, `Q1`, `F1`, `P1`), kept through revisions, never renumbered, never reused, the next number for a new item, qualified by thread (`cyber-sdd#289 Q454 O871`). No file of this repository, the four older repositories, or the dossiers defines it.
- **Status:** read
- **Confidence:** high
- **Source:** `/home/unional/.claude/CLAUDE.md:17`; a search of `*.md` and `*.ts` in this repository for "list identifier" finds nothing

## Cluster 2: where labels sit in files that are not specs

### E07
- **Claim:** In dossier `evidence.md` files, an item is a heading with the label as the first token. Three shapes exist: the label alone with the claim in the body (`### E01`), the label and a title after a dash (`## E1 — title`), and the label, a period, and a title (`## D2. What would falsify the E17 inference`). Levels `##` and `###` both occur. No file holds the same heading label twice.
- **Status:** read
- **Confidence:** high
- **Source:** `.research/spec-integrity/evidence.md:7`; `.research/open-ontologies/evidence.md:3`; `.research/gherkin-ui-testing/evidence.md:3`; `.research/next-spec-architecture/evidence.md:6`; `.research/work-decomposition-cr-parallelism/evidence.md:5`; `.research/documentation-craft/evidence.md:55`. Over `.research/*/evidence.md`: 114 `### E…` headings, 59 `## E…`, 14 `## C…`, 1 `## D…`; duplicates per file: 0.

### E08
- **Claim:** Other dossier files hold the label in the first cell of a table row (`| D1 | claim | source | strength |`, `| E1 | … |`, `| C1 | One intent | … |`). A decision table can hold a label in a later cell (`| Q1 Trigger IDs | O1: an optional id … | O2: … |`); the second-cell label is an option name, not a row label.
- **Status:** read
- **Confidence:** high
- **Source:** `.research/impl-judge-independence/evidence.md:36`; `.research/pstack/evidence.md:7`; `.research/project-spec-criteria/conclusion.md:169`; `cyber-uni/cyber-agentkit/packages/cyber-agentkit/.agents/spec/design/decisions/0007-eval-scopes.md:24`

### E09
- **Claim:** An ADR holds its decisions as bold list items: `- **D1** (was R204; the Council 2026-12-03, RUP). …`, labels `D1` to `D15`. The text after the label opens with a parenthesis that names the old label.
- **Status:** read
- **Confidence:** high
- **Source:** `docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md:29`

### E10
- **Claim:** A label at the start of a list item can cite another file's item instead of defining one. `conclusion.md` of change-review-set has `- **E25**, unchanged and still unfixed: …` and `- **E36** — the round-3 fix …`; both are items of its `evidence.md`. The recognizer of E01 takes them as definitions. Over `sdd/`, `.research/`, and `docs/`, seven list items start with a label followed by `,` or `;`; the ones read are enumerations or cites.
- **Status:** read
- **Confidence:** high
- **Source:** `.research/change-review-set/conclusion.md:83`, `:281`; `.research/documentation-craft/conclusion.md:122`; `sdd/.agents/spec/implement/README.md:111`; `sdd/skills/spec-controller/references/decision-graph.md:23`

### E11
- **Claim:** A bold paragraph lead can be label-shaped and name no item: `**A1 looked like the disruptive half.**` (A1 is an actor of a spec) and `**AST09 — No Governance**` (an external catalog's name; it fits the grammar). A bold ordered-list lead such as `1. **C22's discriminator.**` is an inline mention; the recognizer rejects it because `'` is not a separator.
- **Status:** read
- **Confidence:** high
- **Source:** `.research/next-spec-architecture/conclusion.md:107`; `.research/skill-ecosystem-landscape/conclusion.md:72`; `.research/strain-kind-discriminator/evidence.md:80`

### E12
- **Claim:** The record files beside a spec use the spec's labels as keys, not as new items. `changes.md` has one heading per statement (`## R5`, `## UC24.10`, `## E1`); `*.verdicts.md` has a table whose first cell is a criterion label or a file path. Both cite; neither defines.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/.agents/spec/spec-integrity/changes.md:2201`; `sdd/src/spec/ids.changes.md:9`; `sdd/src/spec/ids.verdicts.md:5`

## Cluster 3: letters and number forms

### E13
- **Claim:** The letter does not fix the kind. `E` is evidence in a dossier and an edge label in an implementation spec, where the code hard-codes it (`E\d+`). `D` is a decision in an ADR, a claim in `impl-judge-independence/evidence.md`, and a "what would falsify" section in `documentation-craft/evidence.md`. `C` is a claim in two dossiers, a criterion in `project-spec-criteria`, and AIL's criterion marker. `A` is an actor. Conversation labels use `Q O F P J D`. Spec statements use `UC G K A N R E W`. Where a letter is fixed it is by the file's kind (`E` in an implementation spec, R365), never by the grammar.
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/src/spec/markdown.ts:180`, `:204`; `sdd/.agents/spec/spec-integrity/README.md:613` (R365), `:812` (R501); E07 to E09 files

### E14
- **Claim:** Number forms vary by file. A padded two-digit number (`E01`) is used in six dossiers; an unpadded one (`E1`, `E0`) in three. A dotted sub-number (`UC24.10`, `A1.1`) occurs in specs. The ID regex allows any depth of dots. A hyphen joins two labels in the older repositories' verdict rows (`edges R1-E1, E2`), and the ID regex's optional tail allows it.
- **Status:** read
- **Confidence:** high
- **Source:** `.research/spec-integrity/evidence.md:7` and four more dossiers (padded); `.research/gherkin-ui-testing/evidence.md:3`, `.research/validate-over-freeze/evidence.md`, `.research/next-spec-architecture/evidence.md:6` (unpadded); `repobuddy/buddy-agent-harness/packages/buddy-agent-harness/.agents/spec/copy-sync/README.md:55`; `cyber-uni/cyber-agentkit/packages/cyber-agentkit/.agents/spec/instruction-compare/verdicts.md:5`

## Cluster 4: scope, uniqueness, qualification

### E15
- **Claim:** A statement ID is unique in its own spec file, design or functional, not across the project: two files may hold the same ID. A duplicate in one file is reported with both lines (R399). A registry holds every ID in use and every retired ID per spec file (R444), and the next ID is one past the highest ever used (R303, ids.spec E1, E3, E5).
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/.agents/spec/spec-integrity/README.md:761` (R399), `:780` (R385), `:922` (R444), `:591` (R303); `sdd/src/spec/ids.spec.md:34-58`

### E16
- **Claim:** "Never reuse a retired ID" is older than this repository. The buddy-agent-harness graphs state it for edge IDs, cyber-agentkit's ADR 0007 gives eval cases stable IDs, and ADR 0040 keeps the old label in the text (`was R204`). The user's global rule says the same of conversation labels (E06).
- **Status:** read
- **Confidence:** high
- **Source:** `repobuddy/buddy-agent-harness/packages/buddy-agent-harness/.agents/spec/harness-init/graph.md:39-40` (and four more graph.md files); `cyber-uni/cyber-agentkit/packages/cyber-agentkit/.agents/spec/design/decisions/0007-eval-scopes.md:1`; `docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md:29`

### E17
- **Claim:** A decision label is qualified by its thread, not its file: `cyber-sdd#289 F54`, `cyber-sdd#289 {Q97, O245}`, `Council 2026-12-09 {Q227, O353}`. Letters `Q O J P F D`; one label written without braces; the label names a decision or finding and never a statement; the check tests the shape only. The number is the thread's running count (`Q454`, `O871`), not a per-file count. A statement ID is qualified by its file through a key (`spec#R282`, `ctl#E60`, UC24.12) or a path (`../spec.md#R195`).
- **Status:** read
- **Confidence:** high
- **Source:** `sdd/.agents/spec/spec-integrity/README.md:812` (R501), `:302` (UC24.12), `:298` (UC24.10)

### E18
- **Claim:** The older repositories cite across files by folder (`bridge-resolution` R3, "an ID such as R3 is cited with its folder"), by path with the commit (`instruction-compare/README.md#R3@18032f4ba` in a verdict row), and in prose. `<key>#<ID>` is new to this repository. Their ID forms are this repository's: `- R3` list items (691 lines in cyber-agentkit), `- **R3**` bold items (256 in buddy-agent-harness), `| A1.1 |` and `| E23 |` table rows, `### UC3` headings, and `- **K13. Role.**` for a key term. No file in them says a label form was dropped.
- **Status:** read
- **Confidence:** medium (counts are of lines that start with a label; commit history was not searched)
- **Source:** `repobuddy/buddy-agent-harness/packages/buddy-agent-harness/.agents/spec/README.md:7`; `cyber-uni/cyber-agentkit/packages/cyber-agentkit/.agents/spec/instruction-enhance/history/verdicts.md:5`; `…/skill-design/roles/README.md:33`; `…/buddy-agent-harness/.agents/spec/entry-point/README.md:128`

## Cluster 5: AIL

### E19
- **Claim:** AIL declares identity by an annotation, not by text. A section declares its id in a tagged comment on the first non-blank line after its heading; a paragraph or list item (an entry) in a comment on the line after it, indented for a list item. Heading text "is how a section is rendered, not its identity". An annotation after the element is "the only placement"; a comment before a list item splits the list, and one on the heading line changes the anchor on GitHub.
- **Status:** read
- **Confidence:** high
- **Source:** `cyber-uni/cyber-agentkit/docs/agent-instruction-language.md:34`, `:123-125`, `:158-166`, `:293-300` (D1)

### E20
- **Claim:** AIL's entry id: unique among entries that share an address prefix, may contain dots with no empty part, starts with a letter, takes no namespace; `UC7.1` is valid, `7.1`, `UC.`, `a..b` are not. An entry id equal to a nested section's id is a duplicate. An address is a section id, an id path (`#impl-notes/UC7.1`), or any trailing part of it. An address that matches no item, or more than one, resolves to nothing, and a check reports it. A section id is unique among its parent's sections (D9).
- **Status:** read
- **Confidence:** high
- **Source:** `cyber-uni/cyber-agentkit/docs/agent-instruction-language.md:136`, `:156`, `:168`, `:197`

### E21
- **Claim:** AIL has no placement for a table row, a bare label in text, or a decision-graph edge label. Its criterion marker `- **C1.**` is a text label, unique per file, and "SDD's, not the language's"; moving it out is cyber-agentkit#731. AIL states "explicit opt-in": only a file that declares a language version is in the dialect, and "no heuristic counts a file as opted in". A file with front matter opts in under `metadata.ail`; one without, with `<!-- ail 1.0 -->`.
- **Status:** read
- **Confidence:** high
- **Source:** `cyber-uni/cyber-agentkit/docs/agent-instruction-language.md:37`, `:48`, `:119`, `:203-210`

### E22
- **Claim:** The SDD label grammar is a subset of AIL's entry id grammar (letter first, dotted non-empty parts, digits). Two things differ: the SDD hyphen tail (`R1-E1`) is a pair of labels, not one id; and AIL scopes an entry id to the nearest enclosing section that has an id, while SDD scopes a statement ID to the file (E15). The two agree when a file's headings carry no AIL ids, since every entry then falls to the file root.
- **Status:** read (inference from E01, E15, E20)
- **Confidence:** medium
- **Source:** `sdd/src/spec/markdown.ts:7`; `cyber-uni/cyber-agentkit/docs/agent-instruction-language.md:168`

## Cluster 6: one kind of ID (the Council's addition)

### E23
- **Claim:** The Council added that Questions (Q), Options (O), Goals (G), Requirements (R), and Facts (F) are also a kind of ID. In the files this agrees: the same grammar (E01), the same positions, and the same never-reuse rule (E16) serve spec statements (`G21`, `R445`), dossier items (`E07`), and conversation labels (`Q454`, `O871`). The letters `G` and `R` appear as spec statements, `Q O F J P D` as conversation labels, and `D`, `F`, `E`, `C` also in files (E13). The differences are placement, scope, and qualification: a statement ID sits at the start of a spec line and repeats in an annotation (E04), a dossier item sits at the start of a heading, row, or bold list item (E07 to E09), a conversation label sits in an issue comment or in an `sdd.from` or `sdd.decided-by` item; scope is the file for a statement or item (E15), the thread for a conversation label (E17); the qualifier is a key or path for a file item and `<repo>#<thread>` for a conversation label (E17).
- **Status:** read (Council statement relayed 2026-12-19; the comparison is from E01 to E17)
- **Confidence:** high
- **Source:** the Council's addition to cyber-sdd#304 Q5; E01 to E17

### E24
- **Claim:** The Council's addition first called `F` a "Fact"; the Council then corrected it to "finding", which is the user's global meaning (E06) and the meaning in cyber-sdd#304 (`F21`). The discrepancy is closed. The Council also said the letters "are not necessarily fixed": the form must take any prefix, and a closed set of letters (the statement kinds of a spec) is one context's vocabulary on top of the open form. The code already behaves this way: it checks the shape only (E03), except for the hard-coded `E` of an edge label (E02, E13).
- **Status:** read (Council statements relayed 2026-12-19)
- **Confidence:** high
- **Source:** the Council's two additions to cyber-sdd#304 Q5; `sdd/src/spec/ids.spec.md:59-67`; `sdd/src/spec/markdown.ts:204`
