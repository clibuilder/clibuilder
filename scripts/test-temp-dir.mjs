// Shared global setup for every test run that creates temporary folders.
//
// It points the temp directory at one new folder before the test workers start, and deletes that
// folder when the run ends. Tests keep using `os.tmpdir()` and need no cleanup code of their own.
//
// Vitest calls `setup` and `teardown` (`test.globalSetup`);
// `node --test` calls `globalSetup` and `globalTeardown` (`--test-global-setup`).
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// POSIX reads `TMPDIR`; Windows reads `TEMP` then `TMP`
const variables = ['TMPDIR', 'TEMP', 'TMP']

let dir
let previous

export function setup() {
	dir = mkdtempSync(join(tmpdir(), 'clibuilder-test-'))
	previous = variables.map((name) => [name, process.env[name]])
	for (const name of variables) process.env[name] = dir
}

export function teardown() {
	for (const [name, value] of previous) {
		if (value === undefined) delete process.env[name]
		else process.env[name] = value
	}
	// Windows can hold a file open briefly after the process that wrote it has exited
	rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}

export { setup as globalSetup, teardown as globalTeardown }
