# SDD v1 to v2 migration Log

**Status:** active — **Updated:** 2026-12-12

How a repository that already has an SDD v1 spec corpus moves onto SDD v2, and which command runs that move. The command is `/migrate-sdd`. A v1 tree that already occupies `<project>/.agents/spec/` is parked first (S2). An open plan becomes a checkpoint (S3). The artifact map below is what that skill's spec will follow.

## Settled

- **[S1]** The migration command is the skill `/migrate-sdd`, a sibling of `/init-sdd`, outside `/sdd:sdd`. The Council chose O1 on 2026-12-12. The interpreter keeps routing only `save` and `resume` (L1), and a one-time corpus rewrite stays out of greenfield init.
  `rules-out:` `/sdd:sdd migrate`; a mode of `/init-sdd` · `load-bearing:` yes
- **[S2]** When a v1 project-spec already occupies `<project>/.agents/spec/` (F2), migration moves that whole tree to `<project>/.agents/spec-v1/` before any v2 design spec is written, reads the park as the source, and deletes the park in the project's last commit. The park is outside v1's three discovery anchors, so discovery no longer treats it as the live spec. A hoisted tree at `<repo>/.agents/specs/<name>/` does not occupy v2's path, so it stays where it is until that same commit. The Council, 2026-12-12.
  `rules-out:` writing v2 design specs into a directory that still holds the v1 tree; leaving a colliding tree in place until the cut · `load-bearing:` yes
- **[S3]** An open v1 plan is converted to a `repobuddy:checkpoint` checkpoint, one plan to one checkpoint, and the plan's transient files are then deleted (F4). The slug is the plan's `cr`. `## NEXT` and the unfinished todos carry over; `name` and `overview` become the goal; the CR url is cited under `## Touched`. The checkpoint is written and committed under `.agents/repobuddy/checkpoints/` so it travels with the branch. A plan whose todos are all completed is retired with no checkpoint. Migration does not call `pause-mission`, because that keeps the plan. The Council, 2026-12-12.
  `rules-out:` blocking migration on an open plan; dropping an open plan; calling `pause-mission` · `load-bearing:` yes

## Learned

- **[L1]** `/sdd:sdd` routes only `save` and `resume`. Every other request is prose, and a leading verb is part of the request. Established by `packages/cyber-sdd/skills/sdd/SKILL.md` (C60) and `sdd.spec.md` E131–E133, from parent R227.
- **[L2]** Init is already a separate skill, `/init-sdd`, outside the feature loop, and it is still a placeholder taken from v1's init. Established by `packages/cyber-sdd/.agents/spec/README.md` and `skills/init-sdd/SKILL.md`.
- **[L3]** v2's layout, already decided in ADR-0038: design specs live in `<project>/.agents/spec/`, split by capability; a functional spec is `<subject>.spec.md` beside the code, with `implements:` pointing at the design specs; discovery is the nearest ancestor; there is no ledger, no placement map, and no `@frozen`.
- **[L4]** A v1 project-spec has one of three anchors (`plugins/sdd/skills/discover-specs/SKILL.md`, `.agents/specs/sdd/design/project-unit.md`): `.agents/spec/spec.md` for the repo-root project, `.agents/specs/<project>/spec.md` for a hoisted project, and `<project-path>/.agents/spec/spec.md` for a nested project. The first and the third are the same path shape v2 uses for design specs. Inside the anchor: a root `spec.md`, capability nodes (`README.md` plus a `.feature`, optional `.solution.md`), `design/`, `workflows/`, `glossary.md`, and `ledger/`. A behavioral node's sections are What, Use Cases, Control Flow, and Scenario map. Corrected 2026-12-12: the first draft named only the hoisted anchor.
- **[L5]** ADR-0038 already sends each ledger kind to a home: an open follow-up or an unratified strategy becomes a tracker issue; leash, gate verdicts, clearance, halt, and correction belong to the pull request of the run that produced them; recurrence counts and the doctrine cursor are local state and are not committed. The ledger is not imported into v2.
- **[L6]** A `.feature` suite does not survive. Agent-instruction subjects become evals; code subjects become tests under the project's runner. The conversion must keep coverage and loses the `@trigger` and `@rubric` form (ADR-0038). `@pinned` is v2's `owner: user`. `@frozen` is replaced by the approve commit and `verdicts.md`.
- **[L7]** The design spec states outcomes and names no scenario form. Control flow, a scenario map, exit codes, paths, and symbols are encodings and move down (`packages/cyber-sdd/skills/spec-controller/SKILL.md`, design-spec-criteria D11). A v2 statement line is `- <ID> (<state>) <text>`, a new ID namespace (parent R199).
- **[L8]** In-flight v1 work is `.agents/plans/<cr-ref>.plan.md` plus its combat log and optional briefs, outside the spec tree. v1 itself deletes that set at retro (`.agents/specs/sdd/design/provenance-model.md`). Migration converts an open plan before that deletion (S3). `repobuddy:checkpoint` save, when `pause-mission` is available, leaves an in-progress plan out of checkpoints so the plan stays the only copy (`checkpoint` save, step 3). That handoff ends once the plan format is gone.
- **[L9]** v1 discovery scans the three anchors in L4, and `check:specs` follows them. A hoisted tree can stay in place until the project's last commit, and the v1 checker still sees it. A tree parked at `<project>/.agents/spec-v1/` (S2) leaves those anchors, so the checker stops seeing that project for the rest of the migration. The cut that deletes the park, or the hoisted tree, is the moment that project leaves v1. The v1 checker is still not edited.
- **[L10]** `spec-controller` writes the design spec and its readiness row. It does not write `realization.md` (parent R193). `code-controller` writes the functional spec and the tests. A migration that invents a realization, or that rewrites code, is doing another skill's job.

## Rejected — do not re-derive

- **[R1]** `/sdd:sdd migrate`, a third routed argument. The interpreter routes only `save` and `resume` (L1), so a leading "migrate" would be taken from prose such as "migrate the export command". The Council chose S1.
- **[R2]** A mode of `/init-sdd` when a v1 tree is present. Init's job is making a repository ready, including an empty one. The Council chose a separate skill so the corpus rewrite has its own name (S1).

## Open

None.

## Next

- [x] **[N1]** Record the Council's choice on Q1 in this log — done: S1, R1, R2.
- [ ] **[N2]** Specify `/migrate-sdd` in its own session, from this log — done when the skill's design spec states the one-project cut, the park at `<project>/.agents/spec-v1/` for a colliding tree (S2), the checkpoint conversion of an open plan (S3), the per-capability controller handoff, and the scenario account.
