import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		globals: true,
		globalSetup: ['../../scripts/test-temp-dir.mjs'],
		include: ['src/**/*.spec.ts'],
		coverage: {
			provider: 'istanbul',
			include: ['src/**/*.ts'],
			exclude: ['src/**/*.spec.ts', 'src/bin.ts'],
			reporter: ['text', 'json', 'lcov', 'clover']
		}
	}
})
