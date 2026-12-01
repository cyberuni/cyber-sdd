import { expect, it } from 'vitest'
import { parseGraph } from './parse-graph.js'

const flow = `# Spec

## Decision graph

\`\`\`mermaid
flowchart TD
  A -->|E1: no base verdict| B
  B -- E2: stale --> C
  C -.->|E3| D
  D --> E
\`\`\`

- E1 (directed; from R92): no base verdict
- E2 (directed): stale

## Next
- E9 not in the section
`

it('reads labelled flowchart edges and dedupes the legend', () => {
	expect(parseGraph(flow)).toEqual(['E1', 'E2', 'E3'])
})

it('reads a decision table', () => {
	const spec = '## Decision graph\n\n| Edge | When |\n|---|---|\n| E7 | a |\n| `E8` | b |\n\n## X\n'
	expect(parseGraph(spec)).toEqual(['E7', 'E8'])
})

it('reads a bullet state list', () => {
	expect(parseGraph('## Decision graph\n- E1: a\n- **E2** b\n- note\n')).toEqual(['E1', 'E2'])
})

it('declares nothing without a Decision graph section', () => {
	expect(parseGraph('# Spec\n\n## Rules\n- E1: x\n')).toEqual([])
})
