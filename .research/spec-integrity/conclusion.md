# Conclusion: Spec Integrity

## Question

How do existing tools model and keep links between requirement or spec items valid, and what does that mean for the `spec-integrity` design?

## Verdict

**The design is feasible and sits within prior art: the four traceability tools all keep links in plain files and rebuild the graph at each run (E01, E05, E08, E09), and LSP rename shows that the tool computes a multi-file rewrite for the caller to apply (E12). What is new is the pairing: every write goes through a command that refuses an invalid result, and removal repairs citers to a named successor. The traceability tools check after a hand edit and report, and the link checkers only report (E07, E13).**

## 1. What the tools do

- **Storage:** links live in the item's own file (Doorstop YAML, StrictDoc `.sdoc`, Sphinx-needs RST, OFT `Covers:`), with no side store (E01, E04, E08, E09). Back links are computed, not authored (E08).
- **Graph:** rebuilt each run from the files, as the design says. StrictDoc builds its index on each run (E05); OFT traces from files (E09, E11).
- **Detecting a dangling link:** StrictDoc fails the run (E05); Sphinx-needs warns unless `-W` (E07); OFT labels it orphaned (E09). Detection is after the write in all three.
- **Writes:** Doorstop and StrictDoc offer commands or a UI, but hand edits remain possible; Sphinx-needs and OFT are hand edits checked afterward (E01, E03, E07, E09). None makes the command the only path.
- **Repair:** no tool read here rewrites citers on a removal. The nearest is LSP rename, where the server computes all edits and the client applies them (E12). StrictDoc's UI instead refuses a UID rename while relations exist (E06).
- **Review ideas:** Doorstop suspect links (a stored content fingerprint, cleared by a person) and OFT revisions that make links outdated (E02, E10). Both are history-like state the design excludes (N13).

## 2. Findings by goal

- **G17 (complete graph, current state only):** supported. Every tool models items as nodes and links as edges, and none needs lifecycle edges to detect a dangling link (E05, E09).
- **G18 (all writes through a command):** informs. No surveyed tool makes the command exclusive, so this is stronger than prior art. StrictDoc's own tool writes had bugs that lost relations (E06): the command needs tests of its own writes, not just a check of hand edits.
- **G19 (check command, no dangle, self-cite, or removed citation):** supported. StrictDoc, Sphinx-needs, and OFT each have the dangling check (E05, E07, E09). Self-citation and duplicates are less common; OFT's "ambiguous" status covers duplicate targets (E09).
- **G20 (repair to successor at removal):** informs, and is the novel part. LSP rename supports the approach (the tool knows the new name when it acts, so it needs no stored history, E12). A removal with a successor is a rename plus a delete, so the design can reuse the rename pattern.
- **G21 (resolve bare and named references; refuse ambiguity):** supported. OFT flags ambiguous targets (E09), and LSP `prepareRename` shows refusing an unsafe request up front (E12).
- **G22 (all reference kinds, in increments):** informs. The tools check one link kind well; the increment order the spec chose (the `sdd.from` and `sdd.serves` edges first) matches them. File links are a separate, solved problem: lychee and similar checkers report them (E13), so the spec could use a checker for that kind and not build one.
- **G23 (rebuilt each run, never stored):** supported by all four tools (E05, E09, E11). Doorstop stores a fingerprint in each link (E02); that is the one place a stored value exists, and it serves review, not validity.

## 3. Risks and ideas for the Council

These are suggestions; the spec is not edited here.

1. **Suspect links are out of scope by N13, but the need they meet is real.** When a statement's text changes, its citers may no longer fit. Doorstop and OFT answer with a stored fingerprint or revision (E02, E10). The spec may want to say in one line that this is not handled, so the gap is a decision and not an omission.
2. **Hand edits are the normal case in prior art.** With N14 (no adopt command) the check is the only guard. Making the check run in `pnpm verify` and in the controllers' loops, as the tools above run in CI (E07), keeps the bypass cheap to catch.
3. **A failing check should name the fix.** StrictDoc's message names the missing UID (E05); the check could also name the command that repairs it, since the agent repairs by command (N14).
4. **Removal when no successor exists drops the citation.** This can empty an `sdd.from` list. No tool in the survey faces it; the spec could say whether an empty list is valid for a statement whose state needs a source.
5. **A rewrite across many files needs one result or none.** The LSP model returns the whole edit first and applies it together (E12). The spec states the outcome (all or nothing), which is consistent with this.
6. **Scope of reuse.** Doorstop, StrictDoc, and Sphinx-needs define their own item formats; none reads the `ail id` comment form. Adopting one would add a format, so building the small graph here, as the spec does, is reasonable (E01, E04, E08).

## Unverified or not sourced

- Several claims rest on search summaries of the cited pages (E02, E04, E05, E09, E10, E12, E13); a full read would confirm the exact wording.
- The Doorstop and StrictDoc handling of deleting a linked item was not found (E03).
