// The `sdd` skill's build.mjs: the commands a build-along runs (src/sdd/build.spec.md).
import { bring, check, clean, list, Refused, start } from '../../sdd/build.js'
import { Failed, main, one, parse, UsageError } from '../cli.js'

const USAGE = `build.mjs start [--copy <path>]... [--keep-link <path>]...
build.mjs list
build.mjs check --build <dir> [--leave <path>]... [--take <path>]... [--approve <path>]... [--overwrite <path>]...
build.mjs bring --build <dir> [the flags of check] [--as-of <token>] [--undo]
build.mjs clean --build <dir> --approved <dir> --as-of <token>
build.mjs clean --build <dir> --spike [--drop <path>]...`

const TAKES: Record<string, string[]> = {
	start: ['copy', 'keep-link'],
	list: [],
	check: ['build', 'leave', 'take', 'approve', 'overwrite'],
	bring: ['build', 'leave', 'take', 'approve', 'overwrite', 'as-of', 'undo'],
	clean: ['build', 'drop', 'spike', 'approved', 'as-of'],
}

function run([command = '', ...args]: string[]): unknown {
	const takes = TAKES[command]
	const { flags, rest } = parse(args, ['undo', 'spike'])
	if (!takes || rest.length > 0 || [...flags.keys()].some((f) => !takes.includes(f))) throw new UsageError(USAGE)
	const many = (name: string) => flags.get(name) ?? []
	if (command === 'start') return start(process.cwd(), many('copy'), many('keep-link'))
	if (command === 'list') return list(process.cwd())
	const build = one(flags, 'build')
	const asOf = flags.has('as-of') ? one(flags, 'as-of') : undefined
	if (command === 'clean') {
		const approved = flags.has('approved') ? one(flags, 'approved') : undefined
		return clean(build, { drop: many('drop'), spike: flags.has('spike'), approved, asOf })
	}
	const given = {
		leave: many('leave'),
		take: many('take'),
		approve: many('approve'),
		overwrite: many('overwrite'),
		asOf,
	}
	return command === 'check' ? check(build, given) : bring(build, { ...given, undo: flags.has('undo') })
}

main(() => {
	try {
		return run(process.argv.slice(2))
	} catch (e) {
		if (e instanceof Refused) throw new Failed(e.result)
		throw e
	}
})
