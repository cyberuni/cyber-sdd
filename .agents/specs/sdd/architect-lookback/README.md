---
spec-type: behavioral
concept: spec-structure
---

# architect-lookback/ — the Architect's cadenced look-back

The Architect's **look-back** over a repository's recent change history: find areas that repeatedly
received patches in a window, assess whether a deeper architectural cause is at work, propose
structural improvements that prevent the **class** of problems, and present each proposal as a
before-vs-after SVG for a **human** keep-or-cut. Actor: the **Architect**. Run by its delegate the
**Warden** (`sdd-warden`), or loaded in-session via `manage`.

Standing subject: the durable **public trail** (git history) over a configurable window — default
**seven days**. It evolves **proposals for structure**, never the tree by itself.

## Use Cases

**Subject** — the Architect look-back: hotspot evidence → cause assessment → class-level structural
proposals with before/after diagrams → human decide; accepted work re-enters as new specs/CRs.

**Non-goals** — it never runs as the per-spec gate structural check, never audits corpus node-shape
(→ `../formation/`), never decides *what to build* (→ `../campaign/`), never grows process
(→ `../doctrine/`), never edits production code or a frozen suite, and never schedules itself (no
in-plugin cron — harness automation may invoke it weekly).

| Trigger | Inputs | Outcome |
|---|---|---|
| **a look-back pass fires** — on demand or from a weekly harness | git history over the window (default 7 days), optional scope and granularity | a proposal set: each item carries hotspot evidence, a cause assessment, a class-level fix, and a before-vs-after SVG — or an explicit "no structural cause" |
| **the human takes a proposal** | the accepted proposal | hand-off to `start-mission` / a new CR so it becomes a normal SDD change (typically a **new spec**), never a silent edit |
| **the human cuts or defers** | the declined proposal | nothing changes on disk; the cut/defer is stated in the session summary |

## Control Flow

```mermaid
flowchart TD
  S["look-back requested · window configurable, default 7 days"] --> M["measure hotspots · find-patch-hotspots"]
  M --> D0{"any hotspot?"}
  D0 -->|"no"| NONE["report no repeated-patch pattern"]
  D0 -->|"yes"| A["assess each hotspot for a deeper architectural cause"]
  A --> D1{"structural cause?"}
  D1 -->|"no"| SKIP["record no-structural-cause · no proposal"]
  D1 -->|"yes"| P["propose a class-level structural improvement"]
  P --> SVG["emit before-vs-after SVG · big picture, few words"]
  SVG --> H{"human keep-or-cut?"}
  H -->|"take"| CR["hand off to start-mission / new CR · typically a new spec"]
  H -->|"cut / defer"| NOP["change nothing on disk"]
```

## The three Architect surfaces — DISTINCT

| | **Gate bars** | **Formation** | **Look-back** (this folder) |
|---|---|---|---|
| Scope | one change | whole corpus | recent **code** history |
| Cadence | point-in-time | continuous post-mission | on demand / weekly |
| Question | does this change fit? | is the corpus organized right? | do repeated patches share a structural cause? |
| Output | gate verdict | finding set → self-clear or CR | proposals → human decide |

Look-back **declines** to act as the per-spec gate check. Formation owns corpus organization; this
unit owns temporal patch-pattern analysis.

## Architect boundary

- **Owns** — structural fit over time: duplication, boundaries, placement, coupling, missing seams,
  wrong abstraction level that concentrates patches.
- **Does not own** — Oracle scope / kill-or-ship; Builder testability / coverage.
- **Deferral** — a structural problem in another domain spawns a **new spec**, never a marker in an
  unrelated spec being built (`../common-governances/architect/`).

## Measurement station

| Act | Station | Output |
|---|---|---|
| **Find repeated patches** | `find-patch-hotspots` | hotspot list (area, commit count, subjects) over the window |

The station is **not** a dependency of the Architect motive — look-back depends on the public trail;
the engine is how the trail is scored. Defaults: window `7 days`, min-commits `3`, granularity
`top-folder`.

## Scenario map

| Edge | Path (Given) | Scenario |
|---|---|---|
| M | history in window with repeated area touches | `areas that repeatedly received patches are reported as hotspots` |
| M | one large commit only | `a single large commit is not a hotspot` |
| M | empty window | `an empty window reports no hotspots` |
| M | under min-commits | `an area under the min-commits floor is not a hotspot` |
| S | default vs override window | `the look-back window defaults to seven days and is configurable` |
| D1 | deeper structural cause | `a hotspot with a structural cause yields a class-level proposal` |
| D1 | coincidental churn | `a hotspot without a structural cause yields no proposal` |
| SVG | a structural proposal | `each structural proposal includes a before-vs-after SVG` |
| H / take | human accepts | `an accepted proposal is handed to start-mission rather than applied in place` |
| H / cut | human declines | `a cut proposal changes nothing on disk` |
| H / take | accepted cross-domain concern | `an accepted structural concern in another domain spawns a new spec` |
| bound | asked to run as gate check | `a request to act as the per-spec gate structural check is declined` |
| bound | Oracle / Builder concern | `scope and testability concerns are routed out, not decided here` |
| bound | no in-plugin scheduler | `the look-back does not schedule itself inside the plugin` |

## Scheduling (harness-owned)

No scheduler ships in the plugin. Weekly default:

```text
# Example — owned by the harness / ops
0 9 * * 1  →  agent session loads sdd:architect-lookback (window: 7 days)
```

Attended: `manage` → "look back at recent patches".

## References

- Inspiration: Kun Chen's weekly architecture look-back prompt (hotspot → deeper cause → structural
  proposal → human decides), adapted to SDD's Architect actor and CR re-entry path.
- Sibling measurement: `../project-spec/partition-quality/` (layout parallelism, not hotspot look-back).
- Formation: `../formation/` (corpus organization).
