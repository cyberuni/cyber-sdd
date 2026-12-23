#!/usr/bin/env node
// Selects the tests a project criterion involves, from the feature's realization (code-controller.spec.md E66), and answers
// which project criteria a change touches (E77). Machine output is JSON on stdout; `--verbose` adds the readable form on stderr.
// Usage: select.mjs [--criteria] <implement#R1,R2>... [--root <dir>] [--verbose]
//   | select.mjs --touches [--edges] [--piece <name>]... [--since <rev>] [<changed file>...] [--root <dir>] [--verbose]
//   | select.mjs --check <feature> --criteria R1,R2 [--root <dir>]   (check.spec.md)
//   | select.mjs --serves <piece or test>... [--root <dir>] [--verbose]   (serves.spec.md)
//   | select.mjs --trace [<feature>] [--root <dir>] [--verbose]   (trace.spec.md)
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { checkRealization } from '../../realization/check.js'
import { readRealizations, withPattern } from '../../realization/read.js'
import {
	describeReverse,
	describeSelection,
	involvedTests,
	parseRefs,
	reverseIndex,
	SelectError,
	selectCriteria,
} from '../../realization/select.js'
import { describeServes, serves } from '../../realization/serves.js'
import { checkTrace, checkTraces, describeTrace } from '../../realization/trace.js'
import { Failed, main, parse, UsageError } from '../cli.js'

function run(argv: string[]): unknown {
	const { flags, rest } = parse(argv, ['touches', 'serves', 'trace', 'verbose', 'edges'])
	const root = resolve(flags.get('root')?.[0] ?? process.cwd())
	const verbose = flags.has('verbose')
	try {
		if (flags.has('check')) {
			const feature = flags.get('check')?.[0] as string
			const criteria = (flags.get('criteria') ?? []).flatMap((d) => d.split(',').map((c) => c.replace(/\?$/, '')))
			if (criteria.length === 0 || !criteria.every((c) => /^R\d+$/.test(c)))
				throw new UsageError('--check <feature> takes --criteria R1,R2')
			const result = checkRealization(root, feature, criteria)
			if (verbose) for (const p of result.problems) process.stderr.write(`${p.message}\n`)
			if (!result.ok) throw new Failed(result)
			return result
		}
		if (flags.has('trace')) {
			// With no key, every project spec; with one, that spec alone (trace.spec.md E9, E11).
			if (rest.length > 1 || !rest.every((f) => /^[a-z][a-z0-9-]*$/.test(f)))
				throw new UsageError('--trace takes at most one feature key, such as parent')
			const result = rest.length === 0 ? checkTraces(root) : checkTrace(root, rest[0] as string)
			if (verbose) process.stderr.write(`${describeTrace(result)}\n`)
			if (!result.ok) throw new Failed(result)
			return result
		}
		if (flags.has('serves')) {
			if (rest.length === 0) throw new UsageError('--serves needs a piece or a test')
			const result = serves(readRealizations(root), rest)
			if (verbose) process.stderr.write(`${describeServes(result)}\n`)
			return { served: result }
		}
		if (flags.has('touches')) {
			const changed = [...rest]
			const since = flags.get('since')?.[0]
			if (since !== undefined) {
				const diff = execFileSync('git', ['-C', root, 'diff', '--name-only', '--relative', `${since}..HEAD`], {
					encoding: 'utf8',
				})
				changed.push(...diff.split('\n').filter(Boolean))
			}
			const pieces = flags.get('piece') ?? []
			if (changed.length === 0 && pieces.length === 0)
				throw new UsageError('--touches needs changed files, --since, or --piece')
			const result = reverseIndex(readRealizations(root), changed, pieces)
			if (verbose) process.stderr.write(`${describeReverse(result)}\n`)
			// The criterion refs and the unmatched files; the edges and their `via` only behind --edges (select.spec.md E18).
			if (flags.has('edges')) return result
			return { touches: result.touches.map((t) => t.ref), unmatched: result.unmatched }
		}
		const refs = parseRefs([...(flags.get('criteria') ?? []), ...rest])
		const features = [...new Set(refs.map((r) => r.feature))]
		const criteria = selectCriteria(readRealizations(root, features), refs)
		if (verbose) process.stderr.write(`${describeSelection(criteria)}\n`)
		// Each test carries the pattern its runner selects it by (select.spec.md E20).
		return {
			criteria: criteria.map((c) => ({ ...c, tests: c.tests.map((t) => withPattern(root, t)) })),
			involved: involvedTests(criteria).map((t) => withPattern(root, t)),
		}
	} catch (e) {
		if (e instanceof SelectError) throw new UsageError(e.message)
		throw e
	}
}

main(() => run(process.argv.slice(2)))
