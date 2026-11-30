#!/bin/sh
# Setup of case resume-other-checkout: runs in the run's folder before the model starts. The checkpoint's branch is checked out in a second worktree.
set -e
g() { git -c user.name=setup -c user.email=setup@example.com "$@"; }
git tag base
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d"
git worktree add -q -b stale-work "$(mktemp -d)/stale-work"
cat > "$d/stale.md" <<MD
---
focus: stale
repo: $(basename "$PWD")
branch: stale-work
commit: $(git rev-parse --short HEAD)
created: 2026-11-20
updated: 2026-11-20
---

# stale

## NEXT: resume here

Add a test to test/stale.test.js that a branch exactly 90 days old is not stale, then run \`node --test\`.

## Goal

The stale feature: \`stale\` lists the branches nobody has worked on for 90 days.

> make a stale command that lists the branches untouched for 90 days

## Decisions

- G1 and R1 are approved, R2 is directed. Ages count in whole days, not hours (the Council answered Q1 on 2026-11-20).

## Not in git

nothing
MD
