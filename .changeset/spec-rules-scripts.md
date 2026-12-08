---
"cyber-sdd-2": patch
---

The `spec` skill no longer does its deterministic checks by hand: `rules.mjs validate` runs the structural checks V1 to V14 of its Validate section (reporting `manual` for those that take judgment), `lint` and `statement` check the statement line of parent R199, `next-id` gives the next free ID counting retired and removed ones, `facts` summarizes a spec's IDs, states, sections, and links, `repair` says which of two conflicting statements changes, and `deprecate` edits the design spec's front matter. Each is a piece spec with vitest tests under `src/spec/`. Whether a change is conservative stays with the skill, since parent K11 and `spec.spec.md` E59 disagree.
