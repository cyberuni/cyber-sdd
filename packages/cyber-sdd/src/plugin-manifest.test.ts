import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

it('skills R12: the plugin is built for Claude Code, Codex, Cursor, and Copilot CLI', () => {
	const manifest = JSON.parse(readFileSync(join(import.meta.dirname, '../plugin.json'), 'utf8'))
	expect(manifest.extensions['org.cyberuni.universal-plugin'].vendors).toEqual([
		'claude-code',
		'codex',
		'cursor',
		'copilot-cli',
	])
})
