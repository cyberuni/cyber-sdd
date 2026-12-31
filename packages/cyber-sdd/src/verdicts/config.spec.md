---
tests:
  - config.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.config-design: ../../.agents/spec/config/README.md
  ail.imports.config: ./config.ts
  ail.imports.rules: ../skill-scripts/rules.ts
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Config: the value settings and where they are read from

The code spec of the rule `rules.mjs config get` and `config set` run, and that the flaky reruns read
(parent R172, R175, R184). A value setting is read from layered files, and which layer answers needs no judgment, so
it is its own piece, with its code in `src/verdicts/config.ts` and its criteria in its vitest tests, titled by
its edges (parent R194). This spec was written by an agent from the Council's decision 2026-12-13, Q7 O12, to hold
the file locations that parent R175 named before the cold spec judge's finding J8 (V7, C4). Its layers were a state
list, R1 to R3, until an agent brought them into the edge form 2026-12-14 to fix J134: R1 is now E1, R2 is E2, and R3
is E3.

- **A1** (derived) `config-sdd`, which shows and changes a value setting.
  <!-- ail sdd.from: config -->
- **A2** (derived) `code-controller`, which reads `flakyReruns` for the reruns of a `flaky` criterion.
  <!-- ail sdd.from: rules -->

## Use cases

### **UC1** — Read a value setting (A1, A2)

<!-- ail sdd.from: config -->

(derived)

- **Trigger:** a skill needs a value setting, such as `flakyReruns`.
- **Entry points:** `rules.mjs config get <key>` (primary).
- **Inputs:** the setting's key, the repository root, and the user's home folder.
- **Success:** the setting's value and the layer that answered: `repo`, `user`, or `default`.
- **Extensions:** a layer whose file is missing, unreadable, or sets no valid value for the key passes the key to the
  next layer, and the plugin's default always answers, so only an unknown key misses the goal:
  - **UC1.1** (derived) The key is not a known setting: no value is returned, and the key is reported
    unknown. The same holds for `config set`.
    <!-- ail sdd.from: rules -->

### **UC2** — Change a value setting (A1)

<!-- ail sdd.from: config -->

(derived)

- **Trigger:** `config-sdd` changes a value setting.
- **Entry points:** `rules.mjs config set <key> <value> [--user]` (primary).
- **Inputs:** the key, the new value, and the layer: the repository's by default, the user's with `--user`.
- **Success:** the value is written to that layer's file, which is created when missing, and the file's other keys
  are kept.
- **Extensions:**
  - **UC2.1** (derived) The value is not valid for the key, as a `flakyReruns` or a `specReviewRounds` that is not a whole number of at least 1: nothing is written, and the reason is returned.
    <!-- ail sdd.from: config, project-spec#R344 -->

## Decision graph

The layers are read in this order, and the first that sets a valid value for the key answers.

```mermaid
flowchart TD
  K([A key, read by config get or by a flaky rerun])
  K -->|E5: not a known setting| unk[No value, and the key reported unknown]
  K -->|E1: the repository's file sets a valid value| repo[The repo layer answers]
  K -->|E4: that file is missing, unreadable, or sets no valid value for the key| U{The user's layer}
  U -->|E2: the user's file sets a valid value| user[The user layer answers]
  U -->|E3: it is missing, unreadable, or sets no valid value either| def[The plugin's default answers]
  repo -->|E6: a value written as a numeric string| typed[It answers as the number]
  user -->|E6| typed
  S([A value, set by config set])
  S -->|E5| unk
  S -->|E7: valid for the key| w[Written to the layer's file, made when missing, its other keys kept]
  S -->|E8: not valid for the key| r[Nothing written, and the reason returned]
  S -->|E9: the layer's file holds no JSON object| keep[Nothing written, and the reason names the file]
  get([The mode key])
  get -->|E10: mode| mode[default or tdd]
```

- **E1** (decided) the
  repository's layer is the file `.agents/cyber-sdd/config.json` under the repository root.
  <!-- ail sdd.from: project-spec#R175; sdd.decided-by: Council 2026-12-01 Q106 -->
- **E2** (decided) the
  user's layer is the file `.agents/cyber-sdd/config.json` under the user's home folder,
  `~/.agents/cyber-sdd/config.json`.
  <!-- ail sdd.from: project-spec#R175; sdd.decided-by: Council 2026-12-01 Q106 -->
- **E3** (approved) the plugin's defaults answer last; `flakyReruns` defaults to 5, and `specReviewRounds` to 6.
  <!-- ail sdd.from: project-spec#{R172, R175, R344}; sdd.decided-by: cyber-sdd#445 {Q210, O456, Q211, O451} -->
- **E4** (derived) a layer whose file is
  missing, unreadable (not JSON, or JSON that is not an object), or sets no valid value for the key passes the key to
  the next layer, so a malformed repository file never hides the user's value.
  <!-- ail sdd.from: UC1, config; sdd.decided-by: Council 2026-12-14 J133 -->
- **E5** (derived) a key that is not a known setting
  gets no value and is reported unknown, by `config get` and `config set` alike.
  <!-- ail sdd.from: UC1.1, rules; sdd.decided-by: Council 2026-12-14 J133 -->
- **E6** (derived) a layer's value answers in its typed form:
  a `flakyReruns` written as the string `"3"` is valid and answers as the number 3, as `config set` writes it.
  <!-- ail sdd.from: config; sdd.decided-by: Council 2026-12-14 J132 -->
- **E7** (derived) `config set` writes the value to
  the repository's layer, or the user's with `--user`, making the file when it is missing and keeping its other keys.
  <!-- ail sdd.from: UC2, config; sdd.decided-by: Council 2026-12-14 J134 -->
- **E8** (derived) a value that is not valid for the key, such as a `flakyReruns` or a `specReviewRounds` that is not a whole number of at least 1, writes nothing, and the reason is returned.
  <!-- ail sdd.from: UC2.1, config, project-spec#R344; sdd.decided-by: Council 2026-12-14 J134 -->
- **E9** (derived) `config set` on a layer whose file exists but does not hold a JSON object writes nothing, and the reason names the file, so nothing in it, a comment or a key, is lost.
  <!-- ail sdd.from: UC2, config -->
- **E10** (derived) mode is default unless set, takes default or tdd, and refuses another value.
  <!-- ail sdd.from: project-spec#R221 -->
