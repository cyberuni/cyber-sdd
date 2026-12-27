import { tryHard } from './try-checks.mjs'

for (const name of ['conflict-words', 'answer-undo', 'unexplained', 'explained', 'conflict-lint', 'conflict-older'])
	tryHard(name)
