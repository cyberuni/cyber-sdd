---
tests:
  - seal.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.seal: ./seal.ts
---

# Seal: the judged tests a change to is seen

The code spec of the rules `code-controller` and `implement-workflow` run as `scripts/rules.mjs seal-tests` and
`check-seal`. The tests of project criteria are judged against them and then sealed. An instruction alone does not show a
later edit of them, so a script does: the judged files are listed in a manifest,
`.agents/spec/<feature>/sealed-tests.json`, committed with them as the seal, and the check compares each listed file with
its content at that commit. The workflow holds the commit and passes it in. Both the list and the baseline are read from
git at that commit, so a later edit of the manifest or of a test is seen. It does not watch the test runner's
configuration or a helper that is not listed.

## Use cases

None yet.

## Decision graph

```mermaid
flowchart TD
  seal([seal-tests of a feature]) -->|E1: the files given| m[The manifest]
  seal -->|E2: none, a missing one, or one outside| bad[Refused]
  check([check-seal with the seal commit]) -->|E3: each listed file as at the seal| ok[Intact]
  check -->|E4: a listed file differs or is gone| no[Each named]
  check -->|E5: the manifest rewritten since| old[The list at the seal is checked]
  check -->|E6: no manifest at the commit| none[An error]
  no -->|E7: the script| exit[Exit 1]
```

- **E1** (derived) the manifest lists each sealed test file once, relative to the project root, in sorted order.
  <!-- ail sdd.from: project-spec#R221 -->
- **E2** (derived) a seal of no file, of a file that does not exist, or of one outside the project is refused and writes nothing.
  <!-- ail sdd.from: project-spec#R221 -->
- **E3** (derived) a check is intact when each file the manifest at the seal commit lists holds the bytes it held at that commit.
  <!-- ail sdd.from: project-spec#R221 -->
- **E4** (derived) a listed file that differs or is gone is named, whether or not the change was committed.
  <!-- ail sdd.from: project-spec#R221 -->
- **E5** (derived) the list is read from the manifest at the seal commit, so rewriting the manifest drops no file from the check.
  <!-- ail sdd.from: project-spec#R221 -->
- **E6** (derived) a commit that holds no manifest, or not a listed file, is an error, never read as intact.
  <!-- ail sdd.from: project-spec#R221 -->
- **E7** (derived) the script exits 1 when the check is not intact, and prints the files.
  <!-- ail sdd.from: project-spec#R221 -->
