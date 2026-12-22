---
description: How the SDD Builder writes the tests of a piece in the code set; a repository's copy may say how each part is tested, by path. Changed through config-sdd.
tags: [sdd, builder, code, test]
---

# Builder: code tests

This reference states one bar twice: how the producer builds forward against it, and how the judge grades backward
against it.

## Build

Write the tests of a piece's code from the piece's criteria, one or more tests for each, in the test tool and the
layout the repository already uses; read them from the repository.

Title each test so the runner adapter can select it for its criterion. For a piece whose spec sits beside a skill, the
title opens with the spec's name and the edge, `<spec> E<n>: ...`, such as `spec E57: ...`, because the realization can cite the test as `<file>#<spec> E<n>` and the checker finds it by a title
that starts with that text; for a piece whose spec sits
beside its source, it opens with the edge alone, `E<n>: ...`. The realization lists the test file in the edge's
`Tests: <owner> tests` line (`src/realization/select.spec.md` E12), and the title is how the adapter finds the test in
that file.

A test decides its criterion deterministically. Do not change what an existing test asserts to make a change pass:
return it to the caller for the owner. An assertion that follows a change of the criterion it decides is not such a
change: update it with its criterion.

A repository's own copy of this reference may say how each part is tested, by path.

## Grade

The judge reads the changed tests against the piece's criteria, and reports as a finding each criterion with no test,
each test whose title the runner adapter cannot select, each test that does not decide its criterion
deterministically, and each existing test whose assertion changed to make the change pass. An assertion that follows a change of the
criterion it decides is no finding. It edits nothing.
