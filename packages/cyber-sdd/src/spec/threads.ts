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
	const m = /^(https?:\/\/.+?)(?:\/-)?\/(issues|pull|merge_requests)\/(\d+)(?=$|[/?#])/.exec(url)
	if (!m) return undefined
	return { repository: m[1] as string, mark: m[2] === 'merge_requests' ? '!' : '#', number: m[3] as string }
}

const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Whether a text names a label: written on its own, or inside a range of its prefix, as `Q102–Q137` names Q110. */
export function namesLabel(text: string, label: string): boolean {
	if (new RegExp(`(?<![\\w.])${escaped(label)}(?!\\w|\\.\\d)`).test(text)) return true
	const m = /^([A-Z]{1,3})(\d+)$/.exec(label)
	if (!m) return false
	const n = Number(m[2])
	const range = new RegExp(`(?<![\\w.])${m[1]}(\\d+)\\s*(?:–|—|-|\\.\\.|to)\\s*(?:${m[1]})?(\\d+)(?![\\w]|\\.\\d)`, 'g')
	for (const r of text.matchAll(range)) if (Number(r[1]) <= n && n <= Number(r[2])) return true
	return false
}
