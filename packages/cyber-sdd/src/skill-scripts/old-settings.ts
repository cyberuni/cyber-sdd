// The setting files still named as when the plugin was `sdd` (old-settings.spec.md). The settings were renamed with no
// alias, so nothing reads such a file, and each script says so rather than leave it ignored in silence.
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'

/** A file, or a folder holding a `README.md`, named for one of the settings, with what may follow a reference name. */
const OLD =
	/^sdd\.(?:oracle|architect|explore-method|delegation|controllers|workflows|builder(?:\.[a-z0-9-]+)*?)(?:\.default|\.meta)?(?:\.(?:md|json|yaml|yml|toml|txt))?$/

export interface OldSetting {
	path: string
	now: string
}

const git = (root: string, ...args: string[]): string | undefined => {
	try {
		return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
	} catch {
		return undefined
	}
}

const list = (folder: string): string[] => {
	try {
		return readdirSync(folder)
	} catch {
		return []
	}
}

/** The old-named setting files of the repository that holds `cwd`, or of `cwd` outside one, and of the home folder. */
export function oldSettings(cwd: string = process.cwd(), home: string = homedir()): OldSetting[] {
	const root = git(cwd, 'rev-parse', '--show-toplevel')?.trim() || resolve(cwd)
	const folders = new Set([join(root, '.agents', 'references'), join(home, '.agents', 'references')])
	const common = git(root, 'rev-parse', '--git-common-dir')?.trim()
	if (common) folders.add(join(resolve(root, common), 'cyber-agentkit', 'references'))
	// A project section is the same folder below the root; git lists those, so an ignored tree is not walked.
	const sections = git(root, 'ls-files', '-z', '-co', '--exclude-standard', '--', ':(glob)**/.agents/references/**')
	for (const file of sections?.split('\0') ?? []) {
		const at = file.indexOf('.agents/references/')
		if (at >= 0) folders.add(join(root, file.slice(0, at), '.agents', 'references'))
	}
	return [...folders].flatMap((folder) =>
		list(folder)
			.filter((name) => OLD.test(name))
			.map((name) => ({ path: join(folder, name), now: `cyber-${name}` })),
	)
}

/** What a script says about each, on standard error, so its output and exit code are untouched. */
export function reportOldSettings(
	found: OldSetting[] = oldSettings(),
	write: (line: string) => void = (line) => void process.stderr.write(line),
): void {
	for (const { path, now } of found)
		write(
			`warning: ${path} is not read: \`${basename(path)}\` is now named \`${now}\`. Tell the user. Rename the file, and in it write the plugin's skills as \`cyber-sdd:<skill>\`.\n`,
		)
}
