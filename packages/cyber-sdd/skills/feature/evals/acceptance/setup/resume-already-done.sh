#!/bin/sh
# Setup of case resume-already-done: runs in the run's folder before the model starts. A checkpoint, then a later commit that completes its next step.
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
cat >> test/stale.test.js <<'JS'

test('stale excludes a branch exactly 90 days old', () => {
	assert.deepEqual(stale([{ name: 'a', lastCommit: 0 }], 90 * day), [])
})
JS
g commit -qam 'test: the 90-day boundary'
git tag -f base
