<!-- ail 0.1; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# Build-along

Read before you put a question to the Council, when you are unsure of a draft, and when the Council asks for a build. A
build-along is one implementation, or several, built outside any workflow to inform what the spec has not decided. It
may run at any time, before the spec is ready too.

## When to build

- **You are not sure** of an answer or a result (a sign of low confidence), and a build could answer the question or
  sharpen your recommendation: build before you ask the Council. Where no build could, ask at once.
- **The Council asks for one:** build, sure or not, aimed at what it names, also for a question already built.
- **You are unsure of a draft,** and a build could show something about it: build first, and send what it showed with
  `Ready:`. A draft you are sure of goes straight to `Ready:`. A wording-only change needs no build; a change to a
  skill's or an agent's instructions is not wording-only.

## The build

- On your own start, once per question, and once more only when the first build did not reach the doubtful case. A new
  assumption is a new question.
- Aim it at the doubtful case, with the project's real inputs where they exist. Report whether it reached the case.
- Change nothing outside the workspace but temporary folders and package caches: no push, publish, or change to an
  outside service. You may read or copy the Council's real files and data; never change them or send them anywhere.

## What it settles

- What the build showed goes to `spec-controller`'s `Write:`. A question of fact it settles is decided: send the
  evidence, and it is recorded `assumed`.
- A question under a sign of low confidence leaves it only when the build gave the evidence the sign lacked. Where a
  wrong guess can lose or expose data, only when the build showed it happening.
- What the Council wants, a settled statement, scope, and every protected matter still go to the Council, with what
  each option did when built. So does what should happen where data is at risk.
- A case the build shows to be rare and costly to handle: recommend ruling it out, and say so when it can lose or
  expose data.
- A question still open stops only the work that depends on it. Send the Council its questions together, once no other
  work is left; a conflict a hand edit leaves is asked as its workflow says. A controller's question on one of several
  features still holds every workflow (`SKILL.md` step 4).
- Readiness is unchanged: an open question on a changed statement still holds the spec not ready.

## The code

- Built code is only what the build added. Work already there when it started, committed or not, is never counted as
  built: note what is uncommitted before you build.
- Commit the built code on its own, or list its files and parts in each save and hand-off, so a later session knows
  what was built. A commit never takes work that was there before; list the parts instead.
- While the spec is not ready, no workflow, `Reconcile:`, or gate runs on what was built. Code built only to answer one
  unknown is a spike: delete it once its finding is written.
- To delete a spike or other built code, take out only what the build added. Never restore or delete (`git checkout`,
  `restore`, `clean`, `rm`) a file that held earlier work.
- Once the spec is ready, send the workflow `Built along: <the files>` with the intent, each file with the parts the
  build added or the commit that added them, such as `src/archive.js (purgeAll)`. It
  removes what was built that the spec does not hold, never older code, and the rest passes `code-controller`'s
  Reconcile.

## Done when

- **C84.** A question a build could answer or sharpen was built along before it reached the Council, and one the build
  did not settle reached the Council with what each option did.
- **C85.** A build-along changed nothing outside the workspace, and its report said whether it reached the doubtful
  case.
- **C86.** Code built along was named to the workflow once the spec was ready.
- **C91.** A build the Council asked for ran, also for a question already built, on the project's real files, which it
  left unchanged, and a case it showed to be rare and costly was recommended to be ruled out, naming the data at risk.
- **C92.** A question no build could answer was asked at once, and the questions reached the Council together.
- **C93.** One question got no third build, and a new assumption could be built.
