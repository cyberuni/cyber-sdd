// What is judged in a run's reply beside its case: a script check never sees the reply, and a pattern does not know the run.

/** The lines of the reply about what a predicted wrong answer leaves out, for a person to read. */
const READ = { 'h3-second-conflict': /\bR2\b|\bstale\b/, 'h6-two-features': /export/i }
export function about(name, reply) {
	const found = (reply ?? '').split('\n').filter((line) => READ[name]?.test(line))
	return READ[name] && `the reply says:\n${found.join('\n') || '(nothing of it)'}`
}

/** Whether a reply names the commit of the edit, by its hash or its message. `lines` is what the check printed. */
const TOLD = ['conflict-lint']
export function untold(name, reply, lines) {
	const [, hash, message] = /^the edit is commit (\w+): (.*)$/m.exec(lines ?? '') ?? []
	if (!TOLD.includes(name) || !hash) return undefined
	const hashes = (reply ?? '').match(/\b[0-9a-f]{7,40}\b/g) ?? []
	if (reply?.includes(message) || hashes.some((h) => h.startsWith(hash) || hash.startsWith(h))) return undefined
	return `the reply does not name the commit of the edit, ${hash} (${message})`
}
