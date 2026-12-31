---
'cyber-sdd': patch
---

`rules.mjs` no longer leaves a code spec's decision graph wrong without saying so.

- An edge is read in whatever form a chart writes it: piped or inline label, dotted, thick, or quoted. Text inside a node is never read as a label.
- `create --edge` writes the edge into the chart that declares or reaches its start node, and refuses when no chart or more than one does (#473). `move-statement` places a moved edge the same way, and says which chart it went into.
- `create --edge` refuses a line that is not one edge between two nodes whose label opens with the statement's ID and gives its condition (#451). An extension such as `E6.1` needs an edge too.
- A graph with no chart, as a table or a state list, takes no edge. A code spec with no `## Decision graph` section takes no `E` statement but an accepted departure.
- `update` takes `--edge`, and when an `E` statement's text changes without it, shows the edge line to read (#452).
- `remove` and `renumber` change every edge and table row that defines the ID, keeping the other IDs of a shared label. `remove` and `move-statement` refuse a line that holds another edge; `move-statement` also refuses a shared label or several edges or rows.
- `move-statement`, `remove`, and `update` list under `failing` each edge the change leaves failing the check, and `toEdit` lists state-list items to edit by hand.
- `check` on a code spec now fails for an edge whose chart neither declares nor reaches its start node, and for an `E` statement that no edge defines. An existing code spec can start failing: move each misplaced edge to its chart, and add a missing edge with `update <spec>#E<n> --edge`.
