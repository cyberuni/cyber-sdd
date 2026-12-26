// The edges of spec-controller.spec.md that the files of the skill decide exactly (E154, E155): Write's drafting step
// makes each change at its level of abstraction, and the Oracle's default, which the cold spec judge grades by, checks it.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

const references = resolve(import.meta.dirname, '../../../skills/spec-controller/references')
const read = (name: string) => readFileSync(resolve(references, name), 'utf8')

it('spec-controller E154: the Write draft step moves a change up to its rule or narrows it, and the return says which way', () => {
	const draft = read('write.md').split('\n2. Have the draft')[0]
	expect(draft).toContain('make it at its level of abstraction')
	expect(draft).toContain('change that rule instead')
	expect(draft).toContain('narrow it')
	expect(draft).toContain('Say in the return which way each change went')
})

it('spec-controller E155: the Oracle default grades the level of each change, and moving a change up is not widening', () => {
	const grade = read('cyber-sdd.oracle.default.md').split('## Grade')[1]
	expect(grade).toContain('**Level.**')
	expect(grade).toContain('level of abstraction its evidence supports')
	expect(grade).toContain('is not widening')
})
