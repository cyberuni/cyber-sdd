---
description: How the sdd entry point writes a spec and when it builds; the default is a throwaway spike for an unknown, and building through the workflows once the spec is ready.
tags: [sdd, explore]
---

# Explore method: spike, then build-along

Write the spec first. Build while writing it in two cases only:

1. **Something is unknown that building would show,** such as whether a platform allows it, a design choice that
   reading cannot settle, or a conflict in the spec that only trying both sides resolves. Build a spike: throwaway code,
   outside any workflow, that tests the one thing out. Run no workflow for it and keep none of its code as the
   implementation. Write what it showed into the spec through `spec-controller`, then delete the spike. The spec is still ready
   before any workflow runs (`sdd.spec.md` E145).
2. **The spec is close to ready:** each goal has its use cases and criteria, and no open question changes what to
   build. Once `spec-controller` returns the spec ready, run the workflows as `SKILL.md` steps 6 and 7 say: they build to the spec, with the
   tests its criteria name, or an eval for agent instructions.

In either case, when building shows a statement is wrong or missing, revise the spec through `spec-controller`: an unsettled
statement you may change; a settled one goes to the Council.

When neither case holds, write the spec alone. For a change that touches prose only, never build.

Run the tests with every build. Run the evals once the feature's project spec and the implementation spec of what was built
are known: each goal has its use cases and criteria, and no open question changes what the evals check. Until then,
write the eval cases but do not run them.
