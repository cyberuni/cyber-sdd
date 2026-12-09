---
description: How the implement workflow's explore step writes a spec and its implementation; the default is build-along, in two cases only.
tags: [sdd, implement, explore]
---

# Explore method: build-along

Write the spec first. Build while writing it in two cases only:

1. **Something is unknown that building would show,** such as whether a platform allows it, or a design choice that
   reading cannot settle. Build the smallest part that answers it, and write what it showed into the spec. Keep the
   part when it fits the spec; it is not a throwaway spike.
2. **The spec is close to ready:** each goal has its use cases and criteria, and no open question changes what to
   build. Build to the spec, with the tests its criteria name, or an eval for agent instructions.

In either case, when building shows a statement is wrong or missing, revise the spec as the statements rules of the
implement skill say: an unsettled statement you may change; a settled one goes to the Council.

When neither case holds, write the spec alone. For a change that touches prose only, never build.

Run the tests with every build. Run the evals once the feature's design spec and the functional spec of what was built
are known: each goal has its use cases and criteria, and no open question changes what the evals check. Until then,
write the eval cases but do not run them.
