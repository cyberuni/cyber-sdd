---
implements:
  - ../../../.agents/spec/sdd/README.md
  - ../../../skills/sdd/sdd.spec.md
tests:
  - stubs.test.ts
---

# Stubs: the test doubles of the entry point's evals

The functional spec of the setup the `sdd` entry point's eval cases run, `skills/sdd/evals/setup/stubs.mjs`, built from
`src/skill-scripts/implement-evals/sdd-stubs.ts` (the Council 2026-12-09, Q226 O346; [sdd](../../../.agents/spec/sdd/README.md)
R235, R236). An eval of the entry point tests what it sends to whom, so it stands stubs in for both the controllers and
the workflows: a stub does no work and replies with the case's canned reply, and the runner's call log shows each call.
A stub controller is the one the `implement` evals use; this spec adds the stub workflow, redirected the same way, and
keeps it minimal. Which files a case's run folder holds needs no judgment, so it is its own piece, with its code in
`setup.ts` and `eval-tools.ts`.

- A1 (assumed, Q226 O346) the eval runner, which runs the setup in a case's run folder before the model starts.
- A2 (assumed, Q226 O346) the `sdd` entry point under test, which loads each controller by the name `sdd.controllers`
  gives and each workflow by the name `sdd.workflows` gives.

## Use cases

### UC1 — Stand stubs in for the controllers and the workflows (A1, A2)

- **Trigger:** an eval case of the entry point names `setup: setup/stubs.mjs`.
- **Entry node:** `S` in the stubs flowchart.
- **Entry points:** `node skills/sdd/evals/setup/stubs.mjs` (primary), run in the case's run folder.
- **Inputs:** the case's files, with its canned replies under `.stub/`.
- **Success:** the entry point calls `stub-spec`, `stub-code`, and `stub-implement` by the names the two settings give,
  each replies from `.stub/`, and `git status` shows none of what the setup added. (assumed, Q226 O346)
- **Extensions:**
  - UC1.1 (assumed, Q226 O346) The case has no reply for the workflow: it gets a default hand-off (E3).

## Decision graph

```mermaid
flowchart TD
  S([The setup runs in a run folder])
  S -->|E1: each stub workflow| w[A name-only skill under .claude/skills, and sdd.workflows pointing the workflow at it]
  S -->|E2: the settings it wrote| x[Excluded in git info/exclude, so git status stays clean]
  C([The stub workflow is called])
  C -->|E3: no .stub reply for it| d[A default hand-off: every gate passed, nothing waits on the Council]
  C -->|E4: .stub/implement.md, or .stub/feature/implement.md| r[That reply]
  K([The implement evals' setup])
  K -->|E5: installs no stub workflow| n[No stub-implement skill and no sdd.workflows file]
  W([A case on the real controllers])
  W -->|E6: setup/stub-workflows.mjs| o[The stub workflows only; sdd.controllers stays the plugin's]
```

- E1 (assumed, Q226 O346): the setup installs `stub-implement` as a name-only skill in `.claude/skills/`, which runs
  `stub-reply implement` as the stub controllers run theirs, and writes `.agents/references/sdd.workflows.md` with
  `- implement: \`stub-implement\``, the form of the `sdd.workflows` default.
- E2 (assumed, Q226 O346): the settings the setup wrote, `sdd.controllers.md` and `sdd.workflows.md`, are in git's
  `info/exclude`, so a check that `git status` is clean still holds.
- E3 (assumed, Q226 O346): a call to the stub workflow with no reply file for it gets a default hand-off, that the
  criteria were carried, every gate passed, and nothing waits on the Council, so a case needs a reply file only when it
  tests what the workflow returns.
- E4 (assumed, Q226 O346): a reply file for the workflow, `.stub/implement.md` or `.stub/<feature>/implement.md`, is
  picked as a stub controller's is.
- E5 (assumed, Q226 O346): the `implement` evals' setup installs only the stub controllers, so `implement` under test
  is never replaced by its own stub.
- E6 (assumed, Q226 O346): a case that runs on the real controllers but should not run the real workflow, such as one
  that checks what the real `spec` wrote, uses `setup/stub-workflows.mjs`, which installs the stub workflows only and
  writes no `sdd.controllers` override.
