---
tests:
  - seal.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.imports.seal: ./seal.ts
---

# Seal: the judged tests a change to is seen

The code spec of the rules `code-controller` and `implement-workflow` run as `scripts/rules.mjs seal-tests` and
`check-seal`, and of the seal check the `gate` command makes. The tests of project criteria are judged against them and
then sealed. An instruction alone does not show a later edit of them, so a script does: each judged file and a hash of its
content are listed in a manifest, `.agents/spec/<feature>/sealed-tests.json`, committed with them as the seal. The check
compares each listed file with the hash read from git at the seal commit, so a later edit of a test or of the working
manifest is seen. The `gate` command makes the same check on its own, so a run that skips `check-seal` does not pass.
It does not watch the test runner's configuration or a helper that is not listed, and it cannot tell a second seal made
without a judge from one made after it.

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
  check -->|E8: no commit named| last[The last commit of the manifest]
  gate([rules.mjs gate]) -->|E9: a standing seal is broken| stop[passes false, the files named]
  gate -->|E10: a manifest removed| gone[Broken unless its spec folder went too]
```

- **E1** (derived) the manifest lists each sealed test file once with a hash of its content, a text file's line endings read as LF, relative to the project root, in sorted order.
  <!-- ail sdd.from: project-spec#R221 -->
- **E2** (derived) a seal of no file, of a file that does not exist, or of one outside the project is refused and writes nothing.
  <!-- ail sdd.from: project-spec#R221 -->
- **E3** (derived) a check is intact when each file the manifest at the seal commit lists holds content with the hash listed for it, so a checkout where git converted the line endings is intact.
  <!-- ail sdd.from: project-spec#R221 -->
- **E4** (derived) a listed file that differs or is gone is named, whether or not the change was committed.
  <!-- ail sdd.from: project-spec#R221 -->
- **E5** (derived) the list is read from the manifest at the seal commit, so rewriting the manifest drops no file from the check.
  <!-- ail sdd.from: project-spec#R221 -->
- **E6** (derived) a commit that holds no manifest, or one that lists no file, is an error, never read as intact.
  <!-- ail sdd.from: project-spec#R221 -->
- **E7** (derived) the script exits 1 when the check is not intact, and prints the files.
  <!-- ail sdd.from: project-spec#R221 -->
- **E8** (derived) with no commit named, the seal checked is the last commit that touched the manifest, so a second seal replaces the first and a squash merge keeps it.
  <!-- ail sdd.from: project-spec#R325 -->
- **E9** (derived) the gate command checks every standing seal of the project it stands in, or of every project below the folder, and does not pass while one is broken, whatever the verdicts say.
  <!-- ail sdd.from: project-spec#R325 -->
- **E10** (derived) a manifest removed while its spec folder stays is a broken seal, and one removed with its folder is none.
  <!-- ail sdd.from: project-spec#R325 -->
