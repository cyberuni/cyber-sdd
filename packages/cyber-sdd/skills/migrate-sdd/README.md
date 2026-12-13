# migrate-sdd

Moves one SDD v1 project the Council names onto v2 in a single run: parks a colliding spec tree, converts only named v1
plans to checkpoints, backs up `.feature` files without translating Gherkin steps, hands v2 work to `spec-controller` and
`code-controller`, and deletes the park or hoisted tree in the project's last commit of the move. The Council invokes
`/migrate-sdd`; `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) does not route it.

## Research

The migrate design spec (`.agents/spec/migrate/README.md`) and the migration log (`.research/sdd-v1-to-v2-migration/log.md`)
record v1 discovery anchors, the park at `<project>/.agents/spec-v1/`, named-plan conversion (O2), and the v1-features
backup (S4). This skill follows that spec and does not reopen the split.