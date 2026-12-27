---
metadata:
  ail: "1.0"
  ail.imports.project-spec: ./README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
---

# SDD architecture

How SDD's features fit together: what each one owns, which may call which, and how a change moves between them. The
[project spec](README.md) says what SDD does for its users, and its key terms hold here. A rule is here when it covers
two or more features; a rule about the parts of one feature goes in an `architecture.md` in that feature's folder, which
may add to these rules or make them stricter, and never goes against them.

## Sets and features

A set is a group of files that one controller keeps consistent. SDD has three: `{spec}`, the project spec and its feature
specs; `{code}`, the code with its code specs and tests; and `{agent}`, the skills and other agent configuration with
their evals.

| Feature | Owns | May call | Never |
| --- | --- | --- | --- |
| [sdd](sdd/README.md) | starting a change, and every question to the Council while it is carried | the lookup, `spec`, `code`, `implement` | works out what an edit of the code intends, or writes a set |
| [implement](implement/README.md) | carrying a change between `{spec}` and `{code, agent}`, down or up | `spec`, `code` | asks the Council, or writes a set |
| [spec](spec/README.md) | everything inside `{spec}` | `spec-integrity` | calls `code`, `implement`, or `sdd` |
| [code](code/README.md) | everything inside `{code, agent}`, and what an edit of it intends | `spec-integrity` | calls `spec`, `implement`, or `sdd` |
| [spec-integrity](spec-integrity/README.md) | the graph of statements and references, and the checks with one right answer | no feature | makes a judgment |

[init](init/README.md), [config](config/README.md), [steer](steer/README.md), and [hone](hone/README.md) run apart from a
change: the Council starts each one itself.

```mermaid
flowchart TD
  council([Council]) <--> sdd
  sdd -->|which controller, which workflow| lookup[(lookup)]
  sdd -->|a request, or an edit of the spec| spec
  sdd -->|an edit of the code| code
  sdd -->|carry it| implement
  implement --> spec
  implement --> code
  spec --> integrity[spec-integrity]
  code --> integrity
```

## Rules

- **R1** (accepted) Only a set’s controller writes that set: `spec` writes `{spec}`, and `code` writes `{code, agent}`. The script that carries a change may write one thing into the spec: the question a conflict leaves for the Council.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26, Council 2026-12-26 O330 -->
- **R2** (accepted) Only a workflow carries a change from one set to another. The controllers never call each other.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R3** (accepted) While a change is carried, only `sdd` asks the Council. Every other feature returns its question to its caller.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R4** (accepted) `sdd` goes to the controller of the set where the change starts, and the workflow takes it from there: a request or an edit of the spec goes to `spec`, then down to the code; an edit of the code goes to `code`, then its intent goes up to the spec.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {Q122, O284} -->
- **R5** (accepted) `sdd` finds the controller and the workflow by a lookup over what each workflow declares it reads and owns, never by a name written into it.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R6** (decided) `code` derives what an edit of the code intends. No other feature does.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R7** (accepted) An edit of the code whose only failure is that it disagrees with the current spec still goes up. Any other failure stops it, and the Council is told.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R10** (decided) A feature started from existing code is carried as an edit of the code is: `code` derives what the code does, and `implement` carries it up to `spec`.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 -->
- **R11** (decided) On a change carried up from the code, the Architect of each controller checks its own set against the architecture, `spec` also checks what it placed against the project spec and the architecture spec, and the Oracle of `implement` checks the whole change before the hand-off.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **R12** (decided) When the spec and the code were both edited, `spec` places the edit of the spec, `implement` carries up what `code` derived, and the spec's readiness is checked once, after both are placed.
  <!-- ail sdd.from: cyber-sdd#437; sdd.decided-by: Council 2026-12-26 {D1, D2, D3, D4, D5, D6} -->
- **R13** (derived) An answer that undoes an edit of the code goes to `code`, which takes the edit back out; the spec does not change for it.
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

### An edit of the code

```mermaid
sequenceDiagram
  actor Council
  participant sdd
  participant code
  participant implement
  participant spec
  Council->>sdd: edited code
  sdd->>code: derive the intent, run the project's script
  code-->>sdd: the intent, and any failure
  alt it fails for a reason other than the old spec
    sdd-->>Council: the failure, and stop
  else
    sdd->>implement: carry the intent up
    implement->>spec: place it as derived
    spec-->>implement: placed, or a question
    opt no goal explains it, or it conflicts with a settled statement
      implement-->>sdd: the question
      sdd->>Council: ask
      Council-->>sdd: answer
      sdd->>implement: the answer
      implement->>spec: place the answer
      opt the answer undoes the edit
        implement->>code: take the edit back out
      end
    end
    Note over implement,spec: the spec is checked once, after every edit is placed
    implement->>spec: check the spec is ready
    implement->>code: bring the tests in line, run the gate
    opt the judge finds fault with the edit
      implement->>code: commit the edit, then fix it, keeping its behavior
    end
    implement-->>sdd: hand-off
    sdd-->>Council: the result
  end
```

When the spec was edited too, `sdd` goes to `spec` for that edit first, as in the flow above, and checks no readiness
then (R12). An answer that keeps the settled statement undoes the edit, so it goes to `code` (R13). The judge reads an edit of the code
once, at the gate, after the spec is placed, and what it finds is fixed without asking and named in the hand-off.

## Boundaries

- **R8** (accepted) [Truss](https://github.com/cyberuni/cyber-truss) owns the model of sets, controllers, and workflows, and the lookup. SDD ships a lookup of its own until Truss is published.
  <!-- ail sdd.from: project-spec#R220; sdd.decided-by: Council 2026-12-26 {Q120, O279} -->
- **R9** (derived) A project changes how SDD's parts work through references, loaded by the `reference` skill of `cyber-agentkit`, and never by editing SDD.
  <!-- ail sdd.from: project-spec#{R213, R239} -->

## Open questions

- How does an agent map between this file and a `realization.md`, which says which parts meet each criterion? Case
  studies or playbooks decide it (cyber-sdd#437).
