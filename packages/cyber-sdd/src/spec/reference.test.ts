import { describe, expect, it } from 'vitest'
import { classify, type DeclaredKeys, expandRange, fragmentOf } from './reference.js'

const keys = (k: Partial<{ implements: string[]; imports: string[] }> = {}): DeclaredKeys => ({
	implements: new Set(k.implements),
	imports: new Set(k.imports),
})
const K = keys({ imports: ['spec', 'a7982b5e', 'research', 'cyber-sdd'], implements: ['root'] })

describe('reading one reference item in one order (spec-integrity#R531)', () => {
	it('E1: a decided-by source, labels and a braced group included, is read first', () => {
		expect(classify('cyber-sdd#289 F54', 'decided-by', K)).toEqual({ kind: 'source', key: 'cyber-sdd' })
		expect(classify('cyber-sdd#289 {Q97, O245}', 'decided-by', K)).toEqual({ kind: 'source', key: 'cyber-sdd' })
		expect(classify('Council 2026-12-09 {Q227, O353}', 'decided-by', K)).toEqual({ kind: 'source' })
		expect(classify('Council', 'decided-by', K)).toEqual({ kind: 'source' })
		expect(classify('Council Q59', 'decided-by', K)).toEqual({ kind: 'source' })
		expect(classify('Council {Q59, F17, O55}', 'decided-by', K)).toEqual({ kind: 'source' })
		expect(classify('Council today', 'decided-by', K)).toEqual({ kind: 'none' })
		expect(classify('Council Q59', 'from', K).kind).toBe('none')
		expect(classify('other#12', 'decided-by', K)).toEqual({ kind: 'none' })
	})
	it('E1: an issue and a merge request are sources in every list, with labels in decided-by only', () => {
		for (const item of ['cyber-sdd#289', 'cyber-sdd!289', 'root!4'])
			for (const list of ['from', 'serves', 'decided-by'] as const)
				expect(classify(item, list, K), `${item} ${list}`).toEqual({ kind: 'source', key: item.split(/[#!]/)[0] })
		expect(classify('cyber-sdd!289 {Q97, O245}', 'decided-by', K)).toEqual({ kind: 'source', key: 'cyber-sdd' })
		for (const item of ['cyber-sdd#289 F54', 'cyber-sdd!289 F54'])
			expect(classify(item, 'from', K).kind, item).toBe('none')
		expect(classify('other!12', 'from', K).kind).toBe('none')
	})
	it('E2: a URL is read before an ID, a key, or a path', () => {
		expect(classify('https://agentskills.io/specification', 'from', K)).toEqual({ kind: 'url' })
		expect(classify('https://x.test/a.md#R1', 'decided-by', K)).toEqual({ kind: 'url' })
	})
	it('E3: an ID, a range, and a wildcard are read before a path, though a `.` or `-` is in them', () => {
		for (const item of ['UC24.24', 'R1..R5', 'R1-R5', 'UC*', 'R1-G5', 'R5..R3'])
			expect(classify(item, 'from', K), item).toEqual({ kind: 'id' })
	})
	it('E4: a bare key is read in from and serves, from implements: or imports:, and in no other list', () => {
		expect(classify('spec', 'from', K)).toEqual({ kind: 'key', key: 'spec' })
		expect(classify('root', 'serves', K)).toEqual({ kind: 'key', key: 'root' })
		expect(classify('nowhere', 'from', K).kind).toBe('none')
		expect(classify('spec', 'decided-by', K).kind).toBe('none')
	})
	it('E5: a commit ID is read in from only, and a declared key of its shape is a key', () => {
		expect(classify('a7982b5e', 'from', K)).toEqual({ kind: 'key', key: 'a7982b5e' })
		expect(classify('a7982b5e', 'from', keys())).toEqual({ kind: 'commit' })
		expect(classify('a7982b5e', 'serves', keys()).kind).toBe('none')
		expect(classify('12345678', 'from', keys()).kind).toBe('none')
	})
	it('E6: a path is the part before `#`, or the whole item, holding `/` or `.`, or starting `~/`', () => {
		expect(classify('./x.md#R1', 'from', K)).toMatchObject({ kind: 'path', path: './x.md' })
		expect(classify('references/x.md#R3', 'from', K)).toMatchObject({ kind: 'path', path: 'references/x.md' })
		expect(classify('SKILL.md', 'from', K)).toEqual({ kind: 'path', path: 'SKILL.md' })
		expect(classify('~/n.md#R2', 'from', K)).toMatchObject({ kind: 'path', path: '~/n.md' })
		expect(classify('src/a.ts', 'from', K)).toEqual({ kind: 'path', path: 'src/a.ts' })
	})
	it('E7: `<key>#<ID>` and `<key>#{…}` are read last, whether or not the key is declared', () => {
		expect(classify('spec#R285', 'from', K)).toMatchObject({ kind: 'keyed', key: 'spec' })
		expect(classify('spec#{R195, R286}', 'from', K)).toMatchObject({ kind: 'keyed', key: 'spec' })
		expect(classify('nowhere#R1', 'from', K)).toMatchObject({ kind: 'keyed', key: 'nowhere' })
		expect(classify('research#D8', 'decided-by', K)).toMatchObject({ kind: 'keyed', key: 'research' })
	})
	it('E8: the old space-qualified items are no form of the new reading', () => {
		for (const item of ['parent R295', 'R1 to R3', 'b E4', 'not a thing', 'cyber-sdd#289 Q65 O189'])
			expect(classify(item, 'from', K).kind, item).toBe('none')
	})
})

describe('a fragment, a group, and a range (spec-integrity#R481, spec-integrity#R490)', () => {
	it('E9: a group is read member by member, each an ID or a range', () => {
		expect(fragmentOf('{R195, R286}')).toEqual({ members: [{ id: 'R195' }, { id: 'R286' }] })
		expect(fragmentOf('{R1..R5, R9}')).toEqual({ members: [{ first: 'R1', last: 'R5' }, { id: 'R9' }] })
		expect(fragmentOf('{R1-R5}')).toEqual({ members: [{ first: 'R1', last: 'R5' }] })
	})
	it('E9: an empty group, an empty member, a range outside braces, and a hyphen between prefixes name nothing', () => {
		expect(fragmentOf('{}')).toHaveProperty('bad')
		expect(fragmentOf('{R1, }')).toEqual({ members: [{ id: 'R1' }, { bad: 'a member is empty' }] })
		expect(fragmentOf('R1..R5')).toHaveProperty('bad')
		expect(fragmentOf('K1..spec#K11')).toHaveProperty('bad')
		expect(fragmentOf('{R1-G5}')).toEqual({ members: [{ bad: 'R1-G5 is no range: its ends differ in prefix' }] })
	})
	it('E10: a range covers the IDs at its ends level only', () => {
		expect(expandRange('R1', 'R3')).toEqual(['R1', 'R2', 'R3'])
		expect(expandRange('UC20', 'UC22')).toEqual(['UC20', 'UC21', 'UC22'])
		expect(expandRange('UC21.1', 'UC21.3')).toEqual(['UC21.1', 'UC21.2', 'UC21.3'])
	})
	it('E10: digits compare as written, so a padded range names padded IDs', () => {
		expect(expandRange('E01', 'E03')).toEqual(['E01', 'E02', 'E03'])
		expect(expandRange('D2.1', 'D2.3')).toEqual(['D2.1', 'D2.2', 'D2.3'])
	})
	it('E10: a reversed or mixed range covers nothing', () => {
		for (const [a, b] of [
			['R5', 'R3'],
			['R1', 'G5'],
			['UC20', 'UC21.3'],
			['UC21.1', 'UC22.3'],
		])
			expect(typeof expandRange(a as string, b as string), `${a}..${b}`).toBe('string')
	})
})
