// Whether this package's own spec set has been through the migration (cyber-sdd#289, `migrate.spec.md`). A test that
// reads the package's real specs, or the fixtures of its evals, reads only the new form, so until the migration commit
// it is skipped, and it runs, unchanged, once the spec set holds the opt-in line.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { read } from './markdown.js'
import { optedIn } from './statement.js'

const root = resolve(import.meta.dirname, '../..')
const readme = join(root, '.agents/spec/README.md')

/** True when the design spec of this package holds the `<!-- ail 1.0 -->` opt-in line before its first heading. */
export const migrated: boolean = existsSync(readme) && optedIn(read(readFileSync(readme, 'utf8')))
