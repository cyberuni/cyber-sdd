import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
	aggregateHotspots,
	type CommitTouch,
	DEFAULT_MIN_COMMITS,
	DEFAULT_WINDOW,
	isEmpty,
	main,
	measure,
	PARTITIONS,
	parseGitLog,
	render,
} from './find-patch-hotspots.mts'

const SHA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
const SHA2 = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
const SHA3 = 'cccccccccccccccccccccccccccccccccccccccc'
const SHA4 = 'dddddddddddddddddddddddddddddddddddddddd'

function logLine(hash: string, subject: string, files: string[]): string {
	return `${hash}\t${subject}\n${files.join('\n')}\n`
}

// ── Reading history ──────────────────────────────────────────────────────────

test('only commits with in-scope files are kept', () => {
	const log = `${logLine(SHA, 'a', ['src/a.ts'])}${logLine(SHA2, 'b', ['docs/x.md'])}`
	const cs = parseGitLog(log, (f) => f.startsWith('src/'))
	assert.equal(cs.length, 1)
	assert.equal(cs[0]?.hash, SHA)
	assert.deepEqual(cs[0]?.files, ['src/a.ts'])
})

test('a commit spanning in-scope and out-of-scope files keeps only in-scope files', () => {
	const log = logLine(SHA, 'mixed', ['src/a.ts', 'docs/x.md', 'src/b.ts'])
	const cs = parseGitLog(log, (f) => f.startsWith('src/'))
	assert.deepEqual(cs[0]?.files, ['src/a.ts', 'src/b.ts'])
})

test('subjects are preserved for later Architect assessment', () => {
	const log = logLine(SHA, 'fix hot path', ['plugins/sdd/src/x.mts'])
	const cs = parseGitLog(log, () => true)
	assert.equal(cs[0]?.subject, 'fix hot path')
})

// ── Aggregation ──────────────────────────────────────────────────────────────

const top = PARTITIONS['top-folder']?.('') as (f: string) => string | undefined

test('an area touched by fewer than min-commits is not a hotspot', () => {
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: 'one', files: ['a/1.ts', 'a/2.ts'] },
		{ hash: SHA2, subject: 'two', files: ['a/3.ts'] },
	]
	assert.deepEqual(aggregateHotspots(cs, top, 3), [])
})

test('an area touched by at least min-commits is a hotspot', () => {
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: 'one', files: ['a/1.ts'] },
		{ hash: SHA2, subject: 'two', files: ['a/2.ts'] },
		{ hash: SHA3, subject: 'three', files: ['a/3.ts'] },
	]
	const hs = aggregateHotspots(cs, top, 3)
	assert.equal(hs.length, 1)
	assert.equal(hs[0]?.area, 'a')
	assert.equal(hs[0]?.commitCount, 3)
	assert.equal(hs[0]?.fileCount, 3)
})

test('one large commit touching many files is not a hotspot by itself', () => {
	const cs: CommitTouch[] = [
		{
			hash: SHA,
			subject: 'big bang',
			files: ['a/1.ts', 'a/2.ts', 'a/3.ts', 'a/4.ts', 'a/5.ts'],
		},
	]
	assert.deepEqual(aggregateHotspots(cs, top, DEFAULT_MIN_COMMITS), [])
})

test('hotspots are sorted by commit count descending', () => {
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: 'a1', files: ['a/1.ts'] },
		{ hash: SHA2, subject: 'a2', files: ['a/2.ts'] },
		{ hash: SHA3, subject: 'a3', files: ['a/3.ts'] },
		{ hash: SHA4, subject: 'b1', files: ['b/1.ts'] },
		{ hash: 'e'.repeat(40), subject: 'b2', files: ['b/2.ts'] },
		{ hash: 'f'.repeat(40), subject: 'b3', files: ['b/3.ts'] },
		{ hash: '1'.repeat(40), subject: 'b4', files: ['b/4.ts'] },
	]
	const hs = aggregateHotspots(cs, top, 3)
	assert.equal(hs[0]?.area, 'b')
	assert.equal(hs[0]?.commitCount, 4)
	assert.equal(hs[1]?.area, 'a')
	assert.equal(hs[1]?.commitCount, 3)
})

test('second-folder granularity cuts at capability/unit', () => {
	const second = PARTITIONS['second-folder']?.('') as (f: string) => string | undefined
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: '1', files: ['plugins/sdd/skills/x/SKILL.md'] },
		{ hash: SHA2, subject: '2', files: ['plugins/sdd/skills/y/SKILL.md'] },
		{ hash: SHA3, subject: '3', files: ['plugins/sdd/src/z.mts'] },
	]
	const hs = aggregateHotspots(cs, second, 2)
	assert.ok(hs.some((h) => h.area === 'plugins/sdd'))
})

test('file granularity reports a repeatedly patched file', () => {
	const file = PARTITIONS.file?.('') as (f: string) => string | undefined
	const path = 'plugins/sdd/src/foo.mts'
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: '1', files: [path] },
		{ hash: SHA2, subject: '2', files: [path] },
		{ hash: SHA3, subject: '3', files: [path] },
	]
	const hs = aggregateHotspots(cs, file, 3)
	assert.equal(hs[0]?.area, path)
})

test('scope restricts which files contribute to areas', () => {
	const scoped = PARTITIONS['top-folder']?.('plugins/') as (f: string) => string | undefined
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: '1', files: ['plugins/sdd/a.ts', 'apps/web/b.ts'] },
		{ hash: SHA2, subject: '2', files: ['plugins/sdd/c.ts'] },
		{ hash: SHA3, subject: '3', files: ['plugins/aced/d.ts'] },
		{ hash: SHA4, subject: '4', files: ['plugins/sdd/e.ts'] },
	]
	// Under scope plugins/, top-folder areas are sdd / aced
	const hs = aggregateHotspots(cs, scoped, 3)
	assert.equal(hs.length, 1)
	assert.equal(hs[0]?.area, 'sdd')
})

// ── Measure / empty window ───────────────────────────────────────────────────

test('an empty commit list reports an empty window', () => {
	const r = measure([], top, {
		window: DEFAULT_WINDOW,
		granularity: 'top-folder',
		minCommits: DEFAULT_MIN_COMMITS,
	})
	assert.ok(isEmpty(r))
	if (isEmpty(r)) assert.equal(r.commitsScanned, 0)
})

test('a non-empty window with no hotspots still reports the scan', () => {
	const cs: CommitTouch[] = [{ hash: SHA, subject: 'once', files: ['a/1.ts'] }]
	const r = measure(cs, top, { window: '14 days', granularity: 'top-folder', minCommits: 3 })
	assert.ok(!isEmpty(r))
	if (!isEmpty(r)) {
		assert.equal(r.commitsScanned, 1)
		assert.equal(r.hotspots.length, 0)
		assert.equal(r.window, '14 days')
	}
})

// ── Render ───────────────────────────────────────────────────────────────────

test('the text report names each hotspot and its commit count', () => {
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: 'one', files: ['a/1.ts'] },
		{ hash: SHA2, subject: 'two', files: ['a/2.ts'] },
		{ hash: SHA3, subject: 'three', files: ['a/3.ts'] },
	]
	const r = measure(cs, top, { window: '7 days', granularity: 'top-folder', minCommits: 3 })
	const out = render(r, '.', 'plugins')
	assert.match(out, /find-patch-hotspots/)
	assert.match(out, /\ba\b/)
	assert.match(out, /commits: 3/)
	assert.match(out, /measurement, not a verdict/)
})

test('an empty window renders a clear nothing-to-score message', () => {
	const out = render({ empty: true, window: '7 days', commitsScanned: 0 }, '.', '')
	assert.match(out, /no commits in window/)
})

// ── CLI ──────────────────────────────────────────────────────────────────────

test('main rejects an unknown granularity', () => {
	const code = main(['--granularity', 'layers'], {
		readHistory: () => [],
	})
	assert.equal(code, 1)
})

test('main emits json when asked', () => {
	const cs: CommitTouch[] = [
		{ hash: SHA, subject: 'one', files: ['a/1.ts'] },
		{ hash: SHA2, subject: 'two', files: ['a/2.ts'] },
		{ hash: SHA3, subject: 'three', files: ['a/3.ts'] },
	]
	let stdout = ''
	const orig = process.stdout.write.bind(process.stdout)
	process.stdout.write = ((chunk: string | Uint8Array) => {
		stdout += String(chunk)
		return true
	}) as typeof process.stdout.write
	try {
		const code = main(['--format', 'json', '--min-commits', '3'], {
			readHistory: () => cs,
		})
		assert.equal(code, 0)
		const parsed = JSON.parse(stdout) as { hotspots: { area: string }[] }
		assert.equal(parsed.hotspots[0]?.area, 'a')
	} finally {
		process.stdout.write = orig
	}
})

test('the compiled skill script stays a thin forwarder comment target', () => {
	const src = readFileSync(new URL('./find-patch-hotspots.mts', import.meta.url), 'utf8')
	assert.match(src, /find-patch-hotspots/)
	assert.match(src, /DEFAULT_WINDOW/)
})
