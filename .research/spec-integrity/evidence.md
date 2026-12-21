---
metadata:
  ail: "1.0"
---

# Evidence: Spec Integrity

Collected 2026-12-18. Statuses: **read** means the page text was fetched; **summary** means a search summary of the cited page.

## Cluster 1: Doorstop

### **E01**
- **Claim:** Doorstop stores each item as a YAML file in a directory; the items of a directory form a document, and documents form a tree. Items are linked with a CLI command (`doorstop link HLTC001 SRD002`). Plain `doorstop` runs integrity checks over the tree.
- **Status:** read
- **Confidence:** high
- **Source URL:** https://doorstop.readthedocs.io/en/latest/
- **Source type:** primary (docs)

### **E02**
- **Claim:** A Doorstop link records the parent's fingerprint (a content hash, SHA256 since 2.0). If the parent changes, the link is suspect until a person runs `doorstop clear`; `doorstop review` records a content checksum so a later change needs re-review; `doorstop -W` checks for unreviewed items and suspect links.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://doorstop.readthedocs.io/en/v2.1/about/changelog/ ; https://reqproof.com/compare/proof-vs-doorstop
- **Source type:** primary (changelog), secondary (comparison)

### **E03**
- **Claim:** The Doorstop docs do not say how a link to a deleted item is repaired; the page fetched did not cover remove, unlink, or hand editing. Files sit in version control, so hand edits are possible, but the page does not say they are supported.
- **Status:** read (absence)
- **Confidence:** low
- **Source URL:** https://doorstop.readthedocs.io/en/latest/
- **Source type:** primary (docs), gap

## Cluster 2: StrictDoc

### **E04**
- **Claim:** StrictDoc keeps requirements in `.sdoc` text files. A relation is a field (`RELATIONS:` with `TYPE: Parent` and `VALUE:` the target UID). Both items need a UID for the link to show.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://strictdoc.readthedocs.io/en/stable/sphinx/strictdoc_01_user_guide.html ; https://traceability.dev/file-tools/
- **Source type:** primary (docs), secondary

### **E05**
- **Claim:** When building its traceability index on each run, StrictDoc looks up each parent UID; if the UID is missing it raises an exception ("references parent requirement which doesn't exist") and the export exits with code 1. So a dangling link fails the run.
- **Status:** summary of source code coverage page
- **Confidence:** medium
- **Source URL:** https://strictdoc.readthedocs.io/en/stable/_source_files/strictdoc/core/traceability_index_builder.py.html
- **Source type:** primary (source)

### **E06**
- **Claim:** StrictDoc's web UI form blocks renaming a UID while relations exist, and an auto-UID command once dropped the relations of an item with no UID (a regression test now covers it). Tool writes can therefore break links as well as protect them.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://strictdoc.readthedocs.io/en/stable/_source_files/strictdoc/export/html/form_objects/requirement_form_object.py.html ; https://strictdoc.readthedocs.io/en/stable/_source_files/tests/integration/features/commands/manage/auto-uid/01_issue_1630_autouid_must_preserve_relations/test.itest.html
- **Source type:** primary (source, test)

## Cluster 3: Sphinx-needs

### **E07**
- **Claim:** Sphinx-needs reports an outgoing link to a nonexistent need as a Sphinx warning (`needs.link_outgoing`), not an error; a link type may opt out with `allow_dead_links`; `-W` turns warnings into failures. Link-count and target-type rules are checked by schema validation, and `needs_warnings` adds custom checks.
- **Status:** read (first 100,000 of 285,000 characters)
- **Confidence:** high
- **Source URL:** https://sphinx-needs.readthedocs.io/en/latest/configuration.html
- **Source type:** primary (docs)

### **E08**
- **Claim:** Sphinx-needs back links are computed, not authored: the `needs.json` export carries every link type on every need, back links included. Needs live in the author's documents (hand-edited RST), and links are checked at build time.
- **Status:** read
- **Confidence:** medium
- **Source URL:** https://sphinx-needs.readthedocs.io/en/latest/configuration.html
- **Source type:** primary (docs)

## Cluster 4: OpenFastTrace

### **E09**
- **Claim:** OpenFastTrace reads IDs and links from the files each time it traces: items carry `Covers:` and `Needs:`. It classifies each outgoing link as covers, outdated, predated, orphaned (the target does not exist), unwanted, or ambiguous (the target has duplicates). Incoming links are covered, covered-unwanted, covered-predated, or covered-outdated.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://github.com/itsallcode/openfasttrace/blob/main/doc/spec/design.md ; https://github.com/itsallcode/openfasttrace/blob/develop/doc/user_guide.md
- **Source type:** primary (design, user guide)

### **E10**
- **Claim:** OpenFastTrace uses an item revision number to make coverage links outdated: raising the revision voids the links to it, so the authors must check each covering item. This is its suspect-link idea.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://github.com/itsallcode/openfasttrace/blob/develop/doc/user_guide.md
- **Source type:** primary (user guide)

### **E11**
- **Claim:** The OFT README describes a tracing report (summary and detail) and says tracing finds obsolete parts; it does not state whether a persistent index exists, and the examples point the tool at files on each run.
- **Status:** read
- **Confidence:** medium
- **Source URL:** https://github.com/itsallcode/openfasttrace
- **Source type:** primary (README)

## Cluster 5: rename and link checkers

### **E12**
- **Claim:** In LSP, `textDocument/rename` returns a `WorkspaceEdit` built from the same occurrence list as `textDocument/references`; the server computes the multi-file edit and the client applies it. `prepareRename` lets a server refuse an unsafe rename.
- **Status:** summary of implementations and issue threads
- **Confidence:** medium
- **Source URL:** https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/#textDocument_rename ; https://github.com/rjreeves/lume/pull/102 ; https://github.com/subnix-work/tinox/issues/491
- **Source type:** primary (spec), secondary (implementations)

### **E13**
- **Claim:** lychee is a link checker that finds broken URLs in Markdown, HTML, and other formats; it has a fragment check (`anchor-only`) that works only when the body is fetched. It reports; it does not rewrite. VS Code and markdown-link-check are similar report-after tools.
- **Status:** summary
- **Confidence:** medium
- **Source URL:** https://github.com/lycheeverse/lychee ; https://oneclicktool.app/desktop/markdown-everywhere/blog/markdown-broken-link-checker
- **Source type:** primary (README), secondary

## Not sourced

- How Doorstop and StrictDoc treat deletion of an item that others link to; neither page read answered it.
- Whether any traceability tool offers a removal that names a successor; none was found in these pages.
