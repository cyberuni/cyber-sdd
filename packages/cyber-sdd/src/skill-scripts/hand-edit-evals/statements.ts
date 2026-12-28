/**
 * The one reader of a statement, its state, and its annotation. cyber-agentkit 3.4.0 can take its place. A use case is
 * one statement, its fields included, with the state `none` when it carries none. A line with a state and no ID, as the
 * outcome sentence under a title, is `purpose`.
 */
export interface Said {
	state: string
	text: string
	note: string
	from: string[]
}
export function statements(text: string): Map<string, Said> {
	const out = new Map<string, Said>()
	const all = text.split('\n')
	for (const [at, line] of all.entries()) {
		const under = (more: RegExp) => {
			const end = all.findIndex((next, i) => i > at && more.test(next))
			return all.slice(at + 1, end < 0 ? undefined : end)
		}
		const useCase = /^### \*\*(UC\d+)\*\*/.exec(line)?.[1]
		if (useCase) {
			const block = under(/^#/)
			out.set(useCase, {
				state: /^\((\w+)\)$/.exec(block.find((l) => /^\(\w+\)$/.test(l)) ?? '')?.[1] ?? 'none',
				text: [line, ...block].join('\n').trim(),
				note: '',
				from: [],
			})
			continue
		}
		const m = /^(?:\s*- \*\*([A-Z]{1,3}\d+(?:\.\d+)*)\*\* )?\((\w+)\)(?: (.+))?$/.exec(line)
		if (!m || !(m[1] || m[3])) continue
		const rest = under(/^\s*<!-- ail|^\s*- |^#|^\s*$/)
		const note = /^\s*<!-- ail(.*)-->/.exec(all[at + 1 + rest.length] ?? '')?.[1].trim() ?? ''
		const from =
			/sdd\.from: ([^;]*)/
				.exec(note)?.[1]
				.split(',')
				.map((s) => s.trim()) ?? []
		out.set(m[1] ?? 'purpose', {
			state: m[2],
			text: [m[3] ?? '', ...rest].join(' ').replace(/\s+/g, ' ').trim(),
			note,
			from,
		})
	}
	return out
}
