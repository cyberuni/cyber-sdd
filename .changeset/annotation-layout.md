---
"cyber-sdd-2": minor
---

Read and write a spec's annotations in the layout `cyber-agentkit instruction format` gives them (cyber-sdd#352). Before, formatting a spec made `check-spec` fail.

- The annotation under a paragraph, such as the outcome sentence, may stand at the margin.
- A blank line may stand between a use case's heading and its annotation.
- The commands write new specs in this layout. A spec in the old layout is still read, and running `instruction format` on it changes only whitespace.
