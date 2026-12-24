---
"cyber-sdd-2": minor
---

The one-time migration of old specs is gone: `rules.mjs migrate`, `rules.mjs refs-migrate`, and the `--no-legacy` option of `check-spec` are removed.

A spec still in an old form is now an error, never read as if it were in the present one. These forms fail `check-spec` with a message that names the line and says that version 0.7.0 has the migration: `implements:`, `imports:`, or `sources:` at the top of the front matter, sources in parentheses after the state, an `id` in an annotation, an ID that is not in bold, and a use case written as a plain heading. A reference in an old form, such as `parent R295`, `R1 to R3`, or the bare ID of a statement in another spec, fails as a reference that does not resolve.

If you have such specs, run the migration with `cyber-sdd-2` 0.7.0, then upgrade.
