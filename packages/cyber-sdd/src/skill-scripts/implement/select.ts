#!/usr/bin/env node
// Selects the tests a design criterion involves, from the feature's realization (implement.spec.md E66), and answers
// which design criteria a change touches (E77). Machine output is JSON on stdout; `--verbose` adds the readable form on stderr.
// Usage: select.mjs [--design] <feature#R1,R2>... [--root <dir>] [--verbose]
//   | select.mjs --touches [--piece <name>]... [--since <rev>] [<changed file>...] [--root <dir>] [--verbose]
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { readRealizations } from '../../realization/read.js'
import {
	describeReverse,
	describeSelection,
	involvedTests,
	parseRefs,
	reverseIndex,
	SelectError,
	selectDesign,
} from '../../realization/select.js'
import { main, parse, UsageError } from '../cli.js'

function run(argv: string[]): unknown {
	const { flags, rest } = parse(argv, ['touches', 'verbose'])
	const root = resolve(flags.get('root')?.[0] ?? process.cwd())
	const verbose = flags.has('verbose')
	try {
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
			return result
		}
		const refs = parseRefs([...(flags.get('design') ?? []), ...rest])
		const features = [...new Set(refs.map((r) => r.feature))]
		const criteria = selectDesign(readRealizations(root, features), refs)
		if (verbose) process.stderr.write(`${describeSelection(criteria)}\n`)
		return { criteria, involved: involvedTests(criteria) }
	} catch (e) {
		if (e instanceof SelectError) throw new UsageError(e.message)
		throw e
	}
}

main(() => run(process.argv.slice(2)))
