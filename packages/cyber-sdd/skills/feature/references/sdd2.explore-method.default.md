---
description: How the feature workflow's explore step writes a spec and its implementation; the default is build-along.
tags: [sdd2, feature, explore]
---

# Explore method: build-along

Write the spec and the implementation together. The implementation is not a throwaway spike: keep it unless the spec
changes direction.

1. Start from the spec's purpose and goals. Derive one use case per goal, with its extensions, each statement
   assumed.
2. Build the smallest part of the implementation that a use case needs, with its tests. Write the criteria that the
   part's tests check, each bound to its use case.
3. When building shows a statement is wrong or missing, revise the spec as the statements rules of the feature skill
   say: an unsettled statement you may change; a settled one goes to the Council.
4. Repeat until every goal has a use case, every use case has criteria, and every criterion has a test, or an eval
   for agent instructions.
5. For a change that touches prose only, skip the build and write the spec alone.
