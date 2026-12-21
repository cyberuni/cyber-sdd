# Spec Integrity (December 2026)

## Question

How do existing tools model requirement or spec items and keep the links between them valid, and what does that mean for the `spec-integrity` design: a command line through which every write to a spec statement or reference goes, over a graph rebuilt from the Markdown files on each run?

## Scope

**In scope:**
- How Doorstop, StrictDoc, Sphinx-needs, and OpenFastTrace store IDs and links, whether the graph is rebuilt or stored, how a link to a deleted or renamed item is found or repaired, whether writes go through a tool, and what suspect-link or review-status idea they carry
- Refactoring-style reference rewriting (LSP rename) and Markdown link checkers (lychee) for the remove and renumber case
- What each finding means for goals G17 to G23 of `packages/cyber-sdd/.agents/spec/spec-integrity/README.md`

**Out of scope:**
- Editing the spec; the suggestions in the conclusion are for the Council
- Choosing a mechanism or an implementation
- Tools for code-to-requirement tracing beyond how they treat links

## Source angles

- Official documentation and design documents of the four traceability tools
- The LSP rename specification and implementations
- The lychee README

## Method and limits

Searched and fetched on 2026-12-18. Several documentation pages returned 404 or truncated text to the fetch tool, so some claims rest on search summaries of the official pages rather than a full read; those are marked in evidence.md. Nothing was run. No tool was found that offers a remove command that rewrites citers to a named successor.
