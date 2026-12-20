---
implements:
  - ../../.agents/spec/README.md
  - ../../skills/sdd/sdd.spec.md
tests:
  - lookup.test.ts
imports:
  lookup: ./lookup.ts
  project-spec: ../../.agents/spec/README.md
metadata:
  ail: "1.0"
---

# Lookup: the workflows that read or own a set

The functional spec of the rule `sdd` runs as `scripts/rules.mjs workflows` (parent R221, R222, R184, R194;
`sdd.spec.md` E135). The entry point finds the workflows to run by a lookup over the workflows' declarations, not by a
judgment (parent R221). A workflow declares the sets it reads and owns in its `SKILL.md` front matter, as
`metadata.reads` and `metadata.owns`, each one string of set names separated by spaces, the form `metadata.references`
takes. Listing the workflows that declare a set needs no judgment, so it is its own piece, with its code in
`src/workflows/lookup.ts` and its criteria in its vitest tests. It reads files and edits nothing. Which sets an intent
touches stays with the entry point and the controllers it asks (parent R227).

- A1 (induced) `sdd`, the entry point, which runs the workflows the lookup lists for the sets an
  intent or a direct edit touches.
  <!-- ail id: A1; sdd.from: lookup -->

## Use cases

### UC1 — List the workflows that read or own each set (A1)

- **Trigger:** the entry point has the sets an intent or a direct edit touches.
- **Entry node:** `W` in the lookup flowchart.
- **Entry points:** `rules.mjs workflows <set>... [--skills <dir>]` (primary), run anywhere.
- **Inputs:** one or more set names, such as `spec-controller` or `code-controller`, and the plugin's skills folder, by default the folder two
  levels above the script.
- **Success:** for each set, the workflows that own it and then those that read it, and the workflows to run, each
  once, as JSON.
- **Extensions:**
  - UC1.1 (assumed) No workflow declares the set: its list is empty (E7).
    <!-- ail id: UC1.1 -->
  - UC1.2 (assumed) No set is given, or a declaration is not a string: a usage error (E3, E8).
    <!-- ail id: UC1.2 -->

## Decision graph

```mermaid
flowchart TD
  F([A skill's SKILL.md])
  F -->|E1: metadata.reads or metadata.owns in its front matter| d[A workflow's declaration, named by its folder]
  d -->|E2: the value| s[The set names it lists, split on spaces]
  d -->|E3: a value that is not a string| bad[A usage error naming the skill and the key]
  F -->|E4: neither key, or no front matter| none[Not a workflow]
  K([The skills folder])
  K -->|E5: each folder holding a SKILL.md| all[Its declaration, in folder name order]
  W([The sets asked])
  W -->|E6: each set| ls[The workflows that own it, then those that read it, each once]
  W -->|E7: a set no workflow declares| em[An empty list]
  W -->|E8: none given| use[A usage error]
  ls -->|E9: the result| js[sets and run, as JSON; no file written]
```

- E1 (assumed) a workflow declares the sets it reads and owns in its `SKILL.md` front matter as
  `metadata.reads` and `metadata.owns`; the workflow is named by its skill folder.
  <!-- ail id: E1; sdd.from: project-spec#{R221, R222} -->
- E2 (assumed) each value is one string of set names separated by spaces, such as
  `"code agent"`.
  <!-- ail id: E2 -->
- E3 (assumed) a value that is not a string is an error naming the skill and the key, so a malformed declaration is
  never read as no declaration.
  <!-- ail id: E3 -->
- E4 (assumed) a `SKILL.md` with no front matter, or whose `metadata` has neither key, declares no workflow, as a
  controller or the entry point does not.
  <!-- ail id: E4 -->
- E5 (assumed) every folder of the skills folder that holds a `SKILL.md` is read, in folder name order, so the result is
  the same on every run.
  <!-- ail id: E5 -->
- E6 (assumed) for each set asked, the result lists the workflows that own it, then those that
  only read it, each once with its role; `run` lists every workflow named, once, in that order.
  <!-- ail id: E6; sdd.from: project-spec#{R221, R225} -->
- E7 (assumed) a set that no workflow declares gets an empty list; what the entry point does with it
  is its own decision.
  <!-- ail id: E7; sdd.from: project-spec#{R225, R257} -->
- E8 (assumed) a call with no set is a usage error, exit 2.
  <!-- ail id: E8 -->
- E9 (assumed) the result is printed as JSON, and no file is written.
  <!-- ail id: E9 -->
