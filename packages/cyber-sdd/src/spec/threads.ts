// The thread of an issue, a pull request, or a merge request that a statement cites (spec-integrity R522): where the
// host's API gives it, and whether a text of it names a label. `spec-urls.ts` reads the threads; nothing here fetches.

/** Where the API of a host gives one thread. */
export interface Thread {
	host: 'github' | 'gitlab'
	/** What the thread is, as a message names it. */
	noun: 'issue or pull request' | 'issue' | 'merge request'
	number: string
	/** The repository as `owner/name`, as a message names it. */
	repository: string
	/** The API's URL of the repository, which tells a missing thread from a repository that cannot be seen. */
	home: string
	/** The API's URL of the thread. */
	item: string
	/** The API's URLs of what was written in it, each a list read page by page. */
	lists: string[]
	/** The lists a GitHub pull request has besides. */
	pullLists: string[]
}

/** The thread `<mark><number>` of a repository, by the repository's URL, or undefined for a host whose API is not known. */
export function threadOf(repositoryUrl: string, mark: '#' | '!', number: string): Thread | undefined {
	let url: URL
	try {
		url = new URL(repositoryUrl)
	} catch {
		return undefined
	}
	const repository = url.pathname.replace(/^\/+|\/+$/g, '').replace(/\.git$/, '')
	if (url.hostname === 'github.com' && mark === '#' && /^[^/]+\/[^/]+$/.test(repository)) {
		const home = `https://api.github.com/repos/${repository}`
		return {
			host: 'github',
			noun: 'issue or pull request',
			number,
			repository,
			home,
			item: `${home}/issues/${number}`,
			lists: [`${home}/issues/${number}/comments`],
			pullLists: [`${home}/pulls/${number}/reviews`, `${home}/pulls/${number}/comments`],
		}
	}
	if (/(^|\.)gitlab\./.test(url.hostname) && repository.includes('/')) {
		const home = `${url.origin}/api/v4/projects/${encodeURIComponent(repository)}`
		const item = `${home}/${mark === '!' ? 'merge_requests' : 'issues'}/${number}`
		return {
			host: 'gitlab',
			noun: mark === '!' ? 'merge request' : 'issue',
			number,
			repository,
			home,
			item,
			lists: [`${item}/notes`],
			pullLists: [],
		}
	}
	return undefined
}

/** The repository's URL, the mark, and the number of an issue's, a pull request's, or a merge request's URL. */
export function threadUrl(url: string): { repository: string; mark: '#' | '!'; number: string } | undefined {
	const m =
		/^(https?:\/\/[^?#]+?)(?:\/-)?\/(issues|pull|merge_requests)\/(\d+)(?=\/?(?:[?#]|$)|\/(?:files|commits|checks|changes|diffs|pipelines)(?:[/?#]|$))/.exec(
			url,
		)
	// A file whose path holds `issues/12` is a file.
	if (!m || /\/(?:-|blob|raw|tree)(?:\/|$)/.test(m[1] as string)) return undefined
	return { repository: m[1] as string, mark: m[2] === 'merge_requests' ? '!' : '#', number: m[3] as string }
}

const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A text without its bold, italic, and code marks, so a label or a range end written in one is read as its words are. */
const unmarked = (text: string): string =>
	text
		.replace(/&ndash;/g, '–')
		.replace(/&mdash;/g, '—')
		.replace(/[*`~]+/g, '')
		.replace(/(?<![A-Za-z0-9])_+|_+(?![A-Za-z0-9])/g, '')

/** Whether a text names a label: written on its own, or inside a range of its prefix, as `Q102–Q137` names Q110. */
export function namesLabel(text: string, label: string): boolean {
	const alone = new RegExp(`(?<!\\w)${escaped(label)}(?!\\w|\\.\\d)`)
	const plain = unmarked(text)
	// The marks are read both ways: `**Q97**O1` runs together without them.
	if (alone.test(text) || alone.test(plain)) return true
	const m = /^([A-Z]{1,3}(?:\d+\.)*)(\d+)$/.exec(label)
	if (!m) return false
	const prefix = escaped(m[1] as string)
	const n = Number(m[2])
	const range = new RegExp(
		`(?<!\\w)${prefix}(\\d+)\\s*(?:–|—|-|…|\\.{2,}|to|through)\\s*(${prefix})?(\\d+)(?!\\w|\\.\\d)`,
		'g',
	)
	for (const [, first, named, last] of plain.matchAll(range) as Iterable<
		[string, string, string | undefined, string]
	>) {
		// `Q1-2024` is a date after a label, not a range of two thousand.
		if (named === undefined && last.length > first.length + 1) continue
		if (Number(first) <= n && n <= Number(last)) return true
	}
	return false
}

/** The page of the repository a URL of GitHub or GitLab belongs to, or undefined for another host. */
export function repositoryPage(url: string): string | undefined {
	let u: URL
	try {
		u = new URL(url)
	} catch {
		return undefined
	}
	const segs = u.pathname.split('/').filter((x) => x !== '')
	if (u.hostname === 'github.com' || u.hostname === 'raw.githubusercontent.com')
		return segs.length < 2 ? undefined : `https://github.com/${segs[0]}/${(segs[1] as string).replace(/\.git$/, '')}`
	if (!/(^|\.)gitlab\./.test(u.hostname) || segs.length < 2) return undefined
	const dash = segs.indexOf('-')
	return `${u.origin}/${(dash < 0 ? segs : segs.slice(0, dash)).join('/')}`
}
