---
metadata:
  ail: "0.1"
  ail.imports.project-spec: ./README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# SDD architecture

How SDD's features fit together: what each one owns, which may call which, and how a change moves between them. The
[project spec](README.md) says what SDD does for its users, and its key terms hold here. A rule is here when it covers
two or more features; a rule about the parts of one feature goes in an `architecture.md` in that feature's folder, which
may add to these rules or make them stricter, and never goes against them.

A direct edit of the code is carried as project K38 and K39 say, also where this spec says something else of changes in
general: read those two first.

## Sets and features

A set is a group of files that one controller keeps consistent. SDD has three: `{spec}`, the project spec and its feature
specs; `{code}`, the code with its code specs and tests; and `{agent}`, the skills and other agent configuration with
their evals.

| Feature | Owns | May call | Never |
| --- | --- | --- | --- |
| [sdd](sdd/README.md) | starting a change, and every question to the Council while it is carried | the lookup, `spec`, `code`, `implement` | works out what an edit of the code intends, or writes a set |
| [implement](implement/README.md) | carrying a change between `{spec}` and `{code, agent}`, down or up, and what a direct edit of the code intends | `spec`, `code`, and for a direct edit `spec-integrity` alone | asks the Council, or writes a set other than for a direct edit |
| [spec](spec/README.md) | everything inside `{spec}` | `spec-integrity` | calls `code`, `implement`, or `sdd` |
| [code](code/README.md) | everything inside `{code, agent}`, and what a change of it other than a direct edit intends | `spec-integrity` | calls `spec`, `implement`, or `sdd` |
| [spec-integrity](spec-integrity/README.md) | the graph of statements and references, and the checks with one right answer | no feature | makes a judgment |

[init](init/README.md), [config](config/README.md), [steer](steer/README.md), and [hone](hone/README.md) run apart from a
change: the Council starts each one itself.

```mermaid
flowchart TD
  council([Council]) <--> sdd
  sdd -->|which controller, which workflow| lookup[(lookup)]
  sdd -->|a request, or an edit of the spec| spec
  sdd -->|a feature to start from its code| code
  sdd -->|carry it, or a direct edit of the code| implement
  implement --> spec
  implement --> code
  implement -->|a direct edit| integrity[spec-integrity]
  spec --> integrity
  code --> integrity
```

## Rules

- **R1** (accepted) Only a set's controller writes that set: `spec` writes `{spec}`, and `code` writes `{code, agent}`; a direct edit of the code is carried as project K38 and K39 say.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 {Q180, O400} -->
- **R2** (accepted) Only a workflow carries a change from one set to another. The controllers never call each other.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R3** (accepted) While a change is carried, only `sdd` asks the Council. Every other feature returns its question to its caller.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R4** (accepted) `sdd` goes to where the change starts, and the workflow takes it from there: a request or an edit of the spec goes to `spec`, then down to the code; an edit of the code goes to `implement`, which takes its intent up to the spec.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {Q122, O284}, Council 2026-12-27 {Q180, O400} -->
- **R5** (accepted) `sdd` finds the controller and the workflow by a lookup over what each workflow declares it reads and owns, never by a name written into it.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R6** (decided) `implement` derives what a direct edit of the code intends, and `code` what any other change of it does. No other feature does.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 {Q180, O400} -->
- **R7** (accepted) An edit of the code whose only failures are that it disagrees with the current spec, or that it breaks a test no statement explains, still goes up. Any other failure, such as a crash, stops it, and the Council is told.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 {Q180, O400} -->
- **R10** (decided) For a feature started from existing code, `code` derives what the code does, and `implement` carries it up to `spec`.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26, Council 2026-12-27 {Q180, O400} -->
- **R11** (decided) On a change carried up from the code, other than a direct edit (project K38), the Architect of each controller checks its own set against the architecture, `spec` also checks what it placed against the project spec and the architecture spec, and the Oracle of `implement` checks the whole change before the hand-off.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400} -->
- **R12** (decided) When the spec and the code were both edited, `spec` places the edit of the spec, then `implement` carries up the edit of the code, and after both the spec's readiness is checked once, for what the Council edited.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6}, Council 2026-12-27 {Q180, O400} -->
- **R13** (derived) An answer that undoes an edit of the code goes to `implement`, which takes the edit back out of the code; the spec does not change for it.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **R14** (decided) Changes can land in any set, in any order, and be picked up at any time. Whatever the order, the spec and the code end in agreement, and nothing settled changes without asking the Council.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 D8 -->

## Flows

### A request, or an edit of the spec

```mermaid
sequenceDiagram
  actor Council
  participant sdd
  participant spec
  participant implement
  participant code
  Council->>sdd: a request, or an edited spec
  sdd->>spec: place it, then check the spec is ready
  spec-->>sdd: ready, or questions
  opt questions
    sdd->>Council: ask
    Council-->>sdd: answer
    sdd->>spec: place the answer
  end
  sdd->>implement: carry it down
  implement->>code: write the tests and the code, run the gate
  code-->>implement: verdicts
  implement-->>sdd: hand-off
  sdd-->>Council: the result
```

### A direct edit of the code

Carried as project K38 and K39 say, by one agent, with no controller in between.

```mermaid
sequenceDiagram
  actor Council
  participant sdd
  participant implement
  Council->>sdd: edited code
  sdd->>implement: carry it, by the lookup
  alt it crashes, or breaks the build or a check that is not a test
    implement-->>sdd: the failure, and nothing written
  else
    Note over implement: one agent compares the edit with the spec, and writes the statements and their tests
    opt it contradicts a settled statement or a goal, or nobody asked for the behavior
      implement-->>sdd: the question, and that part waits
      sdd->>Council: ask
      Council-->>sdd: answer
      sdd->>implement: the answer, carried in the same way
    end
    Note over implement: the project's tests run, and one cold reader looks once
    implement-->>sdd: the report, and whether the change is complete
  end
  sdd-->>Council: the result
```

When the spec was edited too, `sdd` goes to `spec` for that edit first, as in the flow above, and its readiness is checked
once, after both (R12). An answer that undoes the edit has `implement` take it back out of the code (R13).

## Boundaries

- **R8** (accepted) [Truss](https://github.com/cyberuni/cyber-truss) owns the model of sets, controllers, and workflows, and the lookup. SDD ships a lookup of its own until Truss is published.
  <!-- ail sdd.from: project-spec#R220; sdd.decided-by: Council 2026-12-26 {Q120, O279} -->
- **R9** (derived) A project changes how SDD's parts work through references, loaded by the `reference` skill of `cyber-agentkit`, and never by editing SDD.
  <!-- ail sdd.from: project-spec#{R213, R239} -->

## Open questions

- How does an agent map between this file and a `realization.md`, which says which parts meet each criterion? Case
  studies or playbooks decide it (cyber-sdd#437).
