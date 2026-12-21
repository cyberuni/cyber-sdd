# architect-lookback

Internal SDD skill for the Architect's **cadenced look-back** over recent code-change history.

It finds areas that repeatedly received patches in a configurable window (default one week), assesses
whether a deeper architectural cause is at work, proposes **class-level** structural improvements,
and presents each proposal as a **before-vs-after SVG** for a human keep-or-cut. Nothing is applied
automatically; accepted proposals re-enter as normal SDD work (new specs / CRs via `start-mission`).

## Why a third Architect surface

The Architect already ships two surfaces that must not be conflated with this one:

| Surface | Question |
| --- | --- |
| **Gate bars** (`architect-spec` / `architect-impl`) | Does **this change** fit structurally? |
| **Formation** (`formation-loop`) | Is the **corpus** organized right? |
| **Look-back** (this skill) | Do **repeated patches** over a window share a structural cause? |

Formation reads corpus structure; look-back reads **git history of the implementation**. Gate bars
are point-in-time per change. Look-back is the temporal pattern check — inspired by a weekly
automation pattern (hotspot → deeper cause → structural proposal → human decides).

## How to run

**On demand** (attended), via manage:

- "look back at recent patches"
- "weekly architecture look-back"
- "Architect look-back over the last two weeks"

`manage` loads this skill in-session under **Audit & align**.

**Weekly from a harness** (no scheduler ships in this plugin):

```text
# Example cron — owned by the harness / ops, not by cyber-sdd
0 9 * * 1   start an agent session that loads sdd:architect-lookback
            (default window: 7 days; override with a longer --window when needed)
```

## What it requires

| Step | Meaning |
| --- | --- |
| **Measure hotspots** | Run `find-patch-hotspots` over the window |
| **Assess cause** | Structural cause vs coincidental churn — Architect bounds only (not Oracle scope, not Builder coverage) |
| **Propose class-level fixes** | Prevent the whole class, not the latest instance |
| **Before/after SVG** | Big picture, few words |
| **Human decides** | Take → `start-mission` / new CR; cut → nothing changes |

## Related

- **`find-patch-hotspots`** — the measurement engine this skill runs first.
- **`formation-loop`** — corpus organization; different question and input.
- **`architect-spec-governance` / `architect-impl-governance`** — per-change gate bars.
- **Architect reference** — `.agents/specs/sdd/common-governances/architect/`.

Internal (`user-invocable: false`). Reach it through `manage` or by name from the Warden / a harness.
