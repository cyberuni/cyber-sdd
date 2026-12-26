// Edges of code-controller.spec.md that the files of the skill decide exactly (E119 to E121): each Builder reference is declared,
// shipped as a default, taken by set and variant in builders.md, and listed in config-sdd.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const skills = resolve(import.meta.dirname, '../../../skills')
const read = (path: string) => readFileSync(resolve(skills, path), 'utf8')
const codeSkill = read('code-controller/SKILL.md')
const builders = read('code-controller/references/builders.md')
const codeWrite = read('code-controller/references/write.md')
const defaultOf = (name: string) => read(`code-controller/references/${name}.default.md`)
const references = [
	'cyber-sdd.builder.code',
	'cyber-sdd.builder.code.test',
	'cyber-sdd.builder.agent.skill',
	'cyber-sdd.builder.agent.test',
]

describe('the Builder references of the code skill', () => {
	it('code-controller E119: each reference is declared, taken by set and variant in builders.md, and listed in config-sdd', () => {
		const declared = /references: "([^"]*)"/.exec(codeSkill)?.[1].split(' ')
		const configSdd = read('config-sdd/SKILL.md')
		expect(codeWrite).toContain('[builders](builders.md)')
		expect(builders).toContain('`cyber-sdd.builder.<set>[.<variant>]`')
		for (const name of references) {
			expect(declared).toContain(name)
			expect(builders).toContain(`references/${name}.default.md`)
			expect(configSdd).toContain(`| \`${name}\` |`)
		}
		expect(codeSkill + codeWrite + builders).not.toContain('sdd.skill-method')
	})
	it('code-controller E120: the defaults for the code and its tests read the stack from the repository and title a test by its edge', () => {
		expect(defaultOf('cyber-sdd.builder.code')).toContain('Read the stack')
		expect(defaultOf('cyber-sdd.builder.code')).toContain('by path')
		expect(defaultOf('cyber-sdd.builder.code.test')).toContain('`<spec> E<n>: ...`')
		expect(defaultOf('cyber-sdd.builder.code.test')).toContain('by path')
	})
	it('code-controller E121: the default for a skill evals follows cyber-sdd.builder.agent.skill and the skill skill of cyber-agentkit', () => {
		const text = defaultOf('cyber-sdd.builder.agent.test')
		expect(text).toContain('`cyber-sdd.builder.agent.skill`')
		expect(text).toContain('`skill` skill of `cyber-agentkit`')
	})
})
