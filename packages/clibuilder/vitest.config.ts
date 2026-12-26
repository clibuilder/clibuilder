import { nodeTestPreset } from '@repobuddy/vitest/config/node'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [nodeTestPreset({ includeGeneralTests: true })],
	test: {
		globals: true,
		globalSetup: ['../../scripts/test-temp-dir.mjs'],
		coverage: {
			provider: 'istanbul',
			reporter: ['text', 'json', 'lcov', 'clover']
		}
	}
})
