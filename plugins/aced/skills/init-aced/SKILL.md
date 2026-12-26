---
name: init-aced
description: Sets up ACED in a project — git-ignores its run output and, with SDD v1, registers ACED's roles in .agents/universal-plugin.json. Use when asked to set up, initialize, or register ACED.
---

# Init ACED

Set up ACED in the project: git-ignore its run output. With SDD v1 (plugin `sdd`, the one with a
`start-mission` skill), also register ACED in v1's plugin registry, so its conductor resolves the ACED
production-chain roles by reading **only** `.agents/universal-plugin.json`.

## Workflow

### 1. Ensure ACED run output is git-ignored

Run `scripts/ensure-results-ignored.mjs` (this skill's own `scripts/` dir) to ensure `.agents/aced/results/` — the shared ACED run-output directory `run` writes to — is git-ignored at the repo root. Idempotent; a non-zero exit means it could not guarantee the ignore (e.g. not inside a git repo) — surface that to the user rather than continuing silently.

### 2. Check for SDD v1

Steps 3 to 6 work only with SDD v1 and do nothing without it. If v1 is not installed, skip them, leave
`.agents/universal-plugin.json` alone, and go to the report.

### 3. Locate the registry file

Look for `.agents/universal-plugin.json` at the project root. If it exists, read and parse it; otherwise create it with `{}`.

**Fail closed on a corrupt file.** If the file exists but contains malformed JSON, **fail with an error and stop — do not overwrite it**. Silently rewriting a corrupt file could destroy valid entries from other plugins; leave the file untouched and let a human repair it.

### 4. Determine the ACED version

Read ACED's own version from its plugin manifest (it ships inside the plugin, so it knows its version for free). Use it as the `version` stamp.

### 5. Write the aced entry (rewrite-on-init migration)

Find the entry where `"name": "aced"` in the `sdd-plugins` array:

- **Not found** → append the canonical entry (create the array if absent).
- **Found, old shape** (the legacy `scenario-advisor` / `implementer` keys, or the legacy `domains[]` + shared `roles`/`governances`) → **rewrite** it to the `squads[]` shape below.
- **Found, `squads[]` shape, stale `version`** → rewrite when the recorded version differs (install / upgrade / manual re-run reconciles drift here; the conductor never compares versions at runtime).

Do not reorder or reformat other entries.

**Canonical entry:**

```json
{
  "name": "aced",
  "version": "<aced version>",
  "squads": [
    {
      "artifact-types": ["skill", "subagent", "command", "agents-section"],
      "roles": {
        "spec-producer": "aced-scenario-writer",
        "solution-producer": null,
        "spec-judge": "aced-spec-validator",
        "impl-producer": null,
        "impl-judge": "aced-impl-judge"
      },
      "governances": {
        "oracle-spec": null,
        "builder-spec": "aced-builder-spec",
        "builder-impl": "aced-builder-impl",
        "architect-spec": null,
        "architect-impl": "aced-architect-impl"
      }
    }
  ]
}
```

ACED serves its four agent-config artifact-types with one squad. `impl-producer: null` — writing the agent config is done by the `define-agent` / `define-command` / `enhance` skills or the SDD-default impl-producer (the conductor running `impl-producer-governance` via a spawned builder), not a bound impl-producer agent; `aced-impl-producer` is the diagnose-and-refine loop those skills load, not a role binding. `solution-producer: null` uses the SDD default. ACED binds its own `builder-spec` (`aced-builder-spec`), `builder-impl` (`aced-builder-impl`), and `architect-impl` (`aced-architect-impl`) bars; each remaining `null` governance uses the SDD default actor-gate bar.

**Each squad's `governances` block is required.** Every squad must carry a `governances` map (each binding may be `null`, but the block itself must be present). Reject a payload with a squad missing its `governances` block — fail with an error and **do not write** the file.

### 6. Write the updated file

Write `.agents/universal-plugin.json` back with the updated contents.

### 7. Report

Confirm `.agents/aced/results/` is git-ignored. With SDD v1, also confirm the `.agents/universal-plugin.json` aced entry is present under `sdd-plugins`, stamped with the ACED version, with a squad serving artifact-types `skill`, `subagent`, `command`, `agents-section`; the next step is `sdd:start-mission`, which resolves the ACED roles. Without v1, say the registration was skipped because SDD v1 is not installed; the next step is `define-skill`, `define-agent`, or `define-command`, or `run` for a suite that exists.

## Done when

- **C1.** With SDD v1, `.agents/universal-plugin.json` has exactly one entry named `aced` in `sdd-plugins`, stamped with ACED's version and carrying a `squads[]` shape with a `governances` block.
- **C2.** Other entries in the file are unchanged in order and content, and a malformed existing file was left unmodified with an error reported.
- **C3.** `.agents/aced/results/` is git-ignored at the repo root.
- **C4.** Without SDD v1, `.agents/universal-plugin.json` was neither created nor changed.
