// Finds the places where the workflow `implement` is used with a controller's call shape (parent R223). The name was
// the controller's until 9ea62b95; since R223 it is the workflow's, which is called by name only and takes no Write,
// Ask, or Reconcile.

/** One place in a file that uses `implement` with a controller's call shape. */
export type Finding = { file: string; line: number; text: string }

const name = String.raw`\`?(?:sdd:)?implement(?:-workflow)?\`?`
const shape = '(?:Write|Ask|Reconcile)'

/** The forms of a call shape addressed to `implement`. The shapes are capitalized, so "a write of" is prose. */
const forms: RegExp[] = [
	// `implement`'s Write
	new RegExp(String.raw`(?<![\w-])${name}['’]s\s+\`?${shape}\b`),
	// a call text that starts with a shape, addressed to implement: `Write: ...` to `implement`
	new RegExp(String.raw`\`${shape}:[^\`]*\`\s+(?:to|on)\s+${name}(?![\w-])`),
	// send `implement` a Write, call implement's... , ask implement an Ask
	new RegExp(
		String.raw`\b(?:[Ss]end|[Ss]ends|[Ss]ent|[Cc]all|[Cc]alls|[Cc]alled|[Aa]sk|[Aa]sks|[Aa]sked)\s+${name}\s+(?:a |an |its |with an? )?\`?${shape}\b`,
	),
	// a Write to `implement`, Reconcile on implement
	new RegExp(String.raw`\b${shape}:?\`?(?: call)?\s+(?:to|on)\s+${name}(?![\w-])`),
]

/** Statements exempt by ID, in a file path ending: the rule that settles this check names the shape it flags. */
const exempt: ReadonlyArray<{ file: string; id: string }> = [{ file: '.agents/spec/README.md', id: 'R223' }]

const statementStart = /^\s*-\s+(?:\*\*([A-Z]+\d+(?:\.\d+)?)\*\*|([A-Z]+\d+(?:\.\d+)?))\s/
const history = /\bwas:|\(retired\b|\bretired\b.*\bwas\b/

/** The findings in one file's text: each line that uses `implement` with a call shape, outside history and exemptions. */
export function findCallShapes(text: string, file: string): Finding[] {
	const found: Finding[] = []
	let statement: { id: string; history: boolean } | undefined
	const exemptIds = new Set(exempt.filter((e) => file.replaceAll('\\', '/').endsWith(e.file)).map((e) => e.id))
	const lines = text.split('\n')
	for (const [i, line] of lines.entries()) {
		const start = statementStart.exec(line)
		if (start) statement = { id: (start[1] ?? start[2]) as string, history: /\(retired\b/.test(line) }
		else if (/^\S/.test(line) || line.trim() === '') statement = undefined
		if (statement?.history || (statement && exemptIds.has(statement.id))) continue
		if (history.test(line)) continue
		if (forms.some((f) => f.test(line))) found.push({ file, line: i + 1, text: line.trim() })
	}
	return found
}
