// The keys of a statement's comment that SDD does not use stay through the commands that rewrite it (statement.spec.md E32).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { removeStatement } from './statement-remove.js'
import { renumberStatement } from './statement-renumber.js'

const DESIGN = '.agents/spec/README.md'
let root: string
const get = () => readFileSync(join(root, DESIGN), 'utf8')

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'keys-'))
	mkdirSync(dirname(join(root, DESIGN)), { recursive: true })
	writeFileSync(
		join(root, DESIGN),
		[
			'---',
			'metadata:',
			'  ail: "0.1"',
			'---',
			'',
			'# T',
			'',
			'## Requirements',
			'',
			'- **R1** (assumed) text of R1.',
			'  <!-- ail seal: aaaaaaaa; acme.note: x -->',
			'- **R2** (assumed) text of R2.',
			'  <!-- ail from: R1; depends: a.md, b.md; seal: bbbbbbbb -->',
			'',
		].join('\n'),
	)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const history = () => []

describe('a command that rewrites a comment keeps the keys SDD does not use (statement.spec.md E32)', () => {
	it('E32: renumber, in the statement and in its citer', () => {
		const done = renumberStatement(root, { statement: 'R1', newId: 'R9', cwd: root }, { history })
		expect(done).toEqual(expect.objectContaining({ done: true }))
		expect(get()).toContain('  <!-- ail seal: aaaaaaaa; acme.note: x -->')
		expect(get()).toContain('  <!-- ail from: R9; depends: a.md, b.md; seal: bbbbbbbb -->')
	})

	it('E32: the mark of a removal that waits for its citers', () => {
		const done = removeStatement(root, { statement: 'R1', successor: 'none', reason: 'gone', cwd: root }, { history })
		expect(done).toMatchObject({ done: true, action: 'marked' })
		expect(get()).toContain('  <!-- ail seal: aaaaaaaa; acme.note: x; sdd.removing: gone -->')
	})
})
