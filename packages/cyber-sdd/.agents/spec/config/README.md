---
metadata:
  ail: "0.1"
  ail.imports.sdd508: https://github.com/cyberuni/cyber-sdd/issues/508
---

# Config SDD

(decided) A repository or a user shapes how the SDD plugin behaves, across all its skills.
  <!-- ail -->

> Placeholder, from the Council in the session of 2026-11-29: settings such as the Oracle's and the Architect's own
> instructions are references, changed through the `reference` skill's `customize`.
> The Builder's instructions are references too, one per set and variant, `cyber-sdd.builder.<set>[.<variant>]` (parent
> R239); `config-sdd` lists them.

The terms of [SDD](../README.md) hold here.

## What

A repository chooses the folder its project spec is kept in by declaring it. The plugin's value settings are specified by the code spec that reads them.

## Goals

- **G1** (derived) A repository whose product lives in one of its folders keeps its project spec in that folder, and the SDD commands find it from anywhere in the repository outside a folder that holds its own project spec.
  <!-- ail from: sdd508 -->

## Non-goals

None.

## Actors

- **A1** (derived) The maintainer of a repository, who chooses the folder its project spec is kept in.
  <!-- ail from: sdd508 -->
- **A2** (derived) A person or agent that runs SDD commands in the repository.
  <!-- ail from: sdd508 -->

## Use cases

### **UC1** — Keep the project spec in a folder of the repository (A1, A2)

<!-- ail from: sdd508 -->

(derived)

- Trigger (derived) the repository's product lives in one of its folders, such as a vault beside the code.
  <!-- ail from: sdd508 -->
- Entry points (derived) the repository's declaration of its project folder, `.agents/cyber-sdd/project.json` at the repository root, holding `root` (primary).
  <!-- ail from: sdd508 -->
- Inputs (derived) the folder, as a path from the repository root.
  <!-- ail from: sdd508 -->
- Success (derived) the root project spec is created in the folder's `.agents/spec/`, and a command run in the repository works on it, outside a folder that holds its own.
  <!-- ail from: sdd508 -->
- Extensions:
  - **UC1.1** (derived) the declaration cannot be used: nothing is written, and the file and the reason are said.
    <!-- ail from: sdd508 -->
  - **UC1.2** (derived) the repository root holds a project spec of its own: nothing is written, and both folders are named.
    <!-- ail from: sdd508 -->

## Criteria

- **R1** (derived) when the repository declares a project folder, a command that needs a project and is named none works on that folder, from any folder of the repository, also before it holds `.agents/spec/`, so the root project spec is created in its `.agents/spec/` (UC1).
  <!-- ail from: sdd508 -->
- **R2** (derived) a folder below the repository root that holds its own `.agents/spec/` stays the project of a command run inside it, whatever the repository declares (UC1).
  <!-- ail from: sdd508 -->
- **R3** (derived) a repository that declares no project folder has a command work on the nearest folder at or above the working directory that holds `.agents/spec/`, else on the one folder below it that does, and with none or several below, refuses and says so (UC1).
  <!-- ail from: sdd508 -->
- **R4** (derived) when the declaration cannot be read or names no folder inside the repository, a command that needs the project is refused, names the file and why, and writes nothing, except inside a folder R2 covers (UC1.1).
  <!-- ail from: sdd508 -->
- **R5** (derived) when the repository root holds its own `.agents/spec/` and declares another folder, a command that needs the project is refused, names both folders, and writes nothing, except inside a folder R2 covers (UC1.2).
  <!-- ail from: sdd508 -->


## Open questions

- Q1: How does a repository choose its project folder, and which folder wins? One result: a declaration file at the repository root, `.agents/cyber-sdd/project.json`, which no user file layers over, and a folder below the root that holds its own `.agents/spec/` stays its own project. The other: a `projectRoot` key in `config.json`, which project-spec R175 layers repository over user, so keeping it repository-only needs an exception to R175; or an argument on each call. Recommend: the declaration file, with a folder's own spec winning inside it. Unsure: the issue names three shapes and prescribes none, and the name and place of a file repositories type is costly to change later.
- Q2: What happens when the repository declares a folder and its root already holds `.agents/spec/`, as the issue's reporter's does? One result: commands work on the declared folder and may create a second root spec, the old one left unread. The other: they are refused, both folders named, until one spec is moved or removed. Recommend: refuse and write nothing. Unsure: neither your words nor a settled statement says, and a spec can be lost from sight.
- Q3: What happens when the declaration cannot be read, or names no folder inside the repository? One result: it counts as absent, so a spec may be read or created at the root. The other: a command that needs the project is refused, the file named, outside folders holding their own spec. Recommend: refuse and write nothing. Unsure: writes can go to the wrong spec, and config E4 passes over an unreadable settings file, which a reader may expect here too.

## References

Research: skipped, the shapes to choose from are the three the issue names, put to the Council as Q1.
