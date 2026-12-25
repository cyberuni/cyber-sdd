---
"cyber-sdd-2": minor
---

**Breaking:** statements now take cyber-agentkit's seven states: approved, decided, accepted, tentative, derived, borrowed, and assumed. The commands refuse `directed` and `induced` with a message that names the new word. There is no compatibility layer.

What a project has to rename in its specs:

- `(directed)` to `(decided)`, on statements, use-case headings, field bullets, outcome lines, and prose paragraphs.
- `(induced)` to `(derived)`, in the same places.
- Links to a heading that named an old word, such as `#uc1-induced--…` to `#uc1-derived--…`.

Keep quoted words in record files as they were said.

This command makes both renames in the spec files and the anchors (GNU sed). Check the diff before you commit, since it also changes the two words in ordinary prose:

```sh
git ls-files -z '*.spec.md' '.agents/spec/*.md' ':!:*changes.md' | xargs -0 sed -i -E 's/\bdirected\b/decided/g; s/\binduced\b/derived/g'
```

Two states are new, and are set by reading each statement's record, not by renaming:

- **accepted:** the record shows only an ok to a proposal. It is settled, and an agent also raises it when it finds a clearly better option.
- **borrowed:** the statement comes from outside the project. Like derived, it names its source in `sdd.from`, and an agent checks that source before it changes the statement.

Set them with `rules.mjs update <path>#<ID> --state accepted`.

A rename changes a statement's text, so recorded verdicts and readiness rows that hashed it read as stale and are judged again.
