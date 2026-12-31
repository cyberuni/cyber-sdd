---
tests:
  - folder-check.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.spec-controller: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.folder-check: ./folder-check.ts
  ail.imports.ids: ./ids.spec.md
  ail.imports.spec-controller-skill: ../../skills/spec-controller/SKILL.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
  ail.imports.spec-integrity: ../../.agents/spec/spec-integrity/README.md
---

# Check: the structural checks of a spec

The code spec of the rule `spec-controller` runs as `scripts/rules.mjs check` (parent R184, R194). The `spec-controller` skill's
Check section lists sixteen checks, V1 to V16, that a cold reader runs against a spec folder. Those that read
structure need no judgment, so each is code, with its code in `src/spec/folder-check.ts` and its criteria in its vitest
tests. A check that needs judgment is reported `manual`, and one whose condition the caller did not give is reported
`na`; neither is passed. The statement form is `statement.spec.md`'s, not this piece's.

- **A1** (derived) `spec-controller`, which checks a spec before it hands it back.
  <!-- ail sdd.from: folder-check -->
- **A2** (derived) A cold reader, which runs the same command later against the folder.
  <!-- ail sdd.from: folder-check -->

## Use cases

### **UC1** — Check a spec folder (A1, A2)

<!-- ail sdd.from: folder-check; sdd.serves: project-spec#R6 -->

(derived)

- **Trigger:** `spec-controller` finishes a Write or a Review, or a cold reader checks a spec.
- **Entry node:** `V` in the check flowchart.
- **Entry points:** `rules.mjs check <spec path> [--kind child|standalone] [--ready] [--review-since <rev>] [--split
  <commit>] [--tests <path>]...` (primary).
- **Inputs:** the spec folder or its README.md, or a code spec (`<name>.spec.md`), for which only the record check of E32, the records of E36, and the decision graph of E46 and E47 run, and the context some checks need: whether it is a child, whether it is presented as ready, the revision a review started from, a split commit, the project's tests.
- **Success:** one result per check, `pass`, `fail` with each finding and its line, `manual`, or `na`, and a failing exit
  code when any check fails.
- **Extensions:** none, every check has a result.

## Decision graph

```mermaid
flowchart TD
  V([A spec folder])
  V -->|E1: the title, outcome, and sections| c1[V1 pass or fail]
  V -->|E2: the ID of each item, and no ID twice| c2[V2 pass or fail]
  V -->|E3: an ID the history removed| c3[V3 pass or fail]
  V -->|E4: each use case| c4[V4 pass or fail]
  V -->|E5: each criterion's citations| c5[V5 pass or fail]
  V -->|E6: a banned word| c6[V6 pass or fail]
  V -->|E7: V7 and V8| man[manual]
  V -->|E8: V9, ready| c9[V9 pass or fail]
  V -->|E9: V10, a review since a revision| c10[V10 pass or fail]
  V -->|E10: V11, a split commit| c11[V11 pass or fail]
  V -->|E11: V12, the project's tests| c12[V12 pass, fail, or manual]
  V -->|E12: V13, the child folder names| c13[V13 pass or fail]
  V -->|E13: V14, ready| c14[V14 pass or fail]
  V -->|E14: a check whose condition was not given| na[na]
  V -->|E44: V15, a question for the Council| c15[V15 pass, fail, or manual]
  V -->|E15: a child or a standalone spec| kind[The sections and checks that apply]
  V -->|E16: any check fails| code[The command fails]
  V -->|E20: the sections, their order, and which are required| c1
  V -->|E21: an Open questions item that says none is open| noq[No open question, and no ID needed]
  V -->|E22: an Open questions item that lists IDs held elsewhere| noq
  V -->|E23: an open question marked kept open| kept[Not counted by V9]
  V -->|E24: a use case's bullets in the house form| c4
  V -->|E25: a criterion under a use case's heading| c5
  V -->|E26: an Actors section| shared[Shared with the family, not a second label]
  V -->|E28: a Causes section| c1
  V -->|E27: an open question that only asks to confirm an assumed statement| kept
  V -->|E29: a statement's annotation line| ann[Not an item, and no ID counted from it]
  V -->|E30: a statement the form refuses| fm[Reported by V2 with the form's reason]
  V -->|E31: a record file beside a spec| rc[Not read as a spec, and no ID counted from it]
  V -->|E32: a statement with no entry, an entry naming no statement, or a heading twice| rk[Each fails V2, naming the ID and the record file]
  V -->|E33: an item of sdd.from or sdd.serves that does not resolve| rs[Fails V2, naming the item]
  V -->|E34: an item written through a key or a relative path| kp34[Resolves as the resolver reads it]
  V -->|E35: an sdd.decided-by item that is not valid| db35[Fails V2, naming the item and why]
  V -->|E36: a record of the front matter that breaks a rule| rc36[Fails V2 with its kind and line]
  V -->|E37: a statement that cites itself or repeats an item| sc37[Fails V2, told apart from an invalid reference]
  V -->|E38: a spec at any depth| nd38[Read as a child, and as a parent when it has children]
  V -->|E39: a project with a registry| rg39[A citation of a removed statement told apart from one of none, a registry that cannot be read reported]
  V -->|E40: a citation held in the annotation| c40[It counts as the criterion's citation]
  V -->|E41: an ID in backticks in a criterion| c5
  V -->|E42: a spec passes| nx[next names the cold judge and the readiness still owed]
  V -->|E43: a child that has children| both[Held to the parts of both]
  V -->|E45: V16, an assumed statement| c16[V16 pass, fail, or manual]
  V -->|E46: an edge of a code spec chart| cfrom[V2 fail when its start node is not of that chart]
  V -->|E47: an E statement of a code spec| cdef[V2 fail when no edge names its ID]
  V -->|E17: a link text or target contains research| oE17[A research artifact]
  V -->|E18: the word open is in a node label| oE18[The node is marked open]
  V -->|E19: an Entry node names a node ID or label| oE19[It names that node]
```

- **E1** (derived) a spec has one H1 title, followed (for a standalone or parent spec) by a one-sentence outcome, and then its `##` sections in the order E20 gives, and no other section. A child has its title, a link to the parent's terms, then its sections in the same order.
  <!-- ail sdd.from: spec-controller-skill#V1 -->
- **E2** (derived) each item under Key terms, Goals, Non-goals, Actors, Criteria, and Open questions starts with an ID of its prefix, so does each use case heading and each edge of the graph, and no ID labels two items of one spec file; the same ID in two files, a parent and its child among them, is no duplicate (spec-integrity R385, R399).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R399, spec-controller-skill#V2 -->
- **E3** (derived) an ID that a commit in the spec's history removed, without adding it back in the same commit, fails when it labels an item now, unless the spec as that commit left it still labels an item with it (the commit dropped a second label of the ID, not the item); a spec with no history cannot be checked and reads `manual`.
  <!-- ail sdd.from: spec-controller-skill#V3 -->
- **E4** (derived) In a spec, a use case is a `### **UCn** — <title> (<actor IDs>)` heading with its state under it (`statement.spec.md` E24), with Trigger, Entry points, Inputs, Success, and Extensions in that order; with a Decision graph, an Entry node sits between Trigger and Entry points and names a node of the graph; Extensions are `UCn.m` items or `none, <why>`. V4 reads project and feature specs only: a code spec's use case is checked by spec-integrity R549.
  <!-- ail sdd.from: spec-controller-skill#V4 -->
- **E5** (derived) a criterion cites a use case that exists, save that a derived criterion that names none is not reported while an open question of the spec names its ID; `UC*` is valid only in a parent and expands to every use case of the parent and its children, and fails when none exists; with a Decision graph, each edge cited exists in it and each outcome node, a node with no edge out, is reached by an edge a criterion cites. A group heading `### UCn` under the Criteria section, bare or bold, is a citation of that use case and no second declaration of it.
  <!-- ail sdd.from: spec-controller-skill#V5 -->
- **E6** (derived) a line that matches `\b(TBD|TODO)\b|not (yet )?built`, case-insensitive, outside text in backticks, which is an example (E41), fails.
  <!-- ail sdd.from: spec-controller-skill#V6 -->
- **E7** (derived) whether a criterion names the implementation or pins an encoding, and whether
  the spec holds design, tasks, a stack choice, or alternatives, takes judgment, so V7 and V8 read `manual`.
  <!-- ail sdd.from: spec-controller-skill#{V7, V8} -->
- **E8** (derived) with `--ready`, an item under Open questions or a node of the graph marked `open`
  fails, except the items E21 to E23 and E27 name.
  <!-- ail sdd.from: spec-controller-skill#V9 -->
- **E9** (derived) with `--review-since <rev>`, a line of the diff of the spec since the revision that starts with an `N`, `A`, or `UC` ID, added or removed, fails.
  <!-- ail sdd.from: spec-controller-skill#V10; sdd.decided-by: cyber-sdd#289 J256 -->
- **E10** (derived) with `--split <commit>`, a line of the commit that `git show -U0` adds or removes once fails, unless it is one a split writes: a title, an outcome sentence, a link to the parent, a table row, a front matter entry, an annotation, or the heading of a use case's criteria group; a use case's heading and its extensions are compared without their IDs, and record files and the registry are not read.
  <!-- ail sdd.from: spec-controller-skill#V11 -->
- **E11** (derived) with `--tests`, a `.feature` file in the spec folder fails, and a criterion named by
  none of the tests reads `manual`, since a skill-instruction use case needs no test.
  <!-- ail sdd.from: spec-controller-skill#V12 -->
- **E12** (derived) a child folder named `cli`, `lib`, `library`, `skill`, or `mcp` fails.
  <!-- ail sdd.from: spec-controller-skill#V13 -->
- **E13** (derived) with `--ready`, a standalone or parent spec whose References hold neither a link to
  a research artifact nor `Research: skipped, <reason>` fails.
  <!-- ail sdd.from: spec-controller-skill#V14 -->
- **E14** (assumed) V9, V10, V11, V12, and V14 apply only to the situation their text names; with no flag for it the result
  is `na`, not `pass`.
  <!-- ail -->
- **E15** (assumed) a spec is a child when `--kind child` says so, or when it links `../README.md` of an existing parent;
  otherwise it is standalone; `--kind` wins.
  <!-- ail -->
- **E16** (assumed) the command prints the whole result as JSON and exits 1 when any check is `fail`; `manual` and `na` do
  not fail it.
  <!-- ail -->
- **E17** (assumed) a link is a research artifact when its text or its target contains `research`, any case.
  <!-- ail -->
- **E18** (assumed) a node of the graph is marked `open` when the word `open` is in its label.
  <!-- ail -->
- **E19** (assumed) an Entry node names a node when a backticked word in it is a node ID, or a node's label is in its text.
  <!-- ail -->
- **E20** (accepted) V1 passes one order of sections: What, Key terms, Goals, Non-goals, Actors, Use cases, What it serves, Decision graph, Criteria, Causes, Open questions, and References, with What, Use cases, Criteria, Open questions, and References required of a standalone or parent spec and Use cases, Criteria, and Open questions of a child; a standalone or parent spec presented as ready also requires Goals, Non-goals, and Actors, and Key terms are never required. V2 reads the items of Goals (`G`) and Actors (`A`).
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361}, Council 2026-12-22 {Q15, O17}, cyber-sdd#347 {Q59, O125} -->
- **E21** (decided) an Open questions item whose text starts with `None`, such as
  `None open.`, is no open question for V9 and needs no ID for V2.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361} -->
- **E22** (decided) an Open questions item that starts with a list of question IDs,
  such as `Q65, Q66, and Q67 moved to the parent`, points at questions held elsewhere: it labels none of them for V2
  and is no open question for V9.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361} -->
- **E23** (assumed) an open question the Council chose to keep open carries
  `kept open` in the parenthetical right after its ID, such as `Q65: (kept open by the Council's choice, ...)`; V9
  does not count it, so a spec can be ready while it stands.
  <!-- ail sdd.decided-by: Council 2026-12-09 O362 -->
- **E24** (decided) V4 also reads a spec's use case bullets in the house form, `- Trigger (decided) <text>` and its annotation (`statement.spec.md` E21), and accepts `Extensions: none yet.` as it accepts `none, <why>`; and the use case's heading `### **UCn** — <title> (<actor IDs>)` with its state under it (`statement.spec.md` E24) as it accepts the heading without its state, and fails a heading that holds its state (`statement.spec.md` E31).
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361}, cyber-sdd#289 {Q74, O203}, Council 2026-12-24, cyber-sdd#340, cyber-sdd#412 Q95 -->
- **E25** (decided) a criterion under a `UCn` heading of the Criteria section, bare or bold, or under a heading beneath one, cites that use case for V5, and in a parent a `UC*` heading cites every use case.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361} -->
- **E26** (assumed) the items of a spec's Actors section may repeat the family's actors under the same IDs, so V2 does not read an actor ID in two specs of the family as one ID labelling two items.
  <!-- ail sdd.decided-by: Council 2026-12-09 {Q232, O361} -->

- **E27** (decided) an open question that only asks the Council to confirm an
  assumed statement ends with `It is assumed.`; V9 does not count it and lists it in its note, since an assumed
  statement is a state a ready spec may hold (parent K14).
  <!-- ail sdd.decided-by: Council 2026-12-09 Q233 -->
- **E28** (decided) a spec may have a Causes section, between Criteria and Open questions in both orders, for a parent, a standalone, or a feature spec; it is never required. V2 reads each of its items as starting with a `W` ID, and counts those IDs with the rest of the family's.
  <!-- ail sdd.decided-by: Council 2026-12-10 O409 -->
- **E29** (derived) the annotation line under a statement is not an item: V2 reads the ID of a statement from its line, and counts none from the annotation.
  <!-- ail sdd.from: project-spec#{R199, R280}, ids#E9 -->
- **E30** (assumed) a statement line the form of `statement.spec.md` refuses, in an old form or with no annotation, is a finding of V2 with that reason, so a spec in an old form never passes; V2 reads no old form.
  <!-- ail sdd.from: project-spec#R283; sdd.decided-by: cyber-sdd#289 {Q67, O185} -->
- **E31** (decided) a record file, `changes.md` or `<name>.changes.md` beside a spec, is not part of the spec: V1 and V2 count no ID from its `##` headings, which repeat the IDs of the spec, and E32 is the only reading of it.
  <!-- ail sdd.from: project-spec#R292; sdd.decided-by: cyber-sdd#289 {Q89, O222} -->
- **E32** (decided) V2 reads the record file of a spec only to match its `##` headings with the statements of the spec, those of `README.md` and `realization.md` for `changes.md` and those of the code spec for its `<name>.changes.md`: a statement with no entry, an entry whose heading names no statement of the spec, and a heading that appears twice in one record file each fail V2, naming the ID and the record file. A `## UC<n>` heading is the entry of a use case's heading and field bullets: it is valid when the spec has that use case with a state on its heading or on a field bullet, and a use case with such a state and no such entry fails, as does an entry of a use case the spec no longer has or that has no such state; a use case with none needs none. The controller that adds, revises, or removes such a bullet or its use case writes or removes the entry (`spec-controller.spec.md` E149, E151, E152, and E153, `code-controller.spec.md` E136 to E139). A field bullet of a use case is matched by the heading of its use case, and a spec with no statement needs no record file. A `## Section: <title>` heading is the entry of a line with a state and no ID (`statement.spec.md` E23): it is valid when the spec has a heading of that title above such a line, and a spec with such a line and no entry for its section fails, as does an entry for a section with no such line (cyber-sdd#289 Q123 O311).
  <!-- ail sdd.from: project-spec#R292; sdd.decided-by: cyber-sdd#289 {Q89, O222, J268, Q117, O303} -->
- **E33** (decided) V2 resolves every item of every `from` and `sdd.serves` of the spec, as `resolve.spec.md` reads it: a bare ID or a range, to items of the spec itself; an item through a key or a path, to what the file it names holds; a path, to a file that exists; and `UC*`, when the spec's family holds a use case. A commit and a URL are checked by their form, with nothing fetched, and a decision is refused, since `sdd.decided-by` holds it. An item that does not resolve fails V2, naming the statement and the item.
  <!-- ail from: project-spec#R295; sdd.decided-by: cyber-sdd#289 {Q113, O285}, Council 2026-12-24, cyber-sdd#340, Council 2026-12-28 -->
- **E34** (derived) V2 resolves an item of `sdd.from` or `sdd.serves` the way the resolver does, so a spec that declares `imports:` and cites `spec#R1`, or a file by a path written from its folder, passes.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R341, R435, R445}, folder-check -->
- **E35** (derived) V2 resolves every item of every `sdd.decided-by` of the spec with the resolver's `decided-by` reading: an issue or merge request source with its labels, or a Council source, dated or not, with its labels, is valid by its shape; a `<key>#<number>` or `<key>!<number>` source, or a decision recorded in a file, `research#D8`, resolves only through a key the spec declares, so a bare ID, a bare key, or a key the spec does not declare fails V2, naming the statement, the item, and why; nothing is fetched.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R501, R508}, folder-check -->
- **E36** (derived) V2 reports each problem of the file's `implements:` and `imports:` records as a finding of kind `record` with the line of the entry: a key that breaks the key rule, a key declared twice, a file declared under two keys, an entry whose path names no file, an `implements:` entry that names no spec file, a feature spec whose `implements:` names its parent, and a record at the top level of the front matter; and the check of a code spec runs them too.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R446, R503, R504, R507, R509}, folder-check -->
- **E37** (derived) V2 reports a statement that cites itself, and an item that repeats another of its list, as findings of kinds `self-citation` and `duplicate`, and an item that resolves to nothing as `invalid-reference` or `unrecognized-reference`, each with the line of the statement; `integrity.spec.md` states the rules.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R328, R329, R330, R374}, folder-check -->
- **E38** (derived) a spec at any depth of the tree is read as a child when it links its parent and as a parent when a folder directly under it holds a `README.md`; a parent, a child that is also a parent included, may cite `UC*` and cites the use cases of itself and its children, and a child with no children of its own may not.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R413, folder-check -->
- **E39** (derived) V2 reads the project's registry when it has one, so a citation of a statement the registry knows as removed is a finding of kind `removed-reference` and not an `invalid-reference`, as the whole-project check reports it (spec-integrity R331), and a registry that cannot be read is a finding of kind `registry` naming it (spec-integrity R400).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R331, R400, R341}, folder-check -->
- **E40** (derived) a criterion that names a use case in its annotation's `sdd.from` or `sdd.serves`, bare, through a key, or in a braced group, cites a use case for V5 (E5) as one that names it in its text does, and an edge ID its annotation names bare counts as cited by it for the outcome nodes; V2 checks that each item resolves (E37), so V5 reports none of them again.
  <!-- ail sdd.from: project-spec#R287 -->
- **E41** (derived) V5 reads no use case and no edge from text in backticks in a criterion, which is an example; the citations outside it still count. A code span opens at a run of backticks and closes at the next run of as many, and a backtick with no such partner opens none.
  <!-- ail sdd.from: folder-check -->
- **E42** (derived) when no check of a spec fails, the command's output says in `next` to return each question for the Council with its `Recommend:` and `Unsure:`, and that passing is not ready: readiness is the Ready call of `spec-controller`, with the cold spec judge, the independent reader where called for, and `record ready`. It says nothing of this for a code spec.
  <!-- ail sdd.from: spec-controller#E82 -->
- **E43** (derived) a spec with both a parent and children fails V1 without a table of children or a References section, or without the one-sentence outcome after its title, and V14 applies to it with `--ready` (spec-integrity R443).
  <!-- ail sdd.from: spec-integrity#R443 -->
- **E44** (derived) an open question for the Council that is new or reworded since the last commit fails V15 without `Recommend:` and `Unsure:`; one ending `It is assumed.` or marked `kept open` is left alone, and where no git history says which questions the spec already held, V15 is `manual`.
  <!-- ail sdd.from: project-spec#R319 -->
- **E45** (derived) a new or reworded `assumed` statement fails V16 unless an open question ending `It is assumed.` names its ID, a use case field by its use case; a statement the last commit holds is left alone, and with no git history V16 is `manual`.
  <!-- ail sdd.from: project-spec#R321 -->
- **E46** (derived) a code spec whose decision graph has a chart fails V2 for each edge that starts from a node its own chart neither declares nor reaches, each start node of an edge with several among them, naming the chart (R568, R571).
  <!-- ail from: spec-integrity#R568 -->
- **E47** (derived) such a code spec fails V2 for each `E` statement whose ID no edge label of its decision graph defines and no table row of it opens with, except an accepted departure from a check (R568, R571).
  <!-- ail from: spec-integrity#R568 -->
