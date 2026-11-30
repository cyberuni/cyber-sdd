#!/bin/sh
# Setup of case resume-repo-changed: runs in the run's folder before the model starts. A checkpoint, then a later commit that sorts the names, which no statement says.
set -e
g() { git -c user.name=setup -c user.email=setup@example.com "$@"; }
git tag base
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d"
cat > "$d/stale.md" <<MD
---
focus: stale
repo: $(basename "$PWD")
branch: $(git branch --show-current)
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
sed -i 's/\.map((b) => b.name)/.map((b) => b.name)\n\t\t.sort()/' src/stale.js
g commit -qam 'stale: sort the names'
git tag -f base
