import { describe, expect, it } from 'vitest'
import { namesLabel, threadOf, threadUrl } from './threads.js'

describe('the thread a decision source names (spec-integrity#R522)', () => {
	it('E4: the API of GitHub and of GitLab gives the thread, and another host has none', () => {
		expect(threadOf('https://github.com/acme/repo.git', '#', '4')).toMatchObject({
			host: 'github',
			repository: 'acme/repo',
			home: 'https://api.github.com/repos/acme/repo',
			item: 'https://api.github.com/repos/acme/repo/issues/4',
		})
		expect(threadOf('https://gitlab.com/a/b/c', '!', '7')).toMatchObject({
			host: 'gitlab',
			item: 'https://gitlab.com/api/v4/projects/a%2Fb%2Fc/merge_requests/7',
		})
		expect(threadOf('https://gitlab.acme.io/a/b', '#', '7')?.item).toBe(
			'https://gitlab.acme.io/api/v4/projects/a%2Fb/issues/7',
		)
		expect(threadOf('https://example.com/a/b', '#', '1')).toBeUndefined()
		// GitHub has no merge request, and a look-alike host is not GitHub or GitLab
		expect(threadOf('https://github.com/acme/repo', '!', '4')).toBeUndefined()
		expect(threadOf('https://github.com.evil.io/acme/repo', '#', '4')).toBeUndefined()
		expect(threadOf('https://notgitlab.com/a/b', '#', '4')).toBeUndefined()
		expect(threadOf('no url', '#', '4')).toBeUndefined()
	})
	it('E4: a thread URL gives its repository and number', () => {
		expect(threadUrl('https://github.com/a/b/pull/3#issuecomment-5')).toEqual({
			repository: 'https://github.com/a/b',
			mark: '#',
			number: '3',
		})
		expect(threadUrl('https://gitlab.com/a/b/c/-/merge_requests/8')).toEqual({
			repository: 'https://gitlab.com/a/b/c',
			mark: '!',
			number: '8',
		})
		expect(threadUrl('https://github.com/a/b/blob/main/issues/3x.md')).toBeUndefined()
	})
	it('E15: a label is named on its own or inside a range of its prefix', () => {
		for (const t of ['**Q97** O1', 'Q97: yes', 'Q90–Q99', 'Q90-99', 'Q90 to Q99', 'Q90..Q99', '{Q97, O2}'])
			expect(namesLabel(t, 'Q97'), t).toBe(true)
		for (const t of ['Q970', 'AQ97', 'Q97.1', 'O90–O99', 'Q98–Q99', 'Q9 7', 'q97'])
			expect(namesLabel(t, 'Q97'), t).toBe(false)
		expect(namesLabel('see D2.1', 'D2.1')).toBe(true)
		expect(namesLabel('see D2.1', 'D2')).toBe(false)
	})
})
