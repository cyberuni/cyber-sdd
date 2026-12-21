---
name: find-patch-hotspots
description: "By name only"
user-invocable: false
metadata:
  internal: true
---

# Find Patch Hotspots

Measurement engine for **`sdd:architect-lookback`**: from a project's **own git history** over a
configurable window, find areas that **repeatedly received patches**. Read-only and advisory — it
moves no file, writes nothing, and renders **no architectural verdict**. Cause assessment and
before/after proposals belong to the look-back skill.

## Run it

```bash
node "<skill>/scripts/find-patch-hotspots.mjs" \
  --repo <path> [--scope <dir>] [--window <git-since>] \
  [--min-commits N] [--granularity top-folder|second-folder|file] \
  [--limit N] [--format text|json]
```

- `--window` / `--since` — git `--since` value (default **`7 days`**).
- `--min-commits` — an area becomes a hotspot only when this many **distinct commits** touch it
  (default **3**). One large commit is never enough.
- `--granularity` — area cut: `top-folder` (default) · `second-folder` · `file`.
- `--scope` — restrict to a subtree; files outside it are ignored.

## Reading the output

**The headline is the hotspot list** — areas sorted by distinct commit count. Each hotspot names the
area, the commit count, the file count, and a short subject preview for the Architect to assess.

**Empty window ≠ failure.** Zero commits in the window is reported as empty; an area under the
min-commits floor is simply absent from the list.

## Boundaries

Measurement only — no file is moved, no proposal drafted, no CR opened. It reads `git log` and
nothing else.

## Done when

- **C1.** Each area that reached `--min-commits` distinct commits in the window appears in the hotspot list, sorted by commit count.
- **C2.** An empty window or an under-floor area produces no hotspot and no architectural claim.
- **C3.** No file was moved or written, and the report states it is a measurement, not a verdict.
