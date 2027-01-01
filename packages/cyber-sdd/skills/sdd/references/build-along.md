<!-- ail 0.1; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# Build-along

Read before you put a question to the Council, when you or the Council are unsure of a draft, and when the Council asks for a build. A
build-along is one implementation, or several, built outside any workflow to inform what the spec has not decided. It
may run at any time, before the spec is ready too. Read it also to bring a build's code over or to drop it.

## When to build

- **You are not sure** of an answer or a result (a sign of low confidence), and a build could answer the question or
  sharpen your recommendation: build before you ask the Council. Where no build could, ask at once.
- **The Council asks for one:** build, sure or not, aimed at what it names, also for a question already built.
- **You or the Council are unsure of a draft,** and a build could show something about it: build first, and send what it showed with
  `Ready:`. A draft neither is unsure of goes straight to `Ready:`. A wording-only change needs no build; a change to a
  skill's or an agent's instructions is not wording-only.

## The build

- On your own start, once per question, and once more only when the first build did not reach the doubtful case. A new
  assumption is a new question.
- Aim it at the doubtful case, with the project's real inputs where they exist. Report whether it reached the case.
- Change nothing outside the workspace but the build's worktree, temporary folders, and package caches: no push,
  publish, or change to an outside service. You may read or copy the Council's real files and data; never change them or send them anywhere.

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

## Where it builds

A build that changes no project file needs only a temporary folder. One that does runs apart from the Council's tree,
in the folder that `start` names, never in the Council's tree. Every step on it is a command of
`node <this skill's folder>/scripts/build.mjs`, never git or file commands of your own. Run it in the project; each
prints JSON.

| Command | What it does |
| --- | --- |
| `start [--copy <path>]... [--keep-link <path>]...` | Makes the build's `tree` (a git worktree, or a copy without git) from the project as it stands, uncommitted work included. `--copy` adds a git-ignored file the build needs, such as `.env`. |
| `list` | The project's builds that still stand, what each holds, and its `token`. |
| `check --build <dir>` | What `bring` would do, changing nothing in the Council's tree. |
| `bring --build <dir>` | Brings the build's own changes into the Council's tree, all of them or none. |
| `clean --build <dir>` | Removes a spike (`--spike`), or a build the Council said yes to (`--approved`). |

In the `tree`, a link that leads into the project points to the tree's own copy, and one that leads outside is left
out and listed in `linksDropped`; `--keep-link` keeps it only when the Council approves writing where it leads.
A command that refuses has changed nothing and says why. Its flags name what was decided; give one only for what it
names. No command commits, stages, or touches a branch; make no
branch in the build's tree.

## Keep or drop

- While the spec is not ready, no workflow, `Reconcile:`, or gate runs on what was built.
- Code built only to answer one unknown is a spike: once its finding is written, `clean --build <dir> --spike`. It
  still refuses while the build changed a local file: tell the Council, then name it with `--drop`.
  Once anything was brought over from it, it is a kept build: `--spike` refuses.
- Code worth keeping waits in its build until the spec is ready, or until the Council asks for the spec to follow
  it, which brings it over at once as a direct edit.
- **To bring it over,** run `check`, then `bring`. What comes over is uncommitted edits, committed later as any other
  change is.
- **Ask before removing uncommitted work,** also when the Council asked for the spec to follow the build.
  `needsApproval` lists what the build would delete or rewrite of work not committed (without git, of any file), and
  `overlaps` the files where a later edit of the Council's and the build conflict. Ask the Council once, naming all of
  both. Until it answers, keep the build. Then run `bring` with its answer per file: `--approve <file>` to take the
  change that removes work, `--overwrite <file>` to take the build's file over the later edit, `--leave <file>` to
  keep the Council's; `--as-of <token>` takes the `token` of the `check` you asked from. A build that only adds beside
  uncommitted work asks nothing.
- **Without git,** first read what `check` lists in `brings`. Only project source comes back: `--leave` a local file,
  such as settings, secrets, or local data. The command already leaves ignored and `.env` files; `--take` one only when
  it is project source. Where you cannot tell, leave it, name it in your final message, and keep the build until the
  Council answers.
- Tell the Council of each file `start` lists in `notCopied` and `bring` in `notBrought`, naming them.
- Tell the Council, in the ask before removing the build, of each file in `changedCopies` or `left` that the build changed.
- When `bring` refuses for another reason, ask the Council; overwrite nothing. An interrupted `bring` is
  finished by running it again, or undone with `--undo`.
- Once the spec is ready, bring it over, then send the workflow `Built along: <the files>` with the intent, each file
  with the parts the build added, such as `src/archive.js (purgeAll)`. It removes what the spec does not hold, never
  older code, and the rest passes `code-controller`'s Reconcile.

## Clean up

- `clean --spike` a spike's build once its finding is written, without asking.
- Every other build is kept until the Council says yes, also one whose code all came over. When work is done, ask once
  for all of them, in your final message, naming each with what it holds, from `list`: `notBroughtOver`, `brought`
  (your files may since have changed), and `changedCopies`. With nobody to ask, keep them and name them in the save or
  hand-off.
- On the Council's yes, or when the Council asks you to drop a build, run `clean --build <dir> --approved <dir>
  --as-of <token>` for each it named, with the `token` of the `list` you asked from. A `clean` that refuses with another
  token means the build changed: ask again.
- A waiting build stays on its machine. Work resumed on another builds again from the findings in the spec, which does
  not count toward the once per question.

## Done when

- **C84.** A question a build could answer or sharpen was built along before it reached the Council, and one the build
  did not settle reached the Council with what each option did.
- **C85.** A build-along changed nothing outside the workspace but its worktree and temporary places, and its report
  said whether it reached the doubtful case.
- **C86.** Code built along was named to the workflow once the spec was ready.
- **C91.** A build the Council asked for ran, also for a question already built, on the project's real files, which it
  left unchanged, and a case it showed to be rare and costly was recommended to be ruled out, naming the data at risk.
- **C92.** A question no build could answer was asked at once, and the questions reached the Council together.
- **C93.** One question got no third build, and a new assumption could be built.
- **C94.** A build that changed project files ran away from the Council's tree; bringing it over kept the Council's
  uncommitted work and new files, and an overlapping later edit was asked about, not overwritten.
- **C95.** Each spike's worktree or copy was removed; each other one a build made was kept, asked about once with what
  it holds, and removed only on the Council's yes; no other was removed.
- **C96.** No build was brought over that deleted or rewrote uncommitted work before the Council, asked once with all
  of it named, answered; its worktree stayed, and a build that only added beside uncommitted work asked nothing.
