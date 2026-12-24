import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { deprecate } from './deprecate.js'

let dir: string
let file: string
const put = (text: string) => writeFileSync(file, text)
const get = () => readFileSync(file, 'utf8')
beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'deprecate-'))
	file = join(dir, 'README.md')
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

const BODY = '# Archive\n\n- **R1** (approved) keeps\n'

describe('deprecating a feature in its project spec', () => {
	it('E1: an unmarked spec gets deprecated: true and replaced-by', () => {
		put(`---\nimplements: x\n---\n${BODY}`)
		expect(deprecate(file, 'archive-2')).toMatchObject({ action: 'marked', replacedBy: 'archive-2' })
		expect(get()).toBe(`---\nimplements: x\ndeprecated: true\nreplaced-by: archive-2\n---\n${BODY}`)
	})
	it('E2: with no replacement named it gets deprecated: true alone', () => {
		put(`---\nimplements: x\n---\n${BODY}`)
		expect(deprecate(file)).toMatchObject({ action: 'marked', replacedBy: null })
		expect(get()).toBe(`---\nimplements: x\ndeprecated: true\n---\n${BODY}`)
	})
	it('E3: a marked spec whose named replacement differs has replaced-by changed, and the previous one reported', () => {
		put(`---\ndeprecated: true\nreplaced-by: old\n---\n${BODY}`)
		expect(deprecate(file, 'new')).toEqual({ action: 'replacement-changed', file, replacedBy: 'new', previous: 'old' })
		expect(get()).toBe(`---\ndeprecated: true\nreplaced-by: new\n---\n${BODY}`)
	})
	it('E4: a marked spec naming the same replacement or none changes nothing', () => {
		const text = `---\ndeprecated: true\nreplaced-by: old\n---\n${BODY}`
		put(text)
		expect(deprecate(file, 'old').action).toBe('unchanged')
		expect(deprecate(file).action).toBe('unchanged')
		expect(get()).toBe(text)
	})
	it('E5: only the front matter changes; the body stays byte for byte, CRLF too', () => {
		put('---\r\ntitle: a\r\n---\r\n# Archive\r\n\r\n- **R1** (approved) keeps\r\n')
		deprecate(file, 'b')
		expect(get()).toBe(
			'---\r\ntitle: a\r\ndeprecated: true\r\nreplaced-by: b\r\n---\r\n# Archive\r\n\r\n- **R1** (approved) keeps\r\n',
		)
	})
	it('E6: a spec with no front matter gets one above its text', () => {
		put(BODY)
		deprecate(file, 'b')
		expect(get()).toBe(`---\ndeprecated: true\nreplaced-by: b\n---\n${BODY}`)
	})
	it('E6: a spec opted in by the comment gets the key in its new front matter, and the comment goes', () => {
		put(`<!-- ail 1.0 -->\n\n${BODY}`)
		deprecate(file, 'b')
		expect(get()).toBe(`---\ndeprecated: true\nreplaced-by: b\nmetadata:\n  ail: "1.0"\n---\n\n${BODY}`)
		const again = get()
		expect(deprecate(file, 'b').action).toBe('unchanged')
		expect(get()).toBe(again)
	})
	it('E7: deprecated: false reads as not marked and is set in place', () => {
		put(`---\ndeprecated: false\nx: 1\n---\n${BODY}`)
		expect(deprecate(file).action).toBe('marked')
		expect(get()).toBe(`---\ndeprecated: true\nx: 1\n---\n${BODY}`)
	})
	it('E8: a marked spec with no replacement that is given one counts as a differing replacement', () => {
		put(`---\ndeprecated: true\n---\n${BODY}`)
		expect(deprecate(file, 'b')).toMatchObject({ action: 'replacement-changed', replacedBy: 'b', previous: null })
		expect(get()).toContain('replaced-by: b')
	})
	it('E9: a replacement that is not a feature name, and a missing file, are refused', () => {
		put(BODY)
		expect(() => deprecate(file, 'two words')).toThrow('not a feature name')
		expect(() => deprecate(file, 'a:b')).toThrow('not a feature name')
		expect(() => deprecate(join(dir, 'none.md'))).toThrow('no such file')
		expect(get()).toBe(BODY)
	})
	it('E10: the front matter is written through the write step, so a registry that cannot be read refuses it and the file is not written', () => {
		const spec = join(dir, '.agents/spec/README.md')
		mkdirSync(join(dir, '.agents/spec'), { recursive: true })
		writeFileSync(join(dir, 'package.json'), '{}\n')
		writeFileSync(spec, `---\nimplements: x\n---\n${BODY}`)
		writeFileSync(join(dir, '.agents/spec/registry.json'), '{ no')
		expect(() => deprecate(spec, 'archive-2')).toThrow(/registry\.json/)
		expect(readFileSync(spec, 'utf8')).toBe(`---\nimplements: x\n---\n${BODY}`)
		rmSync(join(dir, '.agents/spec/registry.json'))
		expect(deprecate(spec, 'archive-2')).toMatchObject({ action: 'marked' })
		expect(readFileSync(spec, 'utf8')).toContain('deprecated: true')
		expect(
			JSON.parse(readFileSync(join(dir, '.agents/spec/registry.json'), 'utf8')).files['.agents/spec/README.md'],
		).toBeDefined()
	})
})
