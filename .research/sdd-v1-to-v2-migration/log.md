# SDD v1 to v2 migration Log

**Status:** active — **Updated:** 2026-12-12

How a repository that already has an SDD v1 spec corpus moves onto SDD v2, and which command runs that move. The command is `/migrate-sdd`. The artifact map below is what that skill's spec will follow.

## Settled

- **[S1]** The migration command is the skill `/migrate-sdd`, a sibling of `/init-sdd`, outside `/sdd:sdd`. The Council chose O1 on 2026-12-12. The interpreter keeps routing only `save` and `resume` (L1), and a one-time corpus rewrite stays out of greenfield init.
  `rules-out:` `/sdd:sdd migrate`; a mode of `/init-sdd` · `load-bearing:` yes

## Learned

- **[L1]** `/sdd:sdd` routes only `save` and `resume`. Every other request is prose, and a leading verb is part of the request. Established by `packages/cyber-sdd/skills/sdd/SKILL.md` (C60) and `sdd.spec.md` E131–E133, from parent R227.
- **[L2]** Init is already a separate skill, `/init-sdd`, outside the feature loop, and it is still a placeholder taken from v1's init. Established by `packages/cyber-sdd/.agents/spec/README.md` and `skills/init-sdd/SKILL.md`.
- **[L3]** v2's layout, already decided in ADR-0038: design specs live in `<project>/.agents/spec/`, split by capability; a functional spec is `<subject>.spec.md` beside the code, with `implements:` pointing at the design specs; discovery is the nearest ancestor; there is no ledger, no placement map, and no `@frozen`.
- **[L4]** A v1 project-spec is `.agents/specs/<project>/`: a root `spec.md` (lifecycle frontmatter, placement map, generated concept index), capability nodes (`README.md` plus a `.feature`, optional `.solution.md`), `design/` model docs, a `workflows/` suite, `glossary.md`, and `ledger/`. Node sections for a behavioral unit are What, Use Cases, Control Flow, and Scenario map (`.agents/specs/sdd/design/spec-structure.md`).
- **[L5]** ADR-0038 already sends each ledger kind to a home: an open follow-up or an unratified strategy becomes a tracker issue; leash, gate verdicts, clearance, halt, and correction belong to the pull request of the run that produced them; recurrence counts and the doctrine cursor are local state and are not committed. The ledger is not imported into v2.
- **[L6]** A `.feature` suite does not survive. Agent-instruction subjects become evals; code subjects become tests under the project's runner. The conversion must keep coverage and loses the `@trigger` and `@rubric` form (ADR-0038). `@pinned` is v2's `owner: user`. `@frozen` is replaced by the approve commit and `verdicts.md`.
- **[L7]** The design spec states outcomes and names no scenario form. Control flow, a scenario map, exit codes, paths, and symbols are encodings and move down (`packages/cyber-sdd/skills/spec-controller/SKILL.md`, design-spec-criteria D11). A v2 statement line is `- <ID> (<state>) <text>`, a new ID namespace (parent R199).
- **[L8]** In-flight v1 work is `.agents/plans/<cr-ref>.plan.md` plus its combat log, outside the spec tree. It is deleted at retro, not migrated (`.agents/specs/sdd/design/provenance-model.md`).
- **[L9]** v1 checks walk `.agents/specs/`. Leaving that tree untouched until the last commit of a project lets `check:specs` keep passing without editing the v1 checker, which ADR-0038 forbids for the plugin. The cut that deletes `.agents/specs/<project>/` is the moment that project leaves v1.
- **[L10]** `spec-controller` writes the design spec and its readiness row. It does not write `realization.md` (parent R193). `code-controller` writes the functional spec and the tests. A migration that invents a realization, or that rewrites code, is doing another skill's job.

## Rejected — do not re-derive

- **[R1]** `/sdd:sdd migrate`, a third routed argument. The interpreter routes only `save` and `resume` (L1), so a leading "migrate" would be taken from prose such as "migrate the export command". The Council chose S1.
- **[R2]** A mode of `/init-sdd` when a v1 tree is present. Init's job is making a repository ready, including an empty one. The Council chose a separate skill so the corpus rewrite has its own name (S1).

## Open

None.

## Next

- [x] **[N1]** Record the Council's choice on Q1 in this log — done: S1, R1, R2.
- [ ] **[N2]** Specify `/migrate-sdd` in its own session, from this log — done when the skill's design spec states the one-project cut, the read-only v1 tree until that project's last commit, the per-capability controller handoff, and the scenario account.
