---
implements:
  spec-integrity: ../../.agents/spec/spec-integrity/README.md
tests:
  - spec-urls.test.ts
imports:
  spec-urls: ./spec-urls.ts
metadata:
  ail: "1.0"
---

# Verify the URLs of the spec set against their files

The functional spec of the command that verifies the URL entries and URL items of the spec set (spec-integrity UC34, R342, R520, R521, R522, R523, R524, R525, R526, R527, R533, R534), with its code in `src/spec/spec-urls.ts` and its criteria in its vitest tests. The agent names the spec files or folders to verify, or none for the whole set. The command reads the entries of each `implements:`, `imports:`, and `sources:` record written as a URL and each reference list item written inline as a URL, reads each file a URL names, from the working tree or the local git objects when the URL names the repository the project is checked out in (R524) and fetched otherwise, and reports each entry and item as verified, broken, or unverified. It is separate from the check (`project.ts`), which fetches nothing, and it writes no file, the registry among them. The fetch is a `fetch`-like option, Node's global `fetch` by default, a request taking 10 seconds at most, tried once more when it may pass, four files fetched at a time.

- A1 (induced) an agent or the Council that wants to know whether the URLs of the spec set still name the files they cite, through `rules.mjs verify-urls` (spec-integrity A1).
  <!-- ail id: A1; sdd.from: spec-integrity#R520, spec-urls -->

## Use cases

### UC1 — Verify the URLs of the spec set (A1)

- **Trigger:** an agent verifies the URLs of the spec set, or of the spec files or folders it names.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `verifyUrls(root, input, options)` in `src/spec/spec-urls.ts` and `rules.mjs verify-urls` (primary).
- **Inputs:** the spec files or folders to verify, none for the whole set, and the fetch.
- **Success:** each URL entry and URL item is reported with its file and line as verified, broken, or unverified, the outcome is not valid when any is broken, and no file is written.
- **serves:** spec-integrity#R520
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Verify the URLs])
  U -->|E1: verified, broken, or unverified, with file and line, writing nothing| o1[verified, broken, or unverified, with file and line, writing nothing]
  U -->|E2: An entry that cannot be reached| o2[An entry that cannot be reached]
  U -->|E3: A URL that names a file of the project itself| o3[A URL that names a file of the project itself]
  U -->|E4: A repository, an issue, or a pull request URL of a decision source| o4[A repository, an issue, or a pull request URL of a decision source]
  U -->|E5: No URL in what was named| o5[No URL in what was named]
  U -->|E6: A part that names nothing| o6[A part that names nothing]
  U -->|E7: A URL of the default branch of the project's repository| o7[A URL of the default branch of the project's repository]
  U -->|E8: A URL pinned to another branch, a tag, or a commit| o8[A URL pinned to another branch, a tag, or a commit]
  U -->|E9: A URL item written inline| o9[A URL item written inline]
  U -->|E10: A fragment that is no ID| o10[A fragment that is no ID]
  U -->|E11: An `implements:` entry whose file holds no spec| o11[An `implements:` entry whose file holds no spec]
  U -->|E12: A file that is not a spec| o12[A file that is not a spec]
  U -->|E13: The fetch, its timeout, its retry, and its concurrency| o13[The fetch, its timeout, its retry, and its concurrency]
  U -->|E14: The skill script| o14[The skill script]
```

- E1 (induced) each entry of an `implements:`, `imports:`, or `sources:` record written as a URL is read, and reported with its file and line as verified when the file is reached and holds each ID cited through the entry's key, as broken when the file is reached as missing or lacks a cited ID, naming each such ID, or as unverified when it cannot be reached; the outcome is not valid when any entry is broken; and no file is written, the registry among them (R520, R533, R534).
  <!-- ail id: E1; sdd.from: spec-integrity#{R520, R533, R534} -->
- E2 (induced) an entry that cannot be reached, as when the command is offline, the file is private, or the host limits its rate, is unverified with its cause, a note and never a failure, so it leaves the outcome as it would be without it, and the check stays offline and gives the same outcome whether or not a URL can be reached (UC34.1, R521).
  <!-- ail id: E2; sdd.from: spec-integrity#{UC34.1, R521} -->
- E3 (induced) a URL, an entry or an item, that names a file of the project itself is reported with the rest and noted as a file a path in a record entry can name (UC34.2, R522).
  <!-- ail id: E3; sdd.from: spec-integrity#{UC34.2, R522} -->
- E4 (induced) a repository's URL that `sdd.decided-by` items cite as `<key>#<number>`, and an issue's or pull request's URL written as a `sdd.decided-by` source, are reported on whether the URL is reached, and no issue number and no label is looked up (UC34.3, R522).
  <!-- ail id: E4; sdd.from: spec-integrity#{UC34.3, R522} -->
- E5 (induced) a set in which no entry and no reference list item is a URL says so, is valid, and fetches nothing (UC34.4, R523).
  <!-- ail id: E5; sdd.from: spec-integrity#{UC34.4, R523} -->
- E6 (induced) a part that names no spec file or folder is named and nothing is verified, and the parts named limit the verifying to the spec files they name, a folder naming the spec files under it (UC34.5, R523).
  <!-- ail id: E6; sdd.from: spec-integrity#{UC34.5, R523} -->
- E7 (induced) a URL that names the default branch of the repository the project is checked out in is read from the working tree, at the path the URL names inside the repository, and is never fetched, so it is verified or broken before the change is merged to the default branch and when the command is offline; a URL of any other repository is fetched (UC34.6, R524).
  <!-- ail id: E7; sdd.from: spec-integrity#{UC34.6, R524} -->
- E8 (induced) a URL of the project's repository pinned to another branch, a tag, or a commit is read at that ref from the repository's local git objects, fetched when they do not hold the ref, and unverified when neither reaches it; a ref the objects hold with no such file at it is broken (UC34.6, R524).
  <!-- ail id: E8; sdd.from: spec-integrity#{UC34.6, R524} -->
- E9 (induced) each URL item of a reference list is verified as an entry is, and reported with its file and line: verified when the file is reached and, when the fragment is an ID, holds that ID, broken when the file is missing or lacks the ID, naming it, unverified when it cannot be reached; and the outcome is not valid when any is broken (UC34.7, R525).
  <!-- ail id: E9; sdd.from: spec-integrity#{UC34.7, R525} -->
- E10 (induced) an item whose fragment is no ID, as `#key-terms`, is verified or unverified on whether the file is reached alone, with a note that the fragment was not checked (UC34.8, R526).
  <!-- ail id: E10; sdd.from: spec-integrity#{UC34.8, R526} -->
- E11 (induced) an `implements:` entry written as a URL whose file, once reached, is no spec is broken, a file that is a spec is not (UC34.9, R527).
  <!-- ail id: E11; sdd.from: spec-integrity#{UC34.9, R527} -->
- E12 (induced) a file that is not a spec holds an ID only when it opts in and declares it, so one that does not opt in is broken for each ID cited through it, and a key cited alone is held to the file being reached (UC34.7, R520, R533, R534).
  <!-- ail id: E12; sdd.from: spec-integrity#{UC34.7, R520, R533, R534} -->
- E13 (induced) the fetch is injected, so a test never meets the network and the command line uses Node's `fetch`; each file is fetched once however many entries and items name it, a request that may pass (a network error, a 429, a 5xx) is tried again, a request that takes longer than the timeout is unreached, and at most the concurrency's number of files are fetched at once; a 404 or a 410 is a missing file, a 401 or a 403 an unreached one (UC34.1, R521).
  <!-- ail id: E13; sdd.from: spec-integrity#{UC34.1, R521} -->
- E14 (induced) `rules.mjs verify-urls` of the `spec-controller` skill gives the result of `verifyUrls` for the same input, printing it and exiting 0 when no entry or item is broken, printing it and exiting 1 when one is or a part names nothing, and a wrong usage exits 2 (R342).
  <!-- ail id: E14; sdd.from: spec-integrity#R342 -->
