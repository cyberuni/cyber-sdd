---
description: How the SDD Builder writes the code of a piece in the code set; a repository's copy may say how each part of the repository is built, by path. Changed through config-sdd.
tags: [sdd, builder, code]
---

# Builder: code

This reference states one bar twice: how the producer builds forward against it, and how the judge grades backward
against it.

## Build

Write and change the code of a piece the way the repository already writes it: its structure, naming, error handling,
and the tools its own files and configuration name. Read the stack, the language and the framework, from the
repository, such as its manifests, lockfiles, and neighboring code; a stack is never a kind of piece, so no part of
this reference is for one stack.

Change nothing the criteria do not reach, and follow the conventions of the files you touch before any you would
prefer.

A repository's own copy of this reference may say how each part of the repository is built, by path, such as one
folder written one way and another written another. When it does, build each piece as the part its files sit in says.

## Grade

The judge reads the changed piece against what the repository already does, and reports as a finding each place the
piece departs from it: structure, naming, error handling, the tools its neighbors use, a change the criteria do not
reach, or a convention of a file it touched that it did not follow. It edits nothing.
