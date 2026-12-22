<!-- ail 1.0 -->

# Decision graph

Use it when the capability's behavior branches. It is the instrument for C6 to C8, and it is the `## Decision graph`
section of `README.md`, between Use cases and Criteria. The graph is part of the spec, so an edit to it makes the
verdicts derived from it stale.

## Shape

- A node is a decision the capability makes, or an outcome. An edge is a branch. Draw it as a Mermaid `flowchart`.
- Give each edge a stable ID (`E1`, `E2`, ...) and never reuse a retired one. Criteria cite edge IDs.
- It describes decisions the consumer can observe, not the code's control flow. Name no function or module, and no
  encoding of an outcome (an exit number, a literal code, a field name).
- Each use case names the node it starts from in its **Entry node** bullet. Several use cases may share a graph.
- When one run makes several independent decisions, such as which list each task goes in, draw one flowchart per
  decision in that section, so every edge stays a branch. The use case's Entry node names the entry of each.

## Checks it makes possible

- **C6.** Every leaf is an outcome. Every outcome has a criterion. Every extension of a use case is a path in the
  graph. An extension with no path is a hole in the graph: fix it there.
- **C7.** A combination that must not occur is a guard node. If it is only in prose, the constraint is
  unenforceable.
- **C5, at run time.** A leaf whose criterion gave two verdicts on an unchanged state is not a function. Split its
  path until each leaf covers one case, after the placement test.
- **C8.** An undecided question is a node marked `open`. A search for `open` finds every unresolved point.
- **C5.** Derive criteria from the graph's edges, not from the prose, so the list can reveal a missing branch. A
  criterion's two readings are checked against the paths that reach its edge.

## Other instruments

Use these in the same section instead of a graph when they fit the behavior better:

- **Decision table**, when the behavior is a combination of conditions. Completeness is a grid you can count, and a
  forbidden combination is a marked row.
- **State list**, when the capability is stateful. The checks are unreachable states and missing transitions.

A capability with a single decision states it in a line and needs no section.
