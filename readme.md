# cyber-sdd

Spec-Driven Development for agents — the SDD process, its second generation, and the two domain
plugins that implement the first generation's production-chain roles.

| Plugin  | Package      | What it covers                                                          |
| ------- | ------------ | ----------------------------------------------------------------------- |
| `sdd`   | none (was `cyber-sdd`) | The process: specs, change requests, the mission loop, both gates. No longer published to npm |
| `aced`  | `cyber-aced` | Agent configuration: skills, subagents, commands, AGENTS.md sections     |
| `cyber-sdd` | `cyber-sdd` | SDD v2, built [with itself](packages/cyber-sdd/README.md): the spec, the code spec, and the workflows between them |
| `quill` | `cyber-quill`| Documentation: guides, tutorials, references, READMEs                    |

SDD v1 defines the loop — explore, spec gate, deliver, impl gate, handoff. ACED and Quill
plug into it, supplying the spec-producer, spec-judge, impl-producer, and impl-judge for
their own domain.

Part of [civitas](https://cyber-uni.github.io/civitas/), a self-contained system for running AI coding agents. This package is its process layer.

## Install

```bash
claude plugin marketplace add cyber-uni/marketplace
claude plugin install sdd@cyber-uni
claude plugin install aced@cyber-uni
claude plugin install quill@cyber-uni
```

## Documentation

<https://cyberuni.github.io/cyber-sdd/>

## Development

```bash
pnpm install
pnpm verify
```

`verify` runs biome, the turbo build/typecheck/test graph, the skill validators, the spec
corpus checks, and knip.

## License

MIT
