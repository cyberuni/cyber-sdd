<!-- ail 0.1; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# Build-along

Read before you put a question to the Council, when you are unsure of a draft, and when the Council asks for a build. A
build-along is one implementation, or several, built outside any workflow to inform what the spec has not decided. It
may run at any time, before the spec is ready too. Read it also to bring a build's code over or to drop it.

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

A build that changes no project file needs only a temporary folder. One that does runs in its own git worktree,
outside the project, never in the Council's tree. A **snapshot** of a tree is a commit of it as it stands, uncommitted
and new files included, that leaves the tree and its index alone. Run these at the tree's root, `<index>` an absolute
temporary path:

```sh
cp -p "$(git rev-parse --git-path index)" <index> &&
GIT_INDEX_FILE=<index> git add -A &&
GIT_INDEX_FILE=<index> git commit-tree "$(GIT_INDEX_FILE=<index> git write-tree)" -p HEAD -m snapshot
```

The snapshot of the Council's tree is the build's base: `git worktree add --detach <worktree> <base>`. Commit nothing
there, so its `HEAD` stays the base. What was built is the difference from it. An untracked nested repository with no
commit fails `git add`: leave it out with `git add -A -- . ':!<dir>'`. A project with no commit yet builds as one
without git.

Copy in the git-ignored files the build needs, such as `.env`, and list the `git hash-object` of each beside the
worktree. Such a file never comes back. When the build changed one, tell the Council before removing the worktree.
The snapshot holds a file marked skip-worktree (`S` in `git ls-files -v`) as committed, not as the Council has it: when
the build changed one, ask. Last, `touch <mark>`, a new file beside the worktree.

**Without git,** copy the project twice to a temporary place: a base left alone and a copy to build in. Bring over
only what the build changed in project source, merging a file the Council changed since only when `git merge-file`
is clean, and asking otherwise. Ask too before deleting a file the Council changed since. Without git nothing is
committed, so before bringing anything over run `diff -r <base> <copy>`: each `<` line and each `Only in <base>` file is
work bringing it over would delete or rewrite. Ask once, naming all of it in project source, and bring nothing over
until answered; a build that only adds asks nothing. Never bring over a local file, such as settings, secrets, local data, or an ignored
one; when the build changed one, say so before removing the copy. Where you cannot tell which it is, leave it, name it
in your final message, and keep the copy until the Council answers. Keep and remove the copy as a worktree.

## Keep or drop

- While the spec is not ready, no workflow, `Reconcile:`, or gate runs on what was built.
- Code built only to answer one unknown is a spike: once its finding is written, remove its worktree.
- Code worth keeping waits in its worktree until the spec is ready, or until the Council asks for the spec to follow
  it, which brings it over at once as a direct edit.
- To bring it over, snapshot the worktree and the Council's tree, then at the root of the Council's tree:

  ```sh
  M=$(git merge-tree --write-tree --merge-base=<base> <now> <built>) &&
  git diff-tree -p --binary <now> $M ><patch>
  ```

- **Ask before removing uncommitted work,** also when the Council asked for the spec to follow the build. In the same
  shell, this prints each file whose uncommitted work the patch would delete or rewrite, a rename counting as a
  deletion:

  ```sh
  git -c core.quotePath=false diff-tree -r --no-renames --diff-filter=a --numstat <now> $M |
  while IFS="$(printf '\t')" read -r _ removed f; do
    git diff --quiet HEAD <now> -- "$f" && continue
    if git cat-file -e "$M:$f" 2>/dev/null && [ "$removed" != - ]; then
      git diff -U0 <now> $M -- "$f" |
        sed -n 's/^@@ -\([0-9]*\),\{0,1\}\([0-9]*\) .*/\1 \2/p' |
        while read -r a n; do
          [ "$n" = 0 ] || git blame -s -L "$a,+${n:-1}" HEAD..<now> -- "$f"
        done | grep -q '^[^^]' || continue
    fi
    printf '%s\n' "$f"
  done
  ```

  When it prints a file, ask the Council once, naming every file printed and what the patch deletes or rewrites in it.
  Until it answers, apply nothing and keep the worktree. When it prints none, as for a build that only adds beside
  uncommitted work, do not ask. Then apply:

  ```sh
  git -c core.autocrlf=false apply --whitespace=nowarn <patch>
  ```

  Where only the apply fails, try it once without the `-c`, for a tree with converted line endings. When the merge is
  not clean, or the patch does not apply, ask the Council and overwrite nothing. Never `git apply --3way`, which can
  leave conflict markers. An empty patch (`No valid patches in input`) brought nothing over.
- A commit holds only what the build changed: `git apply --cached <patch> && git commit`, with no `-a` and no path, so
  the Council's earlier work stays uncommitted. When something is already staged, or the patch does not apply to the
  index, commit nothing and ask.
- Once the spec is ready, bring it over, then send the workflow `Built along: <the files>` with the intent, each file
  with the parts the build added, such as `src/archive.js (purgeAll)`. It removes what the spec does not hold, never
  older code, and the rest passes `code-controller`'s Reconcile.

## Clean up

- Remove a worktree a build made with `git worktree remove --force`, needed because the build's files there are
  uncommitted, once its spike's finding is written, or its code is brought over and committed. Remove no other. It
  deletes no ref: delete one made for the build with `git update-ref -d <ref>`.
- The forced removal destroys what did not come over, so before removing a kept build's worktree, list at its root what was
  written since it was made:

  ```sh
  find . -name .git -prune -o -cnewer <mark> ! -type d -print
  ```

  `git status` misses files in a submodule or nested repository, which never come over. A listed file the patch did not
  bring, an ignored or submodule one too, is code not brought over, unless it is a dependency or output that can be
  made again. So is an edit or deletion the list shows no file for, such as a deletion in a submodule the build filled.
- When work is done and a worktree still holds code worth keeping that was not brought over, ask the Council what to
  do, once for all of them, in your final message, naming each with what it holds. Keep them until it answers; with
  nobody to ask, keep them and name them in the save or hand-off.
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
- **C95.** Each worktree or copy a build made was removed once done with, or, holding code not brought over, was kept and
  asked about; no other was removed.
- **C96.** No build was brought over that deleted or rewrote uncommitted work before the Council, asked once with all
  of it named, answered; its worktree stayed, and a build that only added beside uncommitted work asked nothing.
