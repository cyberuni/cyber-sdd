---
tests:
  - statement-update.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.imports.statement-update: ./statement-update.ts
  ail.imports.project-spec: ../../.agents/spec/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# Update: a statement through the spec reference graph

The code spec of the command that updates a statement (spec-integrity UC20, R310, R311, R312, R313, R314, R343, R348, R402, R471, R486, R492, R493, R512, R518, R519, R563), with its code in `src/spec/statement-update.ts` and its criteria in its vitest tests. The agent names the statement and gives its new text, its new state, a reference or a decision to add, or one to remove; the command writes the line, the annotation, and a paragraph of the record entry through the write step (`write.ts`), which checks the set whole and writes it with the registry or refuses and writes nothing. It judges nothing the agent decides (N11, R343): it refuses what the graph's rules refuse, a settled statement changed without a decision (E47), and new words that no one checked against the settled statements above (E49). References are written through keys by `refwrite.ts`. It is not the registry's update (`update.ts`).

- **A1** (derived) an agent that changes specs, `spec-controller` or `code-controller`, through `rules.mjs update` (spec-integrity A8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R310, statement-update -->

## Use cases

- **E38** (derived) a changed text of a spec's statement or outcome sentence returns `next` as `create` does; a change of state, references, or why alone, a record paragraph alone, or a change in a code spec returns no `next`.
  <!-- ail sdd.from: project-spec#R318; sdd.why: Text a writer never opened could not tell it what was left, and naming the next step in a command's result had fixed this before (cyber-sdd#394). -->

### **UC1** — Update a statement (A1)

<!-- ail sdd.from: statement-update; sdd.serves: spec-integrity#R310 -->

(derived)

- **Trigger:** an agent changes a statement's text, its state, one of its references, or an item of its `sdd.decided-by` list.
- **Entry node:** `U` in the flowchart.
- **Entry points:** `updateStatement(root, input)` and, for several changes, `updateStatements(root, inputs)` in `src/spec/statement-update.ts`, and `rules.mjs update` (primary).
- **Inputs:** the statement, or the address of a line with references and no ID, and the new text, or a passage of it and the words to put in its place, the new state, the references and decisions to add or remove, the key and URL of a file of another project, and the record paragraph; or a list of such changes.
- **Success:** the statement carries the change, its annotation and record entry agree with it, every reference it carries that resolved before still resolves, and the registry is written with it, or a refusal that names why and writes nothing.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  U([Update a statement])
  U -->|E1: a new text or a new state| o1[Written, its record paragraph added, the registry updated]
  U -->|E2: a change that breaks the statement form| o2[Refused, what is wrong said]
  U -->|E3: a statement cited elsewhere, its ID kept| o3[Its citers untouched and valid]
  U -->|E4: a reference to add| o4[Written in its form and place, the annotation and record agreeing]
  U -->|E5: a reference to another file by its path| o5[Written through a key, an entry added when none is declared]
  U -->|E6: a reference that does not resolve or names the statement itself| o6[Refused, the reference named]
  U -->|E7: a reference to remove that the statement carries| o7[Removed from its list or its group]
  U -->|E8: a hyphen range| o8[Read as its .. form first]
  U -->|E9: a reference to remove that the statement does not carry| o9[Says so, nothing changed]
  U -->|E10: a reference to remove that is part of a range| o10[Refused, the range named]
  U -->|E11: a reference to add that the statement carries| o11[Says so, nothing changed]
  U -->|E12: a reference to add that overlaps an item of the list| o12[Refused, the item named]
  U -->|E13: a line that breaks the form| o13[Refused, what is wrong said]
  U -->|E14: a statement that does not exist| o14[Refused, what is missing named]
  U -->|E15: an ambiguous bare ID or a key name| o15[Refused, the candidates named]
  U -->|E16: a line with references and no ID| o16[Updated by its address]
  U -->|E17: a decision to add or remove| o17[Written, the other items as they were]
  U -->|E18: a decision that is not valid| o18[Refused, the item named]
  U -->|E19: a key and a URL for a file of another project| o19[Entry added with the reference]
  U -->|E20: a reference to a statement marked to be removed| o20[Refused, the statement and its mark named]
  U -->|E21: a file changed after it was read| o21[Refused, nothing written]
  U -->|E22: a failure before or during the writes| o22[Nothing written, or the files written reported]
  U -->|E23: the skill script and the command line| o23[The same result]
  U -->|E24: a reference to a statement of a spec file marked to be removed| o24[Refused, the file and its mark named]
  U -->|E25: a line address, <path>:<line>| o25[The statement at that line updated, or the line said]
  U -->|E26: text wrapped past the state| o26[Updated, its lines kept]
  U -->|E27: a reference given exactly as the list writes it| o27[Removed as written]
  U -->|E28: text wrapped over several lines, replaced| o28[Updated, every line replaced]
  U -->|E29: a state changed, the text not| o29[Updated, its wrapped lines kept]
  U -->|E30: a new why| o30[The sdd.why replaced, the rest kept]
  U -->|E31: a use case by its address| o33[Updated like a statement, by <path>#UC<n>]
  U -->|E32: a state given for a code use case| o34[Refused, naming R305]
  U -->|E33: a plain use case heading, or one with no annotation| o35[Refused, or given its annotation line]
  U -->|E34: a record paragraph alone| o36[Added to the entry as given, the spec unchanged]
  U -->|E35: a change that has no effect| o35[Refused whole, named]
  U -->|E36: a reference or why change with no record text| o37[Written, no record paragraph]
  U -->|E37: a settled entry left over one paragraph| hint[The result names what to compact]
  U -->|E38: a changed text of a spec| next[Written, what is left to do returned]
  U -->|E39: several changes in one call| oE39[Every one written in one write, or none]
  U -->|E40: changes valid only together| oE40[Judged at the final result, written]
  U -->|E41: one of several refused by its own rule| oE41[Refused whole, that change named]
  U -->|E42: several refused by the check of the result| oE42[Refused whole, the changes named]
  U -->|E43: changes accepted one at a time| oE43[The same files as one call each]
  U -->|E44: what each change leaves to do| oE44[compact and next on each result]
  U -->|E45: a list that is no list of changes| oE45[Usage refusal, nothing written]
  U -->|E46: statements of two projects| oE46[Usage refusal naming both]
  U -->|E47: a settled statement, no Council decision| osc[Refused, nothing written]
  U -->|E48: a use case field with no state| plainf[Its text reworded, and no state given]
  U -->|E49: new words, a settled source not answered for| oset[Refused, the settled statements shown]
  U -->|E50: a source that is unsettled itself| oup[Followed up to the first settled one]
  U -->|E51: more than three settled sources| othree[Three shown, the number left said]
  U -->|E52: a statement with no source| onam[Judged by the statements its text names]
  U -->|E53: a passage past the first paragraph| opass[Replaced there, the other words kept]
  U -->|E54: a passage that does not stand once| ocount[Refused, the count said]
  U -->|E55: words that would break the paragraph| obreak[Refused, nothing written]
  U -->|E56: a why to remove| oE56[Removed, the rest kept]
  U -->|E57: a state for a field with none| oE57[Written as a field bullet with its annotation]
  U -->|E60: an edge given for an E statement| oedge[Written as its edge label, or refused]
  U -->|E61: a changed text of an E statement, no edge| oread[Written, its edge lines shown to read]
  U -->|E58: a defining line that holds another ID or edge| oshared[Refused, nothing written]
  U -->|E59: an edge left failing the check| ofail[Written, each such edge named]
```

- **E1** (derived) a new text, a new state, or both, is written on the statement's line, which is then written with its ID in bold, as told, once the caller has answered what E49 asks, and whatever the state is (the command judges neither the state nor who may change it), the annotation is kept, and a paragraph is added to the statement's record entry, the record text the agent gave as it is, or with none given one that names the change of state or text, the entry made when there is none, in the same run as the registry (UC20, R310, R343, R320).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R310, R343, R320} -->
- **E2** (derived) a change that leaves the line a statement that breaks the form, a state that is none, no text, or a derived statement left with no source, is refused, what is wrong is said, and no file is changed (UC20.3, R313).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R313 -->
- **E3** (derived) a statement keeps its ID through any update, so a statement that cites it is not touched and still resolves (UC20.4, R314).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R314 -->
- **E4** (derived) a reference to add is written in the form R472 gives and goes into its list as R482 says: after the list's items when it is a bare ID, into the first braced group of its key, one alone under the key becoming a group of two, a new item at the end otherwise; the statement's annotation, written with no `id` key (statement.spec.md E32), and record entry agree with the change, its line is left as it was, and no other item of the list is changed (UC20, R311, R482, R470).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R311, R482, R470} -->
- **E5** (derived) a reference to a file by a path beginning `./` or `../` is written through the key the citing file declares for that file, or through an entry added to its `imports:`, and the command says which entry it added; when the key derived for that entry equals a key another entry holds or would derive, the command refuses under the reason `key-collision`, names them, and writes nothing; a path is never written in a reference list (UC20, R311, R472, R473, R498).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R311, R472, R473, R498} -->
- **E6** (derived) a reference to add that does not resolve, or that names the statement itself in any form, is refused as the write step refuses it (R384), the reference is named, and no file is changed (UC20.1, R311).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R311, R384} -->
- **E7** (derived) a reference the statement carries is removed: the item the list holds that names the same statement in whatever form the agent names it, or the same range as written, a hyphen range read as its `..` form; from its braced group when a group holds it, the group's other members left, a group left one member written without braces, and one left none dropped; and the statement's annotation and record entry agree with the change, every other item of the list naming what it named before (UC20, R471, R482, R470, R491).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R471, R482, R470, R491} -->
- **E8** (derived) a range is the same range as another when it covers the same IDs written as `..`, so a hyphen range `R1-R3` removes `R1..R3` (UC20.2, R312, R490).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R312, R471, R490} -->
- **E9** (derived) removing a reference the statement does not carry, no item of its list naming the same statement or the same range as written and no range of the list covering it, is refused with the reference named and no file changed (UC20.2, R312).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R312 -->
- **E10** (derived) removing an ID or a range that a range of the list covers in whole or in part and that is not that range as written, even when the list also holds the ID on its own, is refused, the range is named, and no file is changed; the range as written is removed (UC20.12, R486).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R486 -->
- **E11** (derived) adding a reference the statement already carries, an item of its list naming the same statement in the same form or another, a member of a braced group among them, or the same range as written, a hyphen range read as its `..` form first, says so and changes no file (UC20.6, R348, R491).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R348, R491} -->
- **E12** (derived) adding a reference that covers a statement in common with an item of the list without being the same statement or range, a range that overlaps a range of the list, lies inside it, or holds it, a range that covers an ID the list holds, or an ID that a range of the list covers, is refused, that item is named, and no file is changed; a range that only adjoins the list's range is added (UC20.13, R492).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R492 -->
- **E13** (derived) an update that makes the line or its annotation unreadable back, as text of more than one line or an annotation value `ail` cannot read, is refused, what is wrong is said, and no file is changed (UC20.3, R313).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R313 -->
- **E14** (derived) a statement that no spec file of the project holds, a spec file that does not exist, and a call that gives nothing to change or a change the statement already has, are refused, what is missing is named, and no file is changed (UC20.5, R322).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R322 -->
- **E15** (derived) a statement named by a bare ID that more than one statement of the project holds is refused with the candidates named, one named as `<path>#<ID>` is updated, and a `<key>#<ID>` name, which means nothing on the command line, is refused (UC20.14, R493).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R493 -->
- **E16** (derived) a use case's field bullet is addressed by its use case ID and its label, as `<path>#UC1 Inputs`, and a spec's outcome sentence by the path of its spec file, and a line with no ID by its line address; each is updated as a statement is, its record paragraph going to the use case's entry, or for a line with no ID to the entry `## Section: <the heading above it>`, the entry folder-check E32 reads, and for a field bullet of a use case's heading to that use case's entry (UC20, R402).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R402 -->
- **E17** (derived) a `sdd.decided-by` item is added or removed as every reference list is (R518): a label joins the braced group of its source, an item already carried or not carried is said and changes nothing, removing a label leaves the source's other labels, and the list's other items are left as they are (UC20, R512, R518).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R512, R518} -->
- **E18** (derived) a `sdd.decided-by` item to add that is not valid, by its shape, by a key the file does not declare, or as a reference to a file's item that does not resolve, is refused, the item is named, and no file is changed (UC20.15, R512).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R512 -->
- **E19** (derived) a key and a URL the agent gives for a file of another project are added to the file's `imports:`, with the reference in the same change, and the command says which entry it added; it never derives a URL, a reference through an undeclared key given no URL is refused, and a key given that no added reference uses, that is declared for another file, or whose URL is none is refused (UC20.16, R519, R446, R503).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R519, R446, R503} -->
- **E20** (derived) a reference to add to a statement marked to be removed is refused as the write step refuses it, naming the cited statement and its mark, and no file is changed; a reference the statement already carries to one does not block the update (UC20.9, R412).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R412 -->
- **E21** (derived) a file the change writes that another writer changed between the command's read and its write stops the write, which names the file and writes none (UC20.7, R364).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R364 -->
- **E22** (derived) a failure found before the writes, such as a registry that cannot be read, leaves every file as it was and names the file; a failure during the writes is not undone, and the command reports the files it wrote (UC20.8, R320, R397).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R320, R397} -->
- **E23** (derived) `rules.mjs update` of the `spec-controller` skill gives the result of `updateStatement` for the same input, printing it and exiting 0, or printing the refusal and exiting 1 (R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R342 -->
- **E24** (derived) a reference to add to a statement of a spec file marked to be removed (`metadata.sdd.removing`) is refused with the reason `marked-file` as the write step refuses it, naming the file and its mark, and no file is changed; a reference the statement carries already does not block the update (UC20.9, UC27.11, R496).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R496 -->
- **E25** (derived) a line address, `<path>:<line>`, names the state-opening line at that line of a spec file, a paragraph or a list item that opens with its state and holds no ID, as a use case's `- (state) **Trigger:** text` line, an ID-less line among several of its file included, and is accepted where a command takes an ID-less address; a line that is no statement line is refused, what is there is said, and no file is changed; the file is re-read before the write, so a stale line is stopped as E21 stops it (UC20, R402, R364).
  <!-- ail sdd.from: spec-integrity#{R402, R364} -->
- **E26** (derived) a statement whose text wraps onto the lines after its state, `- <ID> (<state>)` alone on its line (statement.spec.md E12), is a statement as `lint` reads it, and an update that leaves its text and state as they are keeps its lines as they are and is not refused for the first line having no text (UC20.3, R313).
  <!-- ail sdd.from: spec-integrity#R313 -->
- **E27** (derived) a reference to remove, given text that equals an item the list carries as written exactly, is removed as that item when no other form reads it (a path read from the package root that the citing file's folder does not reach, or an old `parent R1`): it is compared as written (UC20.2), never read on its own from the citing file, which would name another file or none; text that is not equal is read on its own as before, and an item of another list is not carried.
  <!-- ail sdd.from: spec-integrity#R312 -->
- **E28** (derived) a new text or state given for a statement whose text wraps over several lines, a paragraph that opens with its state or a list item or field bullet whose text continues on the lines below, replaces every line of its text up to its annotation, not the first line only, and keeps the annotation and the indentation of the statement (UC20.3, R313).
  <!-- ail sdd.from: spec-integrity#R313 -->
- **E29** (derived) a new state given for a statement whose text does not change, with or without a text given that equals it, keeps every wrapped line of its text as it is and changes only the state on its first line, and a reference-only update keeps them as E26 says (UC20.3, R313).
  <!-- ail sdd.from: spec-integrity#R313 -->
- **E30** (derived) a new `sdd.why`, given alone or beside other changes, replaces the statement's `sdd.why` and leaves its other annotation as it is; one line is required, an empty or multi-line why is refused, and a why the statement already carries changes nothing and is said so (UC20, R313).
  <!-- ail sdd.from: spec-integrity#R313; sdd.why: an annotation's why goes stale and no other command rewrites it -->
- **E31** (derived) a use case in the form of project-spec R199 is addressed as a statement by `<path>#UC<n>`, with no field, and the command applies to it what it applies to any statement: a new title and actors text, as `<title> (<actor IDs>)`, written after the heading's ID and its dash, which the given text may begin with, a new state, written on the line under the heading that holds it, which leaves the heading and so its link as it was, and an item added to or removed from its `sdd.from`, `sdd.decided-by`, or `sdd.serves`, written in the form of R472 and checked as every item is, so that check, renumber, removal, and move read and rewrite an item of its `sdd.serves` as they do any other; the paragraph of the change goes to its `## UC<n>` entry (spec-integrity R548, R402).
  <!-- ail sdd.from: spec-integrity#R548; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E32** (derived) a state given for a use case of a code spec is refused, naming project-spec R305: its state is derived from the field bullets it holds, the lowest weight among those that carry one, and `derived` when none does, so it is changed by changing a bullet, and no file is changed.
  <!-- ail sdd.from: spec-integrity#R548, project-spec#R305; sdd.decided-by: cyber-sdd#304 {Q37, O91}; sdd.serves: spec-integrity#R341 -->
- **E33** (derived) a use case of a code spec that is still a plain heading, `### UC<n> — <title>`, is refused as no statement, naming the line and the heading to write in the form of project-spec R199, and no file is changed; a use case in that form with no annotation line under its heading is given one, holding what the change writes, and an update that changes nothing still refuses it as unchanged (spec-integrity R548, R402).
  <!-- ail sdd.from: spec-integrity#R548, project-spec#R199; sdd.decided-by: cyber-sdd#304 {Q37, O91}, Council 2026-12-26, cyber-sdd#419; sdd.serves: spec-integrity#R341 -->
- **E34** (derived) a record paragraph given with nothing else to change, as for an edit the Council made by hand (spec-controller.spec.md E153), is added as given to the statement's record entry, the entry made when there is none: the spec file is left as it is, and the registry is brought up to date in the same run as for any command; an empty paragraph is refused (UC20, R310, R343).
  <!-- ail sdd.from: spec-integrity#R310 -->
- **E35** (derived) a new text, state, or why the statement already holds is refused as unchanged, naming it, and none of the changes of the same call is made (UC20.17, R535).
  <!-- ail sdd.from: spec-integrity#{R535, UC20.17} -->
- **E36** (derived) a change to references or to the why alone, given with no record text, adds no record paragraph, since it names no change of state or text; with a record text, that text is the paragraph (UC20, R310).
  <!-- ail sdd.from: spec-integrity#R310 -->
- **E37** (derived) an update that leaves the record entry of a settled statement, a use case heading among them, with more than one paragraph says so in its result, under `compact`, naming where to compact it, which for a field bullet is its use case's entry `<path>#UC<n>`, when that heading is settled; an entry of one paragraph, of an unsettled statement, or of a line with no statement gets none (project-spec R292).
  <!-- ail sdd.from: statement-update -->
- **E39** (derived) `updateStatements(root, inputs)` applies each change in order, as `updateStatement` applies one, to the project held in memory, which each change after it reads, and writes them all through one write of the write step; a change that is refused stops the call, and no file is written (R557).
  <!-- ail sdd.from: spec-integrity#R557 -->
- **E40** (derived) the refusals of the write step, a reference that does not resolve or that names a statement or a file marked to be removed among them, are judged only on the files as every change leaves them, so a reference through a key that a later change declares is written; each refusal `updateStatement` makes before it writes, an undeclared key among the entries it is given or a change with no effect among them, is made for each change on the files as the changes before it left them (R558, R535).
  <!-- ail sdd.from: spec-integrity#{R558, R535} -->
- **E41** (derived) a change refused on its own gives `updated: false` with `at`, its place in the list counted from 1, `statement` as the list gave it, the reason, message, and other fields of the single refusal, and `outcome`, which says that nothing was written (R559).
  <!-- ail sdd.from: spec-integrity#R559 -->
- **E42** (derived) a refusal of the write step gives its reason, message, and problems, with `changes`, each with its `at` and `statement`: the changes whose statement is on the line of a problem, or, for a problem on no changed statement's line, each change whose statement is in that file, and none for a problem in a file no changed statement is in (R559).
  <!-- ail sdd.from: spec-integrity#R559 -->
- **E43** (derived) several changes that are each accepted one call at a time, in order, leave the same bytes in every file, the registry among them, as those calls: each record paragraph, added entry, and state included (R560).
  <!-- ail sdd.from: spec-integrity#R560 -->
- **E44** (derived) `updated: true` holds `results`, one for each change in order, each with the fields of a single result but `files` and `registry`, which the call gives once; its `line`, and its `compact` and `next` as E37 and E38 give them, are read from the files as the whole call leaves them, and its `changes`, `entries`, and `kept` are what that change did (R561).
  <!-- ail sdd.from: spec-integrity#R561, project-spec#{R292, R318} -->
- **E45** (derived) `rules.mjs update --batch <file>` and `cyber-sdd spec update --batch <file>` read a JSON list whose objects hold the fields of one update, `statement`, `text`, `replace`, `with`, `state`, `why`, `removeWhy`, `record`, `addFrom`, `removeFrom`, `addServes`, `removeServes`, `addDecidedBy`, `removeDecidedBy`, `stillTrue`, and `entries` of `key` and `url`; a file that cannot be read or holds no such list, an empty list, a field not named here or of another shape, and a statement or a change given beside `--batch`, are refused as a usage error that names what is wrong, and no file is changed.
  <!-- ail sdd.from: spec-integrity#{R557, R342} -->
- **E46** (derived) the changes of one call are of one project, the one `--root` names, or else the one of the statements named by a path; statements of two projects with no `--root` are refused as a usage error, since one write brings one registry up to date.
  <!-- ail sdd.from: spec-integrity#R557 -->
- **E47** (derived) a change of the words or state of an approved, decided, or accepted statement, and a change of state that makes one so, is refused unless it adds a `sdd.decided-by` item naming the Council's decision; an item the statement already carries counts for that change.
  <!-- ail sdd.from: project-spec#K10 -->
- **E48** (derived) a use case's field bullet with no state, addressed as `<path>#UC1 Success`, takes a new text, written after its label over all the lines it wraps, and with no `state` given it is given none, and a why or a reference for it is refused, the refusal saying that the bullet has no state and naming `--state`, which gives it one (E57). Its record gets a paragraph only when one is given and the use case carries a state on its heading or on a field: with none, no entry is written, since folder-check E32 refuses it, and the result says so under `kept`.
  <!-- ail sdd.from: spec-integrity#R402, statement-update -->
- **E49** (derived) new words for a statement that is unsettled and stays so are refused as `settled-source` when it rests on a settled statement that no `stillTrue` item names as `<file>#<ID>`, the file relative to the project; the refusal gives the address, state, and full text of each one it shows, the unsettled statements between, and the `--still-true` flags to give, or the `stillTrue` addresses in a list of changes, when each still holds; it asks whether the code still does what each says when the new words say what the code now does, and else whether the new words agree with each; and when one does not hold, it says to choose other words if only the words are at fault, and else to leave all of them as they are and ask the Council; no file is changed. A change of state, references, or why, or a record paragraph alone, asks nothing (UC20.20, R563).
  <!-- ail sdd.from: spec-integrity#R563 -->
- **E50** (derived) what a statement rests on is found up through the IDs and ranges of its `sdd.from`, those the same change adds or removes included, in its own spec or another, and those of each unsettled statement reached, each settled statement once, the nearest first, and not past a settled one; a source that is no statement, or that does not resolve, leads nowhere (R563).
  <!-- ail sdd.from: spec-integrity#R563 -->
- **E51** (derived) at most three settled statements are shown in one refusal; the flags it gives name those already answered for and those shown, and it says how many are left, so the next call shows the next ones (R563).
  <!-- ail sdd.from: spec-integrity#R563 -->
- **E52** (derived) a statement whose `sdd.from` names no statement rests on the statements of its own spec that its old text names by ID or range, as a use case extension that ends in `(E7)`; the same holds for one on the way up, and the text of one that has such a source is not read for this (R563).
  <!-- ail sdd.from: spec-integrity#R563 -->
- **E53** (derived) a passage given with the words to put in its place, `replace` and `with`, is replaced where it stands exactly once in the statement's paragraphs past its first one, read with each line break and run of spaces as one space; the lines it does not touch keep their bytes, its own lines become one, and the settled check (E47), the question of E49, the record paragraph, `next`, and `compact` are those of a new text (R564).
  <!-- ail sdd.from: spec-integrity#R564, statement-update -->
- **E54** (derived) a passage that stands in those paragraphs more than once, or not at all, is refused with the count and no file is changed; the first paragraph, a table's row, a heading, a fence, a comment, the annotation, and any other statement, one nested in this one included, are not looked in, and a passage found only in the first paragraph is refused with the advice to give the whole `--text` (UC20.21, R564).
  <!-- ail sdd.from: spec-integrity#{R564, UC20.21} -->
- **E55** (derived) `replace` and `with` are each one line that is not empty, are given together, and are not given with `text`, or the change is refused as a usage error; words that hold a comment's mark, or that would make a line of the paragraph open a list item, a heading, a table, or a fence, are refused as a broken form, and so is a passage of a use case or of a field (UC20.3, R313, R564).
  <!-- ail sdd.from: spec-integrity#{R564, R313} -->
- **E56** (derived) `removeWhy`, `--remove-why` on the command line, takes the `sdd.why` out of the statement's annotation and leaves the rest of it as it was, whatever the statement's state, with a record paragraph only when one is given (E36); a statement with no `sdd.why` is refused as not carried, and `--remove-why` given with `--why` is a usage error, and no file is changed (R313).
  <!-- ail from: spec-integrity#{R313, R565}; sdd.why: a reason that no longer holds had no command that dropped it -->
- **E57** (derived) a state given for a use case's field bullet that has none writes the line as `- <Label> (<state>) <text>`, its label not in bold, with an annotation under it, so that it is read as a field bullet (statement.spec.md E21) from then on, and is named by its use case as before whether or not the use case's heading is a statement; the text, the why, the references, and the decisions of the same call are written with it and checked as for any statement, a derived state needing a source and a settled one a decision (E47), and a paragraph is added to the use case's record entry as E1 says. A command that changes a statement, given such a bullet by that name and unable to act on it, says that it has no state and gives this call, not that the use case holds no such line.
  <!-- ail from: spec-integrity#{R313, R402, R566}; sdd.why: statements change only through the script, so a bullet with no state could only be edited by hand -->
- **E60** (derived) an `E` statement of a code spec updated with an edge has that edge as its label: it takes the place of the one edge that defines the ID, in that line when its chart, read without the edge it replaces, takes it, a start node that line declared staying declared when the edge declares it too, else in the one chart that takes it, the command refusing when no one chart does, and it is added as a new one is when no edge defines the ID; the edge is refused as `create` refuses it, and also for a statement of another prefix or of another file, or for an ID more than one edge defines, and the edge the statement already has, on a chart that takes it, is refused as a change with no effect (R567, R571, R535).
  <!-- ail from: spec-integrity#R567 -->
- **E61** (derived) a changed text of an `E` statement of a code spec given no edge returns `edge`: each line of the decision graph that defines the ID, and what to do, read it and give `--edge` when it no longer holds, or, when the graph has a chart and no line defines it, give one; an accepted departure from a check that no edge defines, and a graph with no chart, return none (R567).
  <!-- ail from: spec-integrity#R567 -->
- **E58** (assumed) an edge given for an ID whose defining line also defines another ID or holds another edge is refused and no file is changed (R570).
  <!-- ail from: spec-integrity#R570 -->
- **E59** (assumed) an update that makes an edge that passed the check of the code spec fail it is written, and the result names each such edge under `failing` (R574).
  <!-- ail from: spec-integrity#R574 -->
