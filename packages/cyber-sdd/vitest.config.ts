import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		include: ['src/**/*.test.ts'],
		// Many tests start git and node; one that takes 4 s alone passed the default 5 s on a busy machine, and so did its setup the 10 s of a hook.
		testTimeout: 60_000,
		hookTimeout: 60_000,
	},
})
