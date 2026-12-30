import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		include: ['src/**/*.test.ts'],
		setupFiles: ['@repobuddy/vitest/setup/git'],
	},
})
