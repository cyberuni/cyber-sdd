# Changes

The record of the statements of `README.md` and `realization.md` (parent R292).

## Section: Init SDD

Record before 2026-12-18: (assumed) on the line "A repository is ready to use SDD.…"

Updated through the command: text.

## G1

Council 2027-01-01, relayed by d766b4: "The general idea is to follow the monorepo."

Council 2027-01-01 answered "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?", after saying "I was thinking you were able to find the project based on the monorepo information." The design it was shown, as relayed by d766b4: "Creating a project spec: SDD reads the workspace settings (pnpm-workspace.yaml, or workspaces in package.json) and asks once where the spec goes: one of the packages, the repository root, or another folder the user names. It does not pick by itself." "No project.json."

D1 is Council 2027-01-01, answering "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?". The design shown, as relayed by d766b4: "SDD reads the workspace settings (pnpm-workspace.yaml, or workspaces in package.json) and asks once where the spec goes: one of the packages, the repository root, or another folder the user names. It does not pick by itself"; "Finding it later: the spec's own location is the record. When no spec is above or below the current folder, SDD searches the whole repository"; and, under what is settled, "With no workspace settings it behaves as today."

Updated through the command: text.

Council 2027-01-01, relayed by d766b4, said: "I would say when user ask SDD to create project or feature spec, they probably will mention the project, and based on the project, should be able to find out where to place it, and just report the location and ask confirmation before taking actions." Shown four rules, it answered "yes, cut it down to those four rules". The four rules replace the question that listed every package.

## G2

Council 2027-01-01 said "yes" to the design shown for cyber-sdd#512

Council 2027-01-01 answered "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?", after saying "I was thinking you were able to find the project based on the monorepo information." The design it was shown, as relayed by d766b4: "Finding it later: the spec's own location is the record. When no spec is above or below the current folder, SDD searches the whole repository."

## N1

Council 2027-01-01 said "yes" to the design shown for cyber-sdd#512: no project.json

Council 2027-01-01 answered "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?", after saying "I was thinking you were able to find the project based on the monorepo information." The design it was shown, as relayed by d766b4: "No project.json."

## A1

Created through the command (derived), from sdd508.

Updated through the command: text.

## A2

Created through the command (derived), from sdd508.

## UC1

Created through the command (derived), from sdd508.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

Updated through the command: text.

## UC2

Created through the command (derived), from sdd508.

## R5

Created through the command (decided), from Council 2027-01-01.

Council 2027-01-01 answered "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?", after saying "I was thinking you were able to find the project based on the monorepo information." The design it was shown, as relayed by d766b4: "Finding it later: the spec's own location is the record. When no spec is above or below the current folder, SDD searches the whole repository."

D1 is Council 2027-01-01, answering "yes" to "Shall I tell the sdd-508 pod to replace project.json with this monorepo detection in #512?". The design shown, as relayed by d766b4: "SDD reads the workspace settings (pnpm-workspace.yaml, or workspaces in package.json) and asks once where the spec goes: one of the packages, the repository root, or another folder the user names. It does not pick by itself"; "Finding it later: the spec's own location is the record. When no spec is above or below the current folder, SDD searches the whole repository"; and, under what is settled, "With no workspace settings it behaves as today." A project is the folder that holds `.agents/spec/` (spec-integrity R385).

Removing R15 (.agents/spec/init/README.md#R15) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R15 in .agents/spec/init/realization.md.

Removing R16 (.agents/spec/init/README.md#R16) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R16 in .agents/spec/init/realization.md; the test-name item init#R16 of src/spec/monorepo.test.ts:50.

## R19

Created through the command (decided), from Council 2027-01-01.

Removing R3 (.agents/spec/init/README.md#R3) (Which settings name the packages is the code spec's to say.), replaced by this statement, dropped the Untraced line R3 in .agents/spec/init/realization.md.

Removing R7 (.agents/spec/init/README.md#R7) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R7 in .agents/spec/init/realization.md.

Removing R11 (.agents/spec/init/README.md#R11) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R11 in .agents/spec/init/realization.md; the test-name item init#R11 of src/spec/workspace.test.ts:22.

Removing R12 (.agents/spec/init/README.md#R12) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R12 in .agents/spec/init/realization.md.

Council 2027-01-01, relayed by d766b4, said: "I would say when user ask SDD to create project or feature spec, they probably will mention the project, and based on the project, should be able to find out where to place it, and just report the location and ask confirmation before taking actions." Shown four rules, it answered "yes, cut it down to those four rules". Rule 1: "Work out the project. SDD matches what you said against the workspace packages and the projects that already have specs. If you did not mention one, it uses the project you are in."

## R20

Created through the command (decided), from Council 2027-01-01.

Removing R1 (.agents/spec/init/README.md#R1) (The question listing every package is replaced by one proposed location to confirm.), replaced by this statement, dropped the Untraced line R1 in .agents/spec/init/realization.md.

Removing R2 (.agents/spec/init/README.md#R2) (The spec goes in the folder confirmed.), replaced by this statement, dropped the Untraced line R2 in .agents/spec/init/realization.md.

Removing R4 (.agents/spec/init/README.md#R4) (Every creation is confirmed, with or without workspace packages.), replaced by this statement, dropped the Untraced line R4 in .agents/spec/init/realization.md.

Removing R13 (.agents/spec/init/README.md#R13) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R13 in .agents/spec/init/realization.md.

Removing R17 (.agents/spec/init/README.md#R17) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R17 in .agents/spec/init/realization.md.

Council 2027-01-01, relayed by d766b4, said: "I would say when user ask SDD to create project or feature spec, they probably will mention the project, and based on the project, should be able to find out where to place it, and just report the location and ask confirmation before taking actions." Shown four rules, it answered "yes, cut it down to those four rules". Rule 2: "Show the location and ask. Nothing is written until you say yes."

## R21

Created through the command (decided), from Council 2027-01-01.

Removing R6 (.agents/spec/init/README.md#R6) (Several projects are one case of a project that cannot be told.), replaced by this statement, dropped the Untraced line R6 in .agents/spec/init/realization.md.

Removing R10 (.agents/spec/init/README.md#R10) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R10 in .agents/spec/init/realization.md.

Removing R14 (.agents/spec/init/README.md#R14) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R14 in .agents/spec/init/realization.md.

Council 2027-01-01, relayed by d766b4, said: "I would say when user ask SDD to create project or feature spec, they probably will mention the project, and based on the project, should be able to find out where to place it, and just report the location and ask confirmation before taking actions." Shown four rules, it answered "yes, cut it down to those four rules". Rule 3: "If it cannot tell, it asks which project instead of guessing."

## R22

Created through the command (decided), from Council 2027-01-01.

Removing R18 (.agents/spec/init/README.md#R18) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R18 in .agents/spec/init/realization.md.

Removing R8 (.agents/spec/init/README.md#R8) (Cut to the four rules the Council chose, the detail left to the code spec.), replaced by this statement, dropped the Untraced line R8 in .agents/spec/init/realization.md.

Council 2027-01-01, relayed by d766b4, said: "I would say when user ask SDD to create project or feature spec, they probably will mention the project, and based on the project, should be able to find out where to place it, and just report the location and ask confirmation before taking actions." Shown four rules, it answered "yes, cut it down to those four rules". Rule 4: "It stays in your current checkout. It never picks a location in another worktree or clone."
