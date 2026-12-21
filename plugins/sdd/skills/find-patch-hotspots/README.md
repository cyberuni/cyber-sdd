# find-patch-hotspots

Internal SDD measurement engine used by **`architect-lookback`**.

From a project's git history over a configurable window (default one week), it finds areas that
**repeatedly received patches** — areas touched by at least N distinct commits. It is the evidence
half of the Architect's look-back: this engine measures; the look-back skill assesses deeper cause
and proposes structural improvements.

## What it measures

| Signal | Meaning |
| --- | --- |
| **Hotspot** | An area (folder or file, by `--granularity`) touched by ≥ `--min-commits` distinct commits in the window |
| **Not a hotspot** | One large commit, or fewer than N separate commits in the same area |

## Usage

```bash
node skills/find-patch-hotspots/scripts/find-patch-hotspots.mjs \
  --repo . --window "7 days" --granularity top-folder --format json
```

Opt-in from `architect-lookback` and runnable standalone. Not triggered by users directly
(`user-invocable: false`).

## Related

- **`architect-lookback`** — the Architect process that consumes this measurement, assesses cause,
  and presents before/after SVG proposals for a human keep-or-cut.
- **`check-partition-quality`** — a sibling git-history measurement (parallelizable share of a
  layout); different question, same read-only posture.
