// Compares the prototype's reader with SDD's own, over each spec of this repository: the same IDs, states, and texts.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { entries } from '../../../packages/cyber-sdd/src/spec/conservative.js'
import { statements } from '../statements.mjs'

const root = join(import.meta.dirname, '../../..')
const paths = execFileSync('git', ['ls-files', 'packages/cyber-sdd'], { cwd: root, encoding: 'utf8' })
	.split('\n')
	.filter(
		(path) =>
			/(\.spec|\.agents\/spec\/.*(README|architecture|realization))\.md$/.test(path) && !path.includes('/evals/'),
	)
let count = 0
const differ: string[] = []
for (const path of paths) {
	const text = readFileSync(join(root, path), 'utf8')
	const [ours, theirs] = [statements(text), entries(text).byId]
	for (const [id, entry] of theirs) {
		if (entry.useCase || !entry.parsed) continue
		count++
		const found = ours.get(id)
		if (found?.state !== entry.state || (!id.startsWith('UC') && found?.text !== entry.text))
			differ.push(
				`${path} ${id}: ${found?.state} ${found?.text?.slice(0, 80)} | ${entry.state} ${entry.text.slice(0, 80)}`,
			)
	}
	for (const id of ours.keys()) if (id !== 'purpose' && !theirs.has(id)) differ.push(`${path} ${id}: only here`)
}
process.stdout.write(
	`${count} statements in ${paths.length} specs, ${differ.length} read otherwise\n${differ.slice(0, 15).join('\n')}`,
)
process.exit(differ.length || count < 500 ? 1 : 0)
