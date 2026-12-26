---
tests:
  - check.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.check: ./check.ts
  ail.imports.implement: ../../.agents/spec/implement/README.md
---

# Check: the verdict a check's result gives a criterion

The code spec of the rule `code-controller` runs as `scripts/rules.mjs verdict` (parent R13, R172, R176, R184, R203,
R210). The test runner decides whether a criterion is met; what that result makes of the criterion, a verdict word, needs
no judgment, so it is its own piece, with its code in `src/verdicts/check.ts` and its criteria in its vitest tests
(parent R194). The runner supplies what it ran: the first result, the rerun results, what the check gave at the change's
base, and whether the change touched the criterion's inputs. `verdict` reuses `already-failing` for the last step, and
leaves what it does not decide to the agent: which tests and evals decide a criterion, the kind of a `strained`
verdict (C22 of the criteria governance), and the reason of a `known-failing` one.

- **A1** (derived) `code-controller`, which turns each check's result into a verdict at the gate.
  <!-- ail sdd.from: check -->

## Use cases

### **UC1** — Decide a criterion's verdict from its check's results (A1)

<!-- ail sdd.from: check; sdd.serves: project-spec#R7, implement#R102 -->

(derived)

- **Trigger:** a criterion's test or eval has run, and `code-controller` records its verdict.
- **Entry node:** `C` in the check flowchart.
- **Entry points:** `rules.mjs verdict --kind test|eval --run pass|fail|error|none [--rerun pass|fail]... [--base
  <verdict|none|pass|fail>] [--touched yes|no]` (primary).
- **Inputs:** the kind of check, the first run's result, the results of the reruns on the same state, the check's
  verdict at the base (a test run at the base gives `pass` or `fail`; an eval gives its standing row's verdict, or
  `none`), and whether the change touched one of the criterion's inputs.
- **Success:** the verdict the criterion takes: `holds`, `unevaluated`, `flaky`, `known-failing`, or `strained`, and
  whether it was already failing.
- **Extensions:**
  - **UC1.1** (derived) An eval fails and no rerun is given: nothing is decided, since a failing eval counts only with a reproducing
    run (E5).
    <!-- ail sdd.from: check -->
  - **UC1.2** (derived) The check fails, reproduced, and the base is not given, or has no verdict and `--touched` is not given:
    nothing is decided (E6).
    <!-- ail sdd.from: check -->

## Decision graph

```mermaid
flowchart TD
  C([A check's results])
  C -->|E1: no test or eval| un[unevaluated]
  C -->|E2: the run gave no result, an error| un
  C -->|E3: the runs on an unchanged state differ| fl[flaky]
  C -->|E4: every run passes| ho[holds]
  C -->|E5: a failing eval with no rerun| nd[Nothing decided]
  C -->|E7: every run fails, reproduced or a test's own evidence| b{The check's verdict at the base}
  b -->|E6: not given| nd
  b -->|E8: the check fails at the base| kf[known-failing]
  b -->|E9: the check passes at the base| st[strained]
  b -->|E10: a verdict| af{already-failing, parent R176 R203 R210}
  af -->|E10: already failing| kf
  af -->|E10: the change's own| st
  C -->|E11: any verdict is printed| nx[What is left, in next: record it, then decide the gate]
```

- **E1** (derived) a criterion with no test or eval is `unevaluated`.
  <!-- ail sdd.from: code-controller#E28, project-spec#R65 -->
- **E2** (assumed) a run that gave no result, because the runner errored, decides nothing about the criterion, so it is
  `unevaluated`, which does not pass the gate: no spec statement says what an error makes of a criterion.
  <!-- ail -->
- **E3** (derived) a check whose results differ on an unchanged state, the
  first run and its reruns together, is `flaky`, whichever way the first run went.
  <!-- ail sdd.from: project-spec#R172, code-controller#{E33, E36} -->
- **E4** (derived) a criterion holds when its test or eval passes, on every run given.
  <!-- ail sdd.from: code-controller#E29 -->
- **E5** (derived) a failing eval counts only with a reproducing run attached, so with no
  rerun the failure decides nothing and the rule asks for the reruns.
  <!-- ail sdd.from: code-controller#{E34, E35} -->
- **E6** (assumed) a failure that counts needs the check's verdict at the base to be charged, and `--touched` when that
  verdict is `none` or `unevaluated`; without them the rule decides nothing and says which is missing.
  <!-- ail -->
- **E7** (derived) a failing test is its own evidence, so with every run failing it goes on
  to the base; a failing eval goes on once a rerun reproduced the failure.
  <!-- ail sdd.from: code-controller#{E32, E35} -->
- **E8** (derived) a test that also fails when run at the base was already there: `known-failing`,
  reported apart from the change's own failures.
  <!-- ail sdd.from: code-controller#E37 -->
- **E9** (derived) a test that passes when run at the base failed because of the change:
  `strained`.
  <!-- ail sdd.from: code-controller#E38 -->
- **E10** (derived) an eval's standing row at the base is its
  base verdict, and `already-failing` decides it as it does for any criterion: `known-failing` when already failing,
  `strained` otherwise. A test may also be given a base verdict.
  <!-- ail sdd.from: code-controller#{E39..E43}, project-spec#{R176, R203, R210} -->
- **E11** (derived) the command's output says in `next` that the verdict is not recorded yet, and that the call is done only once each criterion is recorded and the gate is decided from the record.
  <!-- ail sdd.from: code-controller#{E146, E153} -->
