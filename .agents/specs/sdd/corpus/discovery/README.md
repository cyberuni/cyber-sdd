---
spec-type: behavioral
concept: spec-structure
---

# discovery — find specs at the SDD spec locations, named and resolvable

The **discovery** procedure: locate the project specs in a repo at the **three fixed SDD spec
locations** — **plus any extra anchors the project declares** in its
[`spec-anchors`](../spec-anchors/README.md) config — confirmed by their **status shape**, each
carrying a **project name** so a consumer can resolve a name → spec. A spec is a git-tracked
`spec.md` that sits at one of the three fixed conventions **or** at a declared extra anchor **and**
carries a frontmatter `status` in the lifecycle enum. The three conventions are always scanned and
need no registry; **extra anchors are an opt-in override** for projects whose specs live
off-convention, read from a persistent config (`.agents/sdd/spec-anchors.toml`). That config is a
declared second source that can drift, so it is opt-in and **curated** through the `spec-anchors`
manage skill rather than derived. The concrete engine is the
[`discover-specs`](../../../../../plugins/sdd/skills/discover-specs/) skill, which parses each spec's
frontmatter only and emits the list as TOON.

## Use Cases

**Subject** — deriving the set of named project specs in a repo, and resolving a name to one of them.
**Non-goals** — it reads no runtime behavior, owns no lifecycle state, never reads spec bodies
(frontmatter only), and never writes. It locates specs; it does not summarize them (that is
`digest`) or audit their node-shape (that is `../../project-spec/check-spec-structure/`).

| Trigger | Inputs | Outcome |
|---|---|---|
| **list the specs** — a tool needs the corpus set | a repo root | every git-tracked spec at a spec location carrying a lifecycle `status`, keyed by folder slug, with its **name + name-source**, status, project-path, and gate approvals, as TOON |
| **resolve a name** — a request names one spec | the discovered list + a name | the spec whose **name** matches; an exact single match resolves deterministically, an ambiguous name returns the **candidate set** for the agent to disambiguate **with the user** (the agentic half), never silently picked |

Every scenario in [`discovery.feature`](./discovery.feature) maps to one of these two entry points.

## How a spec is recognized

Recognition is **location-bounded and shape-confirmed** — both must hold:

- **Location** — the `spec.md` sits at one of the three fixed SDD spec locations, **or** at an extra
  anchor the project declared in its `spec-anchors` config:
  1. `.agents/spec/spec.md` — repo-root single-project
  2. `.agents/specs/<project>/spec.md` — repo-root multi-project
  3. `<project-path>/.agents/spec/spec.md` — a nested project (the `**` is the project-path, any depth)
  4. **extra anchors** — each entry in `.agents/sdd/spec-anchors.toml`, a repo-relative pattern that
     may carry a `<project>` capture token; **opt-in and additive** (absent config ⇒ only 1–3 are
     scanned, so today's behavior is unchanged).
- **Shape** — its frontmatter `status` is in the lifecycle enum. A `spec.md` at *any* recognized
  location (fixed or extra) with no lifecycle `status` is **not** a spec (so the scan never grabs a
  stray file by accident); and a status-bearing `spec.md` at a path that is **neither** a fixed
  convention **nor** a declared extra anchor is not discovered either.
- **Repository** — the location is in **this** checkout. The scan never descends into a directory
  that is itself a checkout: one carrying its own `.git`, whether a **directory** (a clone) or a
  **file** holding a `gitdir:` pointer (a worktree or submodule). Such a directory is another
  repository's tree, and its specs are that repository's corpus, not this one's.

  This is a **boundary**, not a name. A blocklist can only say "this is called X" — it cannot say
  "this is where the tree stops", so it is defeated by the next directory nobody listed. The
  distinction is load-bearing: an agent harness that isolates work in a git worktree checks the repo
  out **inside itself**, and the scan then found the whole corpus once per worktree. The loud symptom
  is a project reporting it is "claimed by N specs"; the quiet one is every corpus-wide guard —
  overlap, structure, concept-index — reporting green over a tree several times larger than the one
  that exists. **A guard passing over a corpus nobody has is worse than one that fails.**

- **Not test data** — the scan never descends into a directory named `evals`. A skill keeps its eval
  fixtures there, and a fixture that mimics a project spec is test data, not part of the corpus.

**Fail-safe on the config.** The extra-anchor config is read defensively: an **unreadable or
malformed** `.agents/sdd/spec-anchors.toml` yields **no** extra anchors — discovery falls back to the
three fixed conventions (with a warning) rather than crash. Because the gateway scans discovery on
every entry, a hand-corrupted config must never break that hot path (ADR-0019).

The lifecycle-`status` convention and the fixed spec-location set are owned by
[`../../design/`](../../design/) (ADR-0017); the extra-anchor override is owned by ADR-0019 and the
[`spec-anchors`](../spec-anchors/README.md) node. Discovery's consumers defer to them rather than
restate them.

## Project name and its source

A consumer resolves a name → spec, so each entry carries a **name** and a **`name-source`** that
flags how trustworthy it is — because a project's name is not always derivable from its location:

- **`declared`** — the frontmatter `name` field (authoritative; set at spec creation, see
  `../../authoring/scaffold-project-spec/`). Required in practice for a **nested** project, whose
  folder may not be the name the user uses (a `package.json` name, an acronym, …).
- **`derived`** — reliably inferred: the repo-root single-project (`.agents/spec`) takes the
  assumable name `repo`; a `.agents/specs/<project>` folder names itself; an extra anchor whose
  pattern carries a `<project>` capture token names the spec from the **captured segment**.
- **`guessed`** — a nested project (or an extra anchor with no `<project>` token) with no declared
  name falls back to its folder **basename** (e.g. `pkg-a` from `packages/pkg-a/.agents/spec`); a
  consumer should **confirm** a guessed name with the user before relying on it.

## The deterministic / agentic split

Most of discovery is **deterministic** and node:test-verified — listing, the status filter, name
derivation, the TOON output (which carries no body content), and the **exact-match / candidate-set**
half of name resolution. Two scenarios are **agentic** (`@rubric`, judged by hand or by ACED when
wired) because they assert **agent** behavior, not script output: *disambiguating an ambiguous name
with the user*, and *an agent never learning a spec body* (the token-cost reason "frontmatter only"
exists — the script reads the whole file but its output, hence the agent's context, excludes bodies).

## Delivery

This unit is implemented by the **`discover-specs`** skill —
`plugins/sdd/skills/discover-specs/` — a non-user-invocable skill carrying a
self-contained `.mjs` script (compiled from `src/`; no runtime deps, Node ≥22.11; an agent fallback when
`node` is absent). The script realizes **list-the-specs** (scan, status filter, name derivation,
frontmatter-only TOON) and the **deterministic half of resolve-a-name** (`--resolve <name>` →
exact-match spec, or the candidate set when ambiguous); the **agentic half** (disambiguating with
the user, never learning a body) is the `@rubric` scenarios, judged by hand or by ACED once it is
the agent-config impl-judge. The node and its engine carry different names (capability vs mechanism)
— this `## Delivery` link is the spec→impl pointer, as `../../gateway/` names the `sdd` skill.

## Source

- new — no prior implementation in the retired SDD baseline. First implemented in the
  `discover-specs` CR, which also narrowed spec recognition from "any `spec.md` with a
  status, anywhere" to the three location-bounded patterns (ADR-0017).
- extended (GitHub #39, ADR-0019) — recognition widened from the three fixed conventions alone to
  those **plus** the opt-in extra anchors declared in `spec-anchors` config; the earlier
  "consults no path registry / pure derivation" invariant is superseded for the extra-anchor case
  (the config *is* a declared registry), curated through the `spec-anchors` manage skill.
