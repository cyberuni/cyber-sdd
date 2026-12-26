// What is still the writer's to do after `rules.mjs` writes a statement of a project spec, so the writer is told by the
// command it ran rather than by text it may not have opened (create.spec.md, statement-update.spec.md). It names
// nothing about checking: that is the Ready call's, which another caller sends. `next` comes first in the result,
// since a writer that trims a command's output keeps its start.

const NEXT =
	"before you return: write `decided` or `accepted` only what the words say, record each choice they leave open `assumed` or ask it with its sign, and return each `assumed` statement with its options, reason, and what made you confident (spec-controller's references/write.md, Decide or ask)"

/** The `next` of a write that added a statement or changed its text. None for a code spec. */
export function reminder(file: string): { next?: string } {
	return file.endsWith('.spec.md') ? {} : { next: NEXT }
}
