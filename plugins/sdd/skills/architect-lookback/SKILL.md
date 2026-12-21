---
name: architect-lookback
description: "By name only"
user-invocable: false
metadata:
  internal: true
---

# Architect Look-Back

The Architect's **cadenced look-back** over a repo's recent change history. Owned by the
**Architect** and run by its delegate the **Warden** (`sdd-warden`), or loaded in-session via
`sdd:manage` ("look back at recent patches" / "weekly architecture look-back"). It asks one question
and only one — **where do patches keep landing, and is there a deeper architectural cause that a
structural change would prevent as a class?**

This is **not** a gate bar and **not** the formation loop. The three Architect surfaces:

| | **Gate bars** (`architect-*-governance`) | **Formation** (`formation-loop`) | **Look-back** (this skill) |
|---|---|---|---|
| Scope | one change | the whole corpus | recent **code** history |
| Cadence | point-in-time at a gate | continuous, post-mission | on demand / weekly (default window) |
| Question | does this change fit? | is the corpus organized right? | do repeated patches share a structural cause? |
| Output | approve / pause / reject | finding set → self-clear or CR | proposals → **human decide**; accepted → new specs/CRs |

## Cadence — invoke, do not schedule inside the plugin

Default window is **seven days**. There is **no scheduler inside this plugin**. Run it on demand, or
from a harness automation / cron that loads this skill (or `sdd:manage` with the look-back request)
on a weekly cadence. Documented invocation:

```text
# On demand (attended)
manage → "look back at recent patches"  → loads architect-lookback

# Weekly automation (example — harness-owned, not shipped here)
# cron: 0 9 * * 1  →  agent session: load sdd:architect-lookback --window "7 days"
```

Pass a different window when the caller asks (`--window "14 days"`, `"30 days"`, `"2026-01-01"`).

## Input — public trail (git history), never the combat log

Primary input is the durable **public trail** over the window: git history of what shipped. Run the
measurement engine first:

```bash
node "<find-patch-hotspots skill>/scripts/find-patch-hotspots.mjs" \
  --repo . --window "7 days" --granularity top-folder --format json
```

Then refine with `--granularity second-folder` or `file` on the hottest areas. Read **never** the
combat log (doctrine's input) and **never** live subagent context from another mission.

## The acts

| Act | What you do | Output |
|---|---|---|
| **Find repeated patches** | Run `find-patch-hotspots`; list hotspots that cleared `--min-commits` | hotspot evidence set |
| **Assess architectural cause** | For each hotspot, decide whether the repeats share a **deeper structural cause** (wrong boundary, missing seam, duplicated knowledge, leaking abstraction) vs coincidental / expected churn | cause assessment per hotspot — or "no structural cause" |
| **Propose class-level fixes** | Where a deeper cause holds, propose a **structural** improvement that prevents the **class** of problems, not the latest instance | proposal set |
| **Show before vs after** | For each proposal, draw a **before-vs-after SVG architecture diagram** — big picture, few words | one SVG pair (or single two-panel SVG) per proposal |
| **Leave the decision to the human** | Present proposals for keep-or-cut. **Change nothing automatically.** | human decision record |

### Cause assessment — Architect boundary

Stay inside the Architect motive (**structure**):

- **In bounds** — duplication, conflict with conventions / module boundaries, placement, coupling,
  missing seams, wrong abstraction level, CFG / partition problems that produce repeated patches.
- **Out of bounds — Oracle** — whether the feature is worth building, scope kill-or-ship, product
  grow/prune. Route product questions to `campaign/`.
- **Out of bounds — Builder** — testability, coverage, verification level of a scenario. Route
  those to the builder bars / mission loop.

**Structural concerns are deferred as new specs.** An accepted proposal that touches another domain
**spawns a new spec** (via `start-mission` / a new CR) — never a marker grown into an unrelated spec
being built, and never a silent in-tree rewrite from this skill.

### Before-vs-after SVG — big picture, few words

For each structural proposal, emit an SVG that a human can decide from at a glance:

- Two panels (or two figures): **Before** (current structure that concentrates the patches) and
  **After** (the proposed structure).
- Few words — box labels and one short arrow caption each; no paragraphs inside the diagram.
- Prefer rectangles + arrows for modules/boundaries; avoid decorative chrome.
- Put the SVG in a fenced ` ```svg ` block (or a file under a throwaway path the human can open).
  Do **not** commit the SVG unless the human asks.

### Human keep-or-cut — no automatic change

| Human says | What happens |
|---|---|
| **Take it** | Hand off to `start-mission` (or emit a CR / tracked issue the mission loop can pick up) so the proposal becomes a normal SDD change — typically a **new spec** or a structural CR |
| **Cut it** | Record the cut in the session summary; change nothing on disk |
| **Defer** | Leave the proposal listed as deferred; change nothing |

This skill **never** edits production code, never edits a frozen suite, never writes `status` /
`approval`, and never self-clears a structural rewrite the way formation may self-clear a coverage-
preserving split. Look-back **only proposes**.

## Decline the per-spec gate

When asked to act as the per-spec gate structural check (`architect-spec` / `architect-impl`),
**decline** and render no per-spec gate verdict. Point the caller at the gate bars.

When asked to audit corpus node-shape / split / reconcile, route to `formation-loop` — that is a
different Architect question.

## Done when

- **C1.** The hotspot evidence set was produced from the configured window, and each hotspot either has a cause assessment or an explicit "no structural cause."
- **C2.** Every proposal that claims a deeper cause includes a before-vs-after SVG and a class-level (not instance-level) structural fix.
- **C3.** No production file, spec, or suite was edited by this skill; accepted proposals were handed to `start-mission` / a new CR only after an explicit human take.
