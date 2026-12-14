---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/config/README.md
tests:
  - config.test.ts
---

# Config: the value settings and where they are read from

The functional spec of the rule `rules.mjs config get` and `config set` run, and that the flaky reruns read
(parent R172, R175, R184). A value setting is read from layered files, and which layer answers needs no judgment, so
it is its own piece, with its code in `src/verdicts/config.ts` and its criteria in its vitest tests, titled by
parent R175 (parent R194). This spec was written by an agent from the Council's decision 2026-12-13, Q7 O12, to hold
the file locations that parent R175 named before the cold spec judge's finding J8 (V7, C4).

- A1 (induced, from `config.ts`) `config-sdd`, which shows and changes a value setting.
- A2 (induced, from `rules.ts`) `code-controller`, which reads `flakyReruns` for the reruns of a `flaky` criterion.

## Use cases

### UC1 — Read a value setting (A1, A2)

- **Trigger:** a skill needs a value setting, such as `flakyReruns`.
- **Entry points:** `rules.mjs config get <key>` (primary).
- **Inputs:** the setting's key, the repository root, and the user's home folder.
- **Success:** the setting's value and the layer that answered: `repo`, `user`, or `default`.
- **Extensions:** a layer whose file is missing, unreadable, or sets no valid value for the key passes the key to the
  next layer, and the plugin's default always answers, so only an unknown key misses the goal:
  - UC1.1 (induced, from `rules.ts`) The key is not a known setting: no value is returned, and the key is reported
    unknown. The same holds for `config set`.

### UC2 — Change a value setting (A1)

- **Trigger:** `config-sdd` changes a value setting.
- **Entry points:** `rules.mjs config set <key> <value> [--user]` (primary).
- **Inputs:** the key, the new value, and the layer: the repository's by default, the user's with `--user`.
- **Success:** the value is written to that layer's file, which is created when missing, and the file's other keys
  are kept.
- **Extensions:**
  - UC2.1 (induced, from `config.ts`) The value is not valid for the key, as a `flakyReruns` that is not a whole
    number of at least 1: nothing is written, and the reason is returned.

## Layers

A state list takes the decision graph's place: the layers are read in this order, and the first that sets a valid
value for the key answers.

- R1 (directed, from parent R175, the Council 2026-12-01, Q106) the repository's layer is the file
  `.agents/cyber-sdd/config.json` under the repository root.
- R2 (directed, from parent R175, the Council 2026-12-01, Q106) the user's layer is the file
  `.agents/cyber-sdd/config.json` under the user's home folder, `~/.agents/cyber-sdd/config.json`.
- R3 (directed, from parent R172, R175) the plugin's defaults answer last; `flakyReruns` defaults to 5.
