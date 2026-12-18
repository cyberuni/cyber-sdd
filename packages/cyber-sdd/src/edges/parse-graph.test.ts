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

- E1 (directed) no base verdict
  <!-- ail id: E1; sdd.from: R92 -->
- E2 (directed) stale
  <!-- ail id: E2 -->

## Next
- E9 not in the section
`

it('E1: reads labelled flowchart edges in all three label forms', () => {
	expect(parseGraph(flow)).toEqual(['E1', 'E2', 'E3'])
})

it('E2: reads a decision table', () => {
	const spec = '## Decision graph\n\n| Edge | When |\n|---|---|\n| E7 | a |\n| `E8` | b |\n\n## X\n'
	expect(parseGraph(spec)).toEqual(['E7', 'E8'])
})

it('E2: reads a bullet state list', () => {
	expect(parseGraph('## Decision graph\n- E1: a\n- **E2** b\n- note\n')).toEqual(['E1', 'E2'])
})

it('E3: declares an ID named twice once, in numeric order', () => {
	const spec =
		'## Decision graph\n\n```mermaid\nflowchart TD\n  A -->|E10: x| B\n  B -->|E2: y| C\n```\n\n- E2: y\n- E10: x\n'
	expect(parseGraph(spec)).toEqual(['E2', 'E10'])
})

it('E4: declares nothing without a Decision graph section, or from text after it', () => {
	expect(parseGraph('# Spec\n\n## Rules\n- E1: x\n')).toEqual([])
	expect(parseGraph('## Decision graph\n- E1: a\n\n## Later\n- E2: b\n')).toEqual(['E1'])
})

it('E5: a heading line inside a code fence does not end the section', () => {
	const spec = '## Decision graph\n\n```text\n## not a heading\n```\n\n- E4: after the fence\n'
	expect(parseGraph(spec)).toEqual(['E4'])
})
