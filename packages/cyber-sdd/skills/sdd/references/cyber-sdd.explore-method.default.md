---
description: How the sdd entry point writes a spec and when it builds; the default is building along for an unknown, and building through the workflows once the spec is ready.
tags: [sdd, explore]
---

# Explore method: build along, then build to the spec

Write the spec first. Build while writing it when the Council asks for a build, and otherwise in two cases only:

1. **Something is unknown that building would show,** such as whether a platform allows it, a design choice that
   reading cannot settle, or a conflict in the spec that only trying both sides resolves. Build along, outside any
   workflow, as the `sdd` skill's build-along rules say, and write what it showed into the spec through
   `spec-controller`. Code built only to answer one unknown is a spike: remove its worktree once its finding is written.
2. **The spec is close to ready:** each goal has its use cases and criteria, and no open question changes what to
   build. Once `spec-controller` returns the spec ready, run the workflows as `SKILL.md` steps 6 and 7 say: they build to the spec, with the
   tests its criteria name, or an eval for agent instructions.

In either case, when building shows a statement is wrong or missing, revise the spec through `spec-controller`: an unsettled
statement you may change; a settled one goes to the Council.

When neither case holds, write the spec alone. For a change that touches prose only, never build.

Run the tests with every build. Run the evals once the feature's spec and the code spec of what was built
are known: each goal has its use cases and criteria, and no open question changes what the evals check. Until then,
write the eval cases but do not run them.
