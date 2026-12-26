// The edge of code-controller.spec.md that the files of the skill decide exactly (E141): the Architect's default, which
// code-controller loads for its Write and its judge grades by, makes each change at its level of abstraction.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const architect = readFileSync(
	resolve(import.meta.dirname, '../../../skills/code-controller/references/cyber-sdd.architect.default.md'),
	'utf8',
)
const [build, grade] = architect.split('## Grade')

describe('the level of abstraction in the Architect default', () => {
	it('code-controller E141: Build moves a change up to its rule or narrows it and says which way, and Grade reports the wrong level', () => {
		expect(build).toContain('Each change is made at its level of abstraction.')
		expect(build).toContain('change that rule instead')
		expect(build).toContain('narrow it')
		expect(build).toContain('says which way the')
		expect(grade).toContain('A change at the wrong level of abstraction')
		expect(grade).toContain('is a departure')
	})
	it('code-controller E145: Build puts an outside effect behind a replaceable adapter and assumes no machine, and Grade reports both', () => {
		expect(build).toContain('runs through one adapter that a test can replace')
		expect(build).toContain('The code assumes nothing about the machine it was written on')
		expect(grade).toContain('effect no test can replace')
		expect(grade).toContain('an assumption about one machine')
	})
})
